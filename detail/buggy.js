// Buggys détaillés Mk1 / Mk2 / Mk3 (bibliothèque de formes). Repère : x avant, y haut, z côté ; origine au centre au sol.
import * as F from "./formes.js?v=1.8.0";
import * as A from "./armes.js?v=1.8.0";
import { PI2, roue, essieu, phare, feu, retro, jerrycan, siege, tube, vitre, calandre, pareBuffle, marque } from "./vehicules_commun.js?v=1.8.0";

// Mk1 : tout-terrain ultraléger, châssis tubulaire et arceaux, mitrailleuse sur pivot (canon : avant 0,5 m, hauteur 1,96 m)
export function buggy_mk1(B) {
  essieu(B, 1.2, 0.42, 0.75, 0.42, 0.24); essieu(B, -1.15, 0.42, 0.75, 0.42, 0.24);
  // plancher, nez en coin et compartiment moteur arrière
  B.forme("ventre", F.extrusion([[-1.55, 0.28], [1.45, 0.28], [1.85, 0.5], [1.85, 0.6], [-1.55, 0.6]], 1.1, { chanfrein: 0.03 }));
  B.forme("vert", F.transition([{ x: 0.9, profil: F.profils.trapeze(1.15, 1.0, 0.3, 0.6) }, { x: 1.9, profil: F.profils.trapeze(0.9, 0.6, 0.12, 0.6) }], { points: 16 }));
  B.forme("vert", F.plaqueChanfreinee(0.75, 0.42, 1.05, 0.05), { x: -1.2, y: 0.6 });
  B.forme("grille", F.grille(0.6, 0.9, { barresV: 8, barresH: 1, ep: 0.02, cadre: 0.03 }), { x: -1.2, y: 1.025, z: 0.45, rx: -PI2 });
  // garde-boue en biseau au-dessus des roues
  for (const x of [1.2, -1.15]) for (const s of [-1, 1]) B.forme("vert", F.biseau(0.75, 0.28, 0.04, 0.04), { x, y: 0.86, z: s * 0.78 });
  // sièges et arceaux
  siege(B, 0.35, 0.6, -0.3); siege(B, 0.35, 0.6, 0.3); siege(B, -0.55, 0.9, 0);
  const H = 1.55;
  for (const s of [-1, 1]) {
    tube(B, [0.95, 0.6, s * 0.52], [0.7, H, s * 0.45], 0.035); tube(B, [-0.85, 0.6, s * 0.52], [-0.6, H, s * 0.45], 0.035);
    tube(B, [0.7, H, s * 0.45], [-0.6, H, s * 0.45], 0.035); tube(B, [0.95, 0.6, s * 0.52], [-0.85, 0.6, s * 0.52], 0.03);
    tube(B, [0.7, H, s * 0.45], [-0.85, 0.6, s * 0.52], 0.025);
    phare(B, 0.78, H - 0.08, s * 0.32, 0.07); feu(B, -1.58, 0.8, s * 0.45);
  }
  tube(B, [0.7, H, -0.45], [0.7, H, 0.45], 0.035); tube(B, [-0.6, H, -0.45], [-0.6, H, 0.45], 0.035);
  // pivot de mitrailleuse
  tube(B, [0.45, 0.6, 0], [0.45, 1.75, 0], 0.035);
  B.forme("acier", F.prisme(0.08, 0.06, 8, { chanfrein: 0.01 }), { x: 0.45, y: 1.75 });
  A.poserArme(B, A.mitrailleuse("legere"), { x: 0.42, y: 1.93 });
  // roue de secours, jerrycans, pare-chocs
  roue(B, { x: -1.75, y: 0.95, z: 0, r: 0.38, l: 0.2, s: 1, tourne: false });
  jerrycan(B, -1.25, 1.02, -0.32, 0); jerrycan(B, -1.25, 1.02, 0.32, 0);
  tube(B, [1.88, 0.45, -0.5], [1.88, 0.45, 0.5], 0.035);
}

// Mk2 : véhicule léger d'attaque, cage complète, mitrailleuse lourde sur tourelleau à anneau (canon : arrière 0,15, hauteur 2,2)
export function buggy_mk2(B) {
  essieu(B, 1.35, 0.46, 0.86, 0.46, 0.27); essieu(B, -1.3, 0.46, 0.86, 0.46, 0.27);
  B.forme("ventre", F.extrusion([[-1.9, 0.3], [1.6, 0.3], [2.15, 0.56], [2.15, 0.68], [-1.9, 0.68]], 1.3, { chanfrein: 0.03 }));
  B.forme("camo", F.transition([{ x: 1.0, profil: F.profils.trapeze(1.35, 1.2, 0.34, 0.66) }, { x: 2.2, profil: F.profils.trapeze(1.05, 0.7, 0.14, 0.62) }], { points: 16 }));
  B.forme("camo", F.extrusion([[-2.0, 0.66], [-0.8, 0.66], [-0.95, 1.12], [-2.0, 1.12]], 1.3, { chanfrein: 0.04 }));
  calandre(B, 2.17, 0.62, 0, 0.9, 0.12);
  for (const x of [1.35, -1.3]) for (const s of [-1, 1]) B.forme("camo", F.biseau(0.85, 0.3, 0.05, 0.05), { x, y: 0.95, z: s * 0.9 });
  siege(B, 0.45, 0.66, -0.33); siege(B, 0.45, 0.66, 0.33);
  // cage d'arceaux complète, tôles latérales
  const H = 1.75, X1 = 1.05, X0 = -1.0;
  for (const s of [-1, 1]) {
    tube(B, [X1 + 0.3, 0.66, s * 0.62], [X1, H, s * 0.55], 0.04); tube(B, [X0, 0.66, s * 0.62], [X0, H, s * 0.55], 0.04);
    tube(B, [X1, H, s * 0.55], [X0, H, s * 0.55], 0.04); tube(B, [X1 + 0.3, 0.66, s * 0.62], [X0, 0.66, s * 0.62], 0.035);
    tube(B, [X1 + 0.15, 1.2, s * 0.6], [X0, 1.2, s * 0.6], 0.03);
    B.forme("camo", F.plaqueChanfreinee(1.6, 0.42, 0.04, 0.01), { x: 0.1, y: 0.7, z: s * 0.64 });
    marque(B, -0.1, 0.75, s * 0.665, s, 0.45, 0.3);
    phare(B, X1 + 0.05, H - 0.1, s * 0.4, 0.07); phare(B, 2.12, 0.78, s * 0.45, 0.06); feu(B, -2.02, 0.9, s * 0.55);
    retro(B, 1.25, 1.2, s * 0.58, s);
  }
  for (const x of [X1, X0, -0.0]) tube(B, [x, H, -0.55], [x, H, 0.55], 0.04);
  // tourelleau : anneau, support, mitrailleuse lourde
  B.forme("acier", F.prisme(0.42, 0.08, 14, { chanfrein: 0.02 }), { x: -0.15, y: H + 0.02 });
  tube(B, [-0.15, H + 0.1, 0], [-0.15, 2.02, 0], 0.04);
  A.poserArme(B, A.mitrailleuse("lourde"), { x: -0.05, y: 2.16 });
  // roue de secours couchée sur l'arrière, jerrycans, pare-buffle
  roue(B, { x: -1.55, y: 1.3, z: 0, r: 0.38, l: 0.22, s: 1, tourne: false });
  jerrycan(B, -1.75, 1.12, -0.5, 0); jerrycan(B, -1.75, 1.12, 0.5, 0);
  pareBuffle(B, 2.2, 0.5, 1.2, 0.35);
}

// Mk3 : 4x4 blindé, portes vitrées, tourelleau avec bouclier (canon : arrière 0,1, hauteur 2,33)
export function buggy_mk3(B) {
  essieu(B, 1.45, 0.48, 0.85, 0.48, 0.3); essieu(B, -1.4, 0.48, 0.85, 0.48, 0.3);
  // caisse blindée : bas en V, capot incliné, cabine à pare-brise incliné, arrière droit
  B.forme("ventre", F.transition([{ x: -2.05, profil: F.profils.trapeze(1.2, 1.9, 0.45, 0.32) }, { x: 1.9, profil: F.profils.trapeze(1.2, 1.9, 0.45, 0.32) }, { x: 2.15, profil: F.profils.trapeze(1.1, 1.7, 0.3, 0.42) }], { points: 16 }));
  B.forme("sable", F.extrusion([[-2.05, 0.76], [1.75, 0.76], [2.12, 0.9], [2.0, 1.12], [1.05, 1.22], [0.45, 1.88], [-1.95, 1.88], [-2.05, 1.7]], 1.92, { chanfrein: 0.05 }));
  // pare-brise et vitres latérales (portes)
  vitre(B, [[1.02, 1.26, -0.82], [1.02, 1.26, 0.82], [0.5, 1.82, 0.82], [0.5, 1.82, -0.82]], 0.03);
  for (const s of [-1, 1]) {
    for (const [xa, xb] of [[0.95, 0.15], [0.05, -0.75]]) {
      B.forme("vitre", F.bloc([[xa, 1.28, s * 0.95], [xa, 1.28, s * 0.98], [xb, 1.28, s * 0.98], [xb, 1.28, s * 0.95]], [[Math.min(xa, 0.42 + (xa - 0.95) * 0), 1.72, s * 0.95], [Math.min(xa, 0.42), 1.72, s * 0.98], [xb, 1.72, s * 0.98], [xb, 1.72, s * 0.95]]));
      B.forme("acier", F.boite(0.04, 0.9, 0.02), { x: xb - 0.03, y: 0.85, z: s * 0.97 });                 // joints de portes
    }
    B.forme("acier", F.boite(0.08, 0.03, 0.03), { x: 0.55, y: 1.0, z: s * 0.98 });                       // poignées
    B.forme("acier", F.boite(0.08, 0.03, 0.03), { x: -0.35, y: 1.0, z: s * 0.98 });
    for (const x of [1.45, -1.4]) B.forme("sable", F.biseau(0.95, 0.32, 0.05, 0.05), { x, y: 1.02, z: s * 0.98 });
    phare(B, 2.05, 0.98, s * 0.62, 0.07); feu(B, -2.07, 1.5, s * 0.75);
    retro(B, 1.0, 1.3, s * 0.96, s);
  }
  calandre(B, 2.06, 0.8, 0, 0.8, 0.22);
  B.forme("acier", F.rivets([-1.8, 1.89, -0.85], [0.3, 1.89, -0.85], 10, { r: 0.018, axe: "y" }));
  B.forme("acier", F.rivets([-1.8, 1.89, 0.85], [0.3, 1.89, 0.85], 10, { r: 0.018, axe: "y" }));
  // tourelleau avec bouclier et mitrailleuse lourde
  B.forme("acier", F.prisme(0.48, 0.1, 14, { chanfrein: 0.02 }), { x: -0.2, y: 1.88 });
  B.forme("sable", F.extrusion([[-0.25, 0], [0.25, 0], [0.32, 0.12], [0.32, 0.42], [-0.32, 0.42], [-0.32, 0.12]], 0.05, { chanfrein: 0.01 }), { x: 0.12, y: 1.98, ry: PI2 });
  for (const s of [-1, 1]) B.forme("sable", F.extrusion([[-0.3, 0], [0.1, 0], [0.1, 0.34], [-0.3, 0.26]], 0.04, { chanfrein: 0.01 }), { x: -0.05, y: 1.98, z: s * 0.34 });
  A.poserArme(B, A.mitrailleuse("lourde"), { x: 0.0, y: 2.3 });
  // roue de secours sur la porte arrière, jerrycans
  roue(B, { x: -2.18, y: 1.25, z: 0, r: 0.38, l: 0.22, s: 1, tourne: false });
  jerrycan(B, -1.6, 1.88, -0.55, PI2); jerrycan(B, -1.6, 1.88, 0.55, PI2);
}
