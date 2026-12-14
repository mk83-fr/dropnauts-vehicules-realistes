// Groupe 1 : ambulances Mk1-Mk3, bulldozers Mk1-Mk3, M142 HIMARS (bibliothèque de formes).
// Mêmes dimensions, roues, chenilles et points de tir que les modèles d'origine. Tuile principale : « corps ».
import * as F from "./formes.js?v=1.8.0";
import * as A from "./armes.js?v=1.8.0";
import * as P from "./formes_plus.js?v=1.8.0";
import * as E from "./formes_engins.js?v=1.8.0";
import { PI2, phare, feu, retro, jerrycan, siege, tube, vitre, calandre, marque } from "./vehicules_commun.js?v=1.8.0";
import { train } from "./char_commun.js?v=1.8.0";
const T = F.transformer;
const poser = (B, pieces, o = {}) => { for (const p of pieces) B.forme(p.tuile, T(p.m, o)); };

// Roue militaire (pneu à crampons en X, jante beadlock) déclarée au jeu pour tourner
export function roueMil(B, x, y, z, r, l, { motif = "x", tourne = true } = {}) {
  poser(B, P.pneuMilitaire(r, l, { motif }), { x, y, z, ry: z < 0 ? Math.PI : 0 });
  if (tourne) B.roue?.({ tiles: ["pneu", "jante", "sombre"], x, y, z: Math.abs(z), w: l + 0.18, r });
}
const essieuMil = (B, x, y, z, r, l, o) => { roueMil(B, x, y, z, r, l, o); roueMil(B, x, y, -z, r, l, o); };
const gyro = (B, x, y, z, t = "gyro") => { B.forme("acier", F.prisme(0.09, 0.04, 10), { x, y, z }); B.forme(t, F.prisme(0.07, 0.1, 10, { rHaut: 0.05, chanfrein: 0.01 }), { x, y: y + 0.04, z }); };
const croix = (B, x, y, z, s, t = 0.5) => B.forme("croix", F.boite(t, t, 0.012), { x, y, z: z + s * 0.007, ry: s > 0 ? Math.PI : 0 });
const croixToit = (B, x, y, t = 0.7) => B.forme("croix", F.boite(t, 0.012, t), { x, y });
const bande = (B, x0, x1, y, z, h = 0.1) => { for (const s of [-1, 1]) B.forme("rouge", F.boite(x1 - x0, h, 0.012), { x: (x0 + x1) / 2, y, z: s * (z + 0.006) }); };
// Garde-boue (aile) en arc au-dessus d'une roue
function aile(B, x, y, z, r, l, t = "corps") {
  const pts = []; for (let i = 0; i <= 8; i++) { const a = Math.PI * (0.05 + 0.9 * i / 8); pts.push([x + Math.cos(a) * (r + 0.08), y + Math.sin(a) * (r + 0.08)]); }
  const prof = pts.concat(pts.slice().reverse().map(([px, py]) => [x + (px - x) * 1.12, y + (py - y) * 1.12]));
  B.forme(t, F.extrusion(prof, l + 0.06), { z });
}

// ================================================================ AMBULANCES
// Mk1 : 4x4 léger, cellule sanitaire blanche à bandes rouges, gyrophares
export function ambulance_mk1(B) {
  essieuMil(B, 2, 0.44, 0.92, 0.44, 0.29, { motif: "chevrons" }); essieuMil(B, -1.55, 0.44, 0.92, 0.44, 0.29, { motif: "chevrons" });
  B.forme("ventre", F.boite(5.6, 0.22, 1.5), { x: 0.1, y: 0.4 });
  // cellule sanitaire (arêtes chanfreinées), cabine, capot plongeant
  B.forme("corps", F.plaqueChanfreinee(3.3, 1.95, 2.2, 0.08), { x: -0.95, y: 0.62 });
  B.forme("corps", F.extrusion([[0.68, 0.62], [1.95, 0.62], [1.95, 1.12], [1.78, 1.68], [0.68, 1.74]], 2.0, { chanfrein: 0.05 }));
  B.forme("corps", F.transition([{ x: 1.9, profil: F.profils.trapeze(1.95, 1.85, 0.52, 0.62) }, { x: 2.95, profil: F.profils.trapeze(1.9, 1.7, 0.4, 0.62) }], { points: 16 }));
  calandre(B, 2.96, 0.68, 0, 1.0, 0.32);
  vitre(B, [[1.96, 1.16, -0.92], [1.96, 1.16, 0.92], [1.8, 1.62, 0.92], [1.8, 1.62, -0.92]], 0.03);
  B.forme("acier", F.plaqueChanfreinee(0.16, 0.16, 2.0, 0.03), { x: 3.02, y: 0.4 });
  for (const s of [-1, 1]) {
    aile(B, 2, 0.44, s * 0.92, 0.44, 0.3); aile(B, -1.55, 0.44, s * 0.92, 0.44, 0.3);
    B.forme("vitre", F.boite(0.6, 0.4, 0.03), { x: 1.25, y: 1.22, z: s * 1.0 });
    B.forme("vitre", F.boite(0.5, 0.35, 0.03), { x: -0.2, y: 1.85, z: s * 1.1 });
    bande(B, -2.6, 0.7, 1.35, 1.1, 0.14); croix(B, -1.4, 1.75, 1.1, s, 0.55);
    phare(B, 2.95, 0.98, s * 0.72, 0.09); feu(B, -2.62, 0.9, s * 0.95); retro(B, 1.85, 1.35, s * 1.0, s);
    gyro(B, 1.5, 1.74, s * 0.6); gyro(B, -2.4, 2.57, s * 0.85);
  }
  croixToit(B, -1.4, 2.575, 0.8); B.forme("croix", F.boite(0.012, 0.6, 0.6), { x: -2.61, y: 1.6 });
  B.forme("acier", F.plaqueChanfreinee(0.7, 0.25, 0.8, 0.04), { x: -0.22, y: 2.57 });       // climatisation
  B.forme("grille", F.grille(0.6, 0.7, { barresV: 8, barresH: 1, ep: 0.015, cadre: 0.02 }), { x: -0.22, y: 2.83, z: 0.35, rx: -PI2 });
  B.forme("acier", F.segment([-2.65, 0.6, -0.5], [-2.85, 0.45, -0.5], 0.03, 6)); B.forme("acier", F.segment([-2.65, 0.6, 0.5], [-2.85, 0.45, 0.5], 0.03, 6));
  B.forme("acier", F.boite(0.05, 1.7, 0.03), { x: -2.61, y: 0.75 });                       // joint des portes arrière
}
// Mk2 : 6x6 blindé, cabine blindée, cellule climatisée, soudures et paquetage
export function ambulance_mk2(B) {
  for (const x of [2.45, -0.55, -2]) essieuMil(B, x, 0.52, 1.1, 0.52, 0.36);
  B.forme("ventre", F.transition([{ x: -3.4, profil: [[0, 0.55], [0.9, 0.8], [0.9, 0.9], [-0.9, 0.9], [-0.9, 0.8]] }, { x: 3.4, profil: [[0, 0.55], [0.9, 0.8], [0.9, 0.9], [-0.9, 0.9], [-0.9, 0.8]] }], { points: 16 }));
  B.forme("corps", F.plaqueChanfreinee(3.7, 2.25, 2.55, 0.1), { x: -1.05, y: 0.8 });
  B.forme("corps", F.extrusion([[0.82, 0.8], [2.3, 0.8], [2.3, 1.45], [2.05, 2.12], [0.82, 2.15]], 2.5, { chanfrein: 0.06 }));
  B.forme("corps", F.extrusion([[2.25, 0.8], [3.5, 0.8], [3.62, 1.05], [3.45, 1.5], [2.25, 1.6]], 2.3, { chanfrein: 0.05 }));
  vitre(B, [[2.32, 1.5, -1.05], [2.32, 1.5, 1.05], [2.08, 2.05, 1.05], [2.08, 2.05, -1.05]], 0.05);
  calandre(B, 3.6, 0.9, 0, 1.4, 0.36);
  B.forme("acier", F.plaqueChanfreinee(0.2, 0.22, 2.3, 0.04), { x: 3.72, y: 0.5 });
  for (const s of [-1, 1]) {
    for (const x of [2.45, -0.55, -2]) aile(B, x, 0.52, s * 1.1, 0.52, 0.38);
    B.forme("vitre", F.boite(0.7, 0.4, 0.04), { x: 1.5, y: 1.55, z: s * 1.25 });
    croix(B, -1.4, 1.6, 1.275, s, 0.65);
    phare(B, 3.5, 1.15, s * 0.85, 0.09); feu(B, -2.92, 1.1, s * 1.15); retro(B, 2.25, 1.7, s * 1.25, s);
    gyro(B, 2.0, 2.15, s * 0.8); gyro(B, -2.75, 3.05, s * 1.1);
    B.forme("acier", P.soudure([-2.9, 3.05, s * 1.25], [0.8, 3.05, s * 1.25], { r: 0.016 }));
    B.forme("acier", P.soudure([0.82, 2.15, s * 1.25], [0.82, 0.85, s * 1.25], { r: 0.016 }));
    B.forme("acier", F.boite(0.04, 1.6, 0.03), { x: 1.55, y: 0.85, z: s * 1.26 });
    B.forme("noir", P.cableFlanc(-2.7, -0.3, { y: 1.25, r: 0.016 }), { z: s * 1.3 });
  }
  croixToit(B, -1.6, 3.055, 0.9);
  B.forme("croix", F.boite(0.012, 0.7, 0.7), { x: -2.91, y: 1.9 });
  B.forme("acier", F.plaqueChanfreinee(0.9, 0.3, 1.0, 0.05), { x: -0.2, y: 3.05 });
  B.forme("acier", P.antenne(1.8), { x: 1.0, y: 2.15, z: -1.0 });
  poser(B, E.paquetage(1.2, { graine: 5 }), { x: -2.0, y: 3.05, z: 0.6 });
  for (const z of [-0.5, 0.5]) jerrycan(B, -2.98, 0.95, z, PI2);
}
// Mk3 : chenillée blindée, glacis incliné, surélévation sanitaire
export function ambulance_mk3(B) {
  for (const s of [-1, 1]) train(B, { x0: -2.5, x1: 2.5, r: 0.36, yc: 0.38, z: s * 1.25, largeur: 0.5, galets: 5, rGalet: 0.31, yGalet: 0.34, doubles: false, rouleaux: [-1.2, 1.2], s });
  B.forme("ventre", F.boite(5.2, 0.45, 2.0), { y: 0.35 });
  B.forme("corps", F.extrusion([[-2.7, 0.7], [2.2, 0.7], [3.0, 1.1], [2.35, 2.2], [-2.6, 2.2], [-2.7, 2.05]], 2.9, { chanfrein: 0.06 }));
  B.forme("corps", F.plaqueChanfreinee(3.2, 0.7, 2.6, 0.08), { x: -0.9, y: 2.2 });
  for (const s of [-1, 1]) {
    B.forme("corps", F.plaqueChanfreinee(5.0, 0.45, 0.08, 0.02), { x: -0.1, y: 0.62, z: s * 1.52 });   // jupes latérales
    croix(B, -0.9, 1.25, 1.45, s, 0.75); croix(B, -1.6, 2.3, 1.3, s, 0.5);
    phare(B, 2.55, 1.7, s * 1.1, 0.08); feu(B, -2.72, 1.8, s * 1.2);
    gyro(B, 0.6, 2.9, s * 0.9);
    B.forme("acier", P.soudure([2.2, 2.2, s * 1.45], [-2.6, 2.2, s * 1.45], { r: 0.016 }));
    B.forme("noir", P.cableFlanc(-2.0, 0.6, { y: 2.0, r: 0.016 }), { z: s * 1.47 });
  }
  croixToit(B, -0.9, 2.905, 1.0);
  B.forme("vitre", F.boite(0.2, 0.1, 0.5), { x: 2.2, y: 2.2, z: -0.7 });
  B.forme("corps", F.prisme(0.3, 0.08, 12, { chanfrein: 0.015 }), { x: 1.2, y: 2.2, z: -0.6 });
  B.forme("acier", F.plaqueChanfreinee(0.06, 1.2, 1.4, 0.02), { x: -2.72, y: 0.8 });          // porte arrière
  B.forme("croix", F.boite(0.012, 0.5, 0.5), { x: -2.76, y: 1.1 });
  B.forme("acier", P.antenne(1.8), { x: -2.3, y: 2.9, z: 1.0 });
  poser(B, E.paquetage(1.4, { graine: 9 }), { x: 1.3, y: 2.2, z: 0.7 });
}

// ================================================================ BULLDOZERS
// Châssis à chenilles commun aux bulldozers (barbotin surélevé à l'arrière)
function trainDozer(B, x0, x1, r, yc, z, largeur, galets, rGalet) {
  for (const s of [-1, 1]) train(B, { x0, x1, r, yc, z: s * z, largeur, galets, rGalet, yGalet: yc - 0.02, doubles: false, rouleaux: [(x0 + x1) / 2], s });
}
// Mk1 : bulldozer de chantier jaune, cabine ouverte à arceau (ROPS), défonceuse
export function bulldozer_mk1(B) {
  trainDozer(B, -2.1, 1.5, 0.35, 0.37, 1.15, 0.55, 4, 0.3);
  B.forme("ventre", F.boite(3.4, 0.35, 1.7), { x: -0.3, y: 0.4 });
  B.forme("corps", F.extrusion([[-0.7, 0.75], [1.5, 0.75], [1.55, 1.55], [1.3, 1.75], [-0.7, 1.75]], 1.7, { chanfrein: 0.05 }));
  B.forme("grille", F.grille(1.3, 0.8, { barresV: 12, barresH: 1, ep: 0.02, cadre: 0.03 }), { x: 1.56, y: 0.83, z: 0, ry: PI2 });
  B.forme("grille", F.grille(1.4, 1.2, { barresV: 12, barresH: 1, ep: 0.02, cadre: 0.03 }), { x: 0.4, y: 1.76, z: 0.6, rx: -PI2 });
  B.forme("corps", F.plaqueChanfreinee(1.4, 0.5, 2.2, 0.05), { x: -1.0, y: 0.75 });
  for (const s of [-1, 1]) B.forme("corps", F.plaqueChanfreinee(3.4, 0.06, 0.62, 0.02), { x: -0.3, y: 0.85, z: s * 1.15 });   // garde-chenilles
  siege(B, -1.0, 1.25, 0);
  B.forme("noir", F.segment([-0.4, 1.3, 0], [-0.3, 1.6, 0], 0.02, 6));                        // leviers
  for (const [x, z] of [[-0.35, -0.9], [-0.35, 0.9], [-1.65, -0.9], [-1.65, 0.9]]) tube(B, [x, 1.25, z], [x, 2.55, z], 0.05, "noir");
  B.forme("noir", F.plaqueChanfreinee(1.5, 0.06, 2.0, 0.02), { x: -1.0, y: 2.55 });
  B.forme("noir", F.segment([0.9, 1.75, 0.5], [0.9, 2.55, 0.5], 0.08, 10)); B.forme("noir", F.prisme(0.1, 0.06, 10), { x: 0.9, y: 2.52, z: 0.5 });
  poser(B, E.lameBulldozer(3.2, 1.2, { bras: 1.1 }), { x: 2.5, y: 0.02 });
  poser(B, E.defonceuse(3, { ecart: 0.45 }), { x: -2.45, y: 0.05, ry: Math.PI });
  for (const s of [-1, 1]) { phare(B, 1.5, 1.9, s * 0.55, 0.08); feu(B, -1.72, 1.1, s * 0.9); }
}
// Mk2 : bulldozer militaire camouflé, cabine fermée vitrée et grillagée, mitrailleuse sur pivot
export function bulldozer_mk2(B) {
  trainDozer(B, -2.3, 1.7, 0.39, 0.41, 1.3, 0.6, 5, 0.34);
  B.forme("ventre", F.boite(3.8, 0.4, 2.0), { x: -0.3, y: 0.42 });
  B.forme("corps", F.extrusion([[-0.7, 0.78], [1.7, 0.78], [1.75, 1.65], [1.45, 1.88], [-0.7, 1.88]], 2.0, { chanfrein: 0.05 }));
  B.forme("grille", F.grille(1.5, 0.9, { barresV: 14, barresH: 1, ep: 0.02, cadre: 0.03 }), { x: 1.76, y: 0.86, z: 0, ry: PI2 });
  B.forme("corps", F.plaqueChanfreinee(1.7, 0.6, 2.6, 0.06), { x: -1.1, y: 0.78 });
  B.forme("corps", F.plaqueChanfreinee(1.5, 1.2, 1.8, 0.06), { x: -1.1, y: 1.38 });
  for (const s of [-1, 1]) {
    B.forme("corps", F.plaqueChanfreinee(3.8, 0.06, 0.68, 0.02), { x: -0.3, y: 0.92, z: s * 1.3 });
    B.forme("vitre", F.boite(1.1, 0.6, 0.03), { x: -1.1, y: 1.85, z: s * 0.91 });
    B.forme("acier", F.grille(1.1, 0.6, { barresV: 6, barresH: 2, ep: 0.015, cadre: 0.02 }), { x: -1.1, y: 1.85, z: s * 0.95 });
    phare(B, -0.3, 2.45, s * 0.6, 0.07); feu(B, -1.97, 1.1, s * 1.0);
  }
  vitre(B, [[-0.34, 1.75, -0.8], [-0.34, 1.75, 0.8], [-0.34, 2.45, 0.8], [-0.34, 2.45, -0.8]], 0.03);
  B.forme("acier", F.grille(1.6, 0.7, { barresV: 8, barresH: 2, ep: 0.015, cadre: 0.02 }), { x: -0.31, y: 1.75, ry: PI2 });
  B.forme("noir", F.segment([1.0, 1.88, 0.6], [1.0, 2.75, 0.6], 0.08, 10));
  // mitrailleuse sur pivot à l'arrière du toit (point de tir : avant -1,3 ; hauteur 2,95)
  B.forme("acier", F.prisme(0.25, 0.06, 12), { x: -1.3, y: 2.58 });
  tube(B, [-1.3, 2.6, 0], [-1.3, 2.8, 0], 0.035);
  A.poserArme(B, A.mitrailleuse("lourde"), { x: -1.35, y: 2.92 });
  poser(B, E.lameBulldozer(3.6, 1.35, { bras: 1.1 }), { x: 2.75, y: 0.02 });
  B.forme("acier", P.antenne(1.6), { x: -1.8, y: 1.98, z: -0.8 });
  for (const z of [-0.6, 0.6]) jerrycan(B, -2.0, 0.78, z, PI2);
  poser(B, E.paquetage(1.2, { graine: 2 }), { x: -1.0, y: 1.38, z: 1.05, ry: 0 });
}
// Mk3 : engin blindé du génie, blindage soudé, grillage, lame et bras de pelle articulé à vérins
export function bulldozer_mk3(B) {
  trainDozer(B, -2.8, 2.4, 0.41, 0.43, 1.5, 0.65, 6, 0.36);
  B.forme("ventre", F.boite(5.4, 0.45, 2.3), { x: -0.2, y: 0.35 });
  B.forme("corps", F.extrusion([[-2.8, 0.75], [1.9, 0.75], [2.3, 1.1], [2.0, 1.7], [-2.7, 1.7], [-2.8, 1.55]], 3.2, { chanfrein: 0.06 }));
  B.forme("corps", F.extrusion([[-1.7, 1.7], [-0.25, 1.7], [-0.05, 2.0], [-0.3, 2.6], [-1.7, 2.6]], 2.0, { chanfrein: 0.05 }), { x: 0 });
  for (const s of [-1, 1]) {
    B.forme("acier", P.soudure([-2.7, 1.7, s * 1.6], [1.9, 1.7, s * 1.6], { r: 0.017 }));
    B.forme("acier", P.soudure([-1.7, 2.6, s * 1.0], [-0.3, 2.6, s * 1.0], { r: 0.015 }));
    poser(B, [{ tuile: "acier", m: P.grillage(3.4, 0.7, { ecart: 0.12, pas: 0.13 }) }], { x: -0.6, y: 0.95, z: s * 1.78, ry: s > 0 ? 0 : Math.PI });
    B.forme("vitre", F.boite(0.18, 0.08, 0.5), { x: -0.12, y: 2.25, z: s * 0.5, rz: 0.4 });
    phare(B, 2.05, 1.5, s * 1.1, 0.08); feu(B, -2.82, 1.4, s * 1.3);
  }
  B.forme("grille", F.grille(1.6, 2.2, { barresV: 16, barresH: 1, ep: 0.02, cadre: 0.04 }), { x: -2.0, y: 1.71, z: 0.8, rx: -PI2 });
  // bras de pelle articulé (flèche + balancier + godet) replié sur le côté droit
  const z = -0.95, pivot = [0.6, 1.75, z], coude = [1.9, 3.1, z], bout = [2.7, 1.85, z];
  B.forme("camo", F.segment(pivot, coude, 0.13, 8)); B.forme("camo", F.segment(coude, bout, 0.1, 8));
  poser(B, E.verin([0.9, 1.75, z + 0.18], [1.6, 2.85, z + 0.18], { r: 0.06 }));
  poser(B, E.verin([1.75, 3.25, z - 0.18], [2.5, 2.2, z - 0.18], { r: 0.05 }));
  B.forme("acier", F.extrusion([[0, 0], [0.45, -0.05], [0.5, 0.25], [0.1, 0.4], [-0.05, 0.2]], 0.55, { chanfrein: 0.02 }), { x: bout[0] - 0.05, y: bout[1] - 0.35, z });
  for (let k = 0; k < 4; k++) B.forme("acier", F.biseau(0.12, 0.05, 0.04, 0.04), { x: bout[0] + 0.48, y: bout[1] - 0.38, z: z - 0.2 + k * 0.13 });
  B.forme("acier", sphereP(0.12), { x: coude[0], y: coude[1], z });
  // tourelleau (point de tir : avant -1,2 ; hauteur 3,0)
  B.forme("acier", F.prisme(0.3, 0.08, 12, { chanfrein: 0.015 }), { x: -1.2, y: 2.6 });
  A.poserArme(B, A.mitrailleuse("lourde"), { x: -1.2, y: 2.97 });
  B.forme("corps", F.extrusion([[-0.2, 0], [0.2, 0], [0.26, 0.1], [0.26, 0.32], [-0.26, 0.32], [-0.26, 0.1]], 0.04), { x: -0.88, y: 2.68, ry: PI2 });
  poser(B, E.lameBulldozer(3.8, 1.25, { bras: 1.0 }), { x: 2.95, y: 0.02 });
  B.forme("acier", P.antenne(1.8), { x: -2.4, y: 1.7, z: 1.2 });
  poser(B, E.paquetage(1.6, { graine: 4 }), { x: -2.1, y: 1.7, z: -1.1 });
}
const sphereP = (r) => P.sphere(r, 10);

// ================================================================ M142 HIMARS
export function himars(B) {
  for (const x of [2.3, -1.25, -2.6]) essieuMil(B, x, 0.58, 1.06, 0.58, 0.38);
  // châssis, longerons, plateau
  B.forme("ventre", F.boite(7.6, 0.3, 1.0), { x: -0.4, y: 0.85 });
  B.forme("corps", F.plaqueChanfreinee(4.8, 0.14, 2.45, 0.03), { x: -1.55, y: 1.22 });
  B.forme("corps", F.plaqueChanfreinee(3.1, 0.4, 2.3, 0.05), { x: -2.05, y: 1.36 });
  // cabine blindée FMTV : face avant inclinée, pare-brise en deux parties, capot court
  B.forme("corps", F.extrusion([[1.58, 1.05], [3.25, 1.05], [3.32, 1.9], [3.08, 2.85], [1.6, 2.9]], 2.5, { chanfrein: 0.06 }));
  B.forme("corps", F.extrusion([[3.2, 0.65], [3.78, 0.65], [3.8, 1.35], [3.2, 1.5]], 2.4, { chanfrein: 0.05 }));
  for (const s of [-1, 1]) {
    vitre(B, [[3.33, 1.98, s * 0.08], [3.33, 1.98, s * 1.05], [3.12, 2.72, s * 1.05], [3.12, 2.72, s * 0.08]], 0.05);
    B.forme("vitre", F.boite(0.6, 0.5, 0.04), { x: 2.6, y: 2.0, z: s * 1.25 });
    B.forme("acier", F.boite(0.04, 1.3, 0.03), { x: 2.15, y: 1.25, z: s * 1.26 });          // porte
    B.forme("porte", F.boite(0.04, 0.12, 0.05), { x: 2.3, y: 1.8, z: s * 1.27 });
    B.forme("acier", P.soudure([1.6, 2.9, s * 1.25], [3.08, 2.85, s * 1.25], { r: 0.015 }));
    for (const x of [2.3, -1.25, -2.6]) aile(B, x, 0.58, s * 1.06, 0.58, 0.4);
    phare(B, 3.75, 1.2, s * 0.9, 0.09); feu(B, -4.22, 1.1, s * 1.05); retro(B, 3.1, 2.3, s * 1.25, s);
    jerrycan(B, 0.6, 1.36, s * 1.0, 0);
    B.forme("acier", P.soudure([-3.6, 1.76, s * 1.15], [-0.5, 1.76, s * 1.15], { r: 0.014 }));
  }
  calandre(B, 3.81, 0.75, 0, 1.6, 0.5);
  B.forme("acier", F.plaqueChanfreinee(0.25, 0.22, 2.45, 0.04), { x: 3.9, y: 0.5 });
  B.forme("acier", F.prisme(0.35, 0.12, 12), { x: 2.4, y: 2.9 });                         // trappe de toit
  B.forme("noir", P.antenne(1.6), { x: 1.8, y: 2.9, z: -1.0 });
  B.forme("noir", F.segment([1.45, 1.1, 1.05], [1.45, 2.95, 1.05], 0.06, 8));                // échappement
  B.forme("acier", F.boite(0.6, 0.5, 0.5), { x: 0.85, y: 1.29, z: -0.8 });                   // coffre à batteries
  for (const x of [-3.55, -0.5]) B.forme("acier", F.plaqueChanfreinee(0.1, 0.4, 2.3, 0.02), { x, y: 1.76 });
  B.forme("marque", F.boite(0.6, 0.2, 0.012), { x: 2.6, y: 1.35, z: 1.26 });
}
// Tourelle : support pivotant + nacelle de 6 roquettes à 0,32 rad, centrée comme l'originale (0,317 ; 1,51)
export function himars_tourelle(B) {
  B.forme("acier", F.prisme(0.9, 0.1, 18, { chanfrein: 0.02 }));
  B.forme("corps", F.extrusion([[-1.15, 0.1], [0.75, 0.1], [0.55, 0.5], [-0.95, 0.5]], 2.0, { chanfrein: 0.04 }));
  const site = 0.32, l = 4.3, c = [0.317, 1.51];
  // nacelle (son origine est au bas de l'arrière) : on place son centre sur celui de l'originale
  const H = 2 * 0.327 + 0.12, ox = c[0] - Math.cos(site) * (l / 2 - 0.2) + Math.sin(site) * H / 2, oy = c[1] - Math.sin(site) * (l / 2 - 0.2) - Math.cos(site) * H / 2;
  poser(B, E.nacelle(3, 2, { l, case_: 0.327 }).map((p) => ({ tuile: p.tuile === "blind" ? "nacelle" : p.tuile, m: p.m })), { x: ox, y: oy, rz: site, z: 0 });
  for (const s of [-1, 1]) {
    poser(B, E.verin([0.4, 0.45, s * 0.62], [ox + Math.cos(site) * 2.6, oy + Math.sin(site) * 2.6 - 0.02, s * 0.62], { r: 0.075, sortie: 0.5 }));
    B.forme("acier", F.plaqueChanfreinee(0.7, 0.55, 0.14, 0.03), { x: -0.35, y: 0.45, z: s * 0.85 });
  }
  B.forme("acier", F.segment([-1.0, 0.5, 0], [ox + 0.1, oy + 0.1, 0], 0.09, 8));
}
