// Pièces communes des véhicules à roues détaillés (bibliothèque de formes).
// B.forme(tuile, maillage, opts) ajoute une forme ; B.roue(entrée) déclare une roue au jeu (pour qu'elle tourne).
import * as F from "./formes.js?v=1.8.0";
export const PI2 = Math.PI / 2;
const T = (m, o) => F.transformer(m, o);

// Roue complète : pneu à flancs arrondis et crampons en chevrons (tuile « pneu »), jante, moyeu et écrous (tuile « jante »).
// (x, y, z) = centre ; s = côté (+1 : la face extérieure regarde +z, -1 : -z). Déclare la roue au jeu (rotation).
export function roue(B, { x, y, z, r, l, s = 1, crampons = true, jante = 0.62, tourne = true }) {
  const ri = r * jante, e = Math.min(0.05, r * 0.1);
  const pneu = F.revolution([[ri, -l / 2], [r - e, -l / 2], [r, -l / 2 + e], [r, l / 2 - e], [r - e, l / 2], [ri, l / 2]].reverse(), 18);
  B.forme("pneu", pneu, { x, y, z });
  if (crampons) {
    const n = Math.max(12, Math.round(2 * Math.PI * r / 0.11)), parts = [];
    for (let k = 0; k < n; k++) {
      const a = k / n * Math.PI * 2, dz = (k % 2 ? 1 : -1) * l * 0.2;
      parts.push(T(F.boite(0.05, r * 0.06, l * 0.42), { y: r - 0.005, z: dz - 0 }), );
      parts[parts.length - 1] = T(parts[parts.length - 1], { rz: a });
    }
    B.forme("pneu", F.fusion(...parts), { x, y, z });
  }
  // jante à 10 pans, voile creusé, moyeu et 8 écrous sur la face extérieure
  B.forme("jante", T(F.prisme(ri * 0.98, l * 0.72, 10, { chanfrein: 0.012 }), { rx: PI2, z: -l * 0.36 }), { x, y, z });
  B.forme("jante", T(F.prisme(ri * 0.42, 0.06, 8, { chanfrein: 0.012 }), { rx: PI2, z: s > 0 ? l * 0.36 : -l * 0.36 - 0.06 }), { x, y, z });
  const ecrous = [];
  for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; ecrous.push(T(F.prisme(0.016, 0.03, 6), { rx: s > 0 ? PI2 : -PI2, x: Math.cos(a) * ri * 0.3, y: Math.sin(a) * ri * 0.3, z: s * (l * 0.36 + (s > 0 ? 0.06 : 0.06)) })); }
  B.forme("jante", F.fusion(...ecrous), { x, y, z });
  if (tourne) B.roue?.({ tiles: ["pneu", "jante"], x, y, z: Math.abs(z), w: l + 0.14, r });
}
// Essieu : deux roues symétriques (z = ±demiVoie)
export function essieu(B, x, y, demiVoie, r, l, o = {}) { for (const s of [-1, 1]) roue(B, { x, y, z: s * demiVoie, r, l, s, ...o }); }

// Phare rond avec boîtier et grille (regarde +x)
export function phare(B, x, y, z, r = 0.09) {
  B.forme("acier", T(F.prisme(r * 1.15, r * 0.9, 10, { chanfrein: r * 0.15 }), { rz: -PI2 }), { x: x - r * 0.9, y, z });
  B.forme("phare", T(F.revolution([[0, 0], [r, 0], [r * 0.95, r * 0.25], [0, r * 0.35]], 12, { lisse: true, ferme: false }), { ry: PI2 }), { x, y, z });
}
export function feu(B, x, y, z, ry = 0) { B.forme("feu", F.plaqueChanfreinee(0.035, 0.09, 0.16, 0.01), { x, y, z, ry }); }
// Rétroviseur sur bras (côté s)
export function retro(B, x, y, z, s) {
  B.forme("acier", F.segment([0, 0, 0], [0.05, 0.12, s * 0.22], 0.012, 6), { x, y, z });
  B.forme("vitre", F.plaqueChanfreinee(0.03, 0.16, 0.12, 0.01), { x: x + 0.05, y: y + 0.06, z: z + s * 0.25 });
}
// Jerrycan avec poignée et bouchon (ry pour l'orienter)
export function jerrycan(B, x, y, z, ry = 0, tuile = "jerry") {
  B.forme(tuile, F.plaqueChanfreinee(0.34, 0.46, 0.16, 0.03), { x, y, z, ry });
  B.forme(tuile, F.segment([-0.1, 0.48, 0], [0.06, 0.48, 0], 0.014, 6), { x, y, z, ry });
  B.forme("acier", F.prisme(0.022, 0.04, 6), { x: x + Math.cos(ry) * 0.11, y: y + 0.46, z: z - Math.sin(ry) * 0.11 });
}
// Siège baquet (regarde +x)
export function siege(B, x, y, z, tuile = "siege") {
  B.forme(tuile, F.lisser(F.biseau(0.46, 0.44, 0.12, 0.12), { iterations: 1, force: 0.35 }), { x, y, z });
  B.forme(tuile, F.lisser(F.biseau(0.12, 0.44, 0.55, 0.55), { iterations: 1, force: 0.35 }), { x: x - 0.25, y: y + 0.08, z, rz: 0.18 });
}
// Barre tubulaire entre deux points (arceaux, pare-buffles, supports)
export const tube = (B, a, b, r = 0.03, tuile = "acier") => B.forme(tuile, F.segment(a, b, r, 8));
// Vitre (plaque fine entre 4 coins) avec cadre
export function vitre(B, coins, ep = 0.02) {
  const [a, b, c, d] = coins, off = (p, k) => [p[0] + k, p[1], p[2]];
  B.forme("vitre", F.bloc([a, b, c, d].map((p) => off(p, -ep / 2)), [a, b, c, d].map((p) => off(p, ep / 2))));
}
// Bâche sur arceaux au-dessus d'un plateau (de x0 à x1, largeur l, hauteur h au-dessus de y0)
export function bache(B, x0, x1, l, h, y0, tuile = "toile") {
  const arche = (k = 1) => { const pts = [[-l / 2, y0], [l / 2, y0]]; for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI; pts.push([Math.cos(a) * l / 2 * k, y0 + h * 0.55 + Math.sin(a) * h * 0.45 * k]); } return pts.slice(1).concat([pts[0]]); };
  const prof = () => { const p = [[l / 2, y0], [l / 2, y0 + h * 0.55]]; for (let i = 1; i < 10; i++) { const a = i / 10 * Math.PI; p.push([Math.cos(a) * l / 2, y0 + h * 0.55 + Math.sin(a) * h * 0.45]); } p.push([-l / 2, y0 + h * 0.55], [-l / 2, y0]); return p; };
  const n = 6, secs = [];
  for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, creux = i % 2 ? 0.97 : 1; secs.push({ x, profil: prof().map(([zz, yy]) => [zz * creux, y0 + (yy - y0) * creux]) }); }
  B.forme(tuile, F.transition(secs, { points: 28 }));
  // sangles et arceaux visibles
  for (let i = 0; i <= n; i += 2) { const x = x0 + (x1 - x0) * i / n; B.forme("acier", F.boite(0.04, 0.02, 0.04), { x, y: y0 + h + 0.0, z: 0 }); }
  void arche;
}
// Grille de calandre (regarde +x)
export function calandre(B, x, y, z, l, h) { B.forme("grille", F.grille(l, h, { barresV: Math.round(l / 0.06), barresH: 1, ep: 0.02, cadre: 0.03 }), { x, y, z, ry: PI2 }); }
// Pare-chocs / pare-buffle tubulaire
export function pareBuffle(B, x, y, l, h) {
  tube(B, [x, y, -l / 2], [x, y, l / 2], 0.035); tube(B, [x, y + h, -l / 2 * 0.8], [x, y + h, l / 2 * 0.8], 0.03);
  for (const s of [-1, 1]) { tube(B, [x, y, s * l / 2], [x - 0.05, y + h, s * l / 2 * 0.8], 0.03); tube(B, [x, y, s * l / 4], [x, y + h, s * l / 4], 0.025); }
}
// Plaque de marquage (numéro d'unité, insigne) collée sur un flanc : s = côté (+1 / -1)
export function marque(B, x, y, z, s, l = 0.45, h = 0.3) { B.forme("marque", F.boite(l, h, 0.015), { x, y, z: z + s * 0.008, ry: s > 0 ? Math.PI : 0 }); }
