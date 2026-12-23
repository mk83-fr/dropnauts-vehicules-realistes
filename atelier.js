// Atelier de peinture : onglet « Camouflage » du Motor Pool, achat unique avec le ravitaillement, puis choix du camouflage de chaque véhicule.
import { $t } from "./langue.js?v=2.0.0";
import { PEINTURES } from "./motifs.js?v=2.0.0";
import { creerPeinture } from "./peinture.js?v=2.0.0";

const CLE = "arsenalBlinde.peinture", PRIX = 250;
const STYLE = `#vrc{position:fixed;inset:0;margin:auto;width:min(1180px,95vw);height:min(720px,90vh);z-index:99999;display:flex;flex-direction:column;background:#1c2225;color:#eceae0;font:16px/1.35 Barlow,"Segoe UI",sans-serif;box-shadow:0 20px 60px #000a;border-radius:4px;overflow:hidden}
#vrc *{box-sizing:border-box;min-width:0}#vrc button{font:inherit;color:inherit;background:#2a3236;border:0;border-radius:3px;min-height:38px;padding:5px 11px;cursor:pointer;text-align:left}#vrc button:hover{background:#364045}#vrc button:focus-visible{outline:2px solid #dcae5a;outline-offset:1px}
#vrc button[aria-pressed=true]{background:#dcae5a;color:#1b160c}#vrc button:disabled{opacity:.45;cursor:default}
#vrc h2,#vrc h3,#vrc .gros{font-family:"Barlow Condensed",Barlow,sans-serif;font-weight:600;line-height:1.05;margin:0}#vrc h2{font-size:28px}#vrc h3{font-size:21px;margin-bottom:8px}#vrc p{margin:0 0 11px}
#vrc header{display:flex;gap:10px;align-items:center;padding:10px 14px;background:#161b1d}#vrc header h2{margin-right:14px}#vrc header span{margin-left:auto;color:#a7afb0}#vrc header span b{color:#dcae5a;font-size:20px;margin-right:4px}
#vrc .cor{flex:1;min-height:0;display:grid;grid-template-columns:172px minmax(0,1fr) 300px}#vrc .typ{padding:10px;display:flex;flex-direction:column;gap:5px;overflow:auto;scrollbar-width:thin}#vrc .typ button{flex:none;padding:4px 8px 6px;line-height:1.1}#vrc .typ canvas{display:block;width:100%;height:52px;margin-bottom:2px}
#vrc .sc{position:relative;background:radial-gradient(ellipse at 50% 72%,#767c74 0,#474f50 45%,#262d30 100%);overflow:hidden}#vrc .sc>canvas{position:absolute;inset:0;width:100%;height:100%;cursor:grab}#vrc .nom{position:absolute;left:16px;top:12px;pointer-events:none;text-shadow:0 1px 6px #0009}#vrc .nom b{display:block;font:600 28px/1.05 "Barlow Condensed",Barlow,sans-serif}
#vrc .bas{position:absolute;left:12px;right:12px;bottom:10px;display:flex;gap:5px;flex-wrap:wrap}#vrc .bas button{background:#14181ae0}#vrc .bas button[aria-pressed=true]{background:#dcae5a}
#vrc .reg{padding:14px;overflow:auto;scrollbar-width:thin}#vrc .prix{font-size:42px;color:#dcae5a;margin-bottom:10px}#vrc .prix small{font:15px Barlow,sans-serif;color:#a7afb0}#vrc .go{background:#dcae5a!important;color:#1b160c!important;width:100%;text-align:center!important;font-weight:600!important;min-height:46px!important}
#vrc .cam{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:14px}#vrc .cam button{padding:0 0 6px;overflow:hidden;line-height:1.15}#vrc .cam i{display:block;height:50px;margin-bottom:5px;background-size:cover}#vrc .cam b{padding:0 8px;font-weight:500;display:block}#vrc .pile{display:grid;gap:6px}#vrc .not{color:#a7afb0;font-size:15px}#vrc .fait{color:#7dbb8f;font-weight:600}
.vrc-onglet{margin-left:auto!important}.vrc-onglet svg{width:11px;height:11px;margin-right:4px;fill:currentColor;align-self:center}`;
const CADENAS = '<svg viewBox="0 0 12 12"><path d="M3 5V3.5a3 3 0 0 1 6 0V5h1v6H2V5zm1.5 0h3V3.5a1.500 1.500 0 0 0-3 0z"/></svg>';

export function installerAtelier(api, etat, { variantes, P, noter }) {
  const S = { ouvert: false, camos: {} };
  try { const s = JSON.parse(localStorage.getItem(CLE)); if (s) { S.ouvert = !!s.ouvert; for (const k in s.camos || {}) if (PEINTURES[s.camos[k]]) S.camos[k] = s.camos[k]; } } catch (_) {}
  const garder = () => { try { localStorage.setItem(CLE, JSON.stringify(S)); } catch (_) {} };
  const peinture = creerPeinture(noter), jeu = () => window.__game, table = () => api.getTable("VEHICLES") || {};
  const camoDe = (k) => (S.ouvert && PEINTURES[S.camos[k]] ? S.camos[k] : "origine");
  const fob = () => jeu()?.fob, stock = () => Math.floor(fob()?.supply || 0);

  // ---- véhicules sur le terrain : repeints dès qu'ils apparaissent ou changent de carrosserie
  const passe = () => { const g = jeu(), l = g && (g.vehicleAll || g.vehicles); if (!l) return; for (const v of l) if (v && v.side === "friendly" && !v.dead && v.mesh) { const k = camoDe(v.kind); if (k !== "origine" || v._vcPeint) { v._vcPeint = true; peinture.vehicule(v.mesh, k); } } };
  const ronde = setInterval(() => { try { passe(); } catch (err) { noter("peinture : " + (err?.message || err)); } }, 400);

  // ---- liste du menu : véhicules du jeu et leurs versions
  function lignes() {
    const V = table(), L = [], ordre = [...Object.keys(variantes), "picketWalker"];
    for (const b of ordre) { if (!V[b]) continue; const v = [{ k: b, mk: $t("Standard") }, ...(variantes[b] || []).map((x) => ({ k: P(x.k), mk: x.mk })), ...(b === "arch" ? Object.keys(V).filter((k) => k.startsWith(P("arch_mk"))).map((k) => ({ k, mk: "Mk" + k.slice(-1) })) : [])].filter((x) => V[x.k]); L.push({ b, nom: V[b].name, v }); }
    return L;
  }

  // ---- aperçu 3D : un véhicule d'exposition, dessiné dans une image avec le moteur du jeu
  let mod = null, A = null; const expo = new Map();
  async function classeVehicule() {
    if (mod) return mod; const u = performance.getEntriesByType("resource").map((e) => e.name).find((n) => /\/assets\/boot-[^/?#]+\.js$/.test(n)) || [...document.querySelectorAll("script[src],link[href]")].map((e) => e.src || e.href).find((n) => /\/assets\/boot-[^/?#]+\.js$/.test(n)); if (!u) return null;
    for (const v of Object.values(await import(u))) if (v && typeof v === "object" && typeof v.spawnVehicle === "function" && typeof v.Vehicle === "function") { mod = v; break; } return mod;
  }
  function exemplaire(k) {
    if (expo.has(k)) return expo.get(k); if (!mod) { classeVehicule().then(redessiner); return null; }
    let v = null; try { v = new mod.Vehicle(jeu(), k, "friendly", 0, 0, { yaw: 0 }); if (v.ring) v.ring.visible = false; v.mesh.position.set(0, 0, 0); v.mesh.rotation.set(0, 0, 0); } catch (err) { noter("aperçu " + k + " : " + (err?.message || err)); }
    expo.set(k, v); return v;
  }
  function atelier(g) {
    if (A) return A; let RT = g.sun?.shadow?.map?.constructor || null; const vus = new Set(), chercher = (o, n) => { if (RT || !o || typeof o !== "object" || vus.has(o) || n > 3) return; vus.add(o); if (o.isWebGLRenderTarget) { RT = o.constructor; return; } for (const k in o) { try { chercher(o[k], n + 1); } catch (_) {} } };
    if (!RT) chercher(g.pr, 0); if (!RT || !g.pr?.renderer) return null; const sc = new g.scene.constructor(), amb = g.scene.children.find((o) => o.isHemisphereLight || o.isAmbientLight);
    if (amb) { const a = amb.clone(); a.intensity = 2.1; a.color?.setHex(0xe8eef0); a.groundColor?.setHex(0x54503f); sc.add(a); }
    for (const [i, c, x, y, z] of [[2.7, 0xffeed6, 6, 9, 7], [1, 0x9fb4c8, -7, 3, -6]]) { const d = g.sun.clone(); d.intensity = i; d.color.setHex(c); d.position.set(x, y, z); d.castShadow = false; sc.add(d); if (d.target) { d.target.position.set(0, 1, 0); sc.add(d.target); } }
    const cam = g.pr.camera.clone(); cam.clearViewOffset?.(); cam.updateProjectionMatrix = () => {}; cam.layers?.enableAll?.(); return (A = { RT, sc, cam, mod: null, rt: null });
  }
  const SRGB = new Uint8ClampedArray(256); for (let i = 0; i < 256; i++) { const e = i / 255; SRGB[i] = Math.round(255 * (e <= 0.0031308 ? e * 12.92 : 1.055 * e ** (1 / 2.4) - 0.055)); }
  // renvoie faux tant que le modèle n'est pas chargé
  function rendre(cv, k, camo, yaw, zoom) {
    const g = jeu(), a = g && atelier(g), v = a && exemplaire(k); if (!v) return false; let n = 0; v.mesh.traverse((o) => { if (o.isMesh && o !== v.ring && o.visible) n++; }); if (n < 1) return false;
    const peint = peinture.vehicule(v.mesh, camo); if (a.mod !== v.mesh) { if (a.mod) a.sc.remove(a.mod); a.mod = v.mesh; a.sc.add(v.mesh); }
    const w = cv.width, h = cv.height, R = g.pr.renderer; if (!a.rt || a.rt.width !== w || a.rt.height !== h) { a.rt?.dispose(); a.rt = new a.RT(w, h, { depthBuffer: true, samples: 4 }); a.px = new Uint8Array(w * h * 4); a.img = new ImageData(w, h); }
    const b = v.bbox || [6, 3, 3], L = Math.max(b[0], 2.5) * (k.includes("obusier") || k.includes("char") || k === "tank" || k === "spg" ? 1.25 : 1.05), H = Math.max(b[1], 1.5), fv = 0.23, d = Math.max((L * 0.5) / (fv * (w / h)), (H * 0.75) / fv) * zoom + L * 0.25, np = 0.4, f = 160, cam = a.cam, q = (np * fv * w) / h, m = np * fv, el = 0.26;
    cam.projectionMatrix.set(np / q, 0, 0, 0, 0, np / m, 0, 0, 0, 0, -(f + np) / (f - np), (-2 * f * np) / (f - np), 0, 0, -1, 0); cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
    cam.position.set(d * Math.cos(el), H * 0.45 + d * Math.sin(el), 0); cam.rotation.order = "YXZ"; cam.rotation.set(-el, Math.PI / 2, 0); cam.scale.set(1, 1, 1); v.mesh.rotation.y = yaw; v.mesh.updateMatrixWorld?.(true);
    const rt0 = R.getRenderTarget(), ac = R.autoClear, cc = R.getClearColor(new g.sun.color.constructor()), ca = R.getClearAlpha();
    try { R.setRenderTarget(a.rt); R.setClearColor(0, 0); R.autoClear = true; R.clear(); R.render(a.sc, cam); R.readRenderTargetPixels(a.rt, 0, 0, w, h, a.px); } finally { R.setRenderTarget(rt0); R.autoClear = ac; R.setClearColor(cc, ca); }
    const D = a.img.data, px = a.px; for (let y = 0; y < h; y++) for (let x = 0, i = (h - 1 - y) * w * 4, j = y * w * 4; x < w; x++, i += 4, j += 4) { const al = px[i + 3], z = al ? 255 / al : 0; D[j] = SRGB[Math.min(255, px[i] * z) | 0]; D[j + 1] = SRGB[Math.min(255, px[i + 1] * z) | 0]; D[j + 2] = SRGB[Math.min(255, px[i + 2] * z) | 0]; D[j + 3] = al; }
    cv.getContext("2d").putImageData(a.img, 0, 0); return camo === "origine" || peint > 0;
  }

  // ---- menu
  let F = null; const vig = {};
  const vignette = (k) => vig[k] || (vig[k] = (() => { if (k === "origine") return "background:linear-gradient(120deg,#626b50 50%,#8a8160 50%)"; const c = document.createElement("canvas"); c.width = 224; c.height = 84; c.getContext("2d").drawImage(peinture.image(k), 0, 0, 560, 210, 0, 0, 224, 84); return `background-image:url(${c.toDataURL("image/jpeg", 0.85)})`; })());
  const cour = () => F.L[F.i].v[F.j];
  function fermer() { if (!F) return; cancelAnimationFrame(F.raf); clearInterval(F.min); window.removeEventListener("keydown", touche, true); F.el.remove(); F = null; if (A?.mod) { A.sc.remove(A.mod); A.mod = null; } }
  function touche(e) { if (F && e.key === "Escape") { e.stopPropagation(); e.preventDefault(); fermer(); } }
  function redessiner() { if (F && !F.raf) F.raf = requestAnimationFrame(tourner); }
  function tourner() {
    if (!F) return; F.raf = 0; const e = F.vise - F.yaw; F.yaw = Math.abs(e) < 0.01 ? F.vise : F.yaw + e * 0.2;
    try {
      const r = F.cv.getBoundingClientRect(), z = Math.min(1.5, devicePixelRatio || 1), w = Math.max(2, Math.round(r.width * z)), h = Math.max(2, Math.round(r.height * z)), k = cour().k; if (F.cv.width !== w || F.cv.height !== h) { F.cv.width = w; F.cv.height = h; }
      F.pret = rendre(F.cv, k, F.essai || camoDe(k), F.yaw, F.zoom);
      const i = F.pret ? F.aFaire.shift() : undefined; if (i !== undefined) { const l = F.L[i], c = F.el.querySelector(`[data-t="${i}"] canvas`), x = i === F.i ? cour() : l.v[l.v.length - 1]; if (!rendre(c, x.k, camoDe(x.k), 0.95, 0.72) && (F.tours[i] = (F.tours[i] || 0) + 1) < 40) F.aFaire.push(i); }
    } catch (err) { noter("aperçu : " + (err?.message || err)); return; }
    if (F.yaw !== F.vise || (F.pret && F.aFaire.length)) redessiner();
  }
  const carte = (k, attr, on) => `<button data-${attr}="${k}" aria-pressed="${on}"><i style="${vignette(k)}"></i><b>${PEINTURES[k].nom}</b></button>`;
  function maj() {
    const v = cour(), d = table()[v.k] || {}, q = (s) => F.el.querySelector(s), K = Object.keys(PEINTURES), c = camoDe(v.k), n = stock(), dep = q(".reg").scrollTop;
    q("header span").innerHTML = `<b>${n}</b>${$t("ravitaillement")}`; q(".nom").innerHTML = `<b></b><span></span>`; q(".nom b").textContent = d.name || v.k; q(".nom span").textContent = PEINTURES[F.essai || c].nom;
    F.el.querySelectorAll("[data-t]").forEach((b) => b.setAttribute("aria-pressed", +b.dataset.t === F.i));
    q(".bas").innerHTML = F.L[F.i].v.map((x, i) => `<button data-v="${i}" aria-pressed="${i === F.j}">${x.mk}</button>`).join("") + `<button data-a="tour">${$t("Tourner")}</button>`;
    q(".reg").innerHTML = S.ouvert
      ? `<h3>${$t("Camouflage")}</h3>${F.msg ? `<p class="fait">${F.msg}</p>` : ""}<div class="cam">${K.filter((k) => !PEINTURES[k].pays).map((k) => carte(k, "c", k === c)).join("")}</div><h3>${$t("Armées")}</h3><div class="cam">${K.filter((k) => PEINTURES[k].pays).map((k) => carte(k, "c", k === c)).join("")}</div><div class="pile"><button data-a="ligne">${$t("Peindre toute la ligne")}</button><button data-a="tous">${$t("Peindre tous les véhicules")}</button></div>`
      : `<h3>${$t("Atelier de peinture")}</h3><p>${$t("Achète l'atelier une seule fois : il reste débloqué pour toujours, dans toutes tes parties. Ensuite, peindre est gratuit.")}</p><p class="gros prix">${PRIX} <small>${$t("ravitaillement")}</small></p><button class="go" data-a="achat" ${n < PRIX ? "disabled" : ""}>${n < PRIX ? $t("Pas assez de ravitaillement") : $t("Acheter l'atelier")}</button><p class="not" style="margin-top:14px">${$t("Voir un camouflage sur ce véhicule avant d'acheter :")}</p><div class="cam">${K.slice(1).map((k) => carte(k, "e", k === F.essai)).join("")}</div>`;
    q(".reg").scrollTop = dep; redessiner();
  }
  function clic(e) {
    const b = e.target.closest("button"); if (!b || !F || b.disabled) return; const d = b.dataset, v = cour(); F.msg = ""; try { jeu()?.sound?.click?.(); } catch (_) {}
    const nom = PEINTURES[camoDe(v.k)].nom, refaire = (l) => { F.tours = {}; for (const i of l) if (!F.aFaire.includes(i)) F.aFaire.push(i); };
    if (d.x) return fermer();
    if (d.t) { F.i = +d.t; F.j = F.L[F.i].v.length > 1 ? F.L[F.i].v.length - 1 : 0; F.essai = F.essai && !S.ouvert ? F.essai : null; }
    else if (d.v) F.j = +d.v;
    else if (d.e) F.essai = F.essai === d.e ? null : d.e;
    else if (d.c) { if (d.c === "origine") delete S.camos[v.k]; else S.camos[v.k] = d.c; garder(); refaire([F.i]); }
    else if (d.a === "tour") { F.vise += Math.PI / 2; return redessiner(); }
    else if (d.a === "achat") { const f = fob(); if (!f || S.ouvert || stock() < PRIX) return maj(); f.supply -= PRIX; S.ouvert = true; if (F.essai) S.camos[v.k] = F.essai; F.essai = null; garder(); F.msg = $t("Atelier débloqué. Choisis un camouflage."); refaire([F.i]); }
    else if (d.a === "ligne" || d.a === "tous") { const k = camoDe(v.k), tous = d.a === "tous"; for (const l of tous ? F.L : [F.L[F.i]]) for (const x of l.v) if (k === "origine") delete S.camos[x.k]; else S.camos[x.k] = k; garder(); F.msg = nom + (tous ? $t(" : appliqué à tous les véhicules.") : $t(" : appliqué à toute la ligne.")); refaire(tous ? F.L.map((_, i) => i) : [F.i]); }
    try { passe(); } catch (_) {} maj();
  }
  function ouvrir(kind) {
    if (F) return; const L = lignes(); if (!L.length) return;
    if (!document.getElementById("vrc-style")) { const s = document.createElement("style"); s.id = "vrc-style"; s.textContent = STYLE; document.head.append(s); }
    let i = Math.max(0, L.findIndex((l) => l.v.some((x) => x.k === kind))), j = L[i].v.findIndex((x) => x.k === kind); if (j < 0) j = L[i].v.length > 1 ? 1 : 0;
    const el = document.createElement("div"); el.id = "vrc"; el.setAttribute("role", "dialog"); el.setAttribute("aria-label", $t("Camouflage des véhicules"));
    el.innerHTML = `<header><h2>${$t("Garage")}</h2><button data-x="1">${$t("Véhicules")}</button><button aria-pressed="true">${$t("Camouflage")}</button><span></span><button data-x="1">${$t("Fermer")}</button></header><div class="cor"><div class="typ">${L.map((l, n) => `<button data-t="${n}"><canvas width="224" height="84"></canvas></button>`).join("")}</div><div class="sc"><canvas></canvas><div class="nom"></div><div class="bas"></div></div><div class="reg"></div></div>`;
    L.forEach((l, n) => el.querySelector(`[data-t="${n}"]`).append(l.nom)); document.body.append(el); const cv = el.querySelector(".sc>canvas");
    F = { el, cv, L, i, j, yaw: 0.95, vise: 0.95, zoom: 1, raf: 0, essai: null, msg: "", aFaire: L.map((_, n) => n), tours: {}, pret: false };
    for (const n of ["pointerdown", "pointerup", "pointermove", "mousedown", "mouseup", "click", "dblclick", "contextmenu", "wheel"]) el.addEventListener(n, (e) => e.stopPropagation());
    el.addEventListener("click", clic); let x = null; cv.addEventListener("pointerdown", (e) => { x = e.clientX; cv.setPointerCapture?.(e.pointerId); }); cv.addEventListener("pointerup", () => { x = null; });
    cv.addEventListener("pointermove", (e) => { if (x === null || !F) return; F.yaw = F.vise = F.yaw + (e.clientX - x) * 0.01; x = e.clientX; redessiner(); });
    cv.addEventListener("wheel", (e) => { e.preventDefault(); if (F) { F.zoom = Math.max(0.45, Math.min(1.3, F.zoom * (e.deltaY > 0 ? 1.1 : 1 / 1.1))); redessiner(); } }, { passive: false });
    let vu = -1; F.min = setInterval(() => { if (!F) return; if (!F.pret || F.aFaire.length) redessiner(); const n = stock(); if (n !== vu) { if (vu >= 0 && (!S.ouvert && (n >= PRIX) !== (vu >= PRIX))) maj(); else F.el.querySelector("header span b").textContent = n; vu = n; } }, 350);
    window.addEventListener("keydown", touche, true); maj();
  }

  // ---- onglet dans le Motor Pool
  function onglet(vb) {
    const nav = vb.querySelector(".parm__tabs"); if (!nav || nav.querySelector(".vrc-onglet")) return; const b = document.createElement("button"); b.type = "button"; b.className = "parm__tab vrc-onglet"; b.innerHTML = (S.ouvert ? "" : CADENAS) + $t("Camouflage"); nav.append(b);
  }
  const surOnglet = (e) => { const b = e.target.closest?.(".vrc-onglet"); if (!b) return; e.stopImmediatePropagation(); e.preventDefault(); if (e.type === "click") ouvrir(b.closest(".vb")?.querySelector("[data-vb-tile].is-sel")?.dataset.vbTile); };
  window.addEventListener("pointerdown", surOnglet, true); window.addEventListener("click", surOnglet, true);
  etat.atelier = { ouvrir, fermer, reglages: S, peinture };
  return { onglet, retirer() { fermer(); clearInterval(ronde); window.removeEventListener("pointerdown", surOnglet, true); window.removeEventListener("click", surOnglet, true); document.getElementById("vrc-style")?.remove(); document.querySelectorAll(".vrc-onglet").forEach((b) => b.remove()); } };
}
