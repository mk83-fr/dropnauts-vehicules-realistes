// Modèles détaillés (bibliothèque de formes) des 12 véhicules du mod : ils remplacent les anciennes recettes
// en gardant les mêmes textures, dimensions, positions de tourelle et de canon.
import * as F from "./formes.js?v=1.8.0";
import { sourceTuile } from "./tuiles.js?v=1.8.0";
import * as BUG from "./buggy.js?v=1.8.0";
import * as APC from "./apc.js?v=1.8.0";
import * as CAM from "./camion.js?v=1.8.0";
import * as C1 from "./char_mk1.js?v=1.8.0";
import * as C2 from "./char_mk2.js?v=1.8.0";
import * as C3 from "./char_mk3.js?v=1.8.0";
import * as G1 from "./groupe1.js?v=1.8.0";
import * as G2 from "./groupe2.js?v=1.8.0";
import * as MA from "./marcheurs.js?v=1.8.0";
import * as SC from "./semichenille.js?v=1.8.0";
import * as NE from "./neige.js?v=1.8.0";

const NS = "mickael.vehicules:";
export const MODELES = {
  buggy_mk1: BUG.buggy_mk1, buggy_mk2: BUG.buggy_mk2,  // le Buggy Mk3 garde son modèle de Humvee
  apc_mk1: APC.apc_mk1, apc_mk1_tourelle: APC.apc_mk1_tourelle, apc_mk2: APC.apc_mk2, apc_mk3: APC.apc_mk3, apc_mk3_tourelle: APC.apc_mk3_tourelle,
  camion_mk1: CAM.camion_mk1, camion_mk2: CAM.camion_mk2, camion_mk3: CAM.camion_mk3,
  char_mk1: C1.caisse, char_mk1_tourelle: C1.tourelle, char_mk2: C2.caisse, char_mk2_tourelle: C2.tourelle, char_mk3: C3.caisse, char_mk3_tourelle: C3.tourelle,
};
// 1.8.0 : véhicules ajoutés en 1.5.0 et 1.6.0 (sauf Sherman, MaxxPro, Cougar, AA Mk2-Mk3, Bastion, Arch)
for (const M of [G1, G2, MA, SC, NE]) for (const [k, f] of Object.entries(M)) if (typeof f === "function" && /^(ambulance|bulldozer|himars|moto|bradley|obusier|marcheur|aa_mk1|traineau|neige)/.test(k)) MODELES[k] = f;

// Regroupe les roues déclarées (même tuiles, côté, largeur, rayon) en entrées « wheel » du jeu (8 centres maximum chacune)
function rouesJeu(liste) {
  const groupes = new Map(), sortie = [];
  for (const g of liste) {
    if (g.belt) { const k = "b|" + g.tiles + "|" + g.z; if (!groupes.has(k)) { groupes.set(k, 1); sortie.push({ tiles: g.tiles, belt: true, z: g.z, w: g.w, len: g.len, per: g.per }); } continue; }
    const k = [g.tiles, g.z.toFixed(3), g.w.toFixed(3), g.r.toFixed(3)].join("|");
    let e = groupes.get(k);
    if (!e) groupes.set(k, e = { tiles: g.tiles, z: g.z, w: g.w, r: g.r, pts: [] });
    if (!e.pts.some((p) => Math.abs(p[0] - g.x) < 1e-3 && Math.abs(p[1] - g.y) < 1e-3)) e.pts.push([g.x, g.y]);
  }
  for (const e of groupes.values()) if (e !== 1) for (let i = 0; i < e.pts.length; i += 8) sortie.push({ ...e, pts: e.pts.slice(i, i + 8) });
  return sortie;
}

// Dimensions réelles d'un modèle (pour que le jeu le garde à l'échelle 1)
export function taille(nom) {
  const mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
  MODELES[nom]({ forme: (t, m, o) => { const q = F.transformer(m, o).pos; for (let i = 0; i < q.length; i += 3) for (let k = 0; k < 3; k++) { mn[k] = Math.min(mn[k], q[i + k]); mx[k] = Math.max(mx[k], q[i + k]); } }, roue: () => {}, tourne: () => {} });
  return mx.map((v, i) => Math.round((v - mn[i]) * 1000) / 1000);
}

// Recette « build » pour api.registerRecipe
export function recette(nom, ancienne, toutes, bbox) {
  const choix = (t) => sourceTuile(ancienne.tiles || {}, toutes, t);
  return {
    id: NS + nom, name: NS + nom, bbox,
    build(n) {
      n.origin = [0, 0];
      const tuiles = new Map(), roues = [];
      const tuile = (t) => {
        const { nom, def: d } = choix(t);
        let r = tuiles.get(nom);
        if (!r) { r = n.tile(nom, (l) => { l.fill(d.color ?? 8421504); for (const [c, ...a] of d.fx || []) l[c](...a); }, d.mat ? { mat: d.mat } : null); tuiles.set(nom, r); }
        return r;
      };
      const spin = [];
      MODELES[nom]({ forme: (t, m, o = {}) => F.poser(n, tuile(t), F.transformer(m, o)), roue: (g) => roues.push(g), tourne: (g) => spin.push(g) });
      const vraies = (ts) => [...new Set(ts.map((t) => choix(t).nom))].filter((nm) => tuiles.has(nm));
      const sp = spin.map((g) => ({ ...g, tiles: vraies(g.tiles) })).filter((g) => g.tiles.length);
      if (sp.length) { const l = Array.isArray(n.spin) ? n.spin : (n.spin = n.spin ? [n.spin] : []); for (const g of sp) l.push(g); }
      // les tuiles des roues et des hélices doivent être celles réellement créées pour ce modèle (sinon le jeu refuse le modèle)
      const w = rouesJeu(roues).map((g) => ({ ...g, tiles: vraies(g.tiles) })).filter((g) => g.tiles.length);
      if (w.length) { const liste = n.wheel || (n.wheel = []); for (const g of w) liste.push(g); }
    },
  };
}
