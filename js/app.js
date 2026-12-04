// GırgırŞamata: champion → augment → best items.
// Data comes from data/*.json (Tools/veri-guncelle.mjs). Efficiency comes from data/verim.json and, for the selected
// champion, data/verim-sampiyon/<id>.json (Tools/verim-hesapla.mjs): only augments whose effect depends on item stats are
// listed, ranked by what they give the selected champion through the items that suit it.

(() => {
  const $ = (id) => document.getElementById(id);
  const RAR = { silver: "Gümüş", gold: "Altın", prism: "Prizmatik" };
  const RAR_ORDER = { prism: 0, gold: 1, silver: 2 };
  const TIERS = ["S+", "S", "A", "B", "C", "D", "?", "???"];
  // the desktop app reads data and images from its own synced copy (window.GS_KAYNAK); the site uses relative paths
  const KAYNAK = window.GS_KAYNAK || "";
  let veriVer = 0;
  const vq = () => (KAYNAK && veriVer ? `?v=${veriVer}` : "");

  let A = [], I = [], C = [], M = {}, ITEM = new Map(), AUG = new Map();
  const S = { champ: localStorage.getItem("gs.champ") || "Teemo", tab: "verim", cq: "", aq: "", rar: "all", sort: "eff", open: null };

  // ---------------------------------------------------------------- efficiency (data/verim.json)
  let VERIM = {}, CV = null, TIER = null, CT = null;
  const top8 = (aug) => VERIM[aug.id] || [];
  // the selected champion's list; the general one only while the champion's file is missing
  const best = (aug) => (CV ? CV.aug[aug.id] || [] : top8(aug));
  let cvToken = 0;
  function loadChampData(id) {
    const t = ++cvToken;
    return Promise.all([
      load(`verim-sampiyon/${id}.json`).catch(() => null),
      load(`tier-sampiyon/${id}.json`).catch(() => null),
    ]).then(([v, tr]) => { if (t === cvToken) { CV = v; CT = tr; } });
  }
  const STAT_TR = {
    ad: ["Saldırı Gücü"], ap: ["Yetenek Gücü"], as: ["Saldırı Hızı", true], hp: ["Can"], armor: ["Zırh"], mr: ["Büyü Direnci"],
    crit: ["Kritik Vuruş İhtimali", true], ah: ["Yetenek Hızı"], lethality: ["Zırh Deşme"], hsp: ["İyileştirme ve Kalkan Gücü", true],
    mana: ["Mana"], ms: ["Hareket Hızı"], msp: ["Hareket Hızı", true], critdmg: ["Kritik Vuruş Hasarı", true], mpen: ["Büyü Nüfuzu"],
    arpen: ["Zırh Delme", true], mpenp: ["Büyü Nüfuzu", true], ls: ["Can Çalma", true], omni: ["Mutlak Sömürü", true],
    onhit: ["İsabet Etkileri", true],
    dmg_onhit: ["İsabet Hasarı"], dmg_sb: ["Büyülükılıç Hasarı"], dmg_bee: ["Kovan Hasarı"], dmg_cone: ["Alan Hasarı"],
    dmg_crit: ["Kritik Pasif Hasarı"], heal_sb: ["Büyülükılıç İyileştirmesi"],
  };
  const num = (v) => String(Math.round(Math.abs(v) * 10) / 10).replace(".", ",");
  const gainHTML = (g, dmg) => Object.entries(g).sort((a, b) => b[1] - a[1]).map(([k, v]) => {
    const [label, pct] = STAT_TR[k] || [k];
    if (dmg) return `<div class="gain">${label}</div>`;
    return `<div class="${v < 0 ? "loss" : "gain"}">${v < 0 ? "−" : "+"}${pct ? "%" : ""}${num(v)} ${label}</div>`;
  }).join("");
  const pTxt = (p) => (p < 0 ? "−%" : p > 0 ? "+%" : "%") + String(Math.abs(p)).replace(".", ",");
  const pHTML = (p) => `${pTxt(p)}${M.icons?.goldcoins ? `<img class="gold-ico" src="${KAYNAK}img/ti/${M.icons.goldcoins}${vq()}" alt="">` : ""}`;

  // ---------------------------------------------------------------- slogan under the logo: another one every 25–60 s
  {
    const POOL = ["Sonsuz Eğlence...", "BİTİRMEYİN EĞLENEK", "bitiren top", "Eğlencenin Merkezi", "ashe çaresiz mutsuz", "5 preyiz kankam ses gel", "by ufuk teyze"];
    const el = document.querySelector(".brand small");
    const STEP = 22, OUT = 340, IN = 560;
    const letters = (s, cls) => [...s].map((c, i) => `<i class="${cls}" style="--d:${i * STEP}ms" aria-hidden="true">${c}</i>`).join("");
    const later = () => setTimeout(swap, 25000 + Math.random() * 35000);
    function swap() {
      if (document.hidden) { document.addEventListener("visibilitychange", () => setTimeout(swap, 1500), { once: true }); return; }
      const cur = el.textContent;
      let s;
      do s = POOL[Math.floor(Math.random() * POOL.length)]; while (s === cur);
      el.innerHTML = letters(cur, "out");
      setTimeout(() => {
        el.innerHTML = letters(s, "in");
        setTimeout(() => { el.textContent = s; later(); }, IN + s.length * STEP);
      }, OUT + cur.length * STEP);
    }
    if (el) later();
  }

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
      .replace(/%i:([A-Za-z0-9_]+)%/g, (m, n) => { const f = M.icons[n.toLowerCase()]; return f ? `<img class="ti" src="${KAYNAK}img/ti/${f}${vq()}" alt="">` : ""; })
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
  const augIcon = (a, cls) => `<span class="aicon ${cls || ""}" data-r="${a.r}">${a.i ? `<img src="${KAYNAK}img/augments/${a.i}${vq()}" alt="" draggable="false" loading="lazy">` : ""}</span>`;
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
    loadChampData(id).then(() => { if (S.champ === id) renderAugs(); });
  }
  $("cq").addEventListener("input", (e) => { S.cq = e.target.value; renderStrip(); });
  $("strip").addEventListener("wheel", (e) => {
    const st = $("strip");
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX) && st.scrollWidth > st.clientWidth) { e.preventDefault(); st.scrollLeft += e.deltaY; }
  }, { passive: false });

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
    renderAugs();
  }
  addEventListener("resize", moveInk);

  // ---------------------------------------------------------------- filters
  function renderChips() {
    const opts = [["all", "Tümü"], ["silver", "Gümüş"], ["gold", "Altın"], ["prism", "Prizmatik"]];
    $("chips").innerHTML = opts.map(([k, n]) => `<button class="chip ${S.rar === k ? "on" : ""}" data-r="${k}">${k !== "all" ? `<span class="dot" style="background:var(--r-${k})"></span>` : ""}${n}</button>`).join("");
  }
  const rerender = () => renderAugs();
  $("chips").addEventListener("click", (e) => { const b = e.target.closest(".chip"); if (!b) return; S.rar = b.dataset.r; renderChips(); rerender(); });
  $("aq").addEventListener("input", (e) => { S.aq = e.target.value; rerender(); });
  $("sort").addEventListener("change", (e) => { S.sort = e.target.value; renderAugs(); });
  function filtered() {
    const q = S.aq.toLocaleLowerCase("tr");
    return A.filter((a) => best(a).length && (S.rar === "all" || a.r === S.rar) && (!q || a._q.includes(q)));
  }

  // ---------------------------------------------------------------- augment list
  const CHEV = `<svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>`;
  const ARROW = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="${d < 0 ? "m15 18-6-6 6-6" : "m9 18 6-6-6-6"}"/></svg>`;

  function itemCard(x, i, maxP) {
    const it = ITEM.get(x.id);
    const el = document.createElement("div");
    el.className = "item"; el.dataset.tip = "item"; el.dataset.id = x.id;
    el.appendChild(img(itemImg(x.id), it.n, "ico"));
    const dmg = x.u === "dmg";
    const w = maxP > 0 ? Math.round(Math.max(0, Math.min(100, (x.p / maxP) * 100)) * 10) / 10 : 0;
    el.insertAdjacentHTML("beforeend", `<span class="rank">#${i + 1}</span><div class="iname">${it.n}</div>${dmg ? "" : `<div class="eff" style="--p:${w}"><span class="eff-num">${pHTML(x.p)}</span></div>`}<div class="bar eff" style="--p:${w}"><i></i></div><div class="gains">${gainHTML(x.g, dmg)}</div>`);
    return el;
  }
  function rowEl(title, list, c) {
    const row = document.createElement("div"); row.className = "row";
    row.innerHTML = `<div class="rhead"><h3></h3><div class="arrows"><button class="arrow" data-dir="-1">${ARROW(-1)}</button><button class="arrow" data-dir="1">${ARROW(1)}</button></div></div><div class="track"></div>`;
    const h = row.querySelector("h3");
    if (c) h.appendChild(img(champImg(c.id), c.n));
    h.appendChild(document.createTextNode(title));
    const tr = row.querySelector(".track");
    const maxP = Math.max(...list.map((y) => y.p), 0);
    list.forEach((x, i) => tr.appendChild(itemCard(x, i, maxP)));
    wireTrack(tr, row.querySelectorAll(".arrow"));
    return row;
  }
  function fillBody(li, a) {
    const inner = li.querySelector(".ainner"); inner.innerHTML = "";
    inner.insertAdjacentHTML("beforeend", `<div class="afull" data-r="${a.r}">${game(a.t || a.d)}</div>`);
    const c = champ(), own = best(a);
    if (CV) inner.appendChild(rowEl(`${c.n} için en verimli eşyalar`, own, c));
    if (top8(a).length) inner.appendChild(rowEl(CV ? "Genel en verimli eşyalar" : "En verimli eşyalar", top8(a)));
  }
  function renderAugs() {
    if (S.tab === "tier") return renderTier();
    let list = filtered();
    if (S.sort === "eff") list.sort((a, b) => {
      const ba = best(a)[0], bb = best(b)[0];
      const da = ba.u === "dmg" ? 1 : 0, db = bb.u === "dmg" ? 1 : 0;
      return da - db || bb.p - ba.p || a.n.localeCompare(b.n, "tr");
    });
    if (S.sort === "name") list.sort((a, b) => a.n.localeCompare(b.n, "tr"));
    if (S.sort === "rar") list.sort((a, b) => RAR_ORDER[a.r] - RAR_ORDER[b.r] || a.n.localeCompare(b.n, "tr"));
    const ul = $("augs"); ul.innerHTML = "";
    const frag = document.createDocumentFragment();
    list.forEach((a, i) => {
      const t = best(a);
      const li = document.createElement("li");
      li.className = "aug" + (i < 18 ? " enter" : ""); li.dataset.r = a.r; li.dataset.id = a.id; li.style.setProperty("--i", i);
      li.innerHTML = `<button class="ahead" type="button">
          ${augIcon(a)}
          <span style="min-width:0"><span class="atitle"><span class="aname">${a.n}</span><span class="rtag">${RAR[a.r]}</span></span><div class="adesc">${a._short}</div></span>
          <span class="peek"></span>${CHEV}
        </button><div class="abody"><div><div class="ainner"></div></div></div>`;
      const peek = li.querySelector(".peek");
      t.slice(0, 3).forEach((x) => { const im = img(itemImg(x.id), ITEM.get(x.id).n, "ico"); im.dataset.tip = "item"; im.dataset.id = x.id; peek.appendChild(im); });
      peek.insertAdjacentHTML("beforeend", `<b>${t[0].u === "dmg" ? "" : pHTML(t[0].p)}</b>`);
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
    // the page scrolls on the site; in the desktop app the list has its own scroll area ([data-kaydir])
    setTimeout(() => {
      const sc = li.closest("[data-kaydir]"), box = sc ? sc.getBoundingClientRect() : { top: 0, bottom: innerHeight };
      const r = li.getBoundingClientRect(), gap = sc ? 16 : 90;
      if (r.bottom > box.bottom - 30) (sc || window).scrollBy({ top: Math.min(r.top - box.top - gap, r.bottom - box.bottom + 40), behavior: "smooth" });
    }, 480);
  }

  // ---------------------------------------------------------------- tier list (data/tier.json & data/tier-sampiyon/<id>.json: Tools/tier-verisi.mjs)
  function renderTier() {
    const box = $("tiers"); box.innerHTML = "";
    const TM = CT?.t || TIER?.t;
    if (!TM) return;
    const q = S.aq.toLocaleLowerCase("tr");
    const groups = new Map(TIERS.map((t) => [t, []]));
    for (const a of A) {
      if ((S.rar !== "all" && a.r !== S.rar) || (q && !a._q.includes(q))) continue;
      (groups.get(TM[a.id]?.t) || groups.get("?")).push(a);
    }
    let n = 0;
    for (const [t, list] of groups) {
      if (!list.length) continue;
      list.sort((x, y) => (TM[y.id]?.s ?? 0) - (TM[x.id]?.s ?? 0) || x.n.localeCompare(y.n, "tr"));
      const row = document.createElement("div");
      row.className = "trow enter"; row.dataset.t = t; row.style.setProperty("--i", n++);
      row.innerHTML = `<div class="tlabel"><span>${t}</span></div><div class="tgrid"></div>`;
      const grid = row.querySelector(".tgrid");
      for (const a of list) {
        const b = document.createElement("button");
        const own = best(a);
        b.type = "button"; b.className = "ttile"; b.dataset.tip = "aug"; b.dataset.id = a.id; b.dataset.r = a.r;
        b.innerHTML = `${augIcon(a)}<span class="tname">${a.n}</span>`;
        b.onclick = () => (own.length ? openVerim(a.id) : showTip(b));
        grid.appendChild(b);
      }
      box.appendChild(row);
    }
    $("tsrc").innerHTML = (TIER?.kaynak || []).map((k) => `<a href="${k.url}" target="_blank" rel="noopener">${k.ad}</a>`).join(" · ");
  }
  function openVerim(id) {
    hideTip();
    S.open = id; setTab("verim");
    requestAnimationFrame(() => { const li = $("augs").querySelector(`.aug[data-id="${id}"]`); if (li) li.scrollIntoView({ behavior: "smooth", block: "start" }); });
  }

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
    const page = { "#mini": "mini", "#bilmece": "bilmece", "#uygulama": "uygulama" }[location.hash] || "bulucu";
    const navPage = page === "bilmece" ? "mini" : page;
    document.querySelectorAll(".nav a").forEach((a) => a.classList.toggle("on", a.dataset.page === navPage));
    document.querySelectorAll(".page").forEach((p) => {
      const on = p.id === "page-" + page;
      if (on && p.hidden) { p.hidden = false; p.style.animation = "none"; void p.offsetWidth; p.style.animation = ""; }
      else if (!on) p.hidden = true;
    });
    if (page === "bulucu") moveInk();
    if (page === "uygulama") uygulamaSurumu();
  }
  addEventListener("hashchange", route);

  // ---------------------------------------------------------------- app page: the latest release's version (uygulama/latest.json)
  let surumAlindi = false;
  function uygulamaSurumu() {
    if (surumAlindi) return;
    surumAlindi = true;
    fetch(`uygulama/latest.json?${stamp}`).then((r) => r.json()).then((j) => {
      if (j?.version) $("uysurum").textContent = `Sürüm ${j.version} · Windows 10 / 11`;
    }).catch(() => { surumAlindi = false; });
  }

  // ---------------------------------------------------------------- start
  const stamp = document.querySelector('script[src*="app.js"]').src.split("?")[1] || "";
  const load = (f) => fetch(`${KAYNAK}data/${f}?${stamp}`).then((r) => r.json());
  let started = false;
  function start() {
    return Promise.all([load("augments.json"), load("items.json"), load("champions.json"), load("meta.json"), load("verim.json"), load("tier.json").catch(() => null)]).then(async ([a, i, c, m, v, t]) => {
      A = a; I = i; C = c; M = m; VERIM = v; TIER = t; AUG = new Map(); ITEM = new Map();
      if (!C.some((x) => x.id === S.champ)) S.champ = C[0].id;
      await loadChampData(S.champ);
      for (const x of A) { x._short = game(x.d).replace(/<br>/g, " "); x._q = (x.n + " " + plain(x.d)).toLocaleLowerCase("tr"); AUG.set(x.id, x); }
      for (const x of I) ITEM.set(x.id, x);
      renderHero(false); renderStrip(); renderChips(); renderAugs();
      if (!started) { started = true; route(); document.fonts.ready.then(moveInk); }
    });
  }
  start();
  // the desktop app fires this when its synced copy of the data has changed
  addEventListener("gs-veri", () => { veriVer++; start().catch(() => {}); });
  // the desktop app fires this with the champion it sees in a Şamata game (the client's id, e.g. "MonkeyKing")
  addEventListener("gs-sampiyon", (e) => {
    const id = String(e.detail || "");
    if (!C.length) { if (id) S.champ = id; return; } // data not loaded yet: start() picks it up
    const c = C.find((x) => x.id.toLowerCase() === id.toLowerCase());
    if (!c || c.id === S.champ) return;
    pickChamp(c.id, null);
    renderStrip();
  });
})();
