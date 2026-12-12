// Véhicules réalistes — Dropnauts
// Ajoute 3 versions (Mk1, Mk2, Mk3) au buggy, à l'APC et au camion cargo, avec leurs propres modèles 3D,
// et une ligne « VERSION » dans le menu de construction du Motor Pool pour choisir la version.
import { RECETTES as RECETTES_BASE } from "./recettes.js?v=1.4.0";
import { CHARS } from "./chars.js?v=1.4.0";
const RECETTES = { ...RECETTES_BASE, ...CHARS };

// --- Humvee (Buggy Mk3) : vrai modèle 3D chargé depuis modeles/humvee.json.
// La recette ci-dessous n'est qu'une silhouette aux mêmes dimensions : le jeu s'en sert pour la taille,
// puis le mod remplace son maillage par celui du Humvee dès qu'il est posé dans la scène.
const HUMVEE_ID = "mickael.vehicules:buggy_mk3";
const HV_TAILLE = [4.959, 2.595, 2.656];
{
  const [L, H, W] = HV_TAILLE, sable = 12101758;
  RECETTES[HUMVEE_ID] = { id: HUMVEE_ID, wheel: [], tiles: {}, parts: [
    { op: "box", color: sable, w: L, h: 0.75, d: W - 0.4, x: 0, y: 0.55, z: 0 },
    { op: "box", color: sable, w: 2.4, h: 0.6, d: W - 0.5, x: -0.4, y: 1.3, z: 0 },
    ...[[1.98, 1], [1.98, -1], [-1.51, 1], [-1.51, -1]].map(([x, c]) => ({ op: "box", color: 2236962, w: 0.96, h: 0.96, d: 0.36, x, y: 0, z: c * 0.95 })),
    { op: "box", color: 3355443, w: 0.1, h: 0.4, d: 0.1, x: 0.78, y: 1.9, z: 0 },
    { op: "box", color: sable, w: 0.01, h: 0.01, d: 0.01, x: L / 2 - 0.005, y: H - 0.01, z: W / 2 - 0.005 },
    { op: "box", color: sable, w: 0.01, h: 0.01, d: 0.01, x: -L / 2 + 0.005, y: 0, z: -W / 2 + 0.005 },
  ] };
}

const VERSION = "1.4.0";
const NS = "mickael.vehicules:";
const P = (n) => NS + n;

// Versions : clé du jeu → [Mk1, Mk2, Mk3]
const VARIANTES = {
  buggy: [
    { k: "buggy_mk1", mk: "Mk1", nom: "Buggy Mk1", type: "Tout-terrain léger", prop: "buggy_mk1",
      stats: { hp: 180, armour: 2, speed: 12.5, cost: 60, build: 30, gun: { fwd: .5, h: 1.96, barrel: .6 }, bbox: [3.4, 1.8, 1.9],
               info: "tout-terrain ultraléger, arceaux, mitrailleuse sur pivot, 3 places" } },
    { k: "buggy_mk2", mk: "Mk2", nom: "Buggy Mk2", type: "Véhicule d'attaque", prop: "buggy_mk2",
      stats: { hp: 200, armour: 3, speed: 11, cost: 75, build: 35, gun: { fwd: -.15, h: 2.2, barrel: .7 }, bbox: [4.0, 2.2, 2.0],
               info: "véhicule léger d'attaque, cage d'arceaux, mitrailleuse sur affût, 3 places" } },
    { k: "buggy_mk3", mk: "Mk3", nom: "Humvee", type: "Humvee blindé", prop: "buggy_mk3",
      stats: { hp: 240, armour: 4, speed: 10, cost: 95, build: 40, gun: { fwd: 0.78, h: 2.48, barrel: 1.36 }, bbox: [4.959, 2.595, 2.656],
               info: "Humvee blindé, mitrailleuse lourde M2 sur affût tournant, 3 places" } },
  ],
  apc: [
    { k: "apc_mk1", mk: "Mk1", nom: "APC Mk1", type: "BTR 8x8", prop: "apc_mk1",
      stats: { hp: 440, armour: 6, speed: 8.5, cost: 130, build: 50, bbox: [7.1, 2.4, 2.9],
               turret: { prop: P("apc_mk1_tourelle"), x: .4, y: 1.8, traverse: 2.5 }, gun: { fwd: .4, h: 2.22, barrel: 2.6 },
               info: "8x8 à coque en bateau, portes latérales, tourelle conique, emporte 6" } },
    { k: "apc_mk2", mk: "Mk2", nom: "APC Mk2", type: "MRAP 6x6 anti-mines", prop: "apc_mk2",
      stats: { hp: 560, armour: 9, speed: 7, cost: 160, build: 55, bbox: [7.4, 3.3, 3.0], weapon: "vMg", turret: null, pintle: true,
               gun: { fwd: -.6, h: 3.15, barrel: .9 }, info: "MRAP 6x6, coque en V, vitres blindées, tourelleau mitrailleuse, emporte 6" } },
    { k: "apc_mk3", mk: "Mk3", nom: "APC Mk3", type: "VBTT 8x8 canon de 25 mm", prop: "apc_mk3",
      stats: { hp: 540, armour: 8, speed: 7.5, cost: 190, build: 60, bbox: [7.8, 2.9, 3.0],
               turret: { prop: P("apc_mk3_tourelle"), x: .6, y: 1.91, traverse: 2.8 }, gun: { fwd: .6, h: 2.39, barrel: 3.6 },
               info: "8x8 blindé, tourelle téléopérée 25 mm, grilles anti-roquettes, emporte 6" } },
  ],
  truck: [
    { k: "camion_mk1", mk: "Mk1", nom: "Camion Mk1", type: "6x6 cabine ouverte", prop: "camion_mk1",
      stats: { hp: 320, armour: 3, speed: 8.5, cost: 85, build: 38, bbox: [7.6, 2.9, 2.4], info: "6x6 cabine ouverte bâchée, emporte 7, sans arme" } },
    { k: "camion_mk2", mk: "Mk2", nom: "Camion Mk2", type: "6x6 à long capot", prop: "camion_mk2",
      stats: { hp: 360, armour: 4, speed: 8, cost: 100, build: 40, bbox: [7.7, 3.0, 2.5], info: "6x6 à long capot, plateau bâché, emporte 7, sans arme" } },
    { k: "camion_mk3", mk: "Mk3", nom: "Camion Mk3", type: "6x6 cabine blindée", prop: "camion_mk3",
      stats: { hp: 420, armour: 5, speed: 7.5, cost: 120, build: 45, bbox: [7.6, 3.1, 2.6], info: "6x6 cabine blindée, trappe de tir, emporte 7, sans arme" } },
  ],
  tank: [
    { k: "char_mk1", mk: "Mk1", nom: "Char Mk1", type: "Char léger de reconnaissance", prop: "char_mk1",
      stats: { hp: 520, armour: 8, speed: 7.5, cost: 150, build: 50,
               turret: { prop: P("char_mk1_tourelle"), x: .2, y: 1.33, traverse: 1.6 }, gun: { fwd: .2, h: 1.73, barrel: 3.3 }, gun2: { fwd: .2, along: .6, side: -.35, h: 2.25 },
               info: "char léger rapide, canon court, mitrailleuse de coupole" } },
    { k: "char_mk2", mk: "Mk2", nom: "Char Mk2", type: "Char de combat moderne", prop: "char_mk2",
      stats: { hp: 900, armour: 14, speed: 5.2, cost: 240, build: 80,
               turret: { prop: P("char_mk2_tourelle"), x: -.3, y: 1.4, traverse: 1.3 }, gun: { fwd: -.3, h: 1.86, barrel: 5.8 }, gun2: { fwd: -.3, along: 1.1, side: .62, h: 2.42 },
               info: "tourelle en flèche, jupes latérales, mitrailleuse téléopérée" } },
    { k: "char_mk3", mk: "Mk3", nom: "Char Mk3", type: "Char lourd d'assaut", prop: "char_mk3",
      stats: { hp: 1150, armour: 18, speed: 4.2, cost: 300, build: 95,
               turret: { prop: P("char_mk3_tourelle"), x: -.2, y: 1.55, traverse: 1.0 }, gun: { fwd: -.2, h: 2.05, barrel: 6.55 }, gun2: { fwd: -.2, along: .95, side: -.7, h: 2.8 },
               info: "char lourd, blindage réactif, grilles anti-roquettes, 2 mitrailleuses" } },
  ],
};

// --- construction d'un modèle à partir d'une recette JSON, avec dimensions réelles (bbox) et roues qui tournent.
// Le jeu anime les roues d'un modèle quand celui-ci déclare « wheel » (centres, largeur, rayon, textures du pneu et de la jante).
const NFS = ["round", "rTop", "seg", "rings", "open", "center", "uvWhole", "rx", "ry", "rz", "sx", "sy", "sz", "tension", "radial"];
const options = (p) => { const o = {}; for (const k of NFS) if (p[k] != null) o[k] = p[k]; return o; };
const arr = (v, n = 3) => Math.round(v * 10 ** n) / 10 ** n;

function roues(r) {
  const parts = r.parts || [];
  const groupes = new Map();
  for (const p of parts) {
    if (p.op !== "cyl" || p.tile !== "pneu" || Math.abs((p.rx || 0) - Math.PI / 2) > .05 || Math.abs(p.z || 0) < .3) continue;
    const x = p.x || 0, y = p.y || 0, z = p.z || 0;
    let w = p.h;
    for (const q of parts) {
      if ((q.x || 0) !== x || (q.y || 0) !== y || (q.z || 0) !== z) continue;
      if (q.op === "cyl" && q.tile === "jante") w = Math.max(w, q.h);
      if (q.op === "torus" && q.tile === "pneu") w = Math.max(w, q.tube * 2);
    }
    let R = p.r;
    for (const q of parts) if (q.op === "torus" && q.tile === "pneu" && (q.x || 0) === x && (q.y || 0) === y && (q.z || 0) === z) R = Math.max(R, q.r + q.tube);
    const cle = [arr(Math.abs(z)), arr(R), arr(w)].join("|");
    let g = groupes.get(cle);
    if (!g) groupes.set(cle, g = { tiles: ["pneu", "jante"].filter((t) => r.tiles && r.tiles[t]), pts: [], z: Math.abs(z), w, r: R });
    if (!g.pts.some((c) => c[0] === x && c[1] === y)) g.pts.push([x, y]);
  }
  const sortie = [];
  for (const g of groupes.values()) for (let i = 0; i < g.pts.length; i += 8) sortie.push({ ...g, pts: g.pts.slice(i, i + 8) });
  return sortie;
}

function modele(id, r, bbox) {
  const listeRoues = r.wheel ? r.wheel : roues(r);
  return {
    id, name: id, bbox: bbox || undefined,
    build(n) {
      if (r.origin) n.origin = [r.origin[0], r.origin[1]];
      const tuiles = new Map();
      for (const [nom, t] of Object.entries(r.tiles || {})) {
        tuiles.set(nom, n.tile(nom, (l) => { l.fill(t.color ?? 8421504); for (const [c, ...d] of t.fx || []) l[c](...d); },
          t.mat || t.sway != null ? { mat: t.mat, sway: t.sway } : null));
      }
      const couleurs = new Map();
      const tuileCouleur = (p) => {
        const c = p.color ?? 8421504, cle = c.toString(16) + "|" + (p.mat || "");
        let t = couleurs.get(cle);
        if (!t) { t = n.tile("mod_" + cle.replace("|", "_"), (l) => { l.fill(c); l.mottle(.08); }, p.mat ? { mat: p.mat } : null); couleurs.set(cle, t); }
        return t;
      };
      for (const p of r.parts) {
        const t = p.tile != null ? tuiles.get(p.tile) : tuileCouleur(p), o = options(p), x = p.x || 0, y = p.y || 0, z = p.z || 0;
        switch (p.op) {
          case "box": n.box(t, p.w, p.h, p.d, x, y, z, o); break;
          case "rbox": n.rbox(t, p.w, p.h, p.d, x, y, z, o); break;
          case "cyl": n.cyl(t, p.r, p.h, x, y, z, o); break;
          case "cone": n.cone(t, p.r, p.h, x, y, z, o); break;
          case "sphere": n.sphere(t, p.r, x, y, z, o); break;
          case "torus": n.torus(t, p.r, p.tube, x, y, z, o); break;
          case "pipe": n.pipe(t, p.pts, p.radius, o); break;
          case "lathe": n.lathe(t, p.profile, x, y, z, o); break;
        }
      }
      if (listeRoues.length) { const w = n.wheel || (n.wheel = []); for (const g of listeRoues) w.push(g.belt ? { ...g } : { tiles: g.tiles, pts: g.pts, z: g.z, w: g.w, r: g.r }); }
    },
  };
}

// Taille réelle d'un modèle (même calcul que le jeu) : le jeu met le modèle à l'échelle min(bbox / taille),
// donc avec bbox = taille réelle le modèle garde exactement ses dimensions.
function tourne(p, [x, y, z]) {
  const rx = p.rx || 0, ry = p.ry || 0, rz = p.rz || 0;
  let a = [x, y * Math.cos(rx) - z * Math.sin(rx), y * Math.sin(rx) + z * Math.cos(rx)];
  a = [a[0] * Math.cos(ry) + a[2] * Math.sin(ry), a[1], -a[0] * Math.sin(ry) + a[2] * Math.cos(ry)];
  return [a[0] * Math.cos(rz) - a[1] * Math.sin(rz), a[0] * Math.sin(rz) + a[1] * Math.cos(rz), a[2]];
}
function taille(r) {
  const mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
  const add = (q) => { for (let i = 0; i < 3; i++) { mn[i] = Math.min(mn[i], q[i]); mx[i] = Math.max(mx[i], q[i]); } };
  for (const p of r.parts || []) {
    const sx = p.sx || 1, sy = p.sy || 1, sz = p.sz || 1, c = !!p.center; let lo, hi;
    switch (p.op) {
      case "box": case "rbox": lo = [-p.w / 2, c ? -p.h / 2 : 0, -p.d / 2]; hi = [p.w / 2, c ? p.h / 2 : p.h, p.d / 2]; break;
      case "cyl": case "cone": lo = [-p.r, c ? -p.h / 2 : 0, -p.r]; hi = [p.r, c ? p.h / 2 : p.h, p.r]; break;
      case "sphere": lo = [-p.r, -p.r, -p.r]; hi = [p.r, p.r, p.r]; break;
      case "torus": { const R = p.r + p.tube; lo = [-R, -R, -p.tube]; hi = [R, R, p.tube]; break; }
      case "pipe": for (const q of p.pts) add(q); continue;
      case "lathe": { const R = Math.max(...p.profile.map((q) => q[0])), H = Math.max(...p.profile.map((q) => q[1])); lo = [-R, 0, -R]; hi = [R, H, R]; break; }
      default: continue;
    }
    for (const x of [lo[0] * sx, hi[0] * sx]) for (const y of [lo[1] * sy, hi[1] * sy]) for (const z of [lo[2] * sz, hi[2] * sz]) {
      const q = tourne(p, [x, y, z]); add([q[0] + (p.x || 0), q[1] + (p.y || 0), q[2] + (p.z || 0)]);
    }
  }
  return mx.map((v, i) => Math.round((v - mn[i]) * 1000) / 1000);
}
const TAILLE = {};
for (const [id, r] of Object.entries(RECETTES)) TAILLE[id] = taille(r);
const BASE_DE = {};
for (const [base, liste] of Object.entries(VARIANTES)) for (const v of liste) BASE_DE[P(v.k)] = base;

// --- Humvee : chargement du modèle et remplacement du maillage du Buggy Mk3
function installerHumvee(etat) {
  const HV = { pret: false, attente: new Set(), donnees: null };
  const NOM = "prop:" + HUMVEE_ID;
  const estHumvee = (o) => o && o.isMesh && typeof o.name === "string" && o.name.startsWith(NOM) &&
    (o.name.length === NOM.length || o.name[NOM.length] === ":");
  const b64 = (s, T) => { const bin = atob(s), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return new T(u.buffer); };

  // fabrique les géométries avec les classes du jeu (prises sur le premier maillage rencontré)
  function geometries(m) {
    if (HV.geo) return true;
    const D = HV.donnees;
    if (!D) return false;
    const G = m.geometry.constructor, A = m.geometry.attributes.position.constructor;
    const faire = (p) => {
      const q = b64(p.pos, Int16Array), c = b64(p.col, Uint8Array), pos = new Float32Array(p.n * 3), col = new Float32Array(p.n * 3);
      for (let i = 0; i < p.n * 3; i++) { const k = i % 3; pos[i] = p.lo[k] + (q[i] + 32768) / 65535 * (p.hi[k] - p.lo[k]); col[i] = (c[i] / 255) ** 2.2; }
      const g = new G();
      g.setAttribute("position", new A(pos, 3));
      g.setAttribute("color", new A(col, 3));
      g.setIndex(Array.from(b64(p.idx, p.i32 ? Uint32Array : Uint16Array)));
      g.computeVertexNormals(); g.computeBoundingBox(); g.computeBoundingSphere();
      g.userData.humvee = true;
      return g;
    };
    HV.geo = faire(D.corps); HV.arme = faire(D.arme); HV.roue = faire(D.roue);
    HV.mat = new m.material.constructor({ vertexColors: true, flatShading: true });
    return true;
  }

  function habiller(m) {
    if (m.userData.hv) return;
    if (!HV.pret || !geometries(m)) { HV.attente.add(m); return; }
    const D = HV.donnees, M = m.constructor;
    m.userData.hv = true;
    m.geometry = HV.geo; m.material = HV.mat;
    const roues = D.roues.map(([x, y, z]) => {
      const r = new M(HV.roue, HV.mat); r.position.set(x, y, z); r.castShadow = true; m.add(r); return r;
    });
    const arme = new M(HV.arme, HV.mat);
    arme.position.set(D.pivot[0], 0, D.pivot[2]); arme.castShadow = true; m.add(arme);
    m.userData.hvRoues = roues; m.userData.hvArme = arme;
    etat.humvees = (etat.humvees || 0) + 1;
  }

  // on intercepte l'ajout des objets 3D : tout maillage « prop:…buggy_mk3 » prend le modèle du Humvee
  let Obj = null, add0 = null;
  const ajouter = function (...a) {
    const r = add0.apply(this, a);
    for (let i = 0; i < a.length; i++) if (estHumvee(a[i])) { try { habiller(a[i]); } catch (err) { etat.erreurs.push("humvee : " + (err?.message || err)); } }
    return r;
  };
  (async () => {
    const url = performance.getEntriesByType("resource").map((e) => e.name).find((u) => /\/assets\/three-[^/]*\.js$/.test(u));
    if (!url) throw new Error("module three introuvable");
    const T = await import(url);
    for (const k in T) {
      const c = T[k], p = c && c.prototype;
      if (p && Object.prototype.hasOwnProperty.call(p, "add") && Object.prototype.hasOwnProperty.call(p, "removeFromParent")) { Obj = c; break; }
    }
    if (!Obj) throw new Error("Object3D introuvable");
    add0 = Obj.prototype.add;
    Obj.prototype.add = ajouter;
    const rep = await fetch(new URL("./modeles/humvee.json?v=" + VERSION, import.meta.url));
    HV.donnees = await rep.json();
    HV.pret = true;
    // maillages posés avant la fin du chargement
    for (const m of HV.attente) { HV.attente.delete(m); if (m.parent) habiller(m); }
    const g = window.__game;
    for (const v of (g && (g.vehicleAll || g.vehicles)) || []) v?.body?.traverse?.((o) => { if (estHumvee(o)) habiller(o); });
  })().catch((err) => { etat.erreurs.push("humvee : " + (err?.message || err)); console.warn("[véhicules réalistes] Humvee", err); });

  // roues qui tournent et mitrailleuse qui suit la visée
  const suivi = new WeakMap();
  let raf = 0;
  const anim = () => {
    raf = requestAnimationFrame(anim);
    const g = window.__game, liste = g && (g.vehicleAll || g.vehicles);
    if (!liste || !HV.pret) return;
    for (const v of liste) {
      if (!v || v.kind !== HUMVEE_ID || v.dead || !v.body) continue;
      let m = v._hvM;
      if (!m || m.parent?.parent !== v.body) {
        m = null;
        v.body.traverse((o) => { if (!m && o.userData?.hv) m = o; });
        v._hvM = m;
        if (!m) continue;
      }
      const s = suivi.get(v) || { x: v.pos.x, z: v.pos.z };
      const dx = v.pos.x - s.x, dz = v.pos.z - s.z;
      s.x = v.pos.x; s.z = v.pos.z; suivi.set(v, s);
      let d = Math.hypot(dx, dz);
      if (d > 3) d = 0;
      if (d > 0) {
        if (dx * Math.sin(v.yaw) + dz * Math.cos(v.yaw) < 0) d = -d;
        const a = d / HV.donnees.rayon;
        for (const r of m.userData.hvRoues) r.rotation.z -= a;
      }
      const ar = m.userData.hvArme;
      if (ar) ar.rotation.y = v.turretYaw || 0;
    }
  };
  raf = requestAnimationFrame(anim);

  return () => {
    cancelAnimationFrame(raf);
    if (Obj && Obj.prototype.add === ajouter) Obj.prototype.add = add0;
  };
}

export default function setup(api) {
  const etat = window.__vehiculesRealistes = { version: VERSION, recettes: 0, vehicules: 0, erreurs: [], roues: {} };

  // --- modèles 3D
  for (const [id, r] of Object.entries(RECETTES)) {
    try { api.registerRecipe(id, modele(id, r, TAILLE[id])); etat.recettes++; } catch (err) { etat.erreurs.push(String(err?.message || err)); }
  }

  let finHumvee = null;
  try { finHumvee = installerHumvee(etat); } catch (err) { etat.erreurs.push("humvee : " + (err?.message || err)); }

  for (const [id, r] of Object.entries(RECETTES)) etat.roues[id] = (r.wheel || roues(r)).reduce((a, g) => a + (g.pts ? g.pts.length : 1), 0);

  // --- nouveaux véhicules : copies des véhicules du jeu avec leur modèle et leurs statistiques
  const table = api.getTable("VEHICLES") || {};
  const ajout = {};
  for (const [base, liste] of Object.entries(VARIANTES)) {
    const b = table[base];
    if (!b) { etat.erreurs.push("véhicule de base introuvable : " + base); continue; }
    for (const v of liste) {
      const d = JSON.parse(JSON.stringify(b));
      Object.assign(d, v.stats, { name: v.nom, prop: P(v.prop), bbox: TAILLE[P(v.prop)] });
      if (v.stats.turret === null) d.turret = null;
      delete d.compose;
      ajout[P(v.k)] = d;
    }
  }
  try { etat.vehicules = api.patchTable({ table: "VEHICLES", add: ajout }).added; } catch (err) { etat.erreurs.push(String(err?.message || err)); }
  if (etat.erreurs.length) console.warn("[véhicules réalistes]", etat.erreurs);


  // --- véhicules déjà posés (sauvegardes) : ils gardent l'ancienne taille 2 x 2 x 2, on les remet à la bonne taille

  // --- mitrailleuse : le jeu fait partir tous les tirs d'un véhicule de la bouche du canon.
  // Pour les véhicules qui ont « gun2 », le tir de l'arme secondaire part de la mitrailleuse du modèle.
  const descMuzzle = (o) => { for (let q = Object.getPrototypeOf(o); q; q = Object.getPrototypeOf(q)) { const d = Object.getOwnPropertyDescriptor(q, "muzzle"); if (d && d.get) return d.get; } return null; };
  const mitrailleuse = (v) => {
    if (v._vrMg || !v.def || !v.def.gun2) return;
    const get = descMuzzle(v), fire = v.fire;
    if (!get || typeof fire !== "function") return;
    v._vrMg = true;
    v.fire = function (t, w, sec) { this._vrSec = !!sec; try { return fire.call(this, t, w, sec); } finally { this._vrSec = false; } };
    Object.defineProperty(v, "muzzle", { configurable: true, get() {
      const m = get.call(this), g2 = this.def && this.def.gun2;
      if (!this._vrSec || !g2 || !m) return m;
      const n = this.yaw + (this.turretYaw || 0);
      m.x = this.pos.x + Math.sin(this.yaw) * g2.fwd + Math.sin(n) * g2.along - Math.cos(n) * g2.side;
      m.z = this.pos.z + Math.cos(this.yaw) * g2.fwd + Math.cos(n) * g2.along + Math.sin(n) * g2.side;
      m.y = g2.h + (this.gy || 0);
      return m;
    } });
  };
  const reparer = () => {
    const g = window.__game;
    const liste = g && (g.vehicleAll || g.vehicles);
    if (!liste) return;
    for (const v of liste) {
      if (!v || typeof v.kind !== "string" || !v.kind.startsWith(NS) || v.dead) continue;
      try { mitrailleuse(v); } catch (err) { etat.erreurs.push("mitrailleuse : " + (err?.message || err)); }
      const bon = TAILLE[v.prop];
      if (!bon || (v.bbox && v.bbox[0] === bon[0] && v.bbox[2] === bon[2])) continue;
      const avant = Math.max(v.len || 2, v.width || 2);
      v.bbox = bon.slice(); v.len = bon[0]; v.width = bon[2]; v.r = v.width / 2 + .35;
      try { v.buildBody(); } catch (err) { etat.erreurs.push("reconstruction : " + (err?.message || err)); }
      if (v.ring) v.ring.scale.setScalar(Math.max(v.len, v.width) / avant);
      etat.repares = (etat.repares || 0) + 1;
    }
  };
  const minuterie = setInterval(() => { try { reparer(); } catch (err) { console.warn("[véhicules réalistes]", err); } }, 1500);

  // --- menu du Motor Pool : on cache les tuiles des versions et on ajoute la ligne « VERSION »
  const style = document.createElement("style");
  style.id = "vehicules-realistes-style";
  style.textContent = `
    .vb [data-vb-tile^="${NS}"]{display:none!important}
    .vb [data-vb-tile].vr-base{outline:2px solid #e4b21e;outline-offset:-2px}
    .vr-row{display:flex;gap:8px;margin:0 0 10px 0;flex-wrap:wrap}
    .vr-row__t{width:100%;font:600 11px 'Barlow Condensed','Arial Narrow',sans-serif;letter-spacing:1.5px;color:#9a9a8a}
    .vr-btn{flex:1 1 0;min-width:92px;text-align:left;cursor:pointer;background:#23282c;border:1px solid #3a3f44;color:#e6e2cf;
            padding:6px 8px;font:13px 'Barlow Condensed','Arial Narrow',sans-serif;line-height:1.15}
    .vr-btn b{display:block;font-size:17px;color:#e4b21e}
    .vr-btn.is-std b{color:#e6e2cf}
    .vr-btn i{display:block;font-style:normal;opacity:.7;font-size:11.5px}
    .vr-btn:hover{border-color:#8a7a3a}
    .vr-btn.is-on{background:#2a2a1c;border:2px solid #e4b21e;padding:5px 7px}`;
  document.head.appendChild(style);

  const g0 = () => window.__game;
  const tuile = (vb, k) => vb.querySelector(`[data-vb-tile="${CSS.escape(k)}"]`);
  const choisir = (vb, k) => {
    const t = tuile(vb, k);
    if (!t) return false;
    t.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, cancelable: true, button: 0, pointerType: "mouse" }));
    return true;
  };
  const prix = (k) => { const d = (api.getTable("VEHICLES") || {})[k]; return d ? d.cost : "?"; };

  const cacheLignes = new Map();
  function ligne(vb) {
    const sel = vb.querySelector("[data-vb-tile].is-sel")?.dataset.vbTile || null;
    const base = sel ? (BASE_DE[sel] || (VARIANTES[sel] ? sel : null)) : null;
    vb.querySelectorAll("[data-vb-tile].vr-base").forEach((t) => { if (t.dataset.vbTile !== base || !BASE_DE[sel]) t.classList.remove("vr-base"); });
    const detail = vb.querySelector("[data-vb-detail]");
    if (!detail) return;
    let row = detail.querySelector(".vr-row");
    if (!base) { row?.remove(); return; }
    if (BASE_DE[sel]) tuile(vb, base)?.classList.add("vr-base");
    const sig = base + "|" + sel;
    if (row && row.dataset.sig === sig && detail.firstElementChild === row) return;
    row?.remove();
    // on réutilise la ligne déjà construite (le jeu redessine souvent ce panneau)
    if (!cacheLignes.has(sig)) {
      const r = document.createElement("div");
      r.className = "vr-row"; r.dataset.sig = sig;
      const opts = [{ k: base, mk: "Standard", type: "modèle du jeu", std: true }, ...VARIANTES[base].map((v) => ({ k: P(v.k), mk: v.mk, type: v.type }))];
      r.innerHTML = `<div class="vr-row__t">VERSION</div>` + opts.map((o) =>
        `<button type="button" class="vr-btn${o.std ? " is-std" : ""}${o.k === sel ? " is-on" : ""}" data-vr-k="${o.k}"><b>${o.mk}</b>${prix(o.k)} ravit.<i>${o.type}</i></button>`).join("");
      cacheLignes.set(sig, r);
    }
    detail.prepend(cacheLignes.get(sig));
  }

  // clic sur une version : on sélectionne sa tuile (cachée) comme si le joueur avait cliqué dessus
  const clic = (e) => {
    const b = e.target.closest?.("[data-vr-k]");
    if (!b) return;
    const vb = b.closest(".vb");
    e.stopImmediatePropagation(); e.preventDefault();
    if (vb && choisir(vb, b.dataset.vrK)) setTimeout(() => ligne(vb), 0);
  };
  window.addEventListener("pointerdown", clic, true);

  // dès que le jeu redessine le menu, on remet la ligne tout de suite (avant l'affichage) : plus de sautillement
  let vbObs = null, vbVu = null;
  const surveiller = () => {
    const vb = document.querySelector(".vb");
    if (vb !== vbVu) {
      vbObs?.disconnect(); vbObs = null; vbVu = vb;
      if (vb) {
        vbObs = new MutationObserver(() => { try { ligne(vb); } catch (err) { console.warn("[véhicules réalistes] menu", err); } });
        vbObs.observe(vb, { childList: true, subtree: true });
      }
    }
    if (vb) try { ligne(vb); } catch (err) { console.warn("[véhicules réalistes] menu", err); }
  };
  const boucle = setInterval(surveiller, 250);

  return () => {
    finHumvee?.();
    clearInterval(boucle);
    vbObs?.disconnect();
    clearInterval(minuterie);
    window.removeEventListener("pointerdown", clic, true);
    style.remove();
    document.querySelectorAll(".vr-row").forEach((r) => r.remove());
    delete window.__vehiculesRealistes;
  };
}
