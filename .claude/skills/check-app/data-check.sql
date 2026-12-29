-- Saved-data check for the phone apps. Read-only. One row per check; every ok should be true.
-- Run it whole through the Supabase connector (project mazzewarqaggymzjbnll).
-- Shows counts and names only, never the contents of a private table.
with c as (select app, content j from app_content),
otd as (select j from c where app='out-the-door'),
cl as (select j from c where app='charleston-life'),
pl as (select j from c where app='charleston-life-planner'),
todo as (select x from otd, jsonb_array_elements(j->'todos') x),
dates as (select x from otd, jsonb_array_elements(j->'timeline') x),
ev as (select x from cl, jsonb_array_elements(j->'events') x),
-- What someone with no passcode can reach: a table needs both the grant and a policy (or no row security).
-- A security_invoker view follows its tables' own rules, so only other views count.
reach as (
  select t.relname, p.cmd from pg_class t
  cross join lateral (select unnest(array['SELECT','INSERT','UPDATE','DELETE']) cmd) p
  where t.relnamespace='public'::regnamespace and t.relkind in ('r','v','m','p')
    and has_table_privilege('anon', t.oid, p.cmd)
    and not coalesce('security_invoker=true' = any(t.reloptions), false)
    and (not t.relrowsecurity or exists (select 1 from pg_policies q where q.schemaname='public' and q.tablename=t.relname
         and q.cmd in (p.cmd,'ALL') and q.roles && array['anon','public']::name[]))),
expected(relname) as (values ('app_content'),('mc_items'),('mc_timeline')),
open_fn as (select proname::text from pg_proc where pronamespace='public'::regnamespace and prosecdef and has_function_privilege('anon',oid,'execute'))
select 'out-the-door' app, 'to-dos and dates are there, each with its own id' chk,
  (select count(*)>0 and count(*)=count(distinct x->>'id') from todo) and (select count(*)>0 and count(*)=count(distinct x->>'id') from dates) ok,
  (select count(*) from todo)||' to-dos, '||(select count(*) from dates)||' dates' saw
union all select 'out-the-door','every date reads YYYY-MM-DD',
  not exists (select 1 from dates where coalesce(x->>'date','') !~ '^\d{4}-\d\d-\d\d$') and not exists (select 1 from todo where x->>'due' <> '' and x->>'due' !~ '^\d{4}-\d\d-\d\d$'), null
union all select 'charleston-life','events are still ahead, and the family guide is there',
  exists (select 1 from ev where coalesce(x->>'end',x->>'date') >= (now() at time zone 'America/New_York')::date::text) and (select jsonb_array_length(j->'handoff'->'sections')>0 from cl),
  (select count(*) from ev where coalesce(x->>'end',x->>'date') >= (now() at time zone 'America/New_York')::date::text)||' events ahead'
union all select 'charleston-life','planner places are there and their hours were checked recently',
  (select jsonb_array_length(j->'places')>0 and jsonb_array_length(j->'food')>0 and current_date-(j->>'checked')::date <= coalesce((j->>'stale_days')::int,150) from pl),
  (select 'checked '||(j->>'checked') from pl)
union all select 'charleston-life','the sick panel has its places and their hours were checked recently',
  (select jsonb_array_length(j->'care'->'places')>=4 and current_date-(j->'care'->>'checked')::date <= coalesce((j->'care'->>'stale_days')::int,150) from pl), (select 'checked '||(j->'care'->>'checked') from pl)
union all select 'charleston-life','the public guide row holds no time zone', not exists (select 1 from cl where j::text ~ '"tz"|Europe/'), null
union all select 'charleston-life','the days-until-home settings are there, private, and the app can ask for them',
  exists (select 1 from c where app='charleston-life-away' and j ?& array['start','back','tz','his','girls','nap']) and not (select is_public from app_content where app='charleston-life-away') and (public.cl_away()->'on') is not null, null
union all select 'mission-control','the board and its timeline are there', (select count(*) from mc_items)>0 and (select count(*) from mc_timeline)>0, (select count(*) from mc_items)||' items'
union all select 'mission-control','no dollar amounts on the board',
  not exists (select 1 from mc_timeline where text ~ '\$\s?\d') and not exists (select 1 from mc_items where concat_ws(' ',name,key_line,countdown_label,schedule,status_note,sync) ~ '\$\s?\d'), null
union all select 'poland-lift','plan and progress are saved', (select count(*) from lift_kv where path in ('plan/current','state/main'))=2, (select count(*) from lift_kv)||' rows'
union all select 'katie-command-center','her hub has data', (select count(*) from katie_kv)>0, (select count(*) from katie_kv)||' rows'
union all select 'family-tree','the family document is saved', (select count(*) from family_doc)>0, null
union all select 'all','without a passcode only the three public tables can be read, and nothing can be written',
  not exists (select 1 from reach r left join expected e using(relname) where e.relname is null or r.cmd<>'SELECT'), (select string_agg(relname||' '||cmd, ', ' order by 1) from reach)
union all select 'all','public rows are only the ones meant to be public',
  not exists (select 1 from app_content where is_public and app not in ('out-the-door','charleston-life','charleston-life-planner','mission-control-todo')), (select string_agg(app, ', ') from app_content where is_public)
union all select 'all','no new function is open to everyone (each of these checks a passcode itself, except otd_check and mc_check, which only tick a to-do, and cl_away, which only answers what the Charleston Life cover shows)',
  not exists (select 1 from open_fn where proname <> all (array['otd_check','mc_check','cl_away','lift_get','lift_put','lift_pull','lift_push','katie_get','katie_get_since','katie_put','family_open','family_more','family_add_save','family_add_undo','family_photo_get','family_setup','bedtime_open','bedtime_voice_get','bedtime_voice_put','bedtime_voice_hide','bedtime_cfg_put','bedtime_home_list','bedtime_home_get','bedtime_home_put','bedtime_home_hide','bedtime_book_put','bedtime_book_list','bedtime_book_get','bedtime_book_hide'])),
  (select string_agg(proname, ', ' order by proname) from open_fn);
