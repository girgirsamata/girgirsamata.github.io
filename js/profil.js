// GırgırŞamata · profil. Site ve masaüstü uygulaması bu dosyayı ortak kullanır.
// #profil kutusuna hesabı (Discord ile giriş, kullanıcı adı, çıkış, silme) ve mini oyun istatistiklerini çizer. Sayfa "#profil" adresiyle açılır (site: üst çubuktaki düğme, uygulama: sol rayın altındaki düğme); .pf-ac
// sınıflı düğmeler açıkken "on", girişliyken "giris" alır. Giriş işleri js/hesap.js'te (window.GSH).
(() => {
  const D = window.GSD, H = window.GSH;
  const kok = document.getElementById("profil");
  if (!kok || !H) return;
  const DISCORD = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.317 4.37a19.79 19.79 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.865-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.74 19.74 0 0 0 3.677 4.37a.07.07 0 0 0-.032.028C.533 9.046-.32 13.58.099 18.058a.082.082 0 0 0 .031.056 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.1 13.1 0 0 1-1.872-.892.077.077 0 0 1-.008-.128c.126-.094.252-.192.372-.291a.074.074 0 0 1 .078-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.099.246.198.373.292a.077.077 0 0 1-.006.127 12.3 12.3 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.84 19.84 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z"/></svg>';
  const SIMGE = {
    gunluk: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="15.5" rx="1"/><path d="M3.5 10h17M8 3v4m8-4v4"/><path d="m9.5 15 2 2 3.5-4"/></svg>',
    sonsuz: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18.2 8.2a5 5 0 1 1 0 7.6c-2.2-1.6-4.1-3.6-6.2-3.8-2.1.2-4 2.2-6.2 3.8a5 5 0 1 1 0-7.6c2.2 1.6 4.1 3.6 6.2 3.8 2.1-.2 4-2.2 6.2-3.8z"/></svg>',
  };
  const statKart = (m, baslik) => `
    <div class="pf-kart pf-stat" data-m="${m}">
      <h4>${SIMGE[m]}<span data-yazi="${baslik}"></span></h4>
      <dl>
        <div><dt data-yazi="pf.tur"></dt><dd data-v="tur">0</dd></div>
        <div><dt data-yazi="pf.ort"></dt><dd data-v="ort">–</dd></div>
      </dl>
    </div>`;

  kok.innerHTML = `
    <h2 class="ptitle" data-yazi="pf.baslik">Profil</h2>
    <section class="pf-kart pf-hesap" id="pfHesap" data-g="cikis">
      <div class="pf-giris">
        <button class="pf-dc" id="pfDiscord" type="button">${DISCORD}<span id="pfDcYazi"></span></button>
        <button class="pf-link" id="pfBekleVazgec" type="button" data-yazi="hs.vazgec"></button>
      </div>
      <div class="pf-ic">
        <div class="pf-kim" id="pfKim">
          <div class="pf-kimlik"><b class="pf-adim" id="pfAdim"></b><span class="pf-bag">${DISCORD}Discord</span></div>
          <button class="pf-btn ikincil" id="pfDegistir" type="button" data-yazi="hs.degistir"></button>
        </div>
        <form class="pf-satir" id="pfAdForm" novalidate>
          <input class="pf-g" id="pfYeniAd" type="text" autocomplete="username" spellcheck="false" maxlength="20" data-yazi-ph="hs.ad">
          <button class="pf-btn" type="submit" data-yazi="hs.kaydet"></button>
          <button class="pf-link" id="pfAdVazgec" type="button" data-yazi="hs.vazgec"></button>
        </form>
        <div class="pf-alt pf-son">
          <button class="pf-link tehlike" id="pfSil" type="button" data-yazi="hs.sil"></button>
          <button class="pf-btn ikincil" id="pfCikis" type="button" data-yazi="hs.cikis"></button>
        </div>
        <div class="pf-satir pf-silsor" id="pfSilOnay">
          <span data-yazi="hs.silSoru"></span>
          <button class="pf-btn tehlike" id="pfSilEvet" type="button" data-yazi="hs.sil"></button>
          <button class="pf-link" id="pfSilVazgec" type="button" data-yazi="hs.vazgec"></button>
        </div>
      </div>
      <p class="pf-mesaj" id="pfMesaj" aria-live="polite"></p>
    </section>
    <section class="pf-ist" id="pfIst">
      <h3 class="pf-bas" data-yazi="bil.ad"></h3>
      <div class="pf-kartlar">${statKart("gunluk", "bil.gunluk")}${statKart("sonsuz", "pf.sonsuz")}</div>
    </section>`;
  D.uygula(kok);

  const $ = (id) => document.getElementById(id);
  const kart = $("pfHesap"), msj = $("pfMesaj"), dc = $("pfDiscord");
  const adForm = $("pfAdForm"), yeniAd = $("pfYeniAd"), silOnay = $("pfSilOnay");
  const acik = () => location.hash === "#profil";

  // ---------------------------------------------------------------- ileti (dil değişince yeniden yazılır)
  let ileti = null; // { t: "hata"|"tamam", k?: dil anahtarı, e?: hata }
  function mesaj(m) {
    ileti = m;
    if (!m) { msj.classList.remove("ac"); return; }
    msj.dataset.t = m.t;
    msj.textContent = m.e ? H.hataYazisi(m.e) : D.t(m.k);
    msj.classList.add("ac");
  }
  // iş sürerken düğmeler kilitli
  async function is(f) {
    if (kart.classList.contains("mesgul")) return;
    kart.classList.add("mesgul");
    mesaj(null);
    try { await f(); } catch (e) { if (e?.message !== "vazgec") mesaj({ t: "hata", e }); } finally { kart.classList.remove("mesgul"); }
  }

  // ---------------------------------------------------------------- giriş
  dc.addEventListener("click", () => is(() => H.giris()));
  $("pfBekleVazgec").addEventListener("click", () => H.girisIptal());
  // kullanıcı adı yazılırken uygunluğu çerçeve renginden görünür
  let z = 0, sira = 0;
  yeniAd.addEventListener("input", () => {
    clearTimeout(z);
    delete yeniAd.dataset.ok;
    const v = yeniAd.value.trim();
    if (!v || v === H.durum.ad) return;
    const n = ++sira;
    z = setTimeout(() => H.adUygun(v).then((r) => { if (n === sira) yeniAd.dataset.ok = r.uygun ? "1" : "0"; }).catch(() => {}), 350);
  });

  // ---------------------------------------------------------------- hesap işleri
  function satir(el, ac) {
    el.classList.toggle("ac", ac);
    kart.classList.toggle("ad-ac", adForm.classList.contains("ac"));
  }
  $("pfDegistir").addEventListener("click", () => {
    yeniAd.value = H.durum.ad || ""; delete yeniAd.dataset.ok;
    satir(silOnay, false); satir(adForm, true); mesaj(null);
    yeniAd.focus(); yeniAd.select();
  });
  $("pfAdVazgec").addEventListener("click", () => { satir(adForm, false); mesaj(null); });
  adForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const v = yeniAd.value.trim();
    if (v === H.durum.ad) { satir(adForm, false); return; }
    is(async () => { await H.adDegistir(v); satir(adForm, false); });
  });
  $("pfCikis").addEventListener("click", () => { H.cikis(); mesaj(null); });
  $("pfSil").addEventListener("click", () => { satir(adForm, false); satir(silOnay, true); mesaj(null); });
  $("pfSilVazgec").addEventListener("click", () => { satir(silOnay, false); mesaj(null); });
  $("pfSilEvet").addEventListener("click", () => is(async () => { await H.sil(); satir(silOnay, false); }));

  // ---------------------------------------------------------------- istatistikler
  let ist = null;
  function istCiz(parla) {
    const b = ist?.bilmece;
    kok.querySelectorAll(".pf-stat").forEach((k) => {
      const v = b?.[k.dataset.m] || { tur: 0, ort: null };
      const tur = k.querySelector('[data-v="tur"]'), ort = k.querySelector('[data-v="ort"]');
      const yeniTur = v.tur.toLocaleString(D.yerel()), yeniOrt = v.ort == null ? "–" : D.ondalik(Math.round(v.ort * 10) / 10);
      for (const [el, y] of [[tur, yeniTur], [ort, yeniOrt]]) {
        if (el.textContent === y) continue;
        el.textContent = y;
        if (parla) { el.classList.remove("parla"); void el.offsetWidth; el.classList.add("parla"); }
      }
    });
  }
  addEventListener("gs-istatistik", (e) => { ist = e.detail; istCiz(true); });
  const istGetir = () => { if (H.durum.giris && acik()) H.istatistik().catch(() => {}); };

  // ---------------------------------------------------------------- çizim
  let adOto = false, sonUid = null;
  function ciz() {
    const d = H.durum;
    const g = d.giris ? "giris" : "cikis";
    if (kart.dataset.g !== g) { satir(adForm, false); satir(silOnay, false); adOto = false; }
    kart.dataset.g = g;
    kart.classList.toggle("bekliyor", !!d.bekliyor);
    $("pfDcYazi").textContent = D.t(d.bekliyor ? "hs.bekleniyor" : "hs.discord");
    kok.classList.toggle("giris", d.giris);
    document.querySelectorAll(".pf-ac").forEach((b) => b.classList.toggle("giris", d.giris));
    if (H.sonHata) { mesaj({ t: "hata", e: H.sonHata }); H.sonHata = null; }
    if (!d.giris) { ist = null; istCiz(false); sonUid = null; return; }
    $("pfAdim").textContent = d.ad || "";
    // ilk girişte ad seçilene kadar ad satırı açık kalır
    if (d.ad === null && !adForm.classList.contains("ac")) { yeniAd.value = ""; satir(adForm, true); adOto = true; }
    else if (d.ad && adOto) { satir(adForm, false); adOto = false; }
    $("pfAdVazgec").hidden = d.ad === null;
    if (d.uid !== sonUid) { sonUid = d.uid; istGetir(); }
  }
  function sayfa() {
    document.querySelectorAll(".pf-ac").forEach((b) => b.classList.toggle("on", acik()));
    if (acik()) istGetir();
  }
  addEventListener("gs-hesap", ciz);
  addEventListener("gs-dil", () => { ciz(); istCiz(false); if (ileti) mesaj(ileti); });
  addEventListener("hashchange", sayfa);
  ciz(); sayfa();
})();
