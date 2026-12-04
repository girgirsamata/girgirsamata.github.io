// GırgırŞamata · dil (Türkçe / English). Site ve masaüstü uygulaması bu dosyayı ortak kullanır.
// Dil: uygulamada Rust'ın verdiği window.GS_DIL (ayarlar); sitede seçilen dil (localStorage "gs.dil"), seçilmediyse
// tarayıcının dili Türkçeyse Türkçe, değilse İngilizce.
// Sayfadaki sabit metinler data-yazi (metin), data-yazi-ph (placeholder), data-yazi-aria (aria-label) ile işaretlenir;
// dil değişince "gs-dil" olayı gider, çizen kodlar yeniden çizer. Oyun metinleri (eklenti, eşya, şampiyon, bilmece)
// data/ (Türkçe) ve data/en/ (English) altında; GSD.veri() doğru yolu verir.
(() => {
  const SOZ = {
    tr: {
      slogan: ["Sonsuz Eğlence...", "BİTİRMEYİN EĞLENEK", "bitiren top", "Eğlencenin Merkezi", "ashe çaresiz mutsuz", "5 preyiz kankam ses gel", "by ufuk teyze"],
      "nav.bulucu": "Verim Bulucu", "nav.mini": "Mini Oyunlar", "nav.uygulama": "Uygulama",
      "ara.sampiyon": "Şampiyon ara", "ara.eklenti": "Eklenti ara",
      "sekme.verim": "Eklenti Verimi", "sekme.tier": "Tier Listesi",
      "sira.verim": "En yüksek verim", "sira.ad": "İsme göre", "sira.nadir": "Nadirliğe göre",
      nadir: { all: "Tümü", silver: "Gümüş", gold: "Altın", prism: "Prizmatik" },
      "esya.sampiyon": "{c} için en verimli eşyalar", "esya.genel": "Genel en verimli eşyalar", "esya.tum": "En verimli eşyalar",
      stat: {
        ad: "Saldırı Gücü", ap: "Yetenek Gücü", as: "Saldırı Hızı", hp: "Can", armor: "Zırh", mr: "Büyü Direnci",
        crit: "Kritik Vuruş İhtimali", ah: "Yetenek Hızı", lethality: "Zırh Deşme", hsp: "İyileştirme ve Kalkan Gücü",
        mana: "Mana", ms: "Hareket Hızı", msp: "Hareket Hızı", critdmg: "Kritik Vuruş Hasarı", mpen: "Büyü Nüfuzu",
        arpen: "Zırh Delme", mpenp: "Büyü Nüfuzu", ls: "Can Çalma", omni: "Mutlak Sömürü", onhit: "İsabet Etkileri",
        dmg_onhit: "İsabet Hasarı", dmg_sb: "Büyülükılıç Hasarı", dmg_bee: "Kovan Hasarı", dmg_cone: "Alan Hasarı",
        dmg_crit: "Kritik Pasif Hasarı", heal_sb: "Büyülükılıç İyileştirmesi",
      },
      "bil.ad": "Şampiyon Bilmecesi", oyna: "Oyna",
      "uy.baslik": "GırgırŞamata Uygulaması", "uy.indir": "İndir", "uy.surum": "Sürüm {v} · Windows 10 / 11",
      "uy.panel": "Shift + Tab Paneli", "uy.kart": "Seçim Kartlarında Tier ve Eşyalar", "uy.guncel": "Hep Güncel",
      "bil.gunluk": "Günün Bilmecesi", "bil.sonsuz": "Sonsuz", "bil.yaz": "Şampiyon adı yaz",
      "bil.dogru": "Doğru", "bil.kismi": "Kısmi", "bil.yanlis": "Yanlış", "bil.yuksek": "Daha yüksek", "bil.dusuk": "Daha düşük",
      "bil.sutun": ["Şampiyon", "Cinsiyet", "Pozisyon(lar)", "Tür", "Kaynak", "Menzil tipi", "Bölge(ler)", "Çıkış yılı"],
      "bil.buldu": "<b>{n}</b> kişi çoktan buldu!", "bil.tebrik": "Tebrikler!", "bil.deneme": "{n}. denemede buldun",
      "bil.sonraki": "Sonraki bilmece", "bil.yeni": "Yeni Bilmece",
      // masaüstü uygulaması
      "ap.verim": "Verim", "ap.tier": "Tier", "ap.kucult": "Küçült", "ap.buyut": "Ekranı kapla", "ap.kapat": "Kapat",
      "ap.ayarlar": "Ayarlar",
      "ay.genel": "Genel", "ay.dil": "Dil", "ay.oto": "Windows açıldığında başlat", "ay.oyunici": "Oyun İçi",
      "ay.basili": "Basılı tut", "ay.ackapa": "Aç / kapa", "ay.opak": "Panel opaklığı", "ay.rozet": "Seçim kartlarında tier ve eşyalar",
      "ay.veri": "Veri", "ay.simdi": "Şimdi güncelle", "ay.uygulama": "Uygulama", "ay.denetle": "Denetle", "ay.kur": "Şimdi kur",
      vhal: { hazir: "Güncel", guncelleniyor: "Güncelleniyor…", "baglanti-yok": "Bağlantı yok", hata: "Güncellenemedi", "uygulama-eski": "Uygulama güncellenmeli", bos: "Veri yok" },
      "v.tarih": "Site verisi: {t}",
      uhal: { denetlenmedi: "Denetlenmedi", denetleniyor: "Denetleniyor…", guncel: "Güncel", hata: "Denetlenemedi" },
      "u.hazir": "{v} hazır", "u.bekle": "{v} maç bitince kurulacak", "u.kuruluyor": "{v} kuruluyor…", "u.surum": "Sürüm {v}",
      "oyun.kapali": "League kapalı", "oyun.samata": "Şamata",
      evre: {
        None: "İstemci açık", Lobby: "Lobi", Matchmaking: "Sırada", ReadyCheck: "Maç bulundu", ChampSelect: "Şampiyon seçimi",
        GameStart: "Maç yükleniyor", InProgress: "Maçta", Reconnect: "Yeniden bağlanılıyor",
        WaitingForStats: "Maç bitti", PreEndOfGame: "Maç bitti", EndOfGame: "Maç bitti",
      },
      "p.mac": "Maç", "p.sahip": "Eklentilerim", "p.tier": "Tier Listesi", "p.mod": "Şamata", "etiket.bagimli": "{c} Bağımlısı",
    },
    en: {
      slogan: ["Endless Fun...", "DON'T END IT, LET'S PLAY", "whoever ends it is sus", "The Center of Fun", "ashe hopeless and sad", "we're a 5-stack bro, hop in voice", "by aunt ufuk"],
      "nav.bulucu": "Efficiency Finder", "nav.mini": "Mini Games", "nav.uygulama": "App",
      "ara.sampiyon": "Search champion", "ara.eklenti": "Search augments",
      "sekme.verim": "Augment Efficiency", "sekme.tier": "Tier List",
      "sira.verim": "Most efficient", "sira.ad": "By name", "sira.nadir": "By rarity",
      nadir: { all: "All", silver: "Silver", gold: "Gold", prism: "Prismatic" },
      "esya.sampiyon": "Most efficient items for {c}", "esya.genel": "Most efficient items overall", "esya.tum": "Most efficient items",
      stat: {
        ad: "Attack Damage", ap: "Ability Power", as: "Attack Speed", hp: "Health", armor: "Armor", mr: "Magic Resist",
        crit: "Critical Strike Chance", ah: "Ability Haste", lethality: "Lethality", hsp: "Heal and Shield Power",
        mana: "Mana", ms: "Move Speed", msp: "Move Speed", critdmg: "Critical Strike Damage", mpen: "Magic Penetration",
        arpen: "Armor Penetration", mpenp: "Magic Penetration", ls: "Life Steal", omni: "Omnivamp", onhit: "On-Hit Effects",
        dmg_onhit: "On-Hit Damage", dmg_sb: "Spellblade Damage", dmg_bee: "Bee Damage", dmg_cone: "Area Damage",
        dmg_crit: "Crit Passive Damage", heal_sb: "Spellblade Healing",
      },
      "bil.ad": "Champion Riddle", oyna: "Play",
      "uy.baslik": "GırgırŞamata App", "uy.indir": "Download", "uy.surum": "Version {v} · Windows 10 / 11",
      "uy.panel": "Shift + Tab Panel", "uy.kart": "Tier and Items on Augment Cards", "uy.guncel": "Always Up to Date",
      "bil.gunluk": "Daily Riddle", "bil.sonsuz": "Endless", "bil.yaz": "Type a champion name",
      "bil.dogru": "Correct", "bil.kismi": "Partial", "bil.yanlis": "Wrong", "bil.yuksek": "Higher", "bil.dusuk": "Lower",
      "bil.sutun": ["Champion", "Gender", "Position(s)", "Species", "Resource", "Range type", "Region(s)", "Release year"],
      "bil.buldu": "<b>{n}</b> people already found it!", "bil.tebrik": "Congratulations!",
      "bil.deneme": ({ n }) => (Number(n) === 1 ? "You got it on the first guess" : `You got it in ${n} guesses`),
      "bil.sonraki": "Next riddle", "bil.yeni": "New Riddle",
      "ap.verim": "Efficiency", "ap.tier": "Tier", "ap.kucult": "Minimize", "ap.buyut": "Maximize", "ap.kapat": "Close",
      "ap.ayarlar": "Settings",
      "ay.genel": "General", "ay.dil": "Language", "ay.oto": "Start with Windows", "ay.oyunici": "In Game",
      "ay.basili": "Hold", "ay.ackapa": "Toggle", "ay.opak": "Panel opacity", "ay.rozet": "Tier and items on augment cards",
      "ay.veri": "Data", "ay.simdi": "Update now", "ay.uygulama": "App", "ay.denetle": "Check", "ay.kur": "Install now",
      vhal: { hazir: "Up to date", guncelleniyor: "Updating…", "baglanti-yok": "No connection", hata: "Update failed", "uygulama-eski": "App needs an update", bos: "No data" },
      "v.tarih": "Site data: {t}",
      uhal: { denetlenmedi: "Not checked", denetleniyor: "Checking…", guncel: "Up to date", hata: "Check failed" },
      "u.hazir": "{v} ready", "u.bekle": "{v} installs after the match", "u.kuruluyor": "Installing {v}…", "u.surum": "Version {v}",
      "oyun.kapali": "League closed", "oyun.samata": "Mayhem",
      evre: {
        None: "Client open", Lobby: "Lobby", Matchmaking: "In queue", ReadyCheck: "Match found", ChampSelect: "Champ select",
        GameStart: "Loading", InProgress: "In game", Reconnect: "Reconnecting",
        WaitingForStats: "Game over", PreEndOfGame: "Game over", EndOfGame: "Game over",
      },
      "p.mac": "Match", "p.sahip": "My Augments", "p.tier": "Tier List", "p.mod": "Mayhem", "etiket.bagimli": "{c} Addict",
    },
  };
  const DILLER = ["tr", "en"];
  let hedef = null; // geçişi süren dil
  // dile göre ayrı tutulan veri dosyaları (gerisi ortak)
  const DILLI = new Set(["augments.json", "items.json", "champions.json", "bilmece.json"]);

  function ilk() {
    if (DILLER.includes(window.GS_DIL)) return window.GS_DIL;
    try { const d = localStorage.getItem("gs.dil"); if (DILLER.includes(d)) return d; } catch {}
    return String(navigator.languages?.[0] || navigator.language || "").toLowerCase().startsWith("tr") ? "tr" : "en";
  }

  const G = {
    dil: ilk(),
    /** metin; {ad} yerine v.ad */
    t(k, v) {
      let s = SOZ[G.dil][k] ?? SOZ.tr[k] ?? k;
      if (typeof s === "function") return s(v || {});
      if (v && typeof s === "string") s = s.replace(/\{(\w+)\}/g, (m, n) => (v[n] ?? m));
      return s;
    },
    yerel: () => (G.dil === "tr" ? "tr-TR" : "en-US"),
    kucuk: (s) => String(s ?? "").toLocaleLowerCase(G.dil),
    sirala: (a, b) => String(a).localeCompare(String(b), G.dil),
    /** 12.5 → "12,5" (tr) / "12.5" (en) */
    ondalik: (n) => (G.dil === "tr" ? String(n).replace(".", ",") : String(n)),
    /** yüzde işareti: "%12" (tr) / "12%" (en) */
    yuzde: (s) => (G.dil === "tr" ? `%${s}` : `${s}%`),
    veri: (f) => (G.dil !== "tr" && DILLI.has(f) ? `${G.dil}/${f}` : f),
    /** sayfadaki işaretli metinler */
    uygula(kok = document) {
      document.documentElement.lang = G.dil;
      kok.querySelectorAll("[data-yazi]").forEach((el) => { el.textContent = G.t(el.dataset.yazi); });
      kok.querySelectorAll("[data-yazi-ph]").forEach((el) => { el.placeholder = G.t(el.dataset.yaziPh); });
      kok.querySelectorAll("[data-yazi-aria]").forEach((el) => { el.setAttribute("aria-label", G.t(el.dataset.yaziAria)); });
      kok.querySelectorAll(".dil-sec").forEach(secCiz);
      document.documentElement.classList.remove("dil-bekle");
    },
    /** dili değiştirir: içerik kısaca solar, metinler değişir, "gs-dil" olayı gider */
    ayarla(d, kaydet) {
      if (!DILLER.includes(d) || d === (hedef || G.dil)) return;
      hedef = d;
      if (kaydet) try { localStorage.setItem("gs.dil", d); } catch {}
      const kok = document.documentElement;
      kok.classList.add("dil-degis");
      setTimeout(() => {
        if (hedef === d) hedef = null;
        G.dil = d;
        G.uygula();
        dispatchEvent(new Event("gs-dil"));
        requestAnimationFrame(() => requestAnimationFrame(() => kok.classList.remove("dil-degis")));
      }, 170);
    },
  };
  window.GSD = G;

  // TR / EN düğmesi (sitenin üst çubuğu): kayan seçim çerçevesi
  function secCiz(el) {
    const on = el.querySelector(`button[data-d="${G.dil}"]`);
    el.querySelectorAll("button[data-d]").forEach((b) => { b.classList.toggle("on", b === on); b.setAttribute("aria-pressed", b === on); });
    if (on && on.offsetWidth) { el.style.setProperty("--x", on.offsetLeft + "px"); el.style.setProperty("--w", on.offsetWidth + "px"); }
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest(".dil-sec button[data-d]");
    if (!b) return;
    const el = b.closest(".dil-sec");
    G.ayarla(b.dataset.d, true);
    // çerçeve hemen kayar, metinler solup değişir
    el.querySelectorAll("button[data-d]").forEach((x) => x.classList.toggle("on", x === b));
    el.style.setProperty("--x", b.offsetLeft + "px"); el.style.setProperty("--w", b.offsetWidth + "px");
  });

  document.documentElement.lang = G.dil;
  if (G.dil !== "tr") document.documentElement.classList.add("dil-bekle");
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => G.uygula());
  else G.uygula();
  addEventListener("load", () => document.querySelectorAll(".dil-sec").forEach((el) => { secCiz(el); requestAnimationFrame(() => el.classList.add("hazir")); }));
})();
