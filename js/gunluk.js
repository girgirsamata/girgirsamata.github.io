// Günün Bilmecesi: which champion is the answer on a given day. Used by the page (js/bilmece.js) and by the counter
// Worker (Worker/src/index.js), so both always agree.
// Day = calendar date in Türkiye (UTC+3 all year). Starting at EPOCH, each day's answer is the champion whose hash with
// the date is smallest, among champions that are in the game list by that day (field "s") and were not the answer in the
// previous 30 days. A champion added later gets an "s" from the next day on, so past days and today never change.

export const EPOCH = "2026-12-01";
export const DAY_OFFSET_MS = 3 * 3600 * 1000;
export const today = (now = Date.now()) => new Date(now + DAY_OFFSET_MS).toISOString().slice(0, 10);
export const shiftDay = (day, k) => new Date(Date.parse(day + "T00:00:00Z") + k * 86400000).toISOString().slice(0, 10);
// ms until the next day starts in Türkiye
export const msToNextDay = (now = Date.now()) => Date.parse(shiftDay(today(now), 1) + "T00:00:00Z") - DAY_OFFSET_MS - now;

function h32(s) {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16;
  return h >>> 0;
}

const memo = new WeakMap(); // list → answers by day, in order from EPOCH
// list: [{ id, s }] (s = first day the champion can be the answer)
export function dailyAnswer(day, list) {
  if (day < EPOCH) day = EPOCH;
  let chain = memo.get(list);
  if (!chain) { chain = []; memo.set(list, chain); }
  let d = shiftDay(EPOCH, chain.length);
  while (d <= day) {
    const recent = new Set(chain.slice(-30));
    let best = Infinity, win = null;
    for (const c of list) {
      if ((c.s || EPOCH) > d || recent.has(c.id)) continue;
      const v = h32(d + "|" + c.id);
      if (v < best || (v === best && c.id < win)) { best = v; win = c.id; }
    }
    chain.push(win);
    d = shiftDay(d, 1);
  }
  return chain[Math.round((Date.parse(day) - Date.parse(EPOCH)) / 86400000)];
}
