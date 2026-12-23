// Peinture des véhicules : pose un camouflage sur les plaques d'un véhicule (du mod ou du jeu) sans toucher aux roues, vitres, phares et armes.
// Le modèle du jeu n'est pas modifié : chaque camouflage a sa copie de la géométrie, partagée entre les véhicules du même modèle.
import { PEINTURES, motif, TAILLE, BANDE } from "./motifs.js?v=2.0.0";

const PLAQUES = new Set(["blind", "corps", "vert", "camo", "sable", "marque", "porte", "era", "nacelle", "fonte", "etoile", "immat"]);                                // tuiles du mod
const PLAQUES_JEU = new Set(["hull", "deck", "mark", "glacis", "ramp", "body", "top", "armour", "roof", "skirt", "plate", "cab", "plain", "guard", "tank", "sleeve", "door", "chassis", "cabTop", "floor", "shroud", "hood", "fender", "panel", "bed", "sides", "shell"]);
const UNI = { jante: "jante", galet: "jante", toile: "toile", jerry: "jerrican", siege: "siege", can: "jerrican", bin: "jerrican", box: "jerrican", bag: "toile", tarp: "toile", drum: "jerrican", seat: "siege", rag: "toile" };
// buggy du jeu : sa recette n'est pas accessible, ses plaques sont connues
const CONNUS = { vehBuggy: [["hood", 0x626b50],["tub", 0x626b50],["floor", null],["cage", null],["tread", null],["face", null],["seat", 0x2e302a],["gun", null],["can", 0x58603f],["jerry", 0x56603e],["lit", null],["screen", null]] };
const lum = (h) => (h >> 16) * 0.299 + ((h >> 8) & 255) * 0.587 + (h & 255) * 0.114;
const vertJeu = (h) => Math.abs((h >> 16) - 0x62) + Math.abs(((h >> 8) & 255) - 0x6b) + Math.abs((h & 255) - 0x50) < 14;
const lin = (v) => (v / 255) ** 2.2;

export function creerPeinture(noter) {
  const recettes = new Map(), plans = new Map(), copies = new WeakMap(), mats = new WeakMap(), textures = {};
  let cherche = 0;

  // ---- recettes du jeu : elles sont dans les modules déjà chargés
  async function chercherRecettes() {
    if (performance.now() - cherche < 4000) return; cherche = performance.now();
    const vus = (chercherRecettes.vus ||= new Set());
    const voir = (v, n) => { if (!v || typeof v !== "object" || n > 3) return; if (typeof v.build === "function" && typeof v.id === "string") { if (!recettes.has(v.id)) recettes.set(v.id, v); return; } for (const k of Object.keys(v)) { try { voir(v[k], n + 1); } catch (_) {} } };
    const liens = new Set([...performance.getEntriesByType("resource").map((e) => e.name), ...[...document.querySelectorAll('link[rel="modulepreload"]')].map((l) => l.href)]);
    for (const u of liens) if (!vus.has(u) && /\/assets\/(b\d+|veh\w*|arch\w*)-[^/?#]+\.js$/.test(u)) { vus.add(u); try { voir(await import(u), 0); } catch (_) {} }
  }

  // ---- liste ordonnée des plaques d'un modèle : on rejoue sa construction à blanc
  class Attribut {} class Forme { constructor() { this.attributes = {}; } setAttribute() { return this; } setIndex() { return this; } } class Boite extends Forme { constructor() { super(); this.attributes.position = new Attribut(); } }
  const vide = new Proxy(function () {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : vide), apply: () => vide, set: () => true });
  function plan(id) {
    if (plans.has(id)) return plans.get(id); const r = recettes.get(id), connu = CONNUS[id]; if (!r && !connu) return null; const T = connu ? connu.map(([nom, c]) => ({ nom, c })) : [];
    const rien = () => new Boite(), n = { r: Math.random, origin: null, tiles: new Map(), tile(nom, f) {
      const e = { nom, c: null }; T.push(e); n.tiles.set(nom, e);
      const l = new Proxy({}, { set: () => true, get: (_, k) => (k === "r" ? Math.random : k === "fill" ? (c) => { if (typeof c === "number") e.c = c; else if (/^#[\da-f]{6}$/i.test(c)) e.c = parseInt(c.slice(1), 16); return l; } : k === "x0" || k === "y0" ? 0 : k === "noiseFn" ? () => () => 0.5 : /^(ctx|_h|_ctx)$/.test(String(k)) ? vide : () => l) });
      try { f?.(l); } catch (_) {} return nom;
    } };
    for (const k of ["box", "rbox", "cyl", "cone", "sphere", "torus", "pipe", "lathe", "add", "base", "lvBox"]) n[k] = rien;
    if (!connu) try { r.build(n); } catch (_) {}
    const mod = id.startsWith("mickael.vehicules:"), p = T.map(({ nom, c }) => {
      if (mod ? PLAQUES.has(nom) : (c !== null && vertJeu(c)) || (PLAQUES_JEU.has(nom) && c !== null && lum(c) > 60)) return { type: "camo" };
      return UNI[nom] && c !== null && (mod || lum(c) > 35) ? { type: "uni", quoi: UNI[nom], c } : null;
    });
    plans.set(id, p); return p;
  }
  const idDe = (nom) => { let s = nom.slice(5); for (;;) { if (recettes.has(s) || CONNUS[s]) return s; const i = s.lastIndexOf(":"); if (i <= 0) return null; s = s.slice(0, i); } };

  // ---- image du camouflage : motif des soldats, éraflures et points de rouille
  function image(k) {
    if (image[k]) return image[k]; const d = motif(PEINTURES[k].motif), a = document.createElement("canvas"), c = document.createElement("canvas"); a.width = a.height = TAILLE; a.getContext("2d").putImageData(new ImageData(new Uint8ClampedArray(d.buffer), TAILLE, TAILLE), 0, 0);
    c.width = c.height = 1024; const x = c.getContext("2d"); let g = 7; const r = () => { g = (g * 16807) % 2147483647; return g / 2147483647; };
    x.imageSmoothingEnabled = false; x.drawImage(a, 0, BANDE, TAILLE, TAILLE - BANDE, 0, 0, 1024, 1024);
    for (let i = 0; i < 90; i++) { const u = r() * 1024, v = r() * 1024, t = r() * 6.28, l = 5 + r() * 26; x.strokeStyle = r() < 0.6 ? "rgba(225,220,205,.28)" : "rgba(35,30,24,.3)"; x.lineWidth = 1 + r(); x.beginPath(); x.moveTo(u, v); x.lineTo(u + Math.cos(t) * l, v + Math.sin(t) * l); x.stroke(); }
    for (let i = 0; i < 46; i++) { const s = 2 + r() * 7; x.fillStyle = `rgba(110,62,34,${k === "neige" ? 0.2 : 0.33})`; x.beginPath(); x.ellipse(r() * 1024, r() * 1024, s, s * (0.4 + r() * 0.6), r() * 3, 0, 7); x.fill(); }
    return (image[k] = c);
  }
  let Tex = null, srgb = null;
  function texture(k) {
    if (textures[k]) return textures[k]; const c = image(k); let t = new Tex(c); if (t.isDataTexture) t = new Tex(new Uint8Array(c.getContext("2d").getImageData(0, 0, c.width, c.height).data.buffer), c.width, c.height); t.colorSpace = srgb; t.wrapS = t.wrapT = 1002; t.magFilter = 1006; t.minFilter = 1008; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return (textures[k] = t);
  }

  // ---- matières : copies de celle du jeu (elles gardent ses effets : roues qui tournent, neige, ombres)
  function matieres(m, k) {
    let o = mats.get(m); if (!o) mats.set(m, (o = {}));
    const copie = (carte) => { const c = m.clone(); c.onBeforeCompile = m.onBeforeCompile; c.customProgramCacheKey = m.customProgramCacheKey; c.userData = m.userData; c.vertexColors = true; if (carte) c.map = carte; c.needsUpdate = true; return c; };
    o.base ||= copie(null); return [(o[k] ||= copie(texture(k))), o.base];
  }

  // ---- géométrie : plaques à peindre d'abord, le reste ensuite
  function geometrie(g, k, classe) {
    let o = copies.get(g); if (!o) copies.set(g, (o = {})); if (o[k] !== undefined) return o[k];
    const s = g.index ? g.toNonIndexed() : g, A = s.attributes, N = A.position.count, P = A.position, E = 3.4, uni = PEINTURES[k].uni, t = N / 3, C = new Uint8Array(t), teinte = new Float32Array(t * 3).fill(1); let n = 0;
    for (let i = 0; i < t; i++) { const q = classe(A, i * 3); if (!q) continue; if (q.type === "camo") { C[i] = 1; n++; } else { const h = uni[q.quoi]; if (h !== undefined) for (let e = 0; e < 3; e++) teinte[i * 3 + e] = Math.min(9, lin((h >> (16 - 8 * e)) & 255) / Math.max(0.004, lin((q.c >> (16 - 8 * e)) & 255))); } }
    if (!n) return (o[k] = null);
    const ordre = new Uint32Array(t); let a = 0, b = n; for (let i = 0; i < t; i++) ordre[C[i] ? a++ : b++] = i;
    const G = new g.constructor.prototype.constructor(), Att = P.constructor;
    for (const nom of Object.keys(A)) {
      if (nom === "uv" || nom === "color") continue; const z = A[nom], w = z.itemSize, src = z.array, d = new src.constructor(N * w);
      if (z.isInterleavedBufferAttribute) continue; for (let i = 0; i < t; i++) d.set(src.subarray(ordre[i] * 3 * w, ordre[i] * 3 * w + 3 * w), i * 3 * w);
      G.setAttribute(nom, new Att(d, w, z.normalized));
    }
    const uv = new Float32Array(N * 2), col = new Float32Array(N * 3), p = P.array, U = A.uv?.array, K = A.color?.array;
    for (let i = 0; i < t; i++) {
      const j = ordre[i] * 3, v = (q, e) => p[(j + q) * 3 + e];
      if (i < n) {   // dépliage continu en mètres, décalé pour ne jamais tomber sur les roues de l'atlas
        const u = [0, 1, 2].map((e) => v(1, e) - v(0, e)), w = [0, 1, 2].map((e) => v(2, e) - v(0, e)), r = [Math.abs(u[1] * w[2] - u[2] * w[1]), Math.abs(u[2] * w[0] - u[0] * w[2]), Math.abs(u[0] * w[1] - u[1] * w[0])], ax = r[1] > r[0] && r[1] > r[2] ? 1 : r[0] > r[2] ? 0 : 2;
        for (let q = 0; q < 3; q++) { uv[(i * 3 + q) * 2] = 12 + (ax === 0 ? v(q, 2) + 1.3 : v(q, 0)) / E; uv[(i * 3 + q) * 2 + 1] = 12 + (ax === 1 ? v(q, 2) + 2.1 : v(q, 1)) / E; }
      } else if (U) uv.set(U.subarray(j * 2, j * 2 + 6), i * 6);
      for (let q = 0; q < 3; q++) for (let e = 0; e < 3; e++) col[(i * 3 + q) * 3 + e] = i < n ? 1 : (K ? K[(j + q) * 3 + e] : 1) * teinte[ordre[i] * 3 + e];
    }
    G.setAttribute("uv", new Att(uv, 2)); G.setAttribute("color", new Att(col, 3)); G.userData = g.userData;
    G.addGroup(0, n * 3, 0); if (n < t) G.addGroup(n * 3, (t - n) * 3, 1);
    G.computeBoundingBox(); G.computeBoundingSphere(); if (s !== g) s.dispose(); return (o[k] = G);
  }
  const classeAtlas = (g, p) => { const U = g.attributes.uv.array; let mx = -9; for (let i = 1; i < U.length; i += 2) if (U[i] > mx) mx = U[i]; const l0 = Math.floor((1 - mx) * hauteur(g)); return (A, i) => { const u = A.uv.array, x = (u[i * 2] + u[i * 2 + 2] + u[i * 2 + 4]) / 3, y = (u[i * 2 + 1] + u[i * 2 + 3] + u[i * 2 + 5]) / 3; return p[Math.floor(x * 4) + 4 * (Math.floor((1 - y) * hauteur(g)) - l0)] || null; }; };
  const lignes = new WeakMap(), hauteur = (g) => lignes.get(g) || 4;
  // Humvee (couleurs peintes sur les sommets) : la caisse est sable
  const classeHumvee = (A, i) => { const c = A.color.array, m = [0, 1, 2].map((e) => ((c[i * 3 + e] + c[i * 3 + 3 + e] + c[i * 3 + 6 + e]) / 3) ** (1 / 2.2) * 255); return m[0] > 105 && m[0] - m[2] > 14 ? { type: "camo" } : null; };

  // la classe « texture » du jeu est prise sur le premier objet texturé de la scène
  function trouverTexture() { window.__game?.scene?.traverse?.((o) => { const c = !Tex && o.isMesh && !Array.isArray(o.material) && o.material?.map; if (c?.image && c.colorSpace && !c.isRenderTargetTexture) { Tex = c.constructor; srgb = c.colorSpace; } }); }

  function maillage(m, k) {
    const d = m.userData; if (d.vcCamo === k) return !!d.vcOrig || k === "origine"; const o = d.vcOrig || { g: m.geometry, m: m.material };
    if (k === "origine") { if (d.vcOrig) { m.geometry = o.g; m.material = o.m; delete d.vcOrig; } d.vcCamo = k; return true; }
    if (Array.isArray(o.m) || !o.g?.attributes?.position) return false;
    let classe, base = o.m; const hv = o.g.userData?.humvee;
    if (hv) classe = classeHumvee;
    else { if (!m.name?.startsWith("prop:") || !o.m.map?.image || !o.g.attributes.uv) return false; const id = idDe(m.name), p = id && plan(id); if (!p) { chercherRecettes(); return false; } lignes.set(o.g, (o.m.map.image.height || 1024) / 256); if (!Tex) { Tex = o.m.map.constructor; srgb = o.m.map.colorSpace; } classe = classeAtlas(o.g, p); }
    if (!Tex) trouverTexture(); if (!Tex) return false; const G = geometrie(o.g, k, classe); d.vcCamo = k; if (!G) return false;
    d.vcOrig = o; d.noInstance = true; m.geometry = G; m.material = matieres(base, k); return true;
  }
  // peint tout un véhicule ; renvoie le nombre de pièces peintes
  function vehicule(racine, k) { let n = 0; racine?.traverse?.((m) => { if (m.isMesh && !m.isInstancedMesh && (m.name?.startsWith("prop:") || m.geometry?.userData?.humvee || m.userData.vcOrig)) { try { if (maillage(m, k)) n++; } catch (err) { m.userData.vcCamo = k; noter("peinture " + m.name + " : " + (err?.message || err)); } } }); return n; }
  chercherRecettes();
  return { recettes, vehicule, image, chercherRecettes, plan };
}
