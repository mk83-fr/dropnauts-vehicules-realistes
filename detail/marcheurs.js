// Marcheurs Mk1-Mk3 refaits avec les formes de marcheur : torse (tourelle, pivot à l'origine) et jambe (pied au sol, hanche en haut).
// Mêmes hauteurs de hanche (3,2 / 3,5 / 3,8 m), mêmes points de tir (canon côté droit, roquettes côté gauche).
import * as F from "./formes.js?v=1.8.0";
import * as A from "./armes.js?v=1.8.0";
import * as P from "./formes_plus.js?v=1.8.0";
import * as M from "./formes_marcheur.js?v=1.8.0";
const T = F.transformer, PI2 = Math.PI / 2;
const poser = (B, pieces, o = {}) => { for (const p of pieces) B.forme(p.tuile, T(p.m, o)); };
const recol = (pieces, de, vers) => pieces.map((p) => ({ tuile: p.tuile === de ? vers : p.tuile, m: p.m }));

// ---------------------------------------------------------------- jambe : genou vers l'avant, cheville vers l'arrière, pied articulé
function jambe(B, hanche, k, { tibia = false } = {}) {
  const J = M.jambeDigitigrade(hanche, { epaisseur: 0.26 * k, avant: 0.62, arriere: 0.4 });
  poser(B, recol(J.pieces, "blind", "corps"));
  poser(B, recol(M.piedArticule(1.35 * k, 0.9 * k), "blind", "corps"));
  // flasque de hanche (le jeu accroche la jambe ici) et vérin de hanche
  B.forme("noir", T(F.prisme(0.16, 0.8 * k, 10), { rx: PI2, z: -0.4 * k }), { y: hanche });
  if (tibia) {   // tibia blindé (Mk2, Mk3) : plaque inclinée devant le tibia + écailles
    const g = J.points.genou, c = J.points.cheville, a = Math.atan2(c[1] - g[1], c[0] - g[0]);
    B.forme("camo", F.plaqueChanfreinee(Math.hypot(c[0] - g[0], c[1] - g[1]) * 0.95, 0.08, 0.62 * k, 0.03), { x: (g[0] + c[0]) / 2 + 0.3 * k, y: (g[1] + c[1]) / 2, rz: a });
    B.forme("acier", F.rivets([g[0] + 0.1, g[1] - 0.2, 0.3 * k], [c[0] + 0.3, c[1] + 0.25, 0.3 * k], 5, { r: 0.016 }));
  }
}
export const marcheur_mk1_jambe = (B) => jambe(B, 3.2, 1);
export const marcheur_mk2_jambe = (B) => jambe(B, 3.5, 1.1, { tibia: true });
export const marcheur_mk3_jambe = (B) => jambe(B, 3.8, 1.2, { tibia: true });

// ---------------------------------------------------------------- torse
// k : échelle ; bras : z des bras d'armes ; hTir : hauteur du canon ; arme : "rotatif" ou "canon"
function torse(B, { k, bras, hTir, arme, jupes = false, tourelleau = false }) {
  B.forme("acier", F.prisme(0.7, 0.25, 18, { chanfrein: 0.03 }));
  B.forme("noir", F.prisme(0.62, 0.05, 18), { y: 0.25 });
  // caisse : cockpit à facettes, compartiment moteur arrière avec radiateurs, flexibles
  poser(B, recol(M.cockpit(2.3 * k, 1.3 * k, 2.4 * k), "blind", "corps"), { y: 0.25 });
  B.forme("acier", F.plaqueChanfreinee(0.6 * k, 0.75 * k, 1.75 * k, 0.06), { x: -1.35 * k, y: 0.38 });
  for (const s of [-1, 1]) poser(B, recol(M.radiateur(0.65 * k, 0.5 * k, 0.25, { ailettes: 9 }), "blind", "acier"), { x: -1.67 * k, y: 0.48, z: s * 0.45 * k, ry: PI2 });
  const toit = 0.25 + 1.3 * k;                                      // dessus du cockpit
  // tête de capteurs au centre avant du toit (sa colonne repose sur le toit)
  poser(B, M.teteCapteurs(0.5 * k, 0.32 * k, 0.42 * k).map((p) => ({ tuile: p.tuile === "blind" ? "corps" : p.tuile, m: p.m })), { x: 0.5 * k, y: toit + 0.16, z: 0 });
  B.forme("phare", T(F.prisme(0.07, 0.03, 10), { rz: -PI2 }), { x: 1.16 * k, y: 0.62 * k, z: 0.85 * k });
  B.forme("phare", T(F.prisme(0.07, 0.03, 10), { rz: -PI2 }), { x: 1.16 * k, y: 0.62 * k, z: -0.85 * k });
  // antennes sur le compartiment moteur arrière (posées sur son dessus, loin de la tête et du tourelleau)
  for (const [z, h] of [[0.6, 1.5], [-0.6, 1.1]]) B.forme("noir", P.antenne(h), { x: -1.45 * k, y: 0.38 + 0.75 * k, z: z * k });
  // épaules : moteurs d'articulation et bras porteurs
  for (const s of [-1, 1]) {
    poser(B, recol(M.moteurArticulation(0.26 * k, 0.3), "blind", "corps"), { y: 0.75 * k, z: s * (1.2 * k + 0.1), ry: s > 0 ? 0 : Math.PI });
    B.forme("acier", F.segment([0, 0.75 * k, s * 1.1 * k], [0, 0.75 * k, s * (bras - 0.25)], 0.09 * k, 10));
    poser(B, M.faisceau([[-0.6 * k, 1.2 * k, s * 1.0 * k], [-0.5 * k, 1.0 * k, s * 1.25 * k], [-0.3 * k, 0.9 * k, s * (bras - 0.3)]], { n: 3 }));
  }
  // bras droit : canon rotatif ou canon (point de tir à hTir), dans un carénage
  B.forme("corps", F.plaqueChanfreinee(1.7 * k, 0.8 * k, 0.5, 0.07), { x: 0.1, y: hTir - 0.42 * k, z: bras });
  if (arme === "rotatif") poser(B, recol(A.rotative(1.3 * k, 6), "camo", "corps"), { x: 1.05 * k, y: hTir, z: bras });
  else {
    poser(B, recol(A.canon(2.5, 0.1, { evacuateur: false, frein: "double", masque: false }), "camo", "corps"), { x: 1.2 * k, y: hTir, z: bras });
    B.forme("acier", T(F.prisme(0.2, 0.6, 12, { chanfrein: 0.03 }), { rz: -PI2 }), { x: 0.7 * k, y: hTir, z: bras });
  }
  B.forme("acier", F.plaqueChanfreinee(0.3, 0.3, 0.32, 0.05), { x: -0.25, y: hTir - 0.1, z: bras - 0.32 });   // caisse de munitions
  poser(B, M.faisceau([[-0.2, hTir - 0.05, bras - 0.3], [0.1, hTir + 0.2, bras - 0.15], [0.6 * k, hTir + 0.12, bras]], { n: 2 }));
  // bras gauche : nacelle de roquettes (cellules 3 × 2)
  poser(B, recol(M.podMissiles(3, 2, { c: 0.2 * k, l: 1.55 * k }), "blind", "camo"), { x: 0.15, y: hTir - 0.32 * k, z: -bras });
  if (jupes) for (const s of [-1, 1]) poser(B, recol(M.blindageEcailles(2.1 * k, 0.75 * k, { n: 4 }), "camo", "camo"), { x: 0.1, y: hTir - 0.25 * k, z: s * (bras + 0.33), ry: s > 0 ? 0 : Math.PI });
  if (tourelleau) {   // tourelleau à l'arrière gauche du toit, à l'écart de la trappe et de la tête
    const tx = -0.8 * k, tz = -0.62 * k;
    B.forme("acier", F.prisme(0.28, 0.1, 12, { chanfrein: 0.02 }), { x: tx, y: toit - 0.02, z: tz });
    B.forme("acier", F.segment([tx, toit + 0.08, tz], [tx, toit + 0.38, tz], 0.04, 6));
    A.poserArme(B, A.mitrailleuse("lourde"), { x: tx + 0.05, y: toit + 0.46, z: tz });
    B.forme("corps", F.extrusion([[-0.2, 0], [0.2, 0], [0.25, 0.1], [0.25, 0.3], [-0.25, 0.3], [-0.25, 0.1]], 0.04), { x: tx + 0.32, y: toit + 0.3, z: tz, ry: PI2 });
  }
}
export const marcheur_mk1_torse = (B) => torse(B, { k: 1, bras: 1.5, hTir: 0.81, arme: "rotatif" });
export const marcheur_mk2_torse = (B) => torse(B, { k: 1.12, bras: 1.7, hTir: 0.88, arme: "rotatif", jupes: true });
export const marcheur_mk3_torse = (B) => torse(B, { k: 1.25, bras: 1.9, hTir: 0.95, arme: "canon", jupes: true, tourelleau: true });
