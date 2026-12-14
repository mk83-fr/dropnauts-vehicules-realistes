// Char Mk1 détaillé : char léger de reconnaissance (6 m, 5 galets, canon court, paquetages).
import * as F from "./formes.js?v=1.8.0";
import * as A from "./armes.js?v=1.8.0";
import { PI2, disque, train, sac } from "./char_commun.js?v=1.8.0";

export function caisse(B) {
  B.forme("ventre", F.extrusion([[-2.85, 0.3], [2.35, 0.3], [2.95, 0.64], [2.95, 0.78], [-2.85, 0.78]], 1.9, { chanfrein: 0.04 }));
  B.forme("blind", F.extrusion([[-2.95, 0.76], [3.0, 0.76], [2.25, 1.28], [-2.75, 1.28], [-2.95, 1.12]], 2.84, { chanfrein: 0.045 }));
  B.forme("camo", F.extrusion([[2.27, 1.26], [2.95, 0.79], [3.0, 0.83], [2.32, 1.3]], 2.6, { chanfrein: 0.015 }));
  B.forme("acier", F.plaqueChanfreinee(0.12, 0.12, 2.4, 0.025), { x: 2.96, y: 0.6 });
  for (const s of [-1, 1]) {
    train(B, { x0: -2.55, x1: 2.55, r: 0.33, yc: 0.4, z: s * 1.18, largeur: 0.42, galets: 5, rGalet: 0.27, yGalet: 0.33, doubles: false, rouleaux: [-1.0, 1.0], s });
    // phares, feux, crochets
    B.forme("acier", F.prisme(0.09, 0.1, 8), { x: 2.45, y: 1.2, z: s * 1.0, rz: -PI2 });
    B.forme("phare", disque(0.07, 0.02, 10), { x: 2.56, y: 1.2, z: s * 1.0, ry: PI2 });
    B.forme("feu", F.plaqueChanfreinee(0.03, 0.09, 0.16, 0.008), { x: -2.96, y: 1.0, z: s * 1.05 });
    B.forme("acier", F.extrusion([[0, 0], [0.18, 0], [0.18, 0.07], [0.1, 0.13], [0, 0.13]], 0.06, { chanfrein: 0.01 }), { x: 2.92, y: 0.42, z: s * 0.6 });
    // jerrycans sur les garde-boue arrière
    B.forme("jerry", F.plaqueChanfreinee(0.3, 0.4, 0.16, 0.03), { x: -2.4, y: 1.28, z: s * 1.25 });
    B.forme("jerry", F.plaqueChanfreinee(0.3, 0.4, 0.16, 0.03), { x: -2.05, y: 1.28, z: s * 1.25 });
  }
  // pont moteur, échappement, paquetages
  B.forme("grille", F.grille(1.3, 1.5, { barresV: 10, barresH: 1, ep: 0.022, cadre: 0.035 }), { x: -1.75, y: 1.285, z: 0.75, rx: -PI2 });
  B.forme("acier", F.fut(0.5, 0.07, { cotes: 8 }), { x: -2.9, y: 1.05, z: 0.75, ry: Math.PI });
  B.forme("toile", sac(0.9, 0.3, 0.5), { x: -1.7, y: 1.3, z: -0.95 });
  B.forme("toile", sac(0.7, 0.26, 0.45), { x: -0.9, y: 1.3, z: 0.95 });
  // trappe du pilote, épiscope
  B.forme("acier", F.prisme(0.2, 0.06, 10, { chanfrein: 0.015 }), { x: 1.85, y: 1.28, z: -0.55 });
  B.forme("vitre", F.plaqueChanfreinee(0.04, 0.07, 0.24, 0.01), { x: 2.07, y: 1.28, z: -0.55 });
}

export function tourelle(B) {
  const T = (x, lb, lh, h, y0) => ({ x, profil: F.profils.trapeze(lb, lh, h, y0) });
  B.forme("camo", F.transition([T(-1.05, 1.2, 0.95, 0.5, 0.08), T(-0.25, 1.55, 1.25, 0.56, 0.05), T(0.65, 1.4, 1.1, 0.52, 0.07), T(1.0, 0.8, 0.6, 0.42, 0.1)], { points: 28 }));
  B.forme("blind", F.prisme(0.74, 0.08, 14), {});
  B.forme("acier", F.plaqueChanfreinee(0.26, 0.36, 0.48, 0.05), { x: 1.08, y: 0.22 });
  A.poserArme(B, A.canon(2.2, 0.06, { frein: "double", evacuateur: false, masque: false }), { x: 1.1, y: 0.4 });
  B.forme("acier", F.fut(0.35, 0.025, { cotes: 6 }), { x: 1.15, y: 0.3, z: 0.2 });
  // coupole du chef et mitrailleuse sur affût
  B.forme("acier", F.prisme(0.25, 0.18, 8, { rHaut: 0.22, chanfrein: 0.03 }), { x: -0.3, y: 0.6, z: -0.32 });
  for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2 + 0.4; B.forme("vitre", F.plaqueChanfreinee(0.05, 0.06, 0.08, 0.01), { x: -0.3 + Math.cos(a) * 0.23, y: 0.66, z: -0.32 + Math.sin(a) * 0.23, ry: -a }); }
  B.forme("acier", F.prisme(0.025, 0.22, 6), { x: -0.18, y: 0.78, z: -0.32 });
  B.forme("acier", F.plaqueChanfreinee(0.28, 0.1, 0.08, 0.02), { x: -0.05, y: 0.98, z: -0.32 });
  A.poserArme(B, A.mitrailleuse("legere"), { x: 0.0, y: 1.06, z: -0.32 });
  // lance-fumigènes, paquetage arrière, antenne, rivets
  for (const s of [-1, 1]) A.poserArme(B, A.lanceFumigenes(3), { x: 0.38, y: 0.44, z: s * 0.7, ry: -s * (Math.PI / 2 - 0.5) });
  B.forme("toile", sac(0.45, 0.26, 0.9), { x: -1.2, y: 0.18 });
  B.forme("acier", F.prisme(0.011, 1.6, 6, { rHaut: 0.005 }), { x: -0.85, y: 0.55, z: 0.42 });
  B.forme("acier", F.rivets([-0.8, 0.61, 0.42], [0.5, 0.61, 0.42], 8, { r: 0.015, axe: "y" }));
}
