// Formes d'engins : lame de bulldozer et vérins, nacelle de roquettes, skis et jupe d'aéroglisseur,
// articulations de marcheur, paquetage arrimé. Chaque fonction renvoie des pièces { tuile, m } (comme armes.js) ou un maillage.
import * as F from "./formes.js?v=1.8.0";
import { tubeChemin, sphere, courbe, cable } from "./formes_plus.js?v=1.8.0";
const T = F.transformer, PI2 = Math.PI / 2;
const P = (tuile, m, o) => ({ tuile, m: o ? T(m, o) : m });

// ---------------------------------------------------------------- vérin hydraulique de a à b (corps côté a, tige chromée côté b)
export function verin(a, b, { r = 0.06, sortie = 0.45 } = {}) {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(...d), u = d.map((v) => v / L);
  const c = a.map((v, i) => v + u[i] * L * (1 - sortie));
  return [
    P("acier", F.fusion(F.segment(a, c, r, 10), T(F.tube(r * 1.25, r * 0.5, r * 1.4, 10), { ry: PI2, x: a[0] - r * 0.7, y: a[1], z: a[2] }))),
    P("chrome", F.segment(c, b, r * 0.45, 8)),
    P("acier", F.fusion(T(sphere(r * 0.8, 8), { x: b[0], y: b[1], z: b[2] }), F.segment(c.map((v, i) => v - u[i] * 0.04), c.map((v, i) => v + u[i] * 0.03), r * 1.15, 10))),
    P("sombre", tubeChemin(courbe([a.map((v, i) => v + (i === 1 ? r : 0)), [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2 + r * 2.2, (a[2] + c[2]) / 2], c.map((v, i) => v + (i === 1 ? r : 0))], 6), r * 0.22, { cotes: 5 })),
  ];
}

// ---------------------------------------------------------------- lame de bulldozer (face vers +x), poussée par deux bras et deux vérins
export function lameBulldozer(l = 3.2, h = 1.1, { courbure = 0.28, ep = 0.06, bras = 1.6 } = {}) {
  const prof = [], n = 10;
  for (let i = 0; i <= n; i++) { const t = i / n, a = t * Math.PI * 0.75 - Math.PI * 0.1; prof.push([Math.sin(a) * courbure - courbure * 0.3 + (t > 0.9 ? (t - 0.9) * 0.8 : 0), t * h]); }
  const avant = prof.map(([x, y]) => [x, y]), arriere = prof.slice().reverse().map(([x, y]) => [x - ep, y]);
  const coque = F.extrusion(avant.concat(arriere).map(([x, y]) => [x, y]), l, { chanfrein: 0.01 });
  const pieces = [P("jaune", coque)];
  pieces.push(P("acier", F.boite(0.12, 0.07, l), { x: prof[0][0] - 0.01, y: -0.02 }));                       // couteau d'acier en bas
  for (const z of [-l / 2 + 0.05, l / 2 - 0.05]) pieces.push(P("jaune", F.extrusion([[-0.35, 0], [prof[0][0], 0], [prof[n][0] - 0.1, h], [-0.2, h * 0.9]], 0.06), { z }));  // joues
  for (let k = 1; k < 6; k++) pieces.push(P("jaune", F.boite(0.18, 0.05, l * 0.96), { x: -0.25, y: k / 6 * h }));  // raidisseurs au dos
  for (const s of [-1, 1]) {
    pieces.push(P("jaune", F.fusion(F.segment([-0.2, 0.25, s * l * 0.32], [-bras, 0.35, s * l * 0.36], 0.08, 6), F.segment([-0.2, 0.55, s * l * 0.32], [-bras, 0.38, s * l * 0.36], 0.05, 6))));
    pieces.push(...verin([-bras * 0.75, 1.25, s * l * 0.22], [-0.25, h * 0.85, s * l * 0.22], { r: 0.065, sortie: 0.5 }));
  }
  return pieces;
}
// Défonceuse (ripper) arrière : dents courbes sur un bâti, levées par un vérin
export function defonceuse(n = 3, { ecart = 0.5 } = {}) {
  const pieces = [P("jaune", F.boite(0.2, 0.18, ecart * (n - 1) + 0.4), { y: 0.55 })];
  for (let i = 0; i < n; i++) {
    const z = -ecart * (n - 1) / 2 + i * ecart;
    pieces.push(P("jaune", F.extrusion([[0, 0.6], [0.14, 0.6], [0.12, 0.1], [-0.08, -0.15], [-0.06, 0.1]], 0.07, { chanfrein: 0.008 }), { z }));
    pieces.push(P("acier", F.extrusion([[-0.08, -0.15], [-0.18, -0.28], [0.02, -0.05]], 0.07), { z }));
  }
  pieces.push(...verin([0.6, 1.0, 0], [0.08, 0.62, 0], { r: 0.06 }));
  return pieces;
}

// ---------------------------------------------------------------- nacelle de roquettes (HIMARS), tubes vers +x
export function nacelle(cols = 3, rangs = 2, { l = 3.9, case_ = 0.32 } = {}) {
  const W = cols * case_ + 0.12, H = rangs * case_ + 0.12, pieces = [];
  pieces.push(P("blind", F.plaqueChanfreinee(l, H, W, 0.03), { x: l / 2 - 0.2 }));
  // couvercles d'extrémité en relief (cache-tubes) et nervures
  for (let i = 0; i < cols; i++) for (let j = 0; j < rangs; j++) {
    const z = -W / 2 + 0.06 + case_ / 2 + i * case_, y = 0.06 + case_ / 2 + j * case_;
    pieces.push(P("sombre", F.prisme(case_ * 0.38, 0.02, 12), { rz: -PI2, x: l - 0.2 + 0.001, y, z }));
    pieces.push(P("acier", T(F.prisme(case_ * 0.42, 0.03, 12, { chanfrein: 0.006 }), { rz: -PI2 }), { x: l - 0.205, y, z }));
  }
  for (let k = 0; k < 5; k++) pieces.push(P("blind", F.boite(0.05, H + 0.04, W + 0.04), { x: -0.1 + k * (l - 0.1) / 4, y: -0.02 }));
  pieces.push(P("acier", F.rivets([-0.1, H + 0.005, -W / 2 + 0.05], [l - 0.3, H + 0.005, -W / 2 + 0.05], 14, { r: 0.012, axe: "y" })));
  pieces.push(P("acier", F.rivets([-0.1, H + 0.005, W / 2 - 0.05], [l - 0.3, H + 0.005, W / 2 - 0.05], 14, { r: 0.012, axe: "y" })));
  pieces.push(P("marque", F.boite(0.6, 0.18, 0.01), { x: 1.4, y: H * 0.35, z: W / 2 + 0.006 }));
  return pieces;
}
// Berceau de nacelle : support pivotant (azimut) + bras de site + vérins de hausse ; angle de site en radians
export function berceauNacelle(site = 0.5, nacelleOpts = {}) {
  const pieces = [P("acier", F.prisme(0.6, 0.18, 16, { chanfrein: 0.03 })), P("blind", F.extrusion([[-0.7, 0.18], [0.5, 0.18], [0.3, 0.55], [-0.5, 0.55]], 0.9, { chanfrein: 0.02 }))];
  const nac = nacelle(nacelleOpts.cols, nacelleOpts.rangs, nacelleOpts).map((p) => ({ tuile: p.tuile, m: T(T(p.m, { rz: site }), { x: -0.6, y: 0.55 }) }));
  const bout = [-0.6 + Math.cos(site) * 1.6, 0.55 + Math.sin(site) * 1.6];
  for (const s of [-1, 1]) pieces.push(...verin([0.3, 0.3, s * 0.38], [bout[0], bout[1] - 0.05, s * 0.38], { r: 0.07, sortie: 0.55 }));
  return pieces.concat(nac);
}

// ---------------------------------------------------------------- ski (le long de x, spatule relevée à l'avant) et patin d'acier
export function ski(l = 1.6, w = 0.24, { relevement = 0.22, ep = 0.04 } = {}) {
  const prof = [];
  for (let i = 0; i <= 14; i++) { const t = i / 14, x = -l / 2 + t * l; prof.push([x, t > 0.75 ? Math.pow((t - 0.75) / 0.25, 2) * relevement : 0]); }
  const dessus = prof.map(([x, y]) => [x, y + ep]).reverse();
  return [
    P("ski", F.extrusion(prof.concat(dessus), w, { chanfrein: 0.008 })),
    P("acier", F.extrusion(prof.slice(0, 12).concat(prof.slice(0, 12).reverse().map(([x, y]) => [x, y + 0.015])), 0.025), { y: -0.012 }),   // carre / patin d'acier
    P("acier", F.fusion(F.segment([-0.15, ep, 0], [0, 0.35, 0], 0.03, 6), F.segment([0.2, ep, 0], [0, 0.35, 0], 0.03, 6), T(F.boite(0.3, 0.03, 0.08), { y: ep }))),  // jambe de force
  ];
}
// Jupe souple d'aéroglisseur : boudin gonflé et plissé tout autour d'un rectangle l × p (rayon des coins rc)
export function jupe(l = 3.4, p = 2.0, { h = 0.45, rc = 0.6, plis = 40 } = {}) {
  const contour = [], n = 64, a2 = l / 2 - rc, b2 = p / 2 - rc;
  for (let i = 0; i < n; i++) {
    const t = i / n * Math.PI * 2, c = Math.cos(t), s = Math.sin(t);
    const x = Math.sign(c) * a2 + c * rc, z = Math.sign(s) * b2 + s * rc;
    contour.push([x, z, c, s]);
  }
  const m = F.maillage(), sec = 10, idx = [];
  for (let i = 0; i <= n; i++) {
    const [x, z, nx, nz] = contour[i % n], ligne = [], pli = 1 + 0.06 * Math.sin(i / n * plis * Math.PI * 2);
    for (let k = 0; k <= sec; k++) {
      const a = -PI2 + k / sec * Math.PI * 1.15, rr = h / 2 * pli, ox = Math.cos(a) * rr * 1.35 + 0.05, oy = h / 2 + Math.sin(a) * rr;
      ligne.push(m.pos.length / 3); m.pos.push(x + nx * ox, oy, z + nz * ox); m.nor.push(nx * Math.cos(a), Math.sin(a), nz * Math.cos(a)); m.uv.push(i / n * 8, k / sec);
    }
    idx.push(ligne);
  }
  for (let i = 0; i < n; i++) for (let k = 0; k < sec; k++) { const a = idx[i][k], b = idx[i + 1][k], c = idx[i + 1][k + 1], d = idx[i][k + 1]; m.idx.push(a, c, b, a, d, c); }
  // doigts (segments) sous le boudin
  const doigts = [];
  for (let i = 0; i < n; i += 2) { const [x, z, nx, nz] = contour[i]; doigts.push(T(F.biseau(0.12, 0.14, 0.12, 0.06), { x: x + nx * 0.05, y: 0, z: z + nz * 0.05, ry: -Math.atan2(nz, nx) })); }
  return [P("jupe", m), P("jupe", F.fusion(...doigts)), P("jupe", F.plaqueChanfreinee(l - 0.1, 0.06, p - 0.1, 0.02), { y: h * 0.55 }), P("acier", F.fusion(...contour.filter((_, i) => i % 4 === 0).map(([x, z, nx, nz]) => T(F.prisme(0.018, 0.03, 6), { x: x - nx * 0.02, y: h + 0.02, z: z - nz * 0.02 }))))];
}

// ---------------------------------------------------------------- articulations de marcheur
// Rotule : boule dans une chape (axe z), r = rayon de la boule
export function rotule(r = 0.16) {
  return [P("acier", sphere(r, 12)), P("blind", F.fusion(T(F.plaqueChanfreinee(r * 2.6, r * 2.2, 0.05, 0.02), { z: r * 0.9, y: -r * 1.1 }), T(F.plaqueChanfreinee(r * 2.6, r * 2.2, 0.05, 0.02), { z: -r * 0.9 - 0.05, y: -r * 1.1 }))),
    P("acier", T(F.prisme(r * 0.45, r * 2.2, 8), { rx: PI2, z: -r * 1.1 }))];
}
// Segment de jambe de a à b avec vérin parallèle (piston qui coulisse) et plaques de blindage
export function jambe(a, b, { r = 0.11, cote = 0.22 } = {}) {
  const pieces = [P("blind", F.segment(a, b, r, 8))];
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(...d);
  const o = [-(d[1] / L) * cote, (d[0] / L) * cote, 0];
  pieces.push(...verin(a.map((v, i) => v + o[i] + d[i] * 0.12), b.map((v, i) => v + o[i] - d[i] * 0.12), { r: r * 0.45, sortie: 0.45 }));
  // plaques de blindage en écailles qui se chevauchent
  for (let k = 0; k < 4; k++) {
    const t = 0.15 + k * 0.2, c = a.map((v, i) => v + d[i] * t - o[i] * 0.35);
    pieces.push(P("camo", F.plaqueChanfreinee(L * 0.26, 0.05, r * 3.2, 0.012), { x: c[0], y: c[1], z: c[2], rz: Math.atan2(d[1], d[0]) + 0.12 }));
  }
  return pieces;
}
// Pied à griffes : semelle, trois griffes avant et un ergot arrière
export function piedGriffes(l = 0.8, w = 0.55) {
  const pieces = [P("blind", F.plaqueChanfreinee(l, 0.14, w, 0.04), { y: 0.0 })];
  for (const z of [-w * 0.32, 0, w * 0.32]) pieces.push(P("acier", F.extrusion([[0, 0], [0.32, -0.02], [0.4, 0.05], [0.25, 0.12], [0, 0.14]], 0.1, { chanfrein: 0.01 }), { x: l / 2 - 0.05, z }));
  pieces.push(P("acier", F.extrusion([[0, 0], [-0.25, 0], [-0.08, 0.14], [0, 0.14]], 0.12, { chanfrein: 0.01 }), { x: -l / 2 + 0.05 }));
  pieces.push(...rotule(0.12).map((p) => ({ tuile: p.tuile, m: T(p.m, { y: 0.32 }) })));
  return pieces;
}

// ---------------------------------------------------------------- paquetage arrimé
export function caisseMunitions(l = 0.45, h = 0.2, p = 0.18) {
  return [P("jerry", F.plaqueChanfreinee(l, h, p, 0.012)), P("acier", F.fusion(F.boite(l + 0.01, 0.025, p + 0.01), T(F.boite(0.04, 0.04, 0.03), { x: -l * 0.3, y: h * 0.5, z: p / 2 }), T(F.boite(0.04, 0.04, 0.03), { x: l * 0.3, y: h * 0.5, z: p / 2 })), { y: h - 0.02 }),
    P("marque", F.boite(l * 0.5, h * 0.4, 0.004), { y: h * 0.3, z: p / 2 + 0.003 })];
}
export function sacDos(h = 0.55) {
  const corps = F.lisser(F.biseau(0.34, 0.22, h, h * 0.9), { iterations: 2, force: 0.45 });
  return [P("toile", corps), P("toile", F.lisser(F.biseau(0.26, 0.08, h * 0.45, h * 0.45), { iterations: 1, force: 0.4 }), { z: 0.13, y: 0.05 }),
    P("toile", T(F.prisme(0.08, 0.38, 10, { chanfrein: 0.02 }), { rz: PI2, x: 0.19, y: h + 0.03 })),
    P("sangle", F.fusion(F.boite(0.36, 0.03, 0.24), T(F.boite(0.36, 0.03, 0.24), { y: h * 0.6 })), { y: h * 0.2 })];
}
// Outil de pionnier : pelle, pioche ou hache, couché le long de x
export function outil(type = "pelle", l = 1.0) {
  const manche = P("bois", F.segment([0, 0, 0], [l * 0.8, 0, 0], 0.018, 6));
  if (type === "pelle") return [manche, P("acier", F.plaqueChanfreinee(0.24, 0.015, 0.2, 0.06), { x: l * 0.9 })];
  if (type === "pioche") return [manche, P("acier", F.fusion(F.segment([l * 0.8, 0, -0.25], [l * 0.8, 0, 0.25], 0.02, 6), T(F.boite(0.06, 0.05, 0.06), { x: l * 0.8, y: -0.025 })))];
  return [manche, P("acier", F.extrusion([[0, -0.06], [0.14, -0.1], [0.16, 0.08], [0, 0.04]], 0.02), { x: l * 0.78, rx: PI2, z: 0.01 })];
}
// Sangle d'arrimage tendue entre deux points (petite épaisseur) avec boucle
export function sangle(a, b, { w = 0.035 } = {}) {
  return [P("sangle", F.segment(a, b, w / 2, 4)), P("acier", F.boite(0.04, 0.04, 0.012), { x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, z: (a[2] + b[2]) / 2 })];
}
// Lot de paquetage pour un flanc ou un toit : caisses, sacs, jerrycans, outils, bâche roulée, sanglés
export function paquetage(l = 1.6, { graine = 3 } = {}) {
  let s = graine; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const out = [], put = (ps, o) => { for (const p of ps) out.push({ tuile: p.tuile, m: T(p.m, o) }); };
  let x = -l / 2;
  while (x < l / 2 - 0.3) {
    const r = rnd();
    if (r < 0.35) { put(caisseMunitions(), { x: x + 0.23, ry: (rnd() - 0.5) * 0.1 }); if (rnd() < 0.5) put(caisseMunitions(), { x: x + 0.23, y: 0.2, ry: (rnd() - 0.5) * 0.2 }); x += 0.5; }
    else if (r < 0.65) { put(sacDos(0.45 + rnd() * 0.15), { x: x + 0.2, ry: (rnd() - 0.5) * 0.4 }); x += 0.42; }
    else { out.push({ tuile: "toile", m: T(F.prisme(0.12, 0.5, 10, { chanfrein: 0.02 }), { rx: PI2, x: x + 0.15, y: 0.12, z: -0.25 }) }); out.push({ tuile: "sangle", m: T(F.prisme(0.125, 0.03, 10), { rx: PI2, x: x + 0.15, y: 0.12, z: -0.1 }) }); x += 0.32; }
  }
  put(outil("pelle", 1.0), { x: -l / 2, y: 0.03, z: 0.14 });
  put(outil("pioche", 0.9), { x: 0, y: 0.03, z: 0.16 });
  put(sangle([-l / 2, 0.42, 0.12], [l / 2, 0.42, 0.12]), {});
  return out;
}
