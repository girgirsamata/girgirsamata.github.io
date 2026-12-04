// Şampiyon Bilmecesi: guess the hidden champion; every guess shows which attributes match.
// Data: data/bilmece.json (Tools/bilmece-verisi.mjs). Daily answer: js/gunluk.js (shared with the counter Worker).
// Günün Bilmecesi counts come from the Worker in Worker/src/index.js.

import { today, msToNextDay, dailyAnswer } from "./gunluk.js";

const API = "https://girgirsamata-api.kiwibase-sso.workers.dev";
const $ = (id) => document.getElementById(id);
const D = window.GSD;
// column keys; their names come from the language (js/dil.js "bil.sutun"), values from data/ or data/en/bilmece.json
const COLS = [[0], [1, "g"], [2, "pos"], [3, "sp"], [4, "res"], [5, "rng"], [6, "reg"], [7, "y"]];
const FLIP_MS = 260;
const PEOPLE = `<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="9" cy="8" r="3.6"/><path d="M2.5 19.5c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6v.5h-13z"/><circle cx="17" cy="9" r="2.8" opacity=".75"/><path d="M15.2 13.7c3.6-.4 6.3 1.8 6.3 5.3v1h-4.4c0-2.6-.7-4.7-1.9-6.3z" opacity=".75"/></svg>`;
const ARROW = `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 3 4 12h5v9h6v-9h5z"/></svg>`;

let L = [], BY = new Map(), DD = "", started = false;
const S = { mode: localStorage.getItem("gs.bil.mode") || "gunluk", counts: {}, solved: null, timer: 0 };
const who = localStorage.getItem("gs.who") || (() => { const v = crypto.randomUUID(); localStorage.setItem("gs.who", v); return v; })();

const champImg = (id) => `https://ddragon.leagueoflegends.com/cdn/${DD}/img/champion/${id}.png`;
const splash = (id) => `https://ddragon.leagueoflegends.com/cdn/img/champion/splash/${id}_0.jpg`;
const norm = (s) => s.toLocaleLowerCase("tr").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9ığüşöç]/g, "");

// ---------------------------------------------------------------- game state
function load() {
  if (S.mode === "gunluk") {
    const d = today();
    let st = JSON.parse(localStorage.getItem("gs.bil.gunluk") || "null");
    if (!st || st.day !== d) st = { day: d, g: [] };
    st.a = dailyAnswer(d, L);
    return st;
  }
  let st = JSON.parse(localStorage.getItem("gs.bil.sonsuz") || "null");
  if (!st || !BY.has(st.a)) st = { a: L[Math.floor(Math.random() * L.length)].id, g: [] };
  return st;
}
let G = null;
const save = () => localStorage.setItem(S.mode === "gunluk" ? "gs.bil.gunluk" : "gs.bil.sonsuz", JSON.stringify(G));
const won = () => G.g.includes(G.a);

// ---------------------------------------------------------------- compare
function cmpSet(a, b) {
  const B = new Set(b);
  if (a.length === b.length && a.every((x) => B.has(x))) return "ok";
  return a.some((x) => B.has(x)) ? "part" : "no";
}
function cell(guess, ans, key) {
  const v = guess[key], w = ans[key];
  if (key === "y") return { cls: v === w ? "ok" : "no", txt: v, dir: v === w ? 0 : w > v ? 1 : -1 };
  if (Array.isArray(v)) return { cls: cmpSet(v, w), txt: v.join(", ") };
  return { cls: v === w ? "ok" : "no", txt: v };
}

// ---------------------------------------------------------------- render
function badge(id) {
  if (S.mode !== "gunluk" || S.counts[id] == null) return "";
  return `<span class="bl-count">${PEOPLE}${S.counts[id].toLocaleString(D.yerel())}</span>`;
}
function rowEl(id, animate) {
  const c = BY.get(id), a = BY.get(G.a);
  const row = document.createElement("div");
  row.className = "bl-row"; row.dataset.id = id;
  const tiles = [`<div class="bl-tile champ ${id === G.a ? "ok" : "no"}" title="${c.n}"><img src="${champImg(id)}" alt="${c.n}" draggable="false">${badge(id)}</div>`];
  for (const [, key] of COLS.slice(1)) {
    const r = cell(c, a, key);
    tiles.push(`<div class="bl-tile ${r.cls}${r.dir ? (r.dir > 0 ? " up" : " down") : ""}">${r.dir ? `<i class="bl-arrow">${ARROW}</i>` : ""}<span>${r.txt}</span></div>`);
  }
  row.innerHTML = tiles.join("");
  if (animate) row.querySelectorAll(".bl-tile").forEach((t, i) => { t.classList.add("flip"); t.style.animationDelay = i * FLIP_MS + "ms"; });
  return row;
}
function renderGrid() {
  const g = $("blgrid");
  const ad = D.t("bil.sutun");
  g.innerHTML = `<div class="bl-row bl-headrow">${COLS.map(([i]) => `<div>${ad[i]}</div>`).join("")}</div>`;
  [...G.g].reverse().forEach((id) => g.appendChild(rowEl(id, false)));
  $("blgridwrap").hidden = !G.g.length;
}
function renderInfo() {
  const el = $("blinfo");
  if (S.mode !== "gunluk" || S.solved == null) { el.innerHTML = ""; return; }
  el.innerHTML = D.t("bil.buldu", { n: S.solved.toLocaleString(D.yerel()) });
}
function countdown() {
  clearInterval(S.timer);
  const el = document.querySelector("#blwin .bl-next b");
  if (!el) return;
  const tick = () => {
    const ms = msToNextDay();
    if (ms <= 0) { clearInterval(S.timer); start(); return; }
    const s = Math.floor(ms / 1000);
    el.textContent = [Math.floor(s / 3600), Math.floor((s % 3600) / 60), s % 60].map((x) => String(x).padStart(2, "0")).join(":");
  };
  tick(); S.timer = setInterval(tick, 1000);
}
function renderWin(animate) {
  const w = $("blwin"), done = won();
  $("blinput").hidden = done; w.hidden = !done;
  if (!done) { clearInterval(S.timer); return; }
  const c = BY.get(G.a);
  w.innerHTML = `<div class="bl-win-bg" style="background-image:url('${splash(c.id)}')"></div>
    <div class="bl-win-in"><img class="bl-win-p" src="${champImg(c.id)}" alt="">
      <div><div class="bl-win-t">${D.t("bil.tebrik")}</div><div class="bl-win-n">${c.n}</div><div class="bl-win-s">${D.t("bil.deneme", { n: G.g.length })}</div></div>
      ${S.mode === "gunluk" ? `<div class="bl-next">${D.t("bil.sonraki")}<b>--:--:--</b></div>` : `<button class="bl-btn" id="blnew">${D.t("bil.yeni")}</button>`}
    </div>`;
  if (animate) { w.classList.remove("in"); void w.offsetWidth; w.classList.add("in"); }
  if (S.mode === "gunluk") countdown();
  else $("blnew").onclick = () => { localStorage.removeItem("gs.bil.sonsuz"); start(); setTimeout(() => $("blq").focus(), 50); };
}

// ---------------------------------------------------------------- input + suggestions
let sel = 0;
function matches() {
  const q = norm($("blq").value);
  if (!q) return [];
  const used = new Set(G.g);
  return L.filter((c) => !used.has(c.id) && c._k.some((k) => k.startsWith(q))).slice(0, 8);
}
function renderList() {
  const m = matches(), ul = $("bllist");
  sel = Math.min(sel, Math.max(0, m.length - 1));
  ul.innerHTML = m.map((c, i) => `<li class="${i === sel ? "on" : ""}" data-id="${c.id}"><img src="${champImg(c.id)}" alt="">${c.n}</li>`).join("");
  ul.hidden = !m.length;
}
function submit(id) {
  if (!id || won() || G.g.includes(id)) return;
  G.g.push(id); save();
  $("blq").value = ""; renderList();
  const g = $("blgrid");
  $("blgridwrap").hidden = false;
  g.insertBefore(rowEl(id, true), g.children[1] || null);
  const correct = id === G.a;
  if (correct) { $("blinput").hidden = true; setTimeout(() => renderWin(true), COLS.length * FLIP_MS + 450); kaydet(); }
  if (S.mode === "gunluk") send(id);
}

// ---------------------------------------------------------------- profil: biten tur girişli hesaba yazılır
// Günlük tur girişsiz bitirildiyse, aynı gün giriş yapılınca da yazılır (sunucu hesap başına günde bir tur sayar).
function kaydet() {
  const H = window.GSH;
  if (!H?.durum.giris) return;
  const tur = S.mode === "gunluk" ? { mod: "gunluk", gun: G.day, tahminler: G.g } : { mod: "sonsuz", hedef: G.a, tahminler: G.g };
  H.bilmeceKaydet(tur).then(() => { if (S.mode === "gunluk") localStorage.setItem("gs.bil.yazildi", `${H.durum.uid}|${G.day}`); }).catch(() => {});
}
addEventListener("gs-hesap", () => {
  const H = window.GSH;
  if (!H?.durum.giris) return;
  let st = null;
  try { st = JSON.parse(localStorage.getItem("gs.bil.gunluk") || "null"); } catch {}
  if (!st || st.day !== today() || !st.a || !st.g?.includes(st.a)) return;
  const k = `${H.durum.uid}|${st.day}`;
  if (localStorage.getItem("gs.bil.yazildi") === k) return;
  H.bilmeceKaydet({ mod: "gunluk", gun: st.day, tahminler: st.g }).then(() => localStorage.setItem("gs.bil.yazildi", k)).catch(() => {});
});
$("blq").addEventListener("input", () => { sel = 0; renderList(); });
$("blq").addEventListener("keydown", (e) => {
  const m = matches();
  if (e.key === "ArrowDown") { sel = Math.min(sel + 1, m.length - 1); renderList(); e.preventDefault(); }
  else if (e.key === "ArrowUp") { sel = Math.max(sel - 1, 0); renderList(); e.preventDefault(); }
  else if (e.key === "Enter") { if (m[sel]) submit(m[sel].id); e.preventDefault(); }
  else if (e.key === "Escape") { $("bllist").hidden = true; }
});
$("bllist").addEventListener("pointerdown", (e) => { const li = e.target.closest("li"); if (li) { e.preventDefault(); submit(li.dataset.id); } });
$("blq").addEventListener("blur", () => setTimeout(() => ($("bllist").hidden = true), 120));
$("blq").addEventListener("focus", renderList);

// ---------------------------------------------------------------- counters (Günün Bilmecesi)
function setBadge(id) {
  const t = document.querySelector(`.bl-row[data-id="${id}"] .champ`);
  if (!t) return;
  t.querySelector(".bl-count")?.remove();
  t.insertAdjacentHTML("beforeend", badge(id));
}
async function fetchStats() {
  const day = G.day;
  try {
    const r = await fetch(`${API}/bilmece?day=${day}`);
    if (!r.ok) return;
    const j = await r.json();
    if (S.mode !== "gunluk" || G.day !== day) return;
    S.counts = j.counts || {}; S.solved = j.solved;
    G.g.forEach(setBadge); renderInfo();
  } catch { /* counters are extra; the game works without them */ }
}
async function send(id) {
  const day = G.day;
  try {
    const r = await fetch(`${API}/bilmece`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ day, champ: id, who }) });
    if (!r.ok) return;
    const j = await r.json();
    if (S.mode !== "gunluk" || G.day !== day) return;
    S.counts[id] = j.count; S.solved = j.solved;
    setTimeout(() => setBadge(id), 200); renderInfo();
  } catch { /* offline: no counter */ }
}

// ---------------------------------------------------------------- mode + start
function renderMode() {
  document.querySelectorAll("#blmode button").forEach((b) => b.classList.toggle("on", b.dataset.m === S.mode));
}
$("blmode").addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b || b.dataset.m === S.mode) return;
  S.mode = b.dataset.m; localStorage.setItem("gs.bil.mode", S.mode);
  start();
});
function start() {
  G = load(); save();
  S.counts = {}; S.solved = null;
  renderMode(); renderInfo(); renderGrid(); renderWin(false);
  $("blq").value = ""; $("bllist").hidden = true;
  if (S.mode === "gunluk") fetchStats();
}

// the champion list in the page's language (names and column values); answers and guesses are kept by champion id
async function veriYukle() {
  const stamp = document.querySelector('script[src*="app.js"]').src.split("?")[1] || "";
  const [list, meta] = await Promise.all([fetch(`data/${D.veri("bilmece.json")}?${stamp}`).then((r) => r.json()), fetch(`data/meta.json?${stamp}`).then((r) => r.json())]);
  L = list; DD = meta.dd; BY = new Map();
  for (const c of L) { c._k = [norm(c.n), ...c.n.split(/[\s'.&]+/).map(norm)].filter(Boolean); BY.set(c.id, c); }
}
async function init() {
  if (started) return;
  started = true;
  await veriYukle();
  start();
}
addEventListener("gs-dil", async () => {
  if (!started) return;
  await veriYukle();
  renderInfo(); renderGrid(); renderWin(false);
  if (!$("bllist").hidden) renderList();
});
const onRoute = () => { if (location.hash === "#bilmece") init(); };
addEventListener("hashchange", onRoute);
onRoute();
