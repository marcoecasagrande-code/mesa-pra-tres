/* Mesa pra Três — sincronização pelo Firebase (login Google + Firestore).
   Usa o mesmo projeto Firebase do app de treinos, em coleções próprias (mesa_*).
   O acesso é controlado pelas regras do Firestore (só os e-mails liberados). */
(() => {
  const CFG = {
    apiKey: "AIzaSyBajf8IHC6VQ_NSrksyMHCkTfdHM-Zki6o",
    authDomain: "treinos-casagrande.firebaseapp.com",
    projectId: "treinos-casagrande",
    storageBucket: "treinos-casagrande.firebasestorage.app",
    messagingSenderId: "784923030606",
    appId: "1:784923030606:web:bae344cc4d2477819dff1f"
  };
  const GOOGLE_CLIENT_ID = "784923030606-n7g9udsuq4dihor1hn1et2trih3pdf3j.apps.googleusercontent.com";
  const COL = "mesa_restaurantes", CONF = "mesa_config/pessoas";

  firebase.initializeApp(CFG);
  const auth = firebase.auth(), fs = firebase.firestore();
  try { fs.enablePersistence({ synchronizeTabs: true }).catch(() => {}); } catch {}

  // Firestore não aceita "undefined": limpa antes de gravar.
  const limpa = v => JSON.parse(JSON.stringify(v));

  /* ---------- Tela de login ---------- */
  const css = `#fb-login{position:fixed;inset:0;z-index:99999;background:#111110;display:flex;align-items:center;justify-content:center;padding:24px;font-family:-apple-system,system-ui,sans-serif}
  #fb-login .box{background:#1a1917;border:1px solid #2b2925;color:#ece5d8;border-radius:22px;padding:28px 24px;max-width:360px;width:100%;text-align:center;box-shadow:0 12px 40px rgba(0,0,0,.25)}
  #fb-login img{width:88px;height:88px;border-radius:22px}#fb-login h1{font-size:26px;margin:12px 0 4px;color:#c9a96e;font-family:'Cormorant Garamond',serif;font-weight:600;font-size:30px}
  #fb-login p{color:#7a7066;font-size:14px;margin:0 0 18px}#fb-login button{width:100%;border:0;border-radius:12px;padding:13px;font-weight:700;font-size:15px;background:#c9a96e;color:#111;cursor:pointer}
  #fb-login .sec{background:none;border:1px solid #2b2925;color:#ece5d8;margin-top:10px}#fb-login #fb-gis{display:flex;justify-content:center;min-height:44px}#fb-login .err{color:#c0533a;font-size:13px;margin-top:12px;min-height:1em}`;
  let tela = null;
  function mostrarLogin(msg, sair) {
    if (!tela) { const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st); tela = document.createElement("div"); tela.id = "fb-login"; document.body.appendChild(tela); }
    tela.innerHTML = `<div class="box"><img src="icon-192.png" alt=""><h1>Mesa pra Três</h1><p>Entre com a sua conta Google.</p>
      ${sair ? `<button id="fb-sair">Entrar com outra conta</button>` : `<div id="fb-gis"></div><button id="fb-entrar" class="sec">Outra forma de entrar</button>`}<div class="err">${msg || ""}</div></div>`;
    tela.hidden = false;
    if (!sair) botaoGoogle();
    const b = tela.querySelector("#fb-entrar"); if (b) b.onclick = entrar;
    const s = tela.querySelector("#fb-sair"); if (s) s.onclick = () => auth.signOut();
  }
  let gisPronto = null;
  function botaoGoogle() {
    gisPronto ||= new Promise((ok, no) => { const sc = document.createElement("script"); sc.src = "https://accounts.google.com/gsi/client"; sc.async = true; sc.onload = ok; sc.onerror = no; document.head.appendChild(sc); });
    gisPronto.then(() => {
      google.accounts.id.initialize({ client_id: GOOGLE_CLIENT_ID, ux_mode: "popup", auto_select: false, itp_support: true,
        callback: async r => { try { await auth.signInWithCredential(firebase.auth.GoogleAuthProvider.credential(r.credential)); }
          catch (e) { mostrarLogin("Não deu para entrar (" + ((e && e.code) || "erro") + "). Tente de novo."); } } });
      const alvo = document.getElementById("fb-gis");
      if (alvo) google.accounts.id.renderButton(alvo, { theme: "filled_black", size: "large", shape: "pill", text: "signin_with", locale: "pt-BR", width: Math.min(312, alvo.clientWidth || 300) });
    }).catch(() => { const e = tela && tela.querySelector(".err"); if (e) e.textContent = "Não consegui carregar o botão do Google. Use “Outra forma de entrar”."; });
  }
  async function entrar() {
    const p = new firebase.auth.GoogleAuthProvider(); p.setCustomParameters({ prompt: "select_account" });
    try { await auth.signInWithPopup(p); }
    catch (e) { if (e && /popup-blocked|operation-not-supported|popup-closed-by-browser/.test(e.code || "")) return auth.signInWithRedirect(p); mostrarLogin(e && e.code === "auth/popup-closed-by-user" ? "" : "Não deu para entrar. Tente de novo."); }
  }

  /* ---------- API usada pelo app ---------- */
  let ouvintes = [], estado = { people: null, restaurants: [] }, aberto = false;
  const avisa = () => ouvintes.forEach(f => f(estado));

  auth.getRedirectResult().catch(() => {});
  auth.onAuthStateChanged(async u => {
    if (!u) { if (aberto) location.reload(); return document.readyState === "loading" ? addEventListener("DOMContentLoaded", () => mostrarLogin()) : mostrarLogin(); }
    try { await fs.doc(CONF).get(); }
    catch (e) { if (e && e.code === "permission-denied") return mostrarLogin(`A conta ${u.email} não tem acesso a este app.`, true); }
    if (tela) tela.hidden = true; aberto = true;
    window.mesaSync.user = u;
    fs.doc(CONF).onSnapshot(s => { estado.people = s.exists ? s.data().nomes : null; avisa(); }, () => {});
    fs.collection(COL).onSnapshot(q => { estado.restaurants = q.docs.map(d => ({ ...d.data(), id: d.id })); avisa(); }, () => {});
  });

  window.mesaSync = {
    user: null,
    onChange: f => { ouvintes.push(f); if (aberto) f(estado); },
    saveRest: r => fs.collection(COL).doc(r.id).set(limpa(r)),
    deleteRest: id => fs.collection(COL).doc(id).delete(),
    idsNoServidor: async () => (await fs.collection(COL).get({ source: "server" })).docs.map(d => d.id),
    savePeople: nomes => fs.doc(CONF).set({ nomes: limpa(nomes) }),
    savePhoto: (id, data) => fs.collection("mesa_fotos").doc(id).set({ data, criado: new Date().toISOString() }),
    getPhoto: async id => { const d = await fs.collection("mesa_fotos").doc(id).get(); return d.exists ? d.data().data : null; },
    signOut: () => auth.signOut()
  };
  // Atualiza sozinho: procura versão nova ao abrir e ao voltar para o app; quando chega, recarrega uma vez.
  if ("serviceWorker" in navigator) addEventListener("load", () => {
    const tinha = !!navigator.serviceWorker.controller; let recarregou = false;
    navigator.serviceWorker.addEventListener("controllerchange", () => { if (tinha && !recarregou) { recarregou = true; location.reload(); } });
    navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).then(reg => {
      const checar = () => reg.update().catch(() => {});
      document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") checar(); });
      setInterval(checar, 30 * 60 * 1000);
    }).catch(() => {});
  });
})();
