// One Out the Door date, sent to Google Calendar: /cal/<id> (old .ics links work too).
// Reads only the public row the page itself reads. Never Apple Calendar.
const SB = "https://mazzewarqaggymzjbnll.supabase.co", KEY = "sb_publishable_00g4UjRHj6wfqkzmNah3kQ_0Pq2znkn", APP = "https://out-the-door-omega.vercel.app";
const okDay = s => typeof s === "string" && /^\d{4}-\d\d-\d\d$/.test(s) && !isNaN(Date.parse(s)) && new Date(s + "T00:00:00Z").toISOString().slice(0, 10) === s;
const next = s => new Date(Date.parse(s + "T00:00:00Z") + 864e5).toISOString().slice(0, 10);
const slug = s => String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 48);
const stopId = e => "d-" + (e.id || slug(e.text));
// A date and a to-do on the same day that share a real word are one item. Same rule as twin() in index.html.
const COMMON = new Set("stephen stephens katie sunday monday tuesday wednesday thursday friday saturday january february march april august september october november december before after about their there these those where which".split(" "));
const words = s => new Set((String(s || "").toLowerCase().match(/[a-z]{5,}/g) || []).filter(w => !COMMON.has(w)));
function twin(e, todos) { const a = words(e.text); let best, n = 0; for (const t of todos) if (t.due === e.date) { const c = [...words(t.t)].filter(w => a.has(w)).length; if (c > n) { n = c; best = t } } return best }
function items(c) {
  const todos = (Array.isArray(c.todos) ? c.todos : []).filter(x => x && x.id && x.t), out = [];
  for (const t of todos) if (!t.done && okDay(t.due)) out.push({ id: t.id, date: t.due, text: t.t, more: t.d || "", todo: true });
  for (const e of Array.isArray(c.timeline) ? c.timeline : []) if (e && e.text && okDay(e.date) && !twin(e, todos)) out.push({ id: stopId(e), date: e.date, text: e.text, more: "" });
  return out.sort((a, b) => a.date.localeCompare(b.date));
}
const girls = s => s.replace(/\bKennedy and Caroline\b|\bCaroline and Kennedy\b|\bKennedy\b|\bCaroline\b/g, "the girls");
// Lines over 75 bytes wrap, never inside a character
// What one item is called on the calendar, and its notes
function entry(x) {
  const whole = girls(x.text);
  // The day is already on the event, so drop it from the end of a to-do's name
  let name = x.todo ? whole.replace(/[\s,]*(?:\b(?:by|on\/after|on)\s+)?(?:Mon|Tue|Wed|Thu|Fri|Sat|Sun)\w* (?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) \d{1,2}$/, "") : whole.split(/;|\.(?:\s|$)/)[0].replace(/^On\/after today:\s*/i, "");
  name = name.charAt(0).toUpperCase() + name.slice(1);
  const more = [x.todo ? girls(x.more) : whole === name ? "" : whole, `From Out the Door: ${APP}/?go=${encodeURIComponent(x.id)}`].filter(Boolean).join("\n\n");
  return { name, more };
}
// Google Calendar's new-event screen, filled in as an all-day event
function google(x) {
  const e = entry(x), d = s => s.replace(/-/g, "");
  return "https://calendar.google.com/calendar/render?" + new URLSearchParams({ action: "TEMPLATE", text: e.name, dates: d(x.date) + "/" + d(next(x.date)), details: e.more });
}
module.exports = async (req, res) => {
  const say = (code, text) => { res.statusCode = code; res.setHeader("Content-Type", "text/plain; charset=utf-8"); res.setHeader("Cache-Control", "no-store"); res.end(text) };
  if (req.method !== "GET" && req.method !== "HEAD") return say(405, "Use GET.");
  const q = new URL(req.url, APP).searchParams, name = String(q.get("name") || "").replace(/\.ics$/, "");
  if (!/^[a-z0-9-]{1,80}$/i.test(name)) return say(404, "Not found.");
  let row;
  try { const r = await fetch(SB + "/rest/v1/app_content?app=eq.out-the-door&select=content,updated_at", { headers: { apikey: KEY }, signal: AbortSignal.timeout(8000) }); if (!r.ok) throw 0; row = (await r.json())[0]; if (!row) throw 0 } catch (e) { return say(503, "The dates could not be read. Try again in a minute.") }
  const x = items(row.content || {}).find(i => i.id === name);
  if (!x) return say(404, "Nothing to add. It may already be done.");
  res.statusCode = 302;
  res.setHeader("Location", google(x));
  res.setHeader("Cache-Control", "no-store");
  res.end();
};
Object.assign(module.exports, { items, google });
