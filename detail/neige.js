// Aéroglisseurs (traineau_mk1-3) et chenillettes des neiges articulées (neige_mk1-3, avant + arrière).
import * as F from "./formes.js?v=1.8.0";
import * as A from "./armes.js?v=1.8.0";
import * as P from "./formes_plus.js?v=1.8.0";
import * as E from "./formes_engins.js?v=1.8.0";
import * as N from "./formes_neige.js?v=1.8.0";
import { PI2, phare, feu, jerrycan, siege, tube, vitre } from "./vehicules_commun.js?v=1.8.0";
import { train } from "./char_commun.js?v=1.8.0";
const T = F.transformer;
const poser = (B, pieces, o = {}) => { for (const p of pieces) B.forme(p.tuile, T(p.m, o)); };

// ================================================================ AÉROGLISSEURS
// Hélice carénée complète (conduit + hélice qui tourne), centre en (x, y, z)
function propulseur(B, x, y, z, r, tuile, hPied) {
  poser(B, N.conduit(r, { hPied }), { x, y, z });
  poser(B, N.helice(r * 0.93, { n: 4, tuile }), { x: x + 0.02, y, z });
  B.tourne?.({ tiles: [tuile], pivot: [x, y, z], axis: [1, 0, 0], rps: 6 });
}
function pont(B, l, w, h, y0, x0 = 0) {
  B.forme("corps", F.plaqueChanfreinee(l, h, w, 0.08), { x: x0, y: y0 });
  B.forme("corps", F.biseau(0.7, w * 0.95, 0.06, h * 0.9, { retraitAvant: 0.3 }), { x: x0 + l / 2 + 0.2, y: y0 });      // proue inclinée
  for (const s of [-1, 1]) B.forme("acier", F.segment([x0 - l / 2 + 0.1, y0 + h + 0.12, s * (w / 2 - 0.05)], [x0 + l / 2 - 0.2, y0 + h + 0.12, s * (w / 2 - 0.05)], 0.02, 6));   // main courante
}
// Mk1 : aéroglisseur d'éclaireur, une hélice, poste ouvert, mitrailleuse sur pivot (avant 0,4 ; hauteur 1,58)
export function traineau_mk1(B) {
  poser(B, E.jupe(3.8, 2.0, { h: 0.45, rc: 0.55 }));
  pont(B, 3.4, 1.8, 0.45, 0.4);
  siege(B, 0.1, 0.85, -0.35); siege(B, 0.1, 0.85, 0.35); siege(B, -0.6, 0.85, 0);
  vitre(B, [[0.78, 0.86, -0.7], [0.78, 0.86, 0.7], [0.65, 1.25, 0.7], [0.65, 1.25, -0.7]], 0.02);
  propulseur(B, -1.45, 1.25, 0, 0.55, "helice", 0.4);
  poser(B, N.gouvernails(0.9, { n: 2, ecart: 0.5 }), { x: -1.85, y: 0.82 });
  tube(B, [0.4, 0.85, 0.5], [0.4, 1.35, 0.5], 0.035);
  A.poserArme(B, A.mitrailleuse("legere"), { x: 0.42, y: 1.5, z: 0.5 });
  for (const s of [-1, 1]) phare(B, 1.85, 0.72, s * 0.6, 0.06);
  jerrycan(B, -0.6, 0.85, 0.6, 0);
  B.forme("noir", P.antenne(1.4), { x: -0.9, y: 0.85, z: -0.75 });
}
// Mk2 : aéroglisseur d'assaut, deux hélices, cabine fermée vitrée, mitrailleuse de toit (avant -0,6 ; hauteur 2,33)
export function traineau_mk2(B) {
  poser(B, E.jupe(4.6, 2.4, { h: 0.45, rc: 0.65 }));
  pont(B, 4.1, 2.16, 0.55, 0.4);
  poser(B, N.cabineArrondie(1.7, 0.75, 1.8, { vitres: 2 }), { x: 0.4, y: 0.95 });
  for (const z of [-0.62, 0.62]) propulseur(B, -1.75, 1.35, z, 0.5, z < 0 ? "helice" : "helice2", 0.45);
  poser(B, N.gouvernails(0.85, { n: 3, ecart: 0.6 }), { x: -2.15, y: 0.95 });
  B.forme("acier", F.prisme(0.25, 0.06, 12), { x: -0.55, y: 1.72 });
  tube(B, [-0.6, 1.75, 0], [-0.6, 2.15, 0], 0.035);
  A.poserArme(B, A.mitrailleuse("lourde"), { x: -0.55, y: 2.28 });
  for (const s of [-1, 1]) { phare(B, 2.22, 0.8, s * 0.8, 0.07); feu(B, -2.13, 0.85, s * 0.95); }
  B.forme("noir", P.antenne(1.6), { x: -0.2, y: 1.7, z: -0.7 });
  poser(B, E.paquetage(1.0, { graine: 8 }), { x: 1.6, y: 0.95, z: 0.6 });
}
// Mk3 : aéroglisseur blindé, coque blindée, cabine à facettes, tourelleau mitrailleuse (avant -0,2 ; hauteur 2,73)
export function traineau_mk3(B) {
  poser(B, E.jupe(5.0, 2.6, { h: 0.45, rc: 0.7 }));
  pont(B, 4.5, 2.34, 0.65, 0.4);
  B.forme("corps", F.extrusion([[-0.9, 1.0], [1.3, 1.0], [1.85, 1.3], [1.4, 1.85], [-0.9, 1.85]], 2.2, { chanfrein: 0.05 }));
  B.forme("vitre", F.boite(0.04, 0.14, 1.2), { x: 1.6, y: 1.48, rz: -0.65 });
  for (const s of [-1, 1]) {
    B.forme("acier", F.plaqueChanfreinee(3.0, 0.4, 0.05, 0.015), { x: 0.2, y: 0.8, z: s * 1.17 });
    B.forme("acier", P.soudure([-0.9, 1.85, s * 1.1], [1.4, 1.85, s * 1.1], { r: 0.015 }));
    B.forme("vitre", F.boite(0.4, 0.15, 0.02), { x: 0.6, y: 1.5, z: s * 1.11 });
    phare(B, 2.45, 0.85, s * 0.9, 0.07); feu(B, -2.33, 0.95, s * 1.0);
  }
  for (const z of [-0.72, 0.72]) propulseur(B, -1.95, 1.45, z, 0.55, z < 0 ? "helice" : "helice2", 0.4);
  poser(B, N.gouvernails(0.9, { n: 3, ecart: 0.7 }), { x: -2.4, y: 1.05 });
  // tourelleau
  B.forme("acier", F.prisme(0.3, 0.15, 12, { chanfrein: 0.02 }), { x: -0.2, y: 1.85, z: -0.6 });
  tube(B, [-0.2, 2.0, -0.6], [-0.2, 2.3, -0.6], 0.04);
  A.poserArme(B, A.mitrailleuse("lourde"), { x: -0.15, y: 2.4, z: -0.6 });
  B.forme("corps", F.extrusion([[-0.2, 0], [0.2, 0], [0.25, 0.1], [0.25, 0.3], [-0.25, 0.3], [-0.25, 0.1]], 0.04), { x: 0.18, y: 2.25, z: -0.6, ry: PI2 });
  B.forme("grille", F.grille(0.9, 0.9, { barresV: 9, barresH: 1, ep: 0.015, cadre: 0.025 }), { x: -0.4, y: 1.86, z: 0.45, rx: -PI2 });
  B.forme("noir", P.antenne(1.8), { x: -0.8, y: 1.85, z: 0.9 });
}

// ================================================================ CHENILLETTES DES NEIGES (module avant + module arrière)
const chenilles = (B, x0, x1, r, yc, z, largeur, galets, rGalet, yGalet) => { for (const s of [-1, 1]) train(B, { x0, x1, r, yc, z: s * z, largeur, galets, rGalet, yGalet, doubles: false, rouleaux: [], s, epMaillon: 0.06 }); };
function gardeChenilles(B, l, z, y, larg) { for (const s of [-1, 1]) B.forme("corps", F.plaqueChanfreinee(l, 0.05, larg + 0.08, 0.02), { y, z: s * z }); }

// Mk1 : petite chenillette, cabine arrondie, remorque plateau à arceaux
export function neige_mk1(B) {
  chenilles(B, -1.5, 1.5, 0.3, 0.32, 0.75, 0.5, 3, 0.26, 0.317);
  gardeChenilles(B, 3.1, 0.75, 0.66, 0.5);
  B.forme("ventre", F.boite(3.2, 0.35, 1.4), { y: 0.3 });
  poser(B, N.cabineArrondie(1.8, 1.25, 1.95, { vitres: 2 }), { x: -0.45, y: 0.65 });
  B.forme("corps", F.lisser(F.biseau(1.2, 1.8, 0.45, 0.6, { retraitAvant: 0.15 }), { iterations: 1, force: 0.35 }), { x: 1.0, y: 0.65 });  // capot moteur
  B.forme("grille", F.grille(1.2, 0.3, { barresV: 10, barresH: 1, ep: 0.015, cadre: 0.02 }), { x: 1.62, y: 0.7, ry: PI2 });
  poser(B, N.attelage(0.55), { x: -1.75, y: 0.55, ry: Math.PI });
  // mitrailleuse sur pivot de toit (le jeu tire depuis le même point qu'avant)
  B.forme("acier", F.prisme(0.2, 0.05, 10), { x: -0.1, y: 1.9, z: 0.5 }); tube(B, [-0.1, 1.92, 0.5], [-0.1, 2.15, 0.5], 0.035);
  A.poserArme(B, A.mitrailleuse("legere"), { x: 0.0, y: 2.25, z: 0.5 });
  for (const s of [-1, 1]) phare(B, 1.62, 1.05, s * 0.65, 0.07);
  B.forme("toile", F.lisser(F.boite(0.7, 0.2, 0.8), { iterations: 1, force: 0.4 }), { x: -0.7, y: 1.9, z: -0.3 });
}
export function neige_mk1_arriere(B) {
  chenilles(B, -1.7, 1.7, 0.3, 0.32, 0.75, 0.5, 3, 0.26, 0.317);
  gardeChenilles(B, 3.5, 0.75, 0.66, 0.5);
  B.forme("ventre", F.boite(3.6, 0.35, 1.4), { y: 0.3 });
  B.forme("corps", F.plaqueChanfreinee(3.6, 0.3, 2.0, 0.04), { y: 0.65 });
  for (const s of [-1, 1]) B.forme("corps", F.plaqueChanfreinee(3.5, 0.3, 0.05, 0.01), { y: 0.95, z: s * 0.97 });   // ridelles
  for (const x of [-1.4, -0.4, 0.6, 1.5]) B.forme("acier", P.tubeChemin(P.courbe([[x, 0.95, -0.95], [x, 1.85, -0.6], [x, 2.05, 0], [x, 1.85, 0.6], [x, 0.95, 0.95]], 6), 0.025, { cotes: 6 }));   // arceaux
  B.forme("toile", F.lisser(F.boite(1.0, 0.5, 0.8), { iterations: 1, force: 0.4 }), { x: 0.3, y: 0.95, z: -0.3 });
  for (const z of [-0.5, 0.5]) jerrycan(B, -1.6, 0.95, z, PI2);
  for (const s of [-1, 1]) feu(B, -1.82, 0.85, s * 0.85);
  poser(B, N.attelage(0.3), { x: 1.75, y: 0.55 });
}
// Mk2 : chenillette de transport, deux cabines vitrées chauffées
function cabineTransport(B, l, w, h, y0) {
  poser(B, N.cabineArrondie(l, h, w, { vitres: 4 }), { y: y0 });
  B.forme("acier", F.plaqueChanfreinee(l * 0.75, 0.06, w * 0.86, 0.02), { x: -0.2, y: y0 + h + 0.05 });
  for (const s of [-1, 1]) B.forme("acier", F.segment([-l * 0.35, y0 + h + 0.12, s * w * 0.42], [l * 0.3, y0 + h + 0.12, s * w * 0.42], 0.02, 6));
}
export function neige_mk2(B) {
  chenilles(B, -1.8, 1.8, 0.35, 0.37, 0.8, 0.6, 4, 0.3, 0.37);
  gardeChenilles(B, 3.7, 0.8, 0.74, 0.6);
  B.forme("ventre", F.boite(3.8, 0.4, 1.6), { y: 0.32 });
  cabineTransport(B, 3.9, 2.2, 1.5, 0.72);
  B.forme("acier", F.plaqueChanfreinee(0.25, 0.2, 2.0, 0.04), { x: 2.0, y: 0.6 });
  poser(B, N.attelage(0.5), { x: -2.0, y: 0.6, ry: Math.PI });
  B.forme("acier", F.prisme(0.22, 0.06, 10), { x: 0.9, y: 2.25, z: 0.5 }); tube(B, [0.9, 2.28, 0.5], [0.9, 2.5, 0.5], 0.035);
  A.poserArme(B, A.mitrailleuse("legere"), { x: 1.0, y: 2.6, z: 0.5 });
  for (const s of [-1, 1]) phare(B, 1.98, 1.1, s * 0.8, 0.08);
  poser(B, E.paquetage(1.2, { graine: 11 }), { x: -0.6, y: 2.3, z: -0.3 });
  B.forme("noir", P.antenne(1.8), { x: -1.5, y: 2.3, z: 0.8 });
}
export function neige_mk2_arriere(B) {
  chenilles(B, -1.9, 1.9, 0.35, 0.37, 0.8, 0.6, 4, 0.3, 0.37);
  gardeChenilles(B, 3.9, 0.8, 0.74, 0.6);
  B.forme("ventre", F.boite(4.0, 0.4, 1.6), { y: 0.32 });
  cabineTransport(B, 4.1, 2.2, 1.45, 0.72);
  B.forme("toile", F.lisser(F.boite(2.0, 0.32, 1.4), { iterations: 1, force: 0.4 }), { x: -0.3, y: 2.24 });
  B.forme("porte", F.boite(0.04, 1.1, 0.8), { x: -2.06, y: 0.8 });
  for (const s of [-1, 1]) feu(B, -2.07, 1.3, s * 0.9);
  poser(B, N.attelage(0.3), { x: 2.0, y: 0.6 });
}
// Mk3 : chenillette blindée, coque en V, flancs inclinés, tourelleau (mitrailleuse : hauteur 2,79)
function coqueV(B, l, w, y0, h) {
  B.forme("ventre", F.transition([{ x: -l / 2, profil: [[0, y0 - 0.3], [w * 0.32, y0], [w * 0.32, y0 + 0.1], [-w * 0.32, y0 + 0.1], [-w * 0.32, y0]] }, { x: l / 2, profil: [[0, y0 - 0.3], [w * 0.32, y0], [w * 0.32, y0 + 0.1], [-w * 0.32, y0 + 0.1], [-w * 0.32, y0]] }], { points: 16 }));
  B.forme("corps", F.transition([{ x: -l / 2, profil: [[-w / 2, y0], [w / 2, y0], [w / 2, y0 + h * 0.6], [w * 0.38, y0 + h], [-w * 0.38, y0 + h], [-w / 2, y0 + h * 0.6]] }, { x: l / 2, profil: [[-w / 2, y0], [w / 2, y0], [w / 2, y0 + h * 0.6], [w * 0.38, y0 + h], [-w * 0.38, y0 + h], [-w / 2, y0 + h * 0.6]] }], { points: 18 }));
  for (const s of [-1, 1]) B.forme("acier", P.soudure([-l / 2 + 0.05, y0 + h * 0.6, s * w / 2], [l / 2 - 0.05, y0 + h * 0.6, s * w / 2], { r: 0.015 }));
}
export function neige_mk3(B) {
  chenilles(B, -1.95, 1.95, 0.375, 0.395, 0.975, 0.65, 4, 0.32, 0.396);
  gardeChenilles(B, 4.0, 0.975, 0.8, 0.65);
  coqueV(B, 2.8, 2.45, 0.75, 1.4);
  B.forme("corps", F.extrusion([[0.85, 0.75], [2.1, 0.75], [2.4, 1.05], [1.95, 1.45], [0.85, 1.6]], 2.3, { chanfrein: 0.05 }));   // nez blindé
  B.forme("vitre", F.boite(0.04, 0.12, 1.4), { x: 0.92, y: 1.95, rz: -0.35 });
  for (const s of [-1, 1]) { B.forme("vitre", F.boite(0.35, 0.18, 0.02), { x: 0.3, y: 1.8, z: s * 1.0 }); phare(B, 2.3, 1.2, s * 0.85, 0.07); }
  poser(B, N.attelage(0.45), { x: -2.1, y: 0.6, ry: Math.PI });
  // tourelleau mitrailleuse
  B.forme("acier", F.prisme(0.32, 0.18, 12, { chanfrein: 0.02 }), { x: -0.7, y: 2.15, z: -0.3 });
  tube(B, [-0.7, 2.33, -0.3], [-0.7, 2.6, -0.3], 0.04);
  A.poserArme(B, A.mitrailleuse("lourde"), { x: -0.6, y: 2.73, z: -0.3 });
  B.forme("corps", F.extrusion([[-0.2, 0], [0.2, 0], [0.25, 0.1], [0.25, 0.3], [-0.25, 0.3], [-0.25, 0.1]], 0.04), { x: -0.25, y: 2.55, z: -0.3, ry: PI2 });
  B.forme("noir", P.antenne(1.9), { x: -1.2, y: 2.15, z: 0.8 });
  B.forme("noir", P.cableFlanc(-1.2, 0.6, { y: 1.5, r: 0.015 }), { z: 1.23 });
}
export function neige_mk3_arriere(B) {
  chenilles(B, -2.05, 2.05, 0.375, 0.395, 0.975, 0.65, 4, 0.32, 0.396);
  gardeChenilles(B, 4.2, 0.975, 0.8, 0.65);
  coqueV(B, 4.2, 2.45, 0.75, 1.45);
  for (const s of [-1, 1]) for (const x of [-1.2, 0, 1.2]) B.forme("vitre", F.boite(0.28, 0.16, 0.02), { x, y: 1.6, z: s * 0.98 });
  B.forme("grille", F.grille(1.2, 1.2, { barresV: 12, barresH: 1, ep: 0.015, cadre: 0.025 }), { x: 0.6, y: 2.21, z: 0.6, rx: -PI2 });
  B.forme("toile", F.lisser(F.boite(1.4, 0.32, 0.8), { iterations: 1, force: 0.4 }), { x: -0.8, y: 2.2, z: -0.4 });
  B.forme("porte", F.boite(0.04, 1.0, 0.9), { x: -2.12, y: 0.85 });
  for (const s of [-1, 1]) feu(B, -2.13, 1.6, s * 1.0);
  for (const z of [-0.6, 0.6]) jerrycan(B, -2.2, 0.8, z, PI2);
  poser(B, N.attelage(0.3), { x: 2.1, y: 0.6 });
}
