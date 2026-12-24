// The Out the Door dates as a standard calendar file: /cal/all.ics or /cal/<id>.ics.
// Reads only the public row the page itself reads. Each item keeps the same UID, so adding it again updates it.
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
const esc = s => s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
// Lines over 75 bytes wrap, never inside a character
function fold(l) { const out = []; let cur = "", n = 0; for (const ch of l) { const k = Buffer.byteLength(ch); if (n + k > (out.length ? 74 : 75)) { out.push(cur); cur = ""; n = 0 } cur += ch; n += k } return [...out, cur].join("\r\n ") }
function ics(L, at) {
  const t = new Date(at), stamp = t.toISOString().replace(/[-:]|\.\d+/g, ""), seq = Math.max(0, Math.floor((t - Date.UTC(2026, 0, 1)) / 6e4)), d = s => s.replace(/-/g, "");
  const ev = L.map(x => {
    const whole = girls(x.text);
    // The day is already on the event, so drop it from the end of a to-do's name
    let name = x.todo ? whole.replace(/[\s,]*(?:\b(?:by|on\/after|on)\s+)?(?:Mon|Tue|Wed|Thu|Fri|Sat|Sun)\w* (?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) \d{1,2}$/, "") : whole.split(/;|\.(?:\s|$)/)[0].replace(/^On\/after today:\s*/i, "");
    name = name.charAt(0).toUpperCase() + name.slice(1);
    const more = [x.todo ? girls(x.more) : whole === name ? "" : whole, "From Out the Door"].filter(Boolean).join("\n\n");
    return ["BEGIN:VEVENT", `UID:${x.id}@out-the-door-omega.vercel.app`, "DTSTAMP:" + stamp, "LAST-MODIFIED:" + stamp, "SEQUENCE:" + seq, "DTSTART;VALUE=DATE:" + d(x.date), "DTEND;VALUE=DATE:" + d(next(x.date)), "SUMMARY:" + esc(name), "DESCRIPTION:" + esc(more), `URL:${APP}/?go=${encodeURIComponent(x.id)}`, "TRANSP:TRANSPARENT", "END:VEVENT"];
  });
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Out the Door//Dates//EN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH", ...ev.flat(), "END:VCALENDAR"].map(fold).join("\r\n") + "\r\n";
}
module.exports = async (req, res) => {
  const say = (code, text) => { res.statusCode = code; res.setHeader("Content-Type", "text/plain; charset=utf-8"); res.setHeader("Cache-Control", "no-store"); res.end(text) };
  if (req.method !== "GET" && req.method !== "HEAD") return say(405, "Use GET.");
  const q = new URL(req.url, APP).searchParams, name = String(q.get("name") || "all").replace(/\.ics$/, ""), from = q.get("d");
  if (!/^[a-z0-9-]{1,80}$/i.test(name)) return say(404, "Not found.");
  let row;
  try { const r = await fetch(SB + "/rest/v1/app_content?app=eq.out-the-door&select=content,updated_at", { headers: { apikey: KEY }, signal: AbortSignal.timeout(8000) }); if (!r.ok) throw 0; row = (await r.json())[0]; if (!row) throw 0 } catch (e) { return say(503, "The dates could not be read. Try again in a minute.") }
  const today = okDay(from) ? from : new Intl.DateTimeFormat("en-CA", { timeZone: "America/Chicago", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
  const all = items(row.content || {}), L = name === "all" ? all.filter(x => x.date >= today) : all.filter(x => x.id === name);
  if (!L.length) return say(404, "Nothing to add. It may already be done.");
  res.statusCode = 200;
  res.setHeader("Content-Type", "text/calendar; charset=utf-8");
  res.setHeader("Content-Disposition", `inline; filename="${name === "all" ? "out-the-door-dates" : "out-the-door"}.ics"`);
  res.setHeader("Cache-Control", "no-store");
  res.end(ics(L, row.updated_at));
};
Object.assign(module.exports, { items, ics });
