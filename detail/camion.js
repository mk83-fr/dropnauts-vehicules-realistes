// Camions 6x6 détaillés Mk1 / Mk2 / Mk3 (bibliothèque de formes).
import * as F from "./formes.js?v=1.8.0";
import * as A from "./armes.js?v=1.8.0";
import { PI2, roue, essieu, phare, feu, retro, jerrycan, tube, vitre, calandre, bache, pareBuffle, marque } from "./vehicules_commun.js?v=1.8.0";

// Châssis : longerons, réservoirs, coffre à batteries, plateau à ridelles (de xb0 à xb1)
function chassis(B, { x0, x1, yl, demi, xb0, xb1, yb, lb, tuile }) {
  for (const s of [-1, 1]) B.forme("ventre", F.boite(x1 - x0, 0.18, 0.12), { x: (x0 + x1) / 2, y: yl, z: s * demi });
  B.forme(tuile, F.plaqueChanfreinee(xb1 - xb0, 0.1, lb, 0.02), { x: (xb0 + xb1) / 2, y: yb });
  // ridelles à lattes
  for (const s of [-1, 1]) {
    B.forme(tuile, F.plaqueChanfreinee(xb1 - xb0, 0.5, 0.05, 0.015), { x: (xb0 + xb1) / 2, y: yb + 0.1, z: s * (lb / 2 - 0.025) });
    B.forme("acier", F.rivets([xb0 + 0.2, yb + 0.35, 0], [xb1 - 0.2, yb + 0.35, 0], Math.round((xb1 - xb0) / 0.5), { r: 0.018, axe: s > 0 ? "z" : "-z" }), { z: s * lb / 2 });
    for (let x = xb0 + 0.4; x < xb1 - 0.2; x += 0.8) B.forme("acier", F.boite(0.05, 0.5, 0.06), { x, y: yb + 0.1, z: s * (lb / 2 - 0.01) });
  }
  B.forme(tuile, F.plaqueChanfreinee(0.05, 0.5, lb, 0.015), { x: xb0 + 0.025, y: yb + 0.1 });
  B.forme(tuile, F.plaqueChanfreinee(0.05, 0.6, lb, 0.015), { x: xb1 - 0.025, y: yb + 0.1 });
}
function arriere(B, x, y, demi) {
  for (const s of [-1, 1]) { feu(B, x - 0.02, y, s * (demi - 0.15)); B.forme("acier", F.segment([x, y - 0.25, s * 0.5], [x - 0.05, y - 0.5, s * 0.5], 0.025, 6)); }
  B.forme("acier", F.plaqueChanfreinee(0.06, 0.1, demi * 2 - 0.2, 0.02), { x, y: y - 0.55 });
}

// Mk1 : cabine ouverte à pare-brise rabattable, bâche sur arceaux
export function camion_mk1(B) {
  for (const x of [2.35, -1.3, -2.6]) essieu(B, x, 0.55, 0.95, 0.55, 0.36);
  chassis(B, { x0: -3.7, x1: 3.5, yl: 0.85, demi: 0.42, xb0: -3.75, xb1: 0.95, yb: 1.05, lb: 2.3, tuile: "vert" });
  bache(B, -3.7, 0.9, 2.25, 1.6, 1.25);
  // capot et calandre, ailes rondes
  B.forme("vert", F.transition([{ x: 1.6, profil: F.profils.trapeze(1.45, 1.25, 0.55, 0.85) }, { x: 3.45, profil: F.profils.trapeze(1.25, 1.05, 0.45, 0.85) }], { points: 16 }));
  calandre(B, 3.5, 0.9, 0, 1.0, 0.36);
  for (const s of [-1, 1]) {
    B.forme("vert", F.transition([{ x: 1.75, profil: [[s * 0.65, 0.95], [s * 1.18, 0.95], [s * 1.18, 1.05], [s * 0.65, 1.12]] }, { x: 2.95, profil: [[s * 0.65, 1.1], [s * 1.18, 1.0], [s * 1.18, 1.1], [s * 0.65, 1.22]] }, { x: 3.3, profil: [[s * 0.65, 0.8], [s * 1.18, 0.75], [s * 1.18, 0.85], [s * 0.65, 0.9]] }], { points: 8 }));
    phare(B, 3.3, 1.12, s * 0.85, 0.1); retro(B, 1.55, 1.9, s * 1.05, s);
    B.forme("vert", F.prisme(0.22, 0.9, 10, { chanfrein: 0.03 }), { x: 0.6, y: 0.65, z: s * 0.68, rx: PI2 * s * 0 }); // réservoirs
  }
  // cabine ouverte : plancher, sièges en banquette, pare-brise, arceau
  B.forme("vert", F.extrusion([[0.95, 0.95], [1.6, 0.95], [1.6, 1.6], [0.95, 1.4]], 2.2, { chanfrein: 0.03 }));
  B.forme("siege", F.lisser(F.boite(0.45, 0.15, 2.0), { iterations: 1, force: 0.3 }), { x: 1.2, y: 1.4 });
  B.forme("siege", F.lisser(F.boite(0.12, 0.5, 2.0), { iterations: 1, force: 0.3 }), { x: 1.0, y: 1.5 });
  vitre(B, [[1.62, 1.62, -1.0], [1.62, 1.62, 1.0], [1.5, 2.25, 1.0], [1.5, 2.25, -1.0]], 0.03);
  tube(B, [1.62, 1.62, -1.05], [1.48, 2.28, -1.05], 0.03); tube(B, [1.62, 1.62, 1.05], [1.48, 2.28, 1.05], 0.03); tube(B, [1.48, 2.28, -1.05], [1.48, 2.28, 1.05], 0.03);
  B.forme("acier", F.segment([1.3, 1.6, 0.3], [1.4, 1.85, 0.3], 0.02, 6)); B.forme("sombre", F.revolution([[0.18, 0], [0.18, 0.03], [0, 0.03]], 12), { x: 1.4, y: 1.88, z: 0.3, rz: 0.6 }); // volant
  roue(B, { x: 0.7, y: 1.55, z: 0, r: 0.5, l: 0.3, s: 1, tourne: false });  // roue de secours derrière la cabine (verticale)
  arriere(B, -3.78, 1.0, 1.15);
  jerrycan(B, 0.75, 1.15, 0.85, 0);
}

// Mk2 : long capot, cabine fermée vitrée, bâche haute
export function camion_mk2(B) {
  for (const x of [2.4, -1.25, -2.6]) essieu(B, x, 0.6, 1.0, 0.6, 0.38);
  chassis(B, { x0: -3.75, x1: 3.6, yl: 0.9, demi: 0.45, xb0: -3.8, xb1: 0.75, yb: 1.12, lb: 2.4, tuile: "vert" });
  bache(B, -3.75, 0.7, 2.35, 1.65, 1.32);
  // long capot plongeant
  B.forme("vert", F.transition([{ x: 1.75, profil: F.profils.trapeze(1.55, 1.35, 0.6, 0.9) }, { x: 3.55, profil: F.profils.trapeze(1.4, 1.15, 0.48, 0.9) }], { points: 16 }));
  calandre(B, 3.6, 0.95, 0, 1.1, 0.36);
  pareBuffle(B, 3.75, 0.7, 2.0, 0.55);
  // cabine fermée
  B.forme("vert", F.extrusion([[0.8, 0.95], [1.85, 0.95], [1.85, 1.75], [1.65, 2.75], [0.8, 2.75]], 2.25, { chanfrein: 0.05 }));
  vitre(B, [[1.88, 1.8, -1.0], [1.88, 1.8, 1.0], [1.7, 2.65, 1.0], [1.7, 2.65, -1.0]], 0.03);
  for (const s of [-1, 1]) {
    B.forme("vitre", F.boite(0.75, 0.55, 0.04), { x: 1.25, y: 2.05, z: s * 1.13 });
    B.forme("acier", F.boite(0.1, 0.03, 0.03), { x: 1.5, y: 1.7, z: s * 1.14 });
    B.forme("vert", F.transition([{ x: 1.9, profil: [[s * 0.7, 1.0], [s * 1.24, 1.0], [s * 1.24, 1.12], [s * 0.7, 1.2]] }, { x: 2.9, profil: [[s * 0.7, 1.22], [s * 1.24, 1.14], [s * 1.24, 1.26], [s * 0.7, 1.32]] }, { x: 3.4, profil: [[s * 0.7, 0.85], [s * 1.24, 0.8], [s * 1.24, 0.92], [s * 0.7, 0.95]] }], { points: 8 }));
    phare(B, 3.42, 1.18, s * 0.9, 0.1); retro(B, 1.85, 2.2, s * 1.12, s);
    marque(B, 1.25, 1.4, 1.125 * s, s, 0.5, 0.35);
    B.forme("vert", F.plaqueChanfreinee(0.4, 0.25, 0.3, 0.05), { x: 1.0, y: 0.7, z: s * 0.95 });  // marchepied/batteries
    B.forme("acier", F.segment([0.9, 1.0, s * 1.05], [0.9, 3.0, s * 1.05], 0.05, 8));            // échappement vertical
  }
  B.forme("acier", F.prisme(0.08, 0.08, 8), { x: 0.9, y: 3.0, z: 1.05 });
  roue(B, { x: 0.25, y: 1.7, z: 0, r: 0.52, l: 0.3, s: 1, tourne: false });
  arriere(B, -3.83, 1.05, 1.2);
  B.forme("acier", F.segment([0.85, 2.76, -0.8], [0.85, 3.0, -0.8], 0.015, 6));
}

// Mk3 : cabine blindée à vitres épaisses, plateau à ridelles renforcées, mitrailleuse de toit
export function camion_mk3(B) {
  for (const x of [2.45, -1.2, -2.55]) essieu(B, x, 0.58, 1.0, 0.58, 0.4);
  chassis(B, { x0: -3.7, x1: 3.55, yl: 0.9, demi: 0.45, xb0: -3.75, xb1: 0.6, yb: 1.12, lb: 2.5, tuile: "camo" });
  bache(B, -3.7, 0.55, 2.45, 1.55, 1.32);
  // cabine blindée monobloc : capot court en coin, pare-brise étroit, toit avec trappe
  B.forme("ventre", F.transition([{ x: 0.6, profil: [[0, 0.6], [0.8, 0.85], [0.8, 1.0], [-0.8, 1.0], [-0.8, 0.85]] }, { x: 3.4, profil: [[0, 0.6], [0.8, 0.85], [0.8, 1.0], [-0.8, 1.0], [-0.8, 0.85]] }], { points: 16 }));
  B.forme("camo", F.extrusion([[0.65, 0.95], [3.55, 0.95], [3.75, 1.2], [3.55, 1.65], [2.35, 1.8], [1.95, 2.75], [0.65, 2.75]], 2.5, { chanfrein: 0.06 }));
  vitre(B, [[2.33, 1.85, -1.0], [2.33, 1.85, 1.0], [1.99, 2.62, 1.0], [1.99, 2.62, -1.0]], 0.05);
  B.forme("acier", F.boite(0.06, 0.8, 0.08), { x: 2.16, y: 1.82, z: 0, rz: 0.42 });   // montant central
  calandre(B, 3.66, 1.25, 0, 1.4, 0.3);
  for (const s of [-1, 1]) {
    for (const [xa, xb] of [[1.85, 1.3], [1.15, 0.75]]) B.forme("vitre", F.boite(xa - xb, 0.4, 0.04), { x: (xa + xb) / 2, y: 2.05, z: s * 1.26 });
    B.forme("acier", F.boite(0.04, 1.5, 0.03), { x: 1.22, y: 1.05, z: s * 1.26 });
    B.forme("acier", F.rivets([0.75, 2.6, 0], [3.4, 1.7, 0], 10, { r: 0.02, axe: s > 0 ? "z" : "-z" }), { z: s * 1.25 });
    for (const x of [2.45]) B.forme("camo", F.biseau(1.2, 0.3, 0.06, 0.06), { x, y: 1.0, z: s * 1.1 });
    phare(B, 3.62, 1.5, s * 0.95, 0.08); retro(B, 2.3, 2.1, s * 1.24, s);
    marque(B, 1.6, 1.4, 1.25 * s, s, 0.5, 0.35);
    B.forme("camo", F.plaqueChanfreinee(1.0, 0.45, 0.1, 0.03), { x: -0.6, y: 0.85, z: s * 1.1 });  // coffres
  }
  // tourelleau de toit à anneau avec bouclier, mitrailleuse lourde
  B.forme("acier", F.prisme(0.45, 0.1, 14, { chanfrein: 0.02 }), { x: 1.3, y: 2.75 });
  B.forme("camo", F.extrusion([[-0.28, 0], [0.28, 0], [0.34, 0.14], [0.34, 0.4], [-0.34, 0.4], [-0.34, 0.14]], 0.05, { chanfrein: 0.01 }), { x: 1.62, y: 2.85, ry: PI2 });
  A.poserArme(B, A.mitrailleuse("lourde"), { x: 1.42, y: 3.05 });
  roue(B, { x: 0.35, y: 1.65, z: 0, r: 0.52, l: 0.3, s: 1, tourne: false });
  arriere(B, -3.78, 1.05, 1.25);
}
