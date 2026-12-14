// Éléments communs aux chars détaillés (train de roulement, petits équipements).
import * as F from "./formes.js?v=1.8.0";
export const PI2 = Math.PI / 2;
// Disque (prisme couché) : axe selon z, centré sur z
export const disque = (r, ep, cotes = 12) => F.transformer(F.prisme(r, ep, cotes, { chanfrein: Math.min(ep * 0.3, r * 0.15) }), { rx: PI2, z: -ep / 2 });

// Train de roulement d'un côté : chenille à maillons, galets (simples ou doubles), barbotin denté, poulie, rouleaux porteurs
export function train(B, { x0, x1, r, yc, z, largeur, galets, rGalet, yGalet, doubles = true, rouleaux = [], s = 1, epMaillon = 0.05 }) {
  B.forme("chenille", F.chenille(x0, x1, r, largeur, { ep: epMaillon, crampon: epMaillon * 0.6 }), { y: yc, z });
  B.roue?.({ belt: true, tiles: ["chenille"], z: Math.abs(z), w: largeur + 0.04, len: x1 - x0, per: 18 });
  B.roue?.({ tiles: ["galet"], x: x0, y: yc, z: Math.abs(z), w: largeur, r: r * 0.86 });
  const pas = (x1 - x0 - 0.2) / (galets - 1), dg = largeur * 0.3;
  for (let i = 0; i < galets; i++) {
    const x = x0 + 0.1 + i * pas;
    if (doubles) { B.forme("galet", disque(rGalet, largeur * 0.24, 14), { x, y: yGalet, z: z + s * dg }); B.forme("galet", disque(rGalet, largeur * 0.24, 14), { x, y: yGalet, z: z - s * dg }); }
    else B.forme("galet", disque(rGalet, largeur * 0.55, 14), { x, y: yGalet, z });
    B.roue?.({ tiles: ["galet"], x, y: yGalet, z: Math.abs(z), w: largeur, r: rGalet });
    B.forme("acier", disque(rGalet * 0.3, 0.05, 8), { x, y: yGalet, z: z + s * (largeur * 0.45) });
  }
  // barbotin (avant, denté) et poulie de tension (arrière)
  B.forme("acier", disque(r * 0.86, largeur * 0.8, 12), { x: x1, y: yc, z });
  for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2; B.forme("acier", F.plaqueChanfreinee(r * 0.2, r * 0.24, largeur * 0.8, 0.012), { x: x1 + Math.cos(a) * r * 0.9, y: yc + Math.sin(a) * r * 0.9 - r * 0.12, z, rz: a + PI2 }); }
  B.forme("galet", disque(r * 0.86, largeur * 0.8, 14), { x: x0, y: yc, z });
  for (const x of rouleaux) B.forme("galet", disque(r * 0.24, largeur * 0.65, 10), { x, y: yc + r - r * 0.1, z });
}
// Sac / paquetage arrondi (lissage d'un bloc)
export const sac = (l, h, p) => F.lisser(F.biseau(l, p, h, h), { iterations: 2, force: 0.45 });
// Brique de blindage réactif posée sur une pente (de (xa,ya) à (xb,yb)) — renvoie les opts de pose
export function surPente(xa, ya, xb, yb, t) {
  const rz = Math.atan2(yb - ya, xb - xa);
  return { x: xa + (xb - xa) * t, y: ya + (yb - ya) * t, rz: rz > PI2 || rz < -PI2 ? rz + Math.PI : rz };
}
