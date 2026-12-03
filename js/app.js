// GırgırŞamata: champion → augment → best items.
// Data comes from data/*.json (built by Tools/veri-guncelle.mjs). Efficiency numbers below are placeholders until the
// real calculation is written (see score()).

(() => {
  const $ = (id) => document.getElementById(id);
  const RAR = { silver: "Gümüş", gold: "Altın", prism: "Prizmatik" };
  const RAR_ORDER = { prism: 0, gold: 1, silver: 2 };
  const TIERS = [["A", 85], ["B", 70], ["C", 55], ["D", 40], ["F", -1]];

  let A = [], I = [], C = [], M = {}, ITEM = new Map(), AUG = new Map();
  const S = { champ: localStorage.getItem("gs.champ") || "Teemo", tab: "verim", cq: "", aq: "", rar: "all", sort: "eff", open: null };

  // ---------------------------------------------------------------- placeholder scores
  const hash = (s) => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return ((h >>> 0) % 10000) / 10000; };
  const memo = new Map();
  function top8(aug, champ) {
    const key = aug.id + "|" + (champ || "");
    if (memo.has(key)) return memo.get(key);
    const list = I.map((it) => {
      const base = hash(aug.id + ":" + it.id);
      const fit = champ ? 0.55 + 0.45 * hash(champ + "|" + it.id) : 1;
      return { it, p: Math.round(28 + 70 * Math.pow(base * fit, 0.7) * (0.6 + 0.4 * hash("a" + aug.id))) };
    }).sort((a, b) => b.p - a.p).slice(0, 8);
    memo.set(key, list);
    return list;
  }
  const augScore = (aug, champ) => Math.round(25 + 73 * Math.pow(hash(champ + "#" + aug.id), 0.8));

  // ---------------------------------------------------------------- game text → HTML
  function game(s) {
    if (!s) return "";
    return String(s)
      .replace(/<\/?([a-zA-Z]+)([^>]*)>/g, (m, tag, attrs) => {
        const t = tag.toLowerCase();
        if (t === "br") return m[1] === "/" ? "" : "<br>";
        if (m[1] === "/") return "</span>";
        if (t === "font") { const c = /color=['"]?(#[0-9a-fA-F]{6})/.exec(attrs); return `<span style="color:${c ? c[1] : "inherit"}">`; }
        return `<span class="g-${t}">`;
      })
      .replace(/%i:([A-Za-z0-9_]+)%/g, (m, n) => { const f = M.icons[n.toLowerCase()]; return f ? `<img class="ti" src="img/ti/${f}" alt="">` : ""; })
      .replace(/(<br>\s*)+$/, "");
  }
  const plain = (s) => String(s || "").replace(/<br>/g, " ").replace(/<[^>]+>/g, "").replace(/%i:[^%]+%/g, "").replace(/\s+/g, " ").trim();

  // ---------------------------------------------------------------- images
  const DD = () => `https://ddragon.leagueoflegends.com/cdn/${M.dd}/img`;
  const champImg = (id) => `${DD()}/champion/${id}.png`;
  const itemImg = (id) => `${DD()}/item/${id}.png`;
  function img(src, label, cls) {
    const el = document.createElement("img");
    el.className = cls || ""; el.alt = ""; el.draggable = false; el.loading = "lazy"; el.src = src;
    el.onerror = () => { const f = document.createElement("div"); f.className = (cls || "") + " fallback"; f.textContent = (label || "?").slice(0, 2); el.replaceWith(f); };
    return el;
  }
  const augIcon = (a, cls) => `<span class="aicon ${cls || ""}" data-r="${a.r}">${a.i ? `<img src="img/augments/${a.i}" alt="" draggable="false" loading="lazy">` : ""}</span>`;
  const champ = () => C.find((c) => c.id === S.champ) || C[0];

  // ---------------------------------------------------------------- tooltip (LoL style)
  const tip = $("tip");
  let tipFor = null;
  function itemTipHTML(it) {
    const tt = (champ().rng === 2 && it.ttR) || it.tt;
    const pick = (tag) => { const m = new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`).exec(tt); return m ? m[1] : ""; };
    const main = pick("mainText");
    const secs = [...main.matchAll(/<section>([\s\S]*?)<\/section>/g)].map((m) => m[1]).filter((x) => plain(x));
    const body = (secs.length ? secs : [main]).map((x) => `<div class="ltt-sec">${game(x)}</div>`).join("");
    const sub = pick("subtitleLeft"), subR = pick("subtitleRight");
    return `<div class="ltt-head"><img class="ico" src="${itemImg(it.id)}" alt="">
      <div><div class="ltt-name">${game(pick("titleLeft")) || it.n}</div>${plain(sub) ? `<div class="ltt-sub">${game(sub)}</div>` : ""}${plain(subR) ? `<div class="ltt-sub">${game(subR)}</div>` : ""}</div>
      <div class="ltt-gold">${game(pick("titleRight"))}</div></div><div class="ltt-body">${body}</div>`;
  }
  function augTipHTML(a) {
    return `<div class="ltt-head">${augIcon(a)}<div><div class="ltt-name">${a.n}</div><div class="ltt-sub" style="color:var(--t-${a.r})">${RAR[a.r]}</div></div><div></div></div>
      <div class="ltt-body"><div class="ltt-sec">${game(a.t || a.d)}</div></div>`;
  }
  function showTip(el) {
    const kind = el.dataset.tip, id = el.dataset.id;
    const html = kind === "item" ? (ITEM.has(+id) && itemTipHTML(ITEM.get(+id))) : (AUG.has(id) && augTipHTML(AUG.get(id)));
    if (!html) return;
    tipFor = el;
    tip.innerHTML = html;
    const r = el.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight, pad = 10;
    let x = r.right + pad;
    if (x + w > innerWidth - 8) x = r.left - w - pad;
    if (x < 8) x = Math.min(Math.max(8, r.left), innerWidth - w - 8);
    let y = r.top;
    if (x === r.right + pad || x === r.left - w - pad) y = Math.min(Math.max(8, r.top), innerHeight - h - 8);
    else y = r.bottom + pad + h > innerHeight ? r.top - h - pad : r.bottom + pad;
    tip.style.left = x + "px"; tip.style.top = y + "px";
    tip.classList.add("show");
  }
  function hideTip() { tipFor = null; tip.classList.remove("show"); }
  document.addEventListener("pointerover", (e) => {
    if (e.pointerType === "touch") return;
    const el = e.target.closest("[data-tip]");
    if (el === tipFor) return;
    if (!el || document.querySelector(".track.drag")) return hideTip();
    showTip(el);
  });
  document.addEventListener("scroll", hideTip, { passive: true, capture: true });

  // ---------------------------------------------------------------- champion
  function renderHero(animate) {
    const c = champ();
    const p = $("portrait"); p.innerHTML = ""; p.appendChild(img(champImg(c.id), c.n));
    $("cname").textContent = c.n;
    $("croles").innerHTML = c.roles.map((r) => `<span class="tag">${r}</span>`).join("");
    const sp = $("splash");
    const url = `https://ddragon.leagueoflegends.com/cdn/img/champion/splash/${c.id}_0.jpg`;
    if (animate) {
      sp.classList.add("swap");
      const pre = new Image();
      const done = () => setTimeout(() => { sp.style.backgroundImage = `url("${url}")`; requestAnimationFrame(() => sp.classList.remove("swap")); }, 200);
      pre.onload = done; pre.onerror = done; pre.src = url;
      [$("cname"), $("portrait"), $("croles")].forEach((el) => { el.classList.remove("enter"); void el.offsetWidth; el.classList.add("enter"); });
    } else sp.style.backgroundImage = `url("${url}")`;
  }
  function renderStrip() {
    const q = S.cq.toLocaleLowerCase("tr");
    const st = $("strip"); st.innerHTML = "";
    C.filter((c) => c.n.toLocaleLowerCase("tr").includes(q)).forEach((c, i) => {
      const b = document.createElement("button");
      b.className = "ch" + (c.id === S.champ ? " on" : "") + (i < 24 ? " enter" : "");
      b.style.setProperty("--i", i); b.title = c.n;
      b.appendChild(img(champImg(c.id), c.n));
      b.onclick = () => pickChamp(c.id, b);
      st.appendChild(b);
    });
    const on = st.querySelector(".ch.on");
    if (on) st.scrollLeft = on.offsetLeft - st.clientWidth / 2 + 25;
  }
  function pickChamp(id, btn) {
    if (S.champ === id) return;
    S.champ = id; localStorage.setItem("gs.champ", id);
    $("strip").querySelectorAll(".ch").forEach((x) => x.classList.toggle("on", x === btn));
    renderHero(true);
    if (S.tab === "tier") renderTiers(); else refreshOpenRows();
  }
  $("cq").addEventListener("input", (e) => { S.cq = e.target.value; renderStrip(); });
  $("strip").addEventListener("wheel", (e) => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { e.preventDefault(); $("strip").scrollLeft += e.deltaY; } }, { passive: false });

  // ---------------------------------------------------------------- tabs
  function moveInk() {
    const on = document.querySelector(".tab.on"), ink = $("tabink");
    ink.style.left = on.offsetLeft + "px"; ink.style.width = on.offsetWidth + "px";
  }
  $("tabs").addEventListener("click", (e) => {
    const b = e.target.closest(".tab"); if (!b || b.dataset.tab === S.tab) return;
    setTab(b.dataset.tab);
  });
  function setTab(t) {
    S.tab = t;
    document.querySelectorAll(".tab").forEach((x) => x.classList.toggle("on", x.dataset.tab === t));
    document.querySelectorAll(".pane").forEach((x) => x.classList.toggle("on", x.id === "pane-" + t));
    document.querySelector(".toolbar").classList.toggle("tiermode", t === "tier");
    moveInk();
    if (t === "tier") renderTiers(); else renderAugs();
  }
  addEventListener("resize", moveInk);

  // ---------------------------------------------------------------- filters
  function renderChips() {
    const opts = [["all", "Tümü"], ["silver", "Gümüş"], ["gold", "Altın"], ["prism", "Prizmatik"]];
    $("chips").innerHTML = opts.map(([k, n]) => `<button class="chip ${S.rar === k ? "on" : ""}" data-r="${k}">${k !== "all" ? `<span class="dot" style="background:var(--r-${k})"></span>` : ""}${n}</button>`).join("");
  }
  const rerender = () => (S.tab === "tier" ? renderTiers() : renderAugs());
  $("chips").addEventListener("click", (e) => { const b = e.target.closest(".chip"); if (!b) return; S.rar = b.dataset.r; renderChips(); rerender(); });
  $("aq").addEventListener("input", (e) => { S.aq = e.target.value; rerender(); });
  $("sort").addEventListener("change", (e) => { S.sort = e.target.value; renderAugs(); });
  function filtered() {
    const q = S.aq.toLocaleLowerCase("tr");
    return A.filter((a) => (S.rar === "all" || a.r === S.rar) && (!q || a._q.includes(q)));
  }

  // ---------------------------------------------------------------- augment list
  const CHEV = `<svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>`;
  const ARROW = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="${d < 0 ? "m15 18-6-6 6-6" : "m9 18 6-6-6-6"}"/></svg>`;

  function itemCard(x, i) {
    const el = document.createElement("div");
    el.className = "item"; el.dataset.tip = "item"; el.dataset.id = x.it.id;
    el.appendChild(img(itemImg(x.it.id), x.it.n, "ico"));
    el.insertAdjacentHTML("beforeend", `<span class="rank">#${i + 1}</span><div class="iname">${x.it.n}</div><div class="eff" style="--p:${x.p}"><span class="eff-num">%${x.p}</span></div><div class="bar eff" style="--p:${x.p}"><i></i></div>`);
    return el;
  }
  function rowEl(title, list, c) {
    const row = document.createElement("div"); row.className = "row";
    row.innerHTML = `<div class="rhead"><h3></h3><div class="arrows"><button class="arrow" data-dir="-1">${ARROW(-1)}</button><button class="arrow" data-dir="1">${ARROW(1)}</button></div></div><div class="track"></div>`;
    const h = row.querySelector("h3");
    if (c) h.appendChild(img(champImg(c.id), c.n));
    h.appendChild(document.createTextNode(title));
    const tr = row.querySelector(".track");
    list.forEach((x, i) => tr.appendChild(itemCard(x, i)));
    wireTrack(tr, row.querySelectorAll(".arrow"));
    return row;
  }
  function fillBody(li, a) {
    const inner = li.querySelector(".ainner"); inner.innerHTML = "";
    inner.insertAdjacentHTML("beforeend", `<div class="afull" data-r="${a.r}">${game(a.t || a.d)}</div>`);
    const c = champ();
    inner.appendChild(rowEl("En verimli eşyalar", top8(a)));
    inner.appendChild(rowEl(`${c.n} için en verimli`, top8(a, c.id), c));
  }
  function refreshOpenRows() {
    const li = document.querySelector(".aug.open"); if (!li) return;
    const a = AUG.get(li.dataset.id);
    li.classList.remove("open");
    setTimeout(() => { fillBody(li, a); void li.offsetWidth; li.classList.add("open"); }, 300);
  }
  function renderAugs() {
    let list = filtered();
    if (S.sort === "eff") list.sort((a, b) => top8(b)[0].p - top8(a)[0].p || a.n.localeCompare(b.n, "tr"));
    if (S.sort === "name") list.sort((a, b) => a.n.localeCompare(b.n, "tr"));
    if (S.sort === "rar") list.sort((a, b) => RAR_ORDER[a.r] - RAR_ORDER[b.r] || a.n.localeCompare(b.n, "tr"));
    const ul = $("augs"); ul.innerHTML = "";
    const frag = document.createDocumentFragment();
    list.forEach((a, i) => {
      const t = top8(a);
      const li = document.createElement("li");
      li.className = "aug" + (i < 18 ? " enter" : ""); li.dataset.r = a.r; li.dataset.id = a.id; li.style.setProperty("--i", i);
      li.innerHTML = `<button class="ahead" type="button">
          ${augIcon(a)}
          <span style="min-width:0"><span class="atitle"><span class="aname">${a.n}</span><span class="rtag">${RAR[a.r]}</span></span><div class="adesc">${a._short}</div></span>
          <span class="peek"></span>${CHEV}
        </button><div class="abody"><div><div class="ainner"></div></div></div>`;
      const peek = li.querySelector(".peek");
      t.slice(0, 3).forEach((x) => { const im = img(itemImg(x.it.id), x.it.n, "ico"); im.dataset.tip = "item"; im.dataset.id = x.it.id; peek.appendChild(im); });
      peek.insertAdjacentHTML("beforeend", `<b>%${t[0].p}</b>`);
      li.querySelector(".ahead").onclick = () => toggle(li, a);
      frag.appendChild(li);
      if (S.open === a.id) { fillBody(li, a); requestAnimationFrame(() => li.classList.add("open")); }
    });
    ul.appendChild(frag);
  }
  function toggle(li, a) {
    const was = li.classList.contains("open");
    document.querySelectorAll(".aug.open").forEach((x) => x.classList.remove("open"));
    if (was) { S.open = null; return; }
    S.open = a.id; fillBody(li, a);
    void li.offsetWidth; li.classList.add("open");
    setTimeout(() => { const r = li.getBoundingClientRect(); if (r.bottom > innerHeight - 30) scrollBy({ top: Math.min(r.top - 90, r.bottom - innerHeight + 40), behavior: "smooth" }); }, 480);
  }

  // ---------------------------------------------------------------- tier list
  function renderTiers() {
    const c = champ();
    const rows = TIERS.map(([t]) => ({ t, list: [] }));
    for (const a of filtered()) {
      const p = augScore(a, c.id);
      rows[TIERS.findIndex(([, min]) => p >= min)].list.push({ a, p });
    }
    $("tiers").innerHTML = rows.map(({ t, list }, ri) => `
      <div class="tier enter" data-t="${t}" style="--i:${ri}">
        <div class="tier-label">${t}</div>
        <div class="tier-items">${list.sort((x, y) => y.p - x.p).map(({ a, p }) => `<button class="ta" data-tip="aug" data-id="${a.id}">${augIcon(a)}<b>%${p}</b></button>`).join("") || '<span class="tier-empty"></span>'}</div>
      </div>`).join("");
  }
  $("tiers").addEventListener("click", (e) => {
    const b = e.target.closest(".ta"); if (!b) return;
    hideTip();
    S.open = b.dataset.id;
    setTab("verim");
    requestAnimationFrame(() => {
      const li = document.querySelector(`.aug[data-id="${CSS.escape(S.open)}"]`);
      if (li) setTimeout(() => li.scrollIntoView({ behavior: "smooth", block: "start" }), 120);
    });
  });

  // ---------------------------------------------------------------- item rows: swipe, drag, arrows
  function wireTrack(tr, arrows) {
    const cardW = () => { const c = tr.querySelector(".item"); return c ? c.offsetWidth + 12 : 200; };
    const upd = () => { arrows[0].disabled = tr.scrollLeft < 4; arrows[1].disabled = tr.scrollLeft + tr.clientWidth >= tr.scrollWidth - 4; };
    arrows.forEach((b) => (b.onclick = () => tr.scrollBy({ left: cardW() * 2 * Number(b.dataset.dir) })));
    tr.addEventListener("scroll", upd, { passive: true });
    requestAnimationFrame(upd);
    let down = false, x0 = 0, s0 = 0, moved = false;
    tr.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse") return; down = true; moved = false; x0 = e.clientX; s0 = tr.scrollLeft; });
    addEventListener("pointermove", (e) => {
      if (!down) return;
      const dx = e.clientX - x0;
      if (!moved && Math.abs(dx) > 4) { moved = true; tr.classList.add("drag"); hideTip(); }
      if (moved) tr.scrollLeft = s0 - dx;
    });
    addEventListener("pointerup", () => {
      if (!down) return; down = false; if (!moved) return;
      const w = cardW(), target = Math.round(tr.scrollLeft / w) * w;
      tr.classList.remove("drag"); tr.scrollTo({ left: target });
    });
  }

  // ---------------------------------------------------------------- pages
  function route() {
    const page = location.hash === "#mini" ? "mini" : "bulucu";
    document.querySelectorAll(".nav a").forEach((a) => a.classList.toggle("on", a.dataset.page === page));
    document.querySelectorAll(".page").forEach((p) => {
      const on = p.id === "page-" + page;
      if (on && p.hidden) { p.hidden = false; p.style.animation = "none"; void p.offsetWidth; p.style.animation = ""; }
      else if (!on) p.hidden = true;
    });
    if (page === "bulucu") moveInk();
  }
  addEventListener("hashchange", route);

  // ---------------------------------------------------------------- start
  const stamp = document.querySelector('script[src*="app.js"]').src.split("?")[1] || "";
  const load = (f) => fetch(`data/${f}?${stamp}`).then((r) => r.json());
  Promise.all([load("augments.json"), load("items.json"), load("champions.json"), load("meta.json")]).then(([a, i, c, m]) => {
    A = a; I = i; C = c; M = m;
    for (const x of A) { x._short = game(x.d).replace(/<br>/g, " "); x._q = (x.n + " " + plain(x.d)).toLocaleLowerCase("tr"); AUG.set(x.id, x); }
    for (const x of I) ITEM.set(x.id, x);
    if (!C.some((x) => x.id === S.champ)) S.champ = C[0].id;
    renderHero(false); renderStrip(); renderChips(); renderAugs(); route();
    document.fonts.ready.then(moveInk);
  });
})();
