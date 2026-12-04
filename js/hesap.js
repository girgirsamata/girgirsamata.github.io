// GırgırŞamata · hesap. Site ve masaüstü uygulaması bu dosyayı ortak kullanır.
// Giriş Discord ile; oturum jetonunu Worker üretir (/discord/*), Discord'dan yalnızca kimlik numarası alınır.
//   Site: tarayıcı Discord'a gider, <site>#giris=<oturum>~<durum> adresine döner (hata: #giris=!<kod>~<durum>).
//   Uygulama: varsayılan tarayıcı açılır, dönüşü uygulamanın 127.0.0.1 dinleyicisi alır (src-tauri/src/giris.rs).
// durum her girişte burada üretilir ve dönüşte karşılaştırılır. localStorage "gs.hesap": { oturum, ad }.
// Durum değişince "gs-hesap" olayı gider. Hatalar Error.message = kod, GSH.hataYazisi bunu dil dosyasındaki metne çevirir.
(() => {
  const API = "https://girgirsamata-api.kiwibase-sso.workers.dev";
  const SAKLA = "gs.hesap", DURUM = "gs.giris.durum";
  const T = window.__TAURI__?.core;

  const coz = (t) => { try { return JSON.parse(atob(t.split(".")[0].replace(/-/g, "+").replace(/_/g, "/"))); } catch { return {}; } };
  const dil = () => window.GSD?.dil || "tr";
  const yayinla = () => dispatchEvent(new Event("gs-hesap"));

  // o: { oturum, uid, bitis, ad }   ad: null = seçilmemiş, undefined = henüz bilinmiyor (Worker'a sorulacak)
  let o = null;
  function ac(oturum, ad) {
    const y = coz(oturum);
    if (typeof y.u !== "string" || typeof y.e !== "number") throw new Error("token");
    o = { oturum, uid: y.u, bitis: y.e * 1000, ad };
  }
  try { const k = JSON.parse(localStorage.getItem(SAKLA) || "null"); if (k?.oturum) ac(k.oturum, k.ad); } catch { o = null; }
  function kaydet() {
    if (o) localStorage.setItem(SAKLA, JSON.stringify({ oturum: o.oturum, ad: o.ad }));
    else localStorage.removeItem(SAKLA);
    yayinla();
  }
  function kapat() { if (o) { o = null; kaydet(); } }

  function yeniDurum() {
    const b = crypto.getRandomValues(new Uint8Array(32));
    return btoa(String.fromCharCode(...b)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }

  async function istek(url, ayar) {
    let r;
    try { r = await fetch(url, ayar); } catch { throw new Error("baglanti"); }
    const g = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(String(g.hata || "genel"));
    return g;
  }
  function token() {
    if (!o) throw new Error("giris_yok");
    if (Date.now() >= o.bitis) { kapat(); throw new Error("token_eski"); }
    return o.oturum;
  }
  async function api(yontem, govde, yol = "") {
    const t = token();
    try {
      return await istek(`${API}/hesap${yol}`, {
        method: yontem, headers: { Authorization: `Bearer ${t}`, ...(govde ? { "Content-Type": "application/json" } : {}) },
        body: govde ? JSON.stringify(govde) : undefined,
      });
    } catch (e) {
      // sunucu oturumu tanımıyorsa (anahtar değişti, süre bitti) kapat
      if (/^(token|token_eski|giris_yok)$/.test(e.message)) kapat();
      throw e;
    }
  }
  async function profil() {
    const p = await api("GET");
    if (o) { o.ad = p.ad; o.anonim = p.anonim; }
  }

  let bekliyor = false;
  const H = {
    get durum() { return o ? { giris: true, uid: o.uid, ad: o.ad, bekliyor } : { giris: false, bekliyor }; },
    /** Site dönüşünde gelen hata kodu (iptal, discord); profil bir kez gösterir */
    sonHata: null,
    token,

    /** Ad kuralı ve uygunluğu: { uygun, hata? } */
    adUygun: (ad) => istek(`${API}/hesap/ad?ad=${encodeURIComponent(ad)}`, { method: "GET" }),

    /** Discord ile giriş. Sitede sayfa Discord'a gider (söz hiç bitmez); uygulamada tarayıcıdaki giriş bitince çözülür. */
    async giris() {
      const durum = yeniDurum();
      if (!T) {
        sessionStorage.setItem(DURUM, durum);
        location.href = `${API}/discord/basla?durum=${durum}&don=${location.host === "localhost:8097" ? "l" : "s"}`;
        return new Promise(() => {});
      }
      bekliyor = true; yayinla();
      try {
        let oturum;
        try { oturum = await T.invoke("discord_giris", { durum, dil: dil() }); }
        catch (e) { throw new Error(String(e?.message || e || "discord")); }
        ac(oturum, undefined);
      } finally { bekliyor = false; }
      try { await profil(); } catch {} finally { kaydet(); }
    },
    /** Uygulamada tarayıcıyı beklemeyi bırakır */
    girisIptal() { T?.invoke("discord_iptal").catch(() => {}); },

    cikis() { kapat(); },

    /** Ad seçer (ilk kez seçilince hesap açılır) ya da değiştirir */
    async adDegistir(ad) {
      const p = await api("POST", { ad });
      o.ad = p.ad; kaydet();
    },

    /** Hesabı ve ona bağlı her şeyi siler */
    async sil() {
      await api("DELETE");
      kapat();
    },

    /** Açılışta: oturum varsa adı tazeler */
    async tazele() {
      if (!o) return;
      try { await profil(); kaydet(); } catch {}
    },

    /** Profil istatistikleri: { bilmece: { gunluk: { tur, ort }, sonsuz: { tur, ort } } } */
    async istatistik() {
      const r = await api("GET", null, "/istatistik");
      dispatchEvent(new CustomEvent("gs-istatistik", { detail: r }));
      return r;
    },

    /** Biten Bilmece turu: { mod: "gunluk", gun, tahminler } ya da { mod: "sonsuz", hedef, tahminler }; giriş yoksa bir şey yapmaz */
    async bilmeceKaydet(tur) {
      if (!o) return null;
      const r = await api("POST", tur, "/bilmece");
      dispatchEvent(new CustomEvent("gs-istatistik", { detail: r }));
      return r;
    },

    hataYazisi(e) {
      const k = e?.message || e;
      const d = window.GSD;
      const yazi = d.t(`hs.h.${k}`);
      return yazi === `hs.h.${k}` ? d.t("hs.h.genel") : yazi;
    },
  };
  window.GSH = H;

  // sitede Discord dönüşü: adres #profil'e çevrilir, durum tutuyorsa oturum açılır
  const m = !T && /^#giris=([^~]*)~([A-Za-z0-9_-]+)$/.exec(location.hash);
  if (m) {
    const bekleyen = sessionStorage.getItem(DURUM);
    sessionStorage.removeItem(DURUM);
    location.replace("#profil");
    if (m[2] === bekleyen) {
      if (m[1].startsWith("!")) H.sonHata = m[1].slice(1) || "discord";
      else try { ac(m[1], undefined); kaydet(); } catch { H.sonHata = "discord"; }
    }
  }
  H.tazele();
})();
