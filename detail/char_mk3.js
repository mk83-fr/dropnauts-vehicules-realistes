// Char Mk3 détaillé : char lourd d'assaut (8,5 m, 7 galets doubles, blindage réactif, grilles anti-roquettes, sable).
import * as F from "./formes.js?v=1.8.0";
import * as A from "./armes.js?v=1.8.0";
import { PI2, disque, train, surPente } from "./char_commun.js?v=1.8.0";

export function caisse(B) {
  B.forme("ventre", F.extrusion([[-3.95, 0.4], [3.5, 0.4], [4.12, 0.86], [4.12, 1.0], [-3.95, 1.0]], 2.4, { chanfrein: 0.05 }));
  B.forme("camo", F.extrusion([[-4.05, 0.98], [4.22, 0.98], [3.3, 1.55], [-3.9, 1.55], [-4.05, 1.4]], 3.85, { chanfrein: 0.06 }));
  // blindage réactif sur le glacis : 3 rangées de briques posées sur la pente
  for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) {
    const o = surPente(4.2, 0.99, 3.32, 1.54, 0.17 + r * 0.3);
    B.forme("era", F.plaqueChanfreinee(0.28, 0.1, 0.52, 0.02), { ...o, z: -1.4 + c * 0.56 });
  }
  B.forme("acier", F.plaqueChanfreinee(0.18, 0.18, 3.0, 0.03), { x: 4.12, y: 0.78 });
  for (const s of [-1, 1]) {
    train(B, { x0: -3.5, x1: 3.5, r: 0.47, yc: 0.58, z: s * 1.6, largeur: 0.7, galets: 7, rGalet: 0.36, yGalet: 0.46, doubles: true, rouleaux: [-2.2, 0, 2.2], s, epMaillon: 0.065 });
    // jupe latérale couverte de briques de blindage réactif
    B.forme("camo", F.extrusion([[-3.3, 0.55], [3.5, 0.55], [3.85, 0.85], [3.85, 1.0], [-3.3, 1.0]], 0.08, { chanfrein: 0.015 }), { z: s * 1.98 });
    for (let r = 0; r < 2; r++) for (let c = 0; c < 12; c++)
      B.forme("era", F.plaqueChanfreinee(0.5, 0.2, 0.1, 0.02), { x: -3.0 + c * 0.55 + (r % 2) * 0.27, y: 0.6 + r * 0.21, z: s * 2.06 });
    // grilles anti-roquettes à l'arrière des flancs
    B.forme("grille", F.grille(1.5, 0.9, { barresV: 12, barresH: 1, ep: 0.03, cadre: 0.04 }), { x: -3.55, y: 0.9, z: s * 2.16 });
    // phares, feux, jerrycans, échappements
    B.forme("acier", F.prisme(0.11, 0.12, 8), { x: 3.35, y: 1.62, z: s * 1.45, rz: -PI2 });
    B.forme("phare", disque(0.08, 0.02, 10), { x: 3.48, y: 1.62, z: s * 1.45, ry: PI2 });
    B.forme("feu", F.plaqueChanfreinee(0.03, 0.1, 0.2, 0.008), { x: -4.06, y: 1.32, z: s * 1.4 });
    B.forme("jerry", F.plaqueChanfreinee(0.32, 0.45, 0.18, 0.03), { x: -2.7, y: 1.55, z: s * 1.6 });
    B.forme("acier", F.fut(0.45, 0.09, { cotes: 8 }), { x: -3.9, y: 1.2, z: s * 0.8, ry: Math.PI });
  }
  // cage de grilles à l'arrière, pont moteur, paquetage, trappe du pilote
  B.forme("grille", F.grille(4.3, 0.9, { barresV: 30, barresH: 1, ep: 0.03, cadre: 0.04 }), { x: -4.3, y: 0.9, ry: PI2 });
  B.forme("grille", F.grille(1.6, 2.6, { barresV: 12, barresH: 1, ep: 0.025, cadre: 0.04 }), { x: -2.4, y: 1.555, z: 1.3, rx: -PI2 });
  B.forme("toile", F.lisser(F.biseau(1.0, 0.7, 0.35, 0.35), { iterations: 2, force: 0.45 }), { x: -1.4, y: 1.55, z: -1.15 });
  B.forme("acier", F.prisme(0.22, 0.06, 10, { chanfrein: 0.015 }), { x: 2.75, y: 1.55, z: -0.85 });
  B.forme("vitre", F.plaqueChanfreinee(0.04, 0.08, 0.32, 0.01), { x: 3.0, y: 1.55, z: -0.85 });
}

export function tourelle(B) {
  const T = (x, lb, lh, h, y0) => ({ x, profil: F.profils.trapeze(lb, lh, h, y0) });
  B.forme("camo", F.transition([T(-3.05, 2.3, 2.0, 0.62, 0.12), T(-1.4, 3.05, 2.55, 0.84, 0.05), T(0.8, 3.05, 2.55, 0.84, 0.05), T(1.95, 1.5, 1.2, 0.66, 0.12)], { points: 32 }));
  B.forme("blind", F.prisme(1.12, 0.08, 16), {});
  for (const s of [-1, 1]) {
    // gros modules de blindage réactif en coin devant la tourelle
    B.forme("era", F.extrusion([[0.25, 0], [2.0, 0], [2.0, 0.1], [0.25, 0.74]], 0.12, { chanfrein: 0.02 }), { y: 0.1, z: s * 0.66 });
    for (let i = 0; i < 4; i++) B.forme("era", F.plaqueChanfreinee(0.36, 0.16, 0.12, 0.02), { x: -1.5 + i * 0.42, y: 0.25, z: s * 1.5 });
    for (let i = 0; i < 4; i++) B.forme("era", F.plaqueChanfreinee(0.36, 0.16, 0.12, 0.02), { x: -1.29 + i * 0.42, y: 0.43, z: s * 1.48 });
    // cage de grilles autour de la nuque
    B.forme("grille", F.grille(1.7, 0.85, { barresV: 13, barresH: 1, ep: 0.03, cadre: 0.04 }), { x: -2.4, y: 0.05, z: s * 1.62 });
  }
  for (const s of [-1, 1]) A.poserArme(B, A.lanceFumigenes(4), { x: 0.45, y: 0.68, z: s * 1.28, ry: -s * (Math.PI / 2 - 0.5) });
  B.forme("grille", F.grille(3.2, 0.85, { barresV: 24, barresH: 1, ep: 0.03, cadre: 0.04 }), { x: -3.25, y: 0.05, ry: PI2 });
  // toit en briques réactives devant les trappes
  for (let i = 0; i < 4; i++) B.forme("era", F.plaqueChanfreinee(0.3, 0.08, 0.55, 0.02), { x: 0.6 + (i % 2) * 0.33, y: 0.89, z: (i < 2 ? -0.6 : 0.3) });
  // masque, canon lourd (fût à facettes, manchon, évacuateur, bouche)
  B.forme("acier", F.plaqueChanfreinee(0.6, 0.64, 0.86, 0.08), { x: 2.0, y: 0.2 });
  A.poserArme(B, A.canon(4.65, 0.1, { frein: "double", evacuateur: true, masque: false }), { x: 1.95, y: 0.5 });
  B.forme("acier", F.fut(0.5, 0.03, { cotes: 6 }), { x: 2.2, y: 0.36, z: 0.46 });
  // coupole du chef avec mitrailleuse lourde, mitrailleuse du chargeur sous bouclier
  B.forme("acier", F.prisme(0.3, 0.22, 8, { rHaut: 0.27, chanfrein: 0.03 }), { x: -0.3, y: 0.93, z: -0.7 });
  A.poserArme(B, A.mitrailleuse("lourde"), { x: -0.05, y: 1.3, z: -0.7 });
  B.forme("acier", F.prisme(0.25, 0.1, 10, { chanfrein: 0.02 }), { x: -0.3, y: 0.93, z: 0.7 });
  B.forme("acier", F.extrusion([[0, 0], [0.62, 0], [0.62, 0.3], [0.45, 0.42], [0, 0.42]], 0.05, { chanfrein: 0.01 }), { x: 0.25, y: 1.0, z: 0.7, ry: PI2 });
  A.poserArme(B, A.mitrailleuse("legere"), { x: 0.0, y: 1.2, z: 0.7 });
  // viseur du tireur, antenne, rivets
  B.forme("acier", F.plaqueChanfreinee(0.36, 0.32, 0.36, 0.05), { x: 1.12, y: 0.9, z: -1.05 });
  B.forme("vitre", F.plaqueChanfreinee(0.03, 0.15, 0.24, 0.01), { x: 1.3, y: 1.0, z: -1.05 });
  B.forme("acier", F.prisme(0.012, 1.8, 6, { rHaut: 0.006 }), { x: -2.0, y: 0.9, z: 1.0 });
  B.forme("acier", F.rivets([-2.4, 0.9, -1.15], [-0.7, 0.9, -1.15], 9, { r: 0.02, axe: "y" }));
}
