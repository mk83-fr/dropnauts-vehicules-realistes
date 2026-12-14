// Groupe 2 : motos Mk1-Mk3, Bradley M2A3, obusiers automoteurs Mk1-Mk3 (bibliothèque de formes).
import * as F from "./formes.js?v=1.8.0";
import * as A from "./armes.js?v=1.8.0";
import * as P from "./formes_plus.js?v=1.8.0";
import * as E from "./formes_engins.js?v=1.8.0";
import { PI2, phare, feu, retro, jerrycan, siege, tube, vitre, calandre } from "./vehicules_commun.js?v=1.8.0";
import { train } from "./char_commun.js?v=1.8.0";
import { roueMil } from "./groupe1.js?v=1.8.0";
const T = F.transformer;
const poser = (B, pieces, o = {}) => { for (const p of pieces) B.forme(p.tuile, T(p.m, o)); };
const essieuMil = (B, x, y, z, r, l, o) => { roueMil(B, x, y, z, r, l, o); roueMil(B, x, y, -z, r, l, o); };
// Canon recolorié (le manchon « camo » prend la tuile du corps du véhicule)
const canonT = (pieces, t = "corps") => pieces.map((p) => ({ tuile: p.tuile === "camo" ? t : p.tuile, m: p.m }));

// ================================================================ MOTOS
// Roue de moto (centrée en z = 0) : pneu à crampons, jante à rayons, moyeu, disque de frein
function roueMoto(B, x, y, r, l, z = 0) {
  const prof = []; for (let i = 0; i <= 8; i++) { const a = -PI2 + i / 8 * Math.PI; prof.push([r * 0.72 + Math.cos(a) * r * 0.24, Math.sin(a) * l / 2]); }
  B.forme("pneu", F.revolution(prof.reverse(), 22, { lisse: true, ferme: false }), { x, y, z });
  const cr = []; for (let k = 0; k < 22; k++) cr.push(T(F.boite(0.05, 0.035, l * 0.7), { y: r - 0.03, rz: k / 22 * Math.PI * 2 + (k % 2) * 0.08 }));
  B.forme("pneu", F.fusion(...cr), { x, y, z });
  const ray = []; for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2, s = k % 2 ? 1 : -1; ray.push(F.segment([0, 0, s * 0.03], [Math.cos(a) * r * 0.62, Math.sin(a) * r * 0.62, 0], 0.006, 4)); }
  B.forme("jante", F.fusion(...ray, T(F.tube(r * 0.64, r * 0.58, 0.04, 18), { ry: PI2, z: 0.02 }), T(F.prisme(0.05, 0.12, 10), { rx: PI2, z: -0.06 })), { x, y, z });
  B.forme("acier", T(F.prisme(r * 0.4, 0.008, 14), { rx: PI2, z: 0.045 }), { x, y, z });
  B.roue?.({ tiles: ["pneu", "jante"], x, y, z: Math.abs(z), w: l + 0.1, r });
}
// Base commune moto tout-terrain (cadre, réservoir, selle, moteur, échappement, fourche)
function moto(B) {
  roueMoto(B, 0.72, 0.34, 0.34, 0.2); roueMoto(B, -0.68, 0.34, 0.34, 0.2);
  // fourche télescopique et guidon
  for (const z of [-0.07, 0.07]) { B.forme("chrome", F.segment([0.72, 0.34, z], [0.6, 0.72, z], 0.022, 8)); B.forme("acier", F.segment([0.6, 0.72, z], [0.48, 1.02, z], 0.03, 8)); }
  B.forme("noir", P.tubeChemin(P.courbe([[0.42, 1.08, -0.38], [0.48, 1.04, -0.15], [0.48, 1.04, 0.15], [0.42, 1.08, 0.38]], 6), 0.016, { cotes: 6 }));
  for (const z of [-0.38, 0.38]) B.forme("noir", T(F.prisme(0.03, 0.12, 8), { rx: PI2, z: z - 0.06 }), { x: 0.42, y: 1.08 });
  B.forme("acier", F.prisme(0.04, 0.05, 8), { x: 0.48, y: 1.03 });
  // cadre tubulaire, bras oscillant, amortisseur arrière
  B.forme("acier", P.tubeChemin(P.courbe([[0.5, 0.98, 0], [0.2, 0.82, 0], [-0.25, 0.8, 0], [-0.6, 0.85, 0]], 6), 0.03, { cotes: 6 }));
  B.forme("acier", P.tubeChemin(P.courbe([[0.5, 0.95, 0], [0.35, 0.45, 0], [0.0, 0.25, 0], [-0.2, 0.45, 0]], 6), 0.026, { cotes: 6 }));
  for (const z of [-0.08, 0.08]) B.forme("acier", F.segment([-0.15, 0.45, z], [-0.68, 0.34, z], 0.022, 6));
  B.forme("chrome", T(P.combine(0.42, 0.045), { rz: 0.55 }), { x: -0.38, y: 0.42, z: 0 });
  // moteur à ailettes, carter, réservoir, selle, garde-boue, plaque, phare, feu
  B.forme("acier", F.plaqueChanfreinee(0.36, 0.26, 0.2, 0.04), { x: 0.0, y: 0.3 });
  B.forme("acier", F.fusion(...[0, 1, 2, 3, 4].map((k) => T(F.plaqueChanfreinee(0.2, 0.018, 0.22, 0.006), { y: 0.58 + k * 0.035, rz: -0.25 }))), { x: 0.05 });
  B.forme("noir", P.tubeChemin(P.courbe([[0.12, 0.62, 0.08], [0.05, 0.4, 0.15], [-0.4, 0.45, 0.15], [-0.85, 0.65, 0.15]], 8), 0.032, { cotes: 8 }));
  B.forme("noir", T(F.prisme(0.05, 0.25, 10, { chanfrein: 0.01 }), { rz: PI2 + 0.3 }), { x: -0.62, y: 0.56, z: 0.15 });
  B.forme("corps", F.lisser(F.biseau(0.55, 0.26, 0.2, 0.24, { retraitAvant: 0.08 }), { iterations: 2, force: 0.45 }), { x: 0.15, y: 0.78 });
  B.forme("siege", F.lisser(F.biseau(0.7, 0.22, 0.09, 0.11), { iterations: 2, force: 0.4 }), { x: -0.3, y: 0.86 });
  B.forme("corps", F.lisser(F.biseau(0.45, 0.14, 0.03, 0.06), { iterations: 1, force: 0.4 }), { x: 0.85, y: 0.72, rz: -0.35 });
  B.forme("corps", F.lisser(F.biseau(0.55, 0.16, 0.03, 0.03), { iterations: 1, force: 0.4 }), { x: -0.8, y: 0.86, rz: 0.15 });
  phare(B, 0.62, 0.95, 0, 0.07); feu(B, -1.06, 0.9, 0); B.forme("marque", F.boite(0.02, 0.1, 0.16), { x: -1.06, y: 0.76 });
}
// Mk1 : moto tout-terrain d'éclaireur, sacoches et porte-bagages
export function moto_mk1(B) {
  moto(B);
  B.forme("acier", F.grille(0.45, 0.26, { barresV: 4, barresH: 1, ep: 0.012, cadre: 0.015 }), { x: -0.72, y: 0.92, rx: -PI2, z: 0.13 });
  B.forme("toile", T(F.prisme(0.07, 0.32, 10, { chanfrein: 0.015 }), { rx: PI2, z: -0.16 }), { x: -0.82, y: 1.0 });
  jerrycan(B, -0.55, 0.62, 0.22, 0); B.forme("toile", F.lisser(F.boite(0.3, 0.22, 0.1), { iterations: 1, force: 0.4 }), { x: -0.55, y: 0.62, z: -0.2 });
  B.forme("noir", P.antenne(1.0), { x: -0.88, y: 0.95, z: -0.12 });
}
// Mk2 : side-car armé (panier profilé, roue, mitrailleuse sur pivot)
export function moto_mk2(B) {
  moto(B);
  roueMoto(B, -0.1, 0.31, 0.31, 0.17, -1.0);
  B.forme("acier", F.fusion(F.segment([0.4, 0.4, -0.05], [0.35, 0.42, -0.75], 0.025, 6), F.segment([-0.5, 0.4, -0.05], [-0.4, 0.42, -0.75], 0.025, 6), F.segment([-0.1, 0.31, -0.6], [-0.1, 0.31, -1.0], 0.025, 6)));
  B.forme("corps", F.lisser(F.transition([{ x: -0.6, profil: F.profils.rectangle(0.5, 0.36, 0.42) }, { x: 0.2, profil: F.profils.rectangle(0.6, 0.42, 0.4) }, { x: 0.72, profil: F.profils.rectangle(0.3, 0.2, 0.44) }], { points: 20 }), { iterations: 1, force: 0.4 }), { z: -0.72 });
  B.forme("siege", F.lisser(F.boite(0.45, 0.12, 0.42), { iterations: 1, force: 0.4 }), { x: -0.2, y: 0.8, z: -0.72 });
  B.forme("corps", F.lisser(F.biseau(0.35, 0.5, 0.06, 0.12), { iterations: 1, force: 0.4 }), { x: -0.22, y: 0.8, z: -1.0, rx: -1.2 });  // garde-boue
  // pivot et mitrailleuse (point de tir : avant 0,45 ; hauteur 1,25)
  tube(B, [0.45, 0.8, -0.72], [0.45, 1.12, -0.72], 0.03);
  A.poserArme(B, A.mitrailleuse("legere"), { x: 0.4, y: 1.2, z: -0.72 });
  B.forme("acier", F.plaqueChanfreinee(0.04, 0.28, 0.42, 0.015), { x: 0.6, y: 1.05, z: -0.72 });
  jerrycan(B, -0.62, 0.72, -0.72, PI2);
}
// Mk3 : quad de patrouille, arceau, mitrailleuse lourde sur pivot avec bouclier
export function moto_mk3(B) {
  for (const x of [0.62, -0.62]) for (const z of [-0.52, 0.52]) roueMil(B, x, 0.35, z, 0.35, 0.22, { motif: "chevrons" });
  B.forme("ventre", F.boite(1.7, 0.12, 0.7), { y: 0.3 });
  B.forme("corps", F.lisser(F.transition([{ x: -0.75, profil: F.profils.rectangle(0.75, 0.34, 0.42) }, { x: 0.45, profil: F.profils.rectangle(0.7, 0.3, 0.42) }, { x: 0.78, profil: F.profils.trapeze(0.55, 0.45, 0.22, 0.45) }], { points: 20 }), { iterations: 1, force: 0.35 }));
  for (const x of [0.62, -0.6]) B.forme("corps", F.lisser(F.biseau(0.55, 1.0, 0.18, 0.2), { iterations: 1, force: 0.4 }), { x, y: 0.62 });   // garde-boue larges
  B.forme("siege", F.lisser(F.biseau(0.6, 0.34, 0.12, 0.15), { iterations: 2, force: 0.4 }), { x: -0.08, y: 0.76 });
  B.forme("noir", P.tubeChemin(P.courbe([[0.32, 1.02, -0.36], [0.4, 0.98, 0], [0.32, 1.02, 0.36]], 6), 0.017, { cotes: 6 }));
  B.forme("acier", F.segment([0.48, 0.72, 0], [0.4, 0.98, 0], 0.03, 6));
  B.forme("acier", F.grille(0.5, 0.9, { barresV: 4, barresH: 2, ep: 0.015, cadre: 0.02 }), { x: -0.62, y: 0.88, rx: -PI2, z: 0.45 });
  B.forme("acier", F.grille(0.35, 0.8, { barresV: 3, barresH: 2, ep: 0.015, cadre: 0.02 }), { x: 0.68, y: 0.84, rx: -PI2, z: 0.4 });
  // pivot, bouclier, mitrailleuse lourde (point de tir : avant 0,25 ; hauteur 1,35)
  tube(B, [0.2, 0.8, 0], [0.2, 1.2, 0], 0.04);
  B.forme("acier", F.extrusion([[-0.2, 0], [0.2, 0], [0.24, 0.1], [0.24, 0.28], [-0.24, 0.28], [-0.24, 0.1]], 0.03, { chanfrein: 0.008 }), { x: 0.42, y: 1.15, ry: PI2 });
  A.poserArme(B, A.mitrailleuse("lourde"), { x: 0.1, y: 1.3 });
  for (const s of [-1, 1]) { phare(B, 0.88, 0.6, s * 0.25, 0.06); feu(B, -0.92, 0.72, s * 0.28); }
  jerrycan(B, -0.62, 0.9, 0.25, 0); B.forme("toile", F.lisser(F.boite(0.3, 0.2, 0.28), { iterations: 1, force: 0.4 }), { x: -0.62, y: 0.92, z: -0.22 });
  B.forme("noir", P.antenne(1.3), { x: -0.85, y: 0.8, z: -0.32 });
}

// ================================================================ BRADLEY M2A3
export function bradley(B) {
  for (const s of [-1, 1]) train(B, { x0: -2.45, x1: 2.45, r: 0.36, yc: 0.38, z: s * 1.35, largeur: 0.53, galets: 6, rGalet: 0.317, yGalet: 0.384, doubles: true, rouleaux: [-1.4, 0, 1.4], s });
  B.forme("ventre", F.boite(5.1, 0.4, 2.1), { x: -0.25, y: 0.38 });
  // coque : flancs droits, glacis très incliné, toit plat, arrière droit avec rampe
  B.forme("corps", F.extrusion([[-3.1, 0.42], [2.4, 0.42], [3.05, 0.82], [2.75, 1.25], [1.75, 2.0], [-3.0, 2.0], [-3.1, 1.85]], 2.2, { chanfrein: 0.05 }));
  for (const s of [-1, 1]) {
    // caissons latéraux surélevés + briques de blindage réactif (BUSK) sur les flancs
    B.forme("corps", F.extrusion([[-3.05, 1.2], [1.75, 1.2], [1.75, 2.0], [-3.0, 2.0]], 0.4, { chanfrein: 0.03 }), { z: s * 1.3 });
    B.forme("blind", F.plaqueChanfreinee(5.0, 0.1, 0.62, 0.03), { x: -0.05, y: 1.3, z: s * 1.35 });
    for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) B.forme("blind", F.plaqueChanfreinee(0.62, 0.32, 0.1, 0.02), { x: -2.6 + i * 0.68, y: 0.62 + j * 0.36, z: s * 1.66 });
    B.forme("acier", P.soudure([1.75, 2.0, s * 1.5], [-3.0, 2.0, s * 1.5], { r: 0.016 }));
    B.forme("noir", P.cableFlanc(-2.6, -0.4, { y: 1.65, r: 0.016 }), { z: s * 1.52 });
    phare(B, 2.95, 1.0, s * 0.85, 0.07); feu(B, -3.12, 1.6, s * 1.25);
    B.forme("acier", F.segment([3.0, 0.7, s * 0.7], [3.12, 0.62, s * 0.7], 0.04, 6));
  }
  B.forme("grille", F.grille(1.0, 1.4, { barresV: 12, barresH: 1, ep: 0.02, cadre: 0.03 }), { x: 2.25, y: 1.62, z: 0.85, rx: -PI2, rz: -0.64 });
  B.forme("blind", F.plaqueChanfreinee(0.1, 1.4, 1.9, 0.02), { x: -3.15, y: 0.5 });        // rampe arrière
  B.forme("porte", F.boite(0.04, 0.9, 0.6), { x: -3.21, y: 0.75, z: 0.5 });
  B.forme("corps", F.prisme(0.28, 0.06, 12, { chanfrein: 0.015 }), { x: 1.4, y: 2.0, z: -0.75 });   // trappe pilote
  for (let k = 0; k < 3; k++) B.forme("vitre", F.boite(0.12, 0.07, 0.15), { x: 1.75, y: 1.98, z: -1.0 + k * 0.17, rz: 0.4 });
  B.forme("marque", F.boite(0.6, 0.2, 0.012), { x: -2.0, y: 1.75, z: 1.51 });
  for (const z of [-0.7, 0.7]) B.forme("noir", P.antenne(2.0), { x: -2.6, y: 2.0, z });
  poser(B, E.paquetage(1.6, { graine: 6 }), { x: -2.2, y: 2.0, z: 0.9 });
}
// Tourelle : 25 mm Bushmaster (point de tir y 0,35), coaxiale, lanceur TOW double à gauche (y 0,61, côté 1,3), viseurs
export function bradley_tourelle(B) {
  B.forme("acier", F.prisme(0.95, 0.08, 18, { chanfrein: 0.02 }));
  B.forme("corps", F.transition([
    { x: -1.25, profil: [[-0.85, 0.06], [0.85, 0.06], [0.75, 0.66], [-0.75, 0.66]] },
    { x: 0.5, profil: [[-0.95, 0.06], [0.95, 0.06], [0.85, 0.68], [-0.85, 0.68]] },
    { x: 1.15, profil: [[-0.6, 0.12], [0.6, 0.12], [0.5, 0.55], [-0.5, 0.55]] }], { points: 16 }));
  for (const s of [-1, 1]) B.forme("blind", F.plaqueChanfreinee(1.5, 0.5, 0.08, 0.02), { x: -0.25, y: 0.12, z: s * 0.98 });
  A.poserArme(B, A.autocanon(2.75, 0.045), { x: 1.0, y: 0.35 });
  A.poserArme(B, A.mitrailleuse("legere"), { x: 0.95, y: 0.3, z: -0.3 });
  // lanceur TOW : caisson à deux tubes, sur bras repliable, côté gauche
  B.forme("corps", F.plaqueChanfreinee(1.25, 0.44, 0.55, 0.04), { x: -0.15, y: 0.4, z: 1.32 });
  for (const y of [0.52, 0.72]) { B.forme("sombre", T(F.prisme(0.09, 0.02, 12), { rz: -PI2 }), { x: 0.48, y, z: 1.32 }); B.forme("acier", T(F.tube(0.12, 0.09, 0.05, 12), {}), { x: 0.46, y, z: 1.32 }); }
  B.forme("acier", F.segment([-0.3, 0.45, 0.95], [-0.3, 0.55, 1.08], 0.05, 6));
  // viseurs : BFVSS (avant) et CITV (arrière, tête panoramique), trappes, fumigènes, panier arrière
  B.forme("acier", F.plaqueChanfreinee(0.4, 0.28, 0.35, 0.04), { x: 0.45, y: 0.68, z: 0.45 });
  B.forme("vitre", F.boite(0.02, 0.14, 0.25), { x: 0.66, y: 0.75, z: 0.45 });
  B.forme("acier", F.prisme(0.08, 0.3, 8), { x: -0.7, y: 0.68, z: 0.5 });
  B.forme("acier", F.plaqueChanfreinee(0.4, 0.28, 0.36, 0.05), { x: -0.7, y: 0.95, z: 0.5 });
  B.forme("vitre", F.boite(0.02, 0.12, 0.24), { x: -0.49, y: 1.02, z: 0.5 });
  for (const [x, z] of [[-0.35, -0.45], [-0.3, 0.1]]) B.forme("corps", F.prisme(0.28, 0.05, 12, { chanfrein: 0.012 }), { x, y: 0.68, z });
  for (const s of [-1, 1]) A.poserArme(B, A.lanceFumigenes(4), { x: 0.75, y: 0.5, z: s * 0.75, ry: s * 0.5 });
  B.forme("acier", F.grille(1.6, 0.4, { barresV: 10, barresH: 1, ep: 0.02, cadre: 0.025 }), { x: -1.65, y: 0.1, ry: PI2 });
  B.forme("toile", F.lisser(F.boite(0.4, 0.32, 1.45), { iterations: 1, force: 0.4 }), { x: -1.42, y: 0.18 });
}

// ================================================================ OBUSIERS AUTOMOTEURS
// Mk1 : canon de 155 mm sur camion 6x6 (CAESAR), bêche arrière, caissons
export function obusier_mk1(B) {
  for (const x of [2.3, 0.2, -1.1]) essieuMil(B, x, 0.52, 1.05, 0.52, 0.38);
  B.forme("ventre", F.boite(6.8, 0.32, 1.0), { y: 0.58 });
  B.forme("corps", F.extrusion([[1.45, 0.9], [3.05, 0.9], [3.15, 1.3], [2.95, 2.0], [1.45, 2.05]], 2.45, { chanfrein: 0.06 }));
  vitre(B, [[3.0, 1.42, -1.05], [3.0, 1.42, 1.05], [2.88, 1.95, 1.05], [2.88, 1.95, -1.05]], 0.04);
  calandre(B, 3.16, 1.0, 0, 1.5, 0.28);
  B.forme("acier", F.plaqueChanfreinee(0.2, 0.2, 2.3, 0.04), { x: 3.25, y: 0.62 });
  B.forme("corps", F.plaqueChanfreinee(3.8, 0.3, 2.4, 0.05), { x: -0.9, y: 0.9 });
  for (const s of [-1, 1]) {
    for (const x of [2.3, 0.2, -1.1]) B.forme("corps", F.biseau(1.15, 0.42, 0.05, 0.05), { x, y: 1.1, z: s * 1.05 });
    B.forme("corps", F.plaqueChanfreinee(1.6, 0.6, 0.35, 0.04), { x: -1.2, y: 1.2, z: s * 1.02 });    // caissons à munitions
    B.forme("acier", F.boite(0.04, 0.5, 0.02), { x: -0.6, y: 1.25, z: s * 1.2 });
    B.forme("vitre", F.boite(0.6, 0.45, 0.04), { x: 2.2, y: 1.45, z: s * 1.23 });
    phare(B, 3.1, 1.15, s * 0.9, 0.08); feu(B, -3.42, 1.0, s * 0.95); retro(B, 2.95, 1.65, s * 1.23, s);
    // vérin de stabilisation latéral
    B.forme("acier", F.segment([-2.6, 0.9, s * 1.1], [-2.6, 0.5, s * 1.25], 0.06, 8)); B.forme("acier", F.prisme(0.15, 0.05, 10), { x: -2.6, y: 0.45, z: s * 1.25 });
  }
  // bêche arrière relevable
  B.forme("acier", F.extrusion([[-3.3, 0.9], [-3.0, 0.9], [-3.25, 0.15], [-3.55, 0.1]], 1.8, { chanfrein: 0.02 }));
  poser(B, E.verin([-2.7, 1.2, 0], [-3.2, 0.5, 0], { r: 0.06 }));
  B.forme("noir", P.antenne(1.6), { x: 1.6, y: 2.05, z: -1.0 });
  B.forme("noir", F.segment([1.5, 0.95, 1.08], [1.5, 2.1, 1.08], 0.05, 8));
}
export function obusier_mk1_tourelle(B) {
  B.forme("corps", F.prisme(0.6, 0.15, 16, { chanfrein: 0.03 }));
  B.forme("corps", F.plaqueChanfreinee(0.9, 0.4, 1.3, 0.05), { x: -0.55, y: 0.15 });
  for (const s of [-1, 1]) B.forme("corps", F.extrusion([[-0.45, 0.1], [0.65, 0.1], [0.5, 0.95], [0.1, 1.45], [-0.3, 1.1]], 0.2, { chanfrein: 0.02 }), { z: s * 0.55 });
  B.forme("acier", T(F.prisme(0.16, 1.3, 10), { rx: PI2, z: -0.65 }), { x: 0.1, y: 1.18 });          // tourillons
  // berceau, freins de recul, récupérateur, tube de 52 calibres et frein de bouche double
  B.forme("acier", F.plaqueChanfreinee(1.6, 0.36, 0.5, 0.05), { x: 0.4, y: 1.04 });
  for (const z of [-0.16, 0.16]) B.forme("chrome", T(F.prisme(0.05, 1.3, 10), { rz: -PI2 }), { x: 0.0, y: 1.42, z });
  poser(B, canonT(A.canon(5.55, 0.12, { evacuateur: false, frein: "double", masque: false })), { x: 0.95, y: 1.25 });
  B.forme("acier", T(F.prisme(0.22, 0.9, 12, { chanfrein: 0.03 }), { rz: -PI2 }), { x: 0.0, y: 1.25 });
  B.forme("acier", F.segment([0.3, 0.75, 0.45], [0.3, 1.15, 0.45], 0.03, 6)); B.forme("noir", F.plaqueChanfreinee(0.15, 0.12, 0.12, 0.02), { x: 0.3, y: 1.15, z: 0.45 });   // lunette
  jerrycan(B, -0.75, 0.55, 0.35, PI2);
}
// Mk2 : obusier chenillé à tourelle fermée (type M109 / PzH 2000)
export function obusier_mk2(B) {
  for (const s of [-1, 1]) train(B, { x0: -3.1, x1: 3.1, r: 0.39, yc: 0.41, z: s * 1.38, largeur: 0.55, galets: 6, rGalet: 0.34, yGalet: 0.412, doubles: true, rouleaux: [-1.5, 0, 1.5], s });
  B.forme("ventre", F.boite(6.5, 0.45, 2.1), { y: 0.35 });
  B.forme("corps", F.extrusion([[-3.2, 0.62], [2.75, 0.62], [3.35, 0.95], [3.0, 1.4], [-3.15, 1.4], [-3.2, 1.3]], 3.2, { chanfrein: 0.05 }));
  for (const s of [-1, 1]) {
    B.forme("corps", F.plaqueChanfreinee(6.3, 0.08, 0.66, 0.02), { y: 0.92, z: s * 1.4 });
    B.forme("acier", P.soudure([-3.1, 1.4, s * 1.6], [2.95, 1.4, s * 1.6], { r: 0.016 }));
    B.forme("noir", P.cableFlanc(-2.4, -0.2, { y: 1.2, r: 0.016 }), { z: s * 1.62 });
    phare(B, 3.15, 1.2, s * 1.1, 0.07); feu(B, -3.22, 1.2, s * 1.3);
  }
  B.forme("grille", F.grille(1.2, 2.2, { barresV: 16, barresH: 1, ep: 0.02, cadre: 0.03 }), { x: 2.2, y: 1.41, z: 0.6, rx: -PI2 });
  B.forme("vitre", F.boite(0.12, 0.07, 0.4), { x: 2.6, y: 1.4, z: -0.7, rz: 0.3 });
  B.forme("acier", F.plaqueChanfreinee(0.08, 0.7, 0.9, 0.02), { x: -3.24, y: 0.65, z: 0.5 });       // porte arrière
  for (const z of [-0.9, -0.2]) jerrycan(B, -3.3, 0.7, z, PI2);
  B.forme("acier", F.segment([2.4, 1.45, 0], [2.4, 1.95, 0], 0.05, 6)); B.forme("acier", F.boite(0.3, 0.06, 0.5), { x: 2.4, y: 1.92 });   // berceau de route du tube
}
export function obusier_mk2_tourelle(B) {
  B.forme("corps", F.prisme(1.0, 0.12, 18, { chanfrein: 0.02 }));
  B.forme("camo", F.extrusion([[-2.0, 0.1], [1.3, 0.1], [1.4, 0.95], [1.1, 1.4], [-1.9, 1.4], [-2.0, 1.2]], 2.9, { chanfrein: 0.06 }));
  B.forme("camo", F.plaqueChanfreinee(0.6, 1.0, 2.0, 0.08), { x: 1.6, y: 0.15 });                  // masque
  poser(B, canonT(A.canon(5.4, 0.13, { evacuateur: true, frein: "double", masque: false }), "camo"), { x: 2.0, y: 0.75 });
  B.forme("acier", T(F.prisme(0.2, 0.5, 12, { chanfrein: 0.03 }), { rz: -PI2 }), { x: 1.85, y: 0.75 });
  for (const s of [-1, 1]) {
    B.forme("acier", P.soudure([-1.9, 1.4, s * 1.45], [1.1, 1.4, s * 1.45], { r: 0.016 }));
    B.forme("acier", F.boite(0.04, 1.0, 0.03), { x: -0.5, y: 0.2, z: s * 1.46 });                     // portes latérales
    A.poserArme(B, A.lanceFumigenes(4), { x: 0.9, y: 1.1, z: s * 1.3, ry: s * 0.6 });
  }
  B.forme("toile", F.lisser(F.boite(0.9, 0.3, 0.5), { iterations: 1, force: 0.4 }), { x: -1.6, y: 0.6, z: 1.65 });
  B.forme("acier", F.grille(2.6, 0.45, { barresV: 16, barresH: 1, ep: 0.02, cadre: 0.025 }), { x: -2.3, y: 0.5, ry: PI2 });
  // tourelleau du chef avec mitrailleuse, trappes, viseurs, antenne
  B.forme("camo", F.prisme(0.32, 0.18, 10, { chanfrein: 0.03 }), { x: -0.6, y: 1.4, z: 0.5 });
  A.poserArme(B, A.mitrailleuse("lourde"), { x: -0.5, y: 1.72, z: 0.5 });
  B.forme("camo", F.prisme(0.3, 0.06, 12, { chanfrein: 0.012 }), { x: -0.6, y: 1.4, z: -0.6 });
  B.forme("acier", F.plaqueChanfreinee(0.3, 0.22, 0.3, 0.04), { x: 0.6, y: 1.4, z: -0.7 }); B.forme("vitre", F.boite(0.02, 0.1, 0.2), { x: 0.76, y: 1.47, z: -0.7 });
  B.forme("noir", P.antenne(1.8), { x: -1.7, y: 1.4, z: -1.1 });
}
// Mk3 : obusier lourd sur 8x8 blindé, tourelle automatisée (type Archer / RCH 155)
export function obusier_mk3(B) {
  for (const x of [2.75, 1.35, -0.75, -2.15]) essieuMil(B, x, 0.58, 1.12, 0.58, 0.41);
  B.forme("ventre", F.transition([{ x: -3.8, profil: [[0, 0.6], [0.9, 0.85], [0.9, 0.95], [-0.9, 0.95], [-0.9, 0.85]] }, { x: 3.7, profil: [[0, 0.6], [0.9, 0.85], [0.9, 0.95], [-0.9, 0.95], [-0.9, 0.85]] }], { points: 16 }));
  B.forme("corps", F.plaqueChanfreinee(5.3, 0.95, 2.75, 0.08), { x: -1.1, y: 0.9 });
  B.forme("corps", F.extrusion([[1.75, 0.9], [3.55, 0.9], [3.75, 1.2], [3.5, 1.75], [3.0, 2.25], [1.75, 2.25]], 2.7, { chanfrein: 0.06 }));
  vitre(B, [[3.52, 1.8, -1.1], [3.52, 1.8, 1.1], [3.02, 2.2, 1.1], [3.02, 2.2, -1.1]], 0.05);
  calandre(B, 3.73, 1.0, 0, 1.6, 0.28);
  for (const s of [-1, 1]) {
    for (const x of [2.75, 1.35, -0.75, -2.15]) B.forme("corps", F.biseau(1.2, 0.4, 0.05, 0.05), { x, y: 1.2, z: s * 1.12 });
    B.forme("vitre", F.boite(0.5, 0.35, 0.04), { x: 2.4, y: 1.7, z: s * 1.36 });
    B.forme("acier", F.boite(0.04, 1.1, 0.03), { x: 2.0, y: 1.0, z: s * 1.36 });
    B.forme("acier", P.soudure([1.75, 2.25, s * 1.35], [3.0, 2.25, s * 1.35], { r: 0.015 }));
    phare(B, 3.68, 1.4, s * 1.0, 0.08); feu(B, -3.77, 1.5, s * 1.2); retro(B, 3.2, 1.9, s * 1.36, s);
    B.forme("acier", F.segment([-3.4, 0.95, s * 1.15], [-3.4, 0.55, s * 1.3], 0.065, 8)); B.forme("acier", F.prisme(0.16, 0.05, 10), { x: -3.4, y: 0.5, z: s * 1.3 });
    B.forme("noir", P.cableFlanc(-3.2, -0.6, { y: 1.55, r: 0.016 }), { z: s * 1.4 });
  }
  B.forme("acier", F.prisme(0.3, 0.1, 12), { x: 2.6, y: 2.25, z: 0.5 });
  B.forme("noir", P.antenne(1.8), { x: 1.9, y: 2.25, z: -1.1 });
  B.forme("acier", F.segment([1.4, 1.85, 0], [1.4, 2.55, 0], 0.05, 6)); B.forme("acier", F.boite(0.3, 0.06, 0.5), { x: 1.4, y: 2.52 });
}
export function obusier_mk3_tourelle(B) {
  B.forme("corps", F.prisme(1.0, 0.12, 18, { chanfrein: 0.02 }));
  B.forme("camo", F.extrusion([[-2.2, 0.1], [1.0, 0.1], [1.4, 0.45], [1.25, 1.1], [0.9, 1.4], [-2.1, 1.4], [-2.2, 1.2]], 2.6, { chanfrein: 0.06 }));
  B.forme("acier", F.plaqueChanfreinee(0.6, 0.9, 0.9, 0.06), { x: 1.45, y: 0.3 });
  poser(B, canonT(A.canon(6.2, 0.13, { evacuateur: false, frein: "double", masque: false }), "camo"), { x: 2.5, y: 0.78 });
  B.forme("acier", T(F.prisme(0.17, 1.0, 12), { rz: -PI2 }), { x: 1.6, y: 0.78 });
  for (const s of [-1, 1]) {
    B.forme("acier", P.soudure([-2.1, 1.4, s * 1.3], [0.9, 1.4, s * 1.3], { r: 0.016 }));
    B.forme("grille", F.grille(1.2, 0.5, { barresV: 10, barresH: 1, ep: 0.015, cadre: 0.02 }), { x: -1.0, y: 0.5, z: s * 1.31 });
    A.poserArme(B, A.lanceFumigenes(4), { x: 0.7, y: 1.15, z: s * 1.15, ry: s * 0.6 });
  }
  B.forme("grille", F.grille(1.6, 1.8, { barresV: 14, barresH: 1, ep: 0.02, cadre: 0.03 }), { x: -0.8, y: 1.41, z: 0.9, rx: -PI2 });
  // tourelleau téléopéré et capteurs (tourelle sans équipage)
  A.poserArme(B, A.tourelleauRWS(), { x: 0.2, y: 1.4, z: 0.7 });
  B.forme("acier", F.prisme(0.12, 0.35, 8), { x: -1.6, y: 1.4, z: -0.7 }); B.forme("acier", F.plaqueChanfreinee(0.3, 0.25, 0.3, 0.05), { x: -1.6, y: 1.75, z: -0.7 });
  B.forme("noir", P.antenne(1.6), { x: -1.9, y: 1.4, z: 1.0 });
}
