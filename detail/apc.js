// Blindés de transport de troupes détaillés Mk1 / Mk2 / Mk3 (bibliothèque de formes).
import * as F from "./formes.js?v=1.8.0";
import * as A from "./armes.js?v=1.8.0";
import { PI2, roue, essieu, phare, feu, retro, jerrycan, tube, vitre, calandre, marque } from "./vehicules_commun.js?v=1.8.0";
const T = F.transformer;

// Flancs : coffres, rivets et marchepieds communs
function flancs(B, x0, x1, y, z, tuile) {
  for (const s of [-1, 1]) {
    B.forme("acier", F.rivets([x0, y, 0], [x1, y, 0], Math.round((x1 - x0) / 0.32), { r: 0.02, axe: s > 0 ? "z" : "-z" }), { z: s * z });
    B.forme(tuile, F.plaqueChanfreinee(0.7, 0.32, 0.12, 0.03), { x: (x0 + x1) / 2 + 0.2, y: y - 0.25, z: s * (z + 0.04) });
  }
}

// Mk1 : BTR 8x8, caisse en losange, tourelle de mitrailleuse lourde (tourelle séparée : apc_mk1_tourelle)
export function apc_mk1(B) {
  for (const x of [2.55, 1.25, -1.1, -2.4]) essieu(B, x, 0.55, 1.15, 0.55, 0.36);
  // coque : profil de face en losange (bas étroit, flancs rentrants), nez en pointe
  const prof = (k = 1) => [[-0.75 * k, 0.42], [0.75 * k, 0.42], [1.42 * k, 1.05], [1.25 * k, 1.78], [-1.25 * k, 1.78], [-1.42 * k, 1.05]];
  B.forme("blind", F.transition([
    { x: -3.5, profil: prof(0.96).map(([z, y]) => [z, y]) },
    { x: 2.7, profil: prof() },
    { x: 3.25, profil: [[-0.6, 0.6], [0.6, 0.6], [1.2, 1.0], [1.15, 1.6], [-1.15, 1.6], [-1.2, 1.0]] },
    { x: 3.55, profil: [[-0.4, 0.9], [0.4, 0.9], [0.9, 1.05], [0.85, 1.3], [-0.85, 1.3], [-0.9, 1.05]] }], { points: 24 }));
  // pont supérieur, trappes, prises d'air moteur à l'arrière
  B.forme("blind", F.plaqueChanfreinee(5.9, 0.06, 2.4, 0.03), { x: -0.3, y: 1.78 });
  for (const [x, z] of [[2.2, -0.5], [2.2, 0.5], [-0.8, -0.55], [-0.8, 0.55]]) { B.forme("blind", F.prisme(0.3, 0.06, 12, { chanfrein: 0.015 }), { x, y: 1.84, z }); B.forme("acier", F.boite(0.06, 0.04, 0.2), { x: x - 0.2, y: 1.9, z }); }
  B.forme("grille", F.grille(1.1, 1.7, { barresV: 12, barresH: 1, ep: 0.02, cadre: 0.04 }), { x: -2.8, y: 1.85, z: 0.85, rx: -PI2 });
  // vitres de conduite (épiscopes) à l'avant
  for (const s of [-1, 1]) {
    B.forme("vitre", F.bloc([[2.82, 1.45, s * 0.2], [2.82, 1.45, s * 0.7], [2.82, 1.45, s * 0.7], [2.82, 1.45, s * 0.2]].map(([x, y, z]) => [x, y, z]), [[2.7, 1.68, s * 0.2], [2.7, 1.68, s * 0.68], [2.72, 1.68, s * 0.68], [2.72, 1.68, s * 0.2]]));
    phare(B, 3.2, 1.28, s * 0.85, 0.08); feu(B, -3.52, 1.5, s * 1.0);
    for (const x of [0.1, -0.3]) B.forme("acier", F.biseau(0.32, 0.05, 0.6, 0.6), { x, y: 0.95, z: s * 1.4 });   // portes latérales
  }
  flancs(B, -3.2, 2.6, 1.68, 1.3, "blind");
  B.forme("acier", F.segment([-3.3, 1.8, -0.9], [-3.3, 2.15, -0.9], 0.015, 6)); // antenne
  jerrycan(B, -3.25, 1.78, 0.6, 0);
  for (const s of [-1, 1]) marque(B, -1.6, 1.35, 1.32 * s, s, 0.6, 0.35);
}
export function apc_mk1_tourelle(B) {
  // tourelle conique à 8 pans, mitrailleuse lourde + coaxiale
  B.forme("blind", F.prisme(0.78, 0.5, 8, { rHaut: 0.6, chanfrein: 0.03 }));
  B.forme("acier", F.prisme(0.82, 0.06, 8, { chanfrein: 0.01 }));
  B.forme("blind", F.extrusion([[0.45, 0.1], [0.82, 0.2], [0.82, 0.58], [0.45, 0.62]], 0.4, { chanfrein: 0.02 }));   // masque
  B.forme("blind", F.prisme(0.22, 0.08, 10, { chanfrein: 0.02 }), { x: -0.25, y: 0.5, z: 0.15 });                   // trappe
  B.forme("acier", F.rivets([-0.5, 0.51, -0.35], [0.3, 0.51, -0.35], 5, { r: 0.018, axe: "y" }));
  A.poserArme(B, A.autocanon(1.9, 0.05), { x: 0.75, y: 0.42 });
  A.poserArme(B, A.mitrailleuse("legere"), { x: 0.7, y: 0.3, z: 0.24 });
  B.forme("vitre", F.boite(0.12, 0.08, 0.2), { x: -0.1, y: 0.5, z: -0.2 });
  A.poserArme(B, A.lanceFumigenes(3), { x: -0.1, y: 0.3, z: 0.7 });
  A.poserArme(B, A.lanceFumigenes(3), { x: -0.1, y: 0.3, z: -0.7 });
}

// Mk2 : MRAP 6x6, coque en V haute, cabine vitrée blindée, tourelleau téléopéré sur le toit (canon : arrière 0,6 ; hauteur 3,15)
export function apc_mk2(B) {
  for (const x of [2.3, -1.0, -2.4]) essieu(B, x, 0.62, 1.05, 0.62, 0.4);
  // coque en V sous le plancher
  B.forme("ventre", F.transition([{ x: -3.6, profil: [[0, 0.55], [0.85, 0.95], [0.85, 1.15], [-0.85, 1.15], [-0.85, 0.95]] }, { x: 3.0, profil: [[0, 0.55], [0.85, 0.95], [0.85, 1.15], [-0.85, 1.15], [-0.85, 0.95]] }], { points: 20 }));
  // caisson troupes (arrière) haut, capot moteur (avant), cabine
  B.forme("sable", F.extrusion([[-3.65, 1.1], [3.65, 1.1], [3.7, 1.55], [3.2, 1.75], [2.1, 1.82], [1.7, 2.85], [-3.55, 2.85], [-3.65, 2.7]], 2.5, { chanfrein: 0.06 }));
  vitre(B, [[2.05, 1.9, -1.1], [2.05, 1.9, 1.1], [1.75, 2.7, 1.1], [1.75, 2.7, -1.1]], 0.04);
  for (const s of [-1, 1]) {
    for (const [xa, xb] of [[1.75, 1.05], [0.9, 0.25]]) B.forme("vitre", F.boite(xa - xb, 0.45, 0.04), { x: (xa + xb) / 2, y: 2.1, z: s * 1.25 });
    B.forme("acier", F.boite(0.04, 1.6, 0.03), { x: 0.95, y: 1.15, z: s * 1.26 });   // joint de porte
    for (const x of [2.3, -1.0, -2.4]) B.forme("sable", F.biseau(1.4, 0.36, 0.06, 0.06), { x, y: 1.32, z: s * 1.1 });
    phare(B, 3.62, 1.42, s * 0.9, 0.08); feu(B, -3.67, 2.4, s * 1.1);
    retro(B, 2.05, 2.0, s * 1.24, s);
    B.forme("acier", F.segment([-3.7, 1.15, s * 0.45], [-3.95, 0.4, s * 0.45], 0.03, 6));   // marchepied arrière
    B.forme("sable", F.plaqueChanfreinee(1.6, 0.5, 0.1, 0.03), { x: -1.7, y: 1.4, z: s * 1.29 }); // coffres latéraux
  }
  B.forme("acier", F.segment([-3.85, 0.45, -0.45], [-3.85, 0.45, 0.45], 0.03, 6));
  calandre(B, 3.71, 1.2, 0, 1.4, 0.3);
  B.forme("grille", F.grille(0.7, 0.9, { barresV: 8, barresH: 1, ep: 0.02, cadre: 0.03 }), { x: 2.45, y: 1.83, z: 0.45, rx: -PI2 });
  // porte arrière, rivets de toit, coffre de toit
  B.forme("acier", F.plaqueChanfreinee(0.06, 1.3, 1.0, 0.02), { x: -3.68, y: 1.4 });
  B.forme("acier", F.rivets([-3.4, 2.86, -1.2], [1.5, 2.86, -1.2], 16, { r: 0.02, axe: "y" }));
  B.forme("acier", F.rivets([-3.4, 2.86, 1.2], [1.5, 2.86, 1.2], 16, { r: 0.02, axe: "y" }));
  B.forme("sable", F.plaqueChanfreinee(1.4, 0.22, 1.4, 0.04), { x: -2.6, y: 2.85 });
  for (const s of [-1, 1]) marque(B, -2.2, 2.2, 1.25 * s, s, 0.7, 0.4);
  // tourelleau téléopéré (RWS) à mitrailleuse lourde
  B.forme("acier", F.prisme(0.4, 0.1, 14, { chanfrein: 0.02 }), { x: -0.6, y: 2.85 });
  A.poserArme(B, A.tourelleauRWS(), { x: -0.6, y: 2.95 });
  B.forme("acier", F.segment([-3.3, 2.9, 1.0], [-3.3, 3.25, 1.0], 0.015, 6));
  for (const z of [-0.6, 0.6]) jerrycan(B, -3.25, 2.85, z, PI2);
}

// Mk3 : VBTT 8x8 moderne, glacis plat très incliné, tourelle canon de 25 mm (tourelle séparée : apc_mk3_tourelle)
export function apc_mk3(B) {
  for (const x of [2.6, 1.25, -1.15, -2.5]) essieu(B, x, 0.56, 1.13, 0.56, 0.38);
  B.forme("ventre", F.transition([{ x: -3.7, profil: [[0, 0.45], [0.95, 0.7], [0.95, 1.0], [-0.95, 1.0], [-0.95, 0.7]] }, { x: 3.0, profil: [[0, 0.45], [0.95, 0.7], [0.95, 1.0], [-0.95, 1.0], [-0.95, 0.7]] }], { points: 20 }));
  B.forme("camo", F.extrusion([[-3.85, 0.95], [3.2, 0.95], [3.9, 1.15], [3.9, 1.3], [2.6, 1.9], [-3.7, 1.9], [-3.85, 1.75]], 2.5, { chanfrein: 0.05 }));
  // blindage additionnel en plaques sur les flancs (modules), garde-boue
  for (const s of [-1, 1]) {
    for (let i = 0; i < 6; i++) B.forme("camo", F.plaqueChanfreinee(1.05, 0.55, 0.08, 0.025), { x: -3.15 + i * 1.12, y: 1.15, z: s * 1.3 });
    B.forme("acier", F.rivets([-3.5, 1.68, 0], [2.4, 1.68, 0], 18, { r: 0.02, axe: s > 0 ? "z" : "-z" }), { z: s * 1.34 });
    phare(B, 3.7, 1.25, s * 1.0, 0.07); feu(B, -3.86, 1.65, s * 1.05);
    B.forme("acier", F.segment([3.9, 1.25, s * 0.85], [4.0, 1.15, s * 0.85], 0.04, 6));  // crochets
    A.poserArme(B, A.lanceFumigenes(4), { x: 2.4, y: 1.9, z: s * 1.1, ry: s * 0.4 });
  }
  B.forme("grille", F.grille(1.2, 1.4, { barresV: 12, barresH: 1, ep: 0.02, cadre: 0.04 }), { x: 1.2, y: 1.91, z: 0.7, rx: -PI2 });  // grilles moteur
  B.forme("vitre", F.boite(0.18, 0.08, 0.4), { x: 2.5, y: 1.92, z: -0.75 });  // épiscopes conducteur
  B.forme("acier", F.plaqueChanfreinee(0.06, 0.8, 1.6, 0.02), { x: -3.87, y: 1.0 });  // rampe arrière
  for (const [x, z] of [[-1.8, -0.6], [-1.8, 0.6], [-2.9, 0]]) B.forme("camo", F.prisme(0.28, 0.05, 12, { chanfrein: 0.012 }), { x, y: 1.9, z });
  B.forme("acier", F.segment([-3.4, 1.95, -1.0], [-3.4, 2.4, -1.0], 0.015, 6)); B.forme("acier", F.segment([-3.4, 1.95, 1.0], [-3.4, 2.3, 1.0], 0.015, 6));
  for (const s of [-1, 1]) marque(B, -2.0, 1.55, 1.345 * s, s, 0.55, 0.3);
  B.forme("toile", F.lisser(F.boite(0.9, 0.3, 1.0), { iterations: 1, force: 0.4 }), { x: -2.6, y: 1.9, z: -0.3 });  // paquetage
}
export function apc_mk3_tourelle(B) {
  // tourelle biplace soudée : flancs inclinés, nez en coin, panier arrière, canon de 25 mm + coaxiale, missiles
  B.forme("camo", F.transition([
    { x: -1.0, profil: [[-0.7, 0], [0.7, 0], [0.62, 0.48], [-0.62, 0.48]] },
    { x: 0.55, profil: [[-0.8, 0], [0.8, 0], [0.7, 0.5], [-0.7, 0.5]] },
    { x: 1.0, profil: [[-0.4, 0.05], [0.4, 0.05], [0.38, 0.42], [-0.38, 0.42]] }], { points: 16 }));
  B.forme("acier", F.boite(0.35, 0.3, 1.2), { x: -1.15, y: 0.08 });  // panier arrière
  A.poserArme(B, A.autocanon(3.0, 0.05), { x: 0.95, y: 0.48 });
  A.poserArme(B, A.mitrailleuse("legere"), { x: 0.75, y: 0.3, z: 0.28 });
  A.poserArme(B, A.lanceMissiles(2), { x: -0.3, y: 0.42, z: -0.82 });
  B.forme("vitre", F.prisme(0.12, 0.16, 8), { x: -0.2, y: 0.48, z: 0.35 });   // viseur
  B.forme("acier", F.boite(0.2, 0.18, 0.2), { x: 0.2, y: 0.48, z: 0.4 });
  B.forme("acier", F.rivets([-0.8, 0.49, -0.55], [0.4, 0.49, -0.55], 6, { r: 0.018, axe: "y" }));
}
