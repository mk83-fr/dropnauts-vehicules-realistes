// Char Mk2 détaillé, construit avec la bibliothèque de formes.
// construire(B) : B.forme(tuile, maillage, opts) ajoute un maillage (opts : x, y, z, rx, ry, rz).
// Deux modèles : la caisse (chenilles comprises) et la tourelle (pivot à l'origine, canon vers +x).
import * as F from "./formes.js?v=1.8.0";
import * as A from "./armes.js?v=1.8.0";

const PI2 = Math.PI / 2;
const disque = (r, ep, cotes = 12) => F.transformer(F.prisme(r, ep, cotes, { chanfrein: Math.min(ep * 0.3, r * 0.15) }), { rx: PI2, z: -ep / 2 }); // axe selon z, centré

export function caisse(B) {
  // --- caisse basse et superstructure (profils de côté extrudés sur la largeur)
  B.forme("ventre", F.extrusion([[-3.65, 0.38], [3.25, 0.38], [3.82, 0.8], [3.82, 0.96], [-3.65, 0.96]], 2.2, { chanfrein: 0.04 }));
  B.forme("blind", F.extrusion([[-3.78, 0.92], [3.95, 0.92], [3.05, 1.42], [-3.62, 1.42], [-3.78, 1.28]], 3.5, { chanfrein: 0.05 }));
  // glacis : plaque d'appoint inclinée sur l'avant (camouflage) + bord renforcé
  B.forme("camo", F.extrusion([[3.07, 1.4], [3.9, 0.94], [3.96, 0.99], [3.12, 1.46]], 3.3, { chanfrein: 0.02 }));
  B.forme("acier", F.plaqueChanfreinee(0.16, 0.14, 3.4, 0.03), { x: 3.88, y: 0.82 });
  // --- jupes latérales rivetées (flanc découpé)
  for (const s of [-1, 1]) {
    const z = s * 1.8;
    B.forme("camo", F.extrusion([[-3.45, 0.5], [3.25, 0.5], [3.62, 0.78], [3.62, 0.98], [-3.45, 0.98]], 0.06, { chanfrein: 0.012 }), { z });
    B.forme("acier", F.rivets([-3.3, 0.94, 0], [3.4, 0.94, 0], 18, { r: 0.022, axe: s > 0 ? "z" : "-z" }), { z: z + s * 0.03 });
    B.forme("acier", F.rivets([-3.3, 0.56, 0], [3.1, 0.56, 0], 16, { r: 0.022, axe: s > 0 ? "z" : "-z" }), { z: z + s * 0.03 });
    // garde-boue avant incliné
    B.forme("blind", F.biseau(0.55, 0.62, 0.08, 0.08), { x: 3.75, y: 0.9, z: s * 1.45, rz: -0.35 });
    // phares sous grille de protection
    B.forme("acier", F.prisme(0.1, 0.1, 8), { x: 3.18, y: 1.44, z: s * 1.25, rz: -PI2 });
    B.forme("phare", disque(0.075, 0.02, 10), { x: 3.29, y: 1.44, z: s * 1.25, ry: PI2 });
    B.forme("acier", F.grille(0.24, 0.22, { barresV: 3, barresH: 1, ep: 0.012, cadre: 0.02 }), { x: 3.34, y: 1.33, z: s * 1.25, ry: PI2 });
    // feux arrière, crochets de remorquage
    B.forme("feu", F.plaqueChanfreinee(0.03, 0.1, 0.2, 0.008), { x: -3.79, y: 1.17, z: s * 1.3 });
    B.forme("acier", F.extrusion([[0, 0], [0.22, 0], [0.22, 0.08], [0.12, 0.16], [0, 0.16]], 0.07, { chanfrein: 0.01 }), { x: 3.78, y: 0.55, z: s * 0.8 });
    // caisses de rangement arrière
    B.forme("acier", F.plaqueChanfreinee(0.9, 0.38, 0.32, 0.03), { x: -3.05, y: 1.42, z: s * 1.42 });
  }
  // --- pont moteur : grilles et échappements
  B.forme("grille", F.grille(1.5, 2.2, { barresV: 12, barresH: 1, ep: 0.025, cadre: 0.04 }), { x: -2.3, y: 1.43, z: 1.1, rx: -PI2 });
  B.forme("grille", F.grille(0.7, 2.2, { barresV: 6, barresH: 1, ep: 0.025, cadre: 0.04 }), { x: -3.3, y: 1.43, z: 1.1, rx: -PI2 });
  B.forme("acier", F.plaqueChanfreinee(0.06, 0.5, 2.5, 0.015), { x: -3.8, y: 0.86 });
  // trappe du pilote et épiscopes
  B.forme("acier", F.prisme(0.22, 0.06, 10, { chanfrein: 0.015 }), { x: 2.45, y: 1.42, z: -0.8 });
  for (let i = -1; i <= 1; i++) B.forme("vitre", F.plaqueChanfreinee(0.05, 0.07, 0.12, 0.01), { x: 2.72, y: 1.42, z: -0.8 + i * 0.14 });
  // --- trains de roulement : chenilles à maillons, galets, barbotin, poulie de tension
  for (const s of [-1, 1]) {
    const z = s * 1.45, yc = 0.52, r = 0.42;
    B.forme("chenille", F.chenille(-3.25, 3.25, r, 0.6, { ep: 0.06, crampon: 0.035 }), { y: yc, z });
    B.roue?.({ belt: true, tiles: ["chenille"], z: 1.45, w: 0.64, len: 6.5, per: 18 });
    B.roue?.({ tiles: ["galet"], x: -3.25, y: yc, z: 1.45, w: 0.6, r: 0.36 });
    for (let i = 0; i < 6; i++) {
      const x = -2.55 + i * 1.02;
      B.forme("galet", disque(0.33, 0.14, 14), { x, y: 0.42, z: z + s * 0.18 });
      B.forme("galet", disque(0.33, 0.14, 14), { x, y: 0.42, z: z - s * 0.18 });
      B.forme("acier", disque(0.1, 0.05, 8), { x, y: 0.42, z: z + s * 0.27 });
      B.roue?.({ tiles: ["galet"], x, y: 0.42, z: 1.45, w: 0.6, r: 0.33 });
    }
    // barbotin (avant) à dents et poulie de tension (arrière)
    B.forme("acier", disque(0.36, 0.5, 12), { x: 3.25, y: yc + 0.0, z });
    for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2; B.forme("acier", F.plaqueChanfreinee(0.08, 0.1, 0.5, 0.015), { x: 3.25 + Math.cos(a) * 0.38, y: yc + Math.sin(a) * 0.38 - 0.05, z, rz: a + PI2 }); }
    B.forme("galet", disque(0.36, 0.5, 14), { x: -3.25, y: yc, z });
    // rouleaux porteurs
    for (const x of [-1.6, 0, 1.6]) B.forme("galet", disque(0.1, 0.4, 10), { x, y: yc + r - 0.04, z });
  }
}

export function tourelle(B) {
  // --- corps de tourelle : transition de profils (arrière carré → milieu large → avant en coin)
  const T = (x, lb, lh, h, y0) => ({ x, profil: F.profils.trapeze(lb, lh, h, y0) });
  B.forme("camo", F.transition([T(-2.75, 1.9, 1.6, 0.56, 0.12), T(-1.25, 2.75, 2.25, 0.72, 0.06), T(0.55, 2.75, 2.25, 0.72, 0.06), T(1.75, 1.0, 0.85, 0.56, 0.12)], { points: 32 }));
  B.forme("blind", F.prisme(1.05, 0.08, 16), {});                                      // anneau de tourelle
  // modules de blindage en coin de chaque côté du canon
  for (const s of [-1, 1]) {
    B.forme("camo", F.extrusion([[0.2, 0], [1.75, 0], [1.75, 0.08], [0.2, 0.6]], 0.08, { chanfrein: 0.015 }), { x: 0, y: 0.1, z: s * 0.55 });
    // lance-fumigènes : 4 tubes inclinés par côté
    // caisses de rangement sur les flancs
    B.forme("acier", F.plaqueChanfreinee(1.0, 0.36, 0.2, 0.025), { x: -1.2, y: 0.2, z: s * 1.37 });
    // jerrycans dans le panier
    B.forme("jerry", F.plaqueChanfreinee(0.3, 0.4, 0.14, 0.03), { x: -3.0, y: 0.18, z: s * 0.7 });
  }
  for (const s of [-1, 1]) A.poserArme(B, A.lanceFumigenes(4), { x: 0.05, y: 0.62, z: s * 1.22, ry: -s * (Math.PI / 2 - 0.5) });
  // panier arrière (grille)
  B.forme("grille", F.grille(2.2, 0.38, { barresV: 12, barresH: 1, ep: 0.02, cadre: 0.03 }), { x: -3.15, y: 0.1, ry: PI2 });
  for (const s of [-1, 1]) B.forme("grille", F.grille(0.6, 0.38, { barresV: 3, barresH: 1, ep: 0.02, cadre: 0.03 }), { x: -2.85, y: 0.1, z: s * 1.1 });
  B.forme("grille", F.grille(0.6, 2.2, { barresV: 3, barresH: 6, ep: 0.02, cadre: 0.03 }), { x: -2.85, y: 0.1, z: 1.1, rx: -PI2 });
  // --- masque et canon (fût à facettes, manchon thermique, évacuateur de fumées)
  B.forme("acier", F.plaqueChanfreinee(0.5, 0.52, 0.78, 0.06), { x: 1.85, y: 0.2 });
  A.poserArme(B, A.canon(4.3, 0.085, { evacuateur: true, masque: false }), { x: 1.95, y: 0.46 });
  B.forme("acier", F.fut(0.5, 0.03, { cotes: 6 }), { x: 1.95, y: 0.36, z: 0.36 });       // mitrailleuse coaxiale
  // --- tourelleau téléopéré (mitrailleuse) et viseur du chef
  A.poserArme(B, A.tourelleauRWS(), { x: 0.1, y: 1.13, z: 0.62 });
  B.forme("acier", F.prisme(0.28, 0.2, 8, { rHaut: 0.25, chanfrein: 0.03 }), { x: -0.45, y: 0.78, z: -0.6 });
  B.forme("acier", F.plaqueChanfreinee(0.34, 0.36, 0.3, 0.05), { x: -0.45, y: 0.95, z: -0.6 });
  B.forme("vitre", F.plaqueChanfreinee(0.03, 0.16, 0.22, 0.01), { x: -0.27, y: 1.06, z: -0.6 });
  B.forme("acier", F.plaqueChanfreinee(0.3, 0.28, 0.3, 0.04), { x: 0.9, y: 0.78, z: -0.95 });
  B.forme("vitre", F.plaqueChanfreinee(0.03, 0.13, 0.22, 0.01), { x: 1.06, y: 0.86, z: -0.95 });
  // rivets sur le toit, trappe du chargeur, antennes
  B.forme("acier", F.rivets([-2.2, 0.79, -0.9], [1.0, 0.79, -0.9], 14, { r: 0.018, axe: "y" }));
  B.forme("acier", F.rivets([-2.2, 0.79, 0.9], [-0.4, 0.79, 0.9], 8, { r: 0.018, axe: "y" }));
  B.forme("acier", F.prisme(0.22, 0.05, 10, { chanfrein: 0.015 }), { x: -0.9, y: 0.78, z: 0.3 });
  for (const z of [-0.9, 0.9]) B.forme("acier", F.prisme(0.012, 1.8, 6, { rHaut: 0.006 }), { x: -1.9, y: 0.78, z });
}
