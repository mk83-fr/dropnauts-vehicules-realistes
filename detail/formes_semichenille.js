// Formes pour semi-chenillé : bogies à ressorts en volute, train arrière à chenille, rouleau anti-fossé,
// capot long à ouïes et volets blindés, ailes bombées avec marchepied, caisse blindée ouverte à rabats, affût bitube avec boucliers.
// Chaque fonction renvoie des pièces { tuile, m }.
import * as F from "./formes.js?v=1.8.0";
import { tubeChemin, sphere, courbe, ressort } from "./formes_plus.js?v=1.8.0";
const T = F.transformer, PI2 = Math.PI / 2;
const P = (tuile, m, o) => ({ tuile, m: o ? T(m, o) : m });
const disque = (r, ep, c = 14) => T(F.prisme(r, ep, c, { chanfrein: Math.min(ep * 0.25, r * 0.12) }), { rx: PI2, z: -ep / 2 });

// ---------------------------------------------------------------- galet à bandage caoutchouc (axe z, centré) : jante ajourée, moyeu, bandage
export function galetBandage(r = 0.27, l = 0.16) {
  const trous = []; for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; trous.push(T(disque(r * 0.15, 0.02, 8), { x: Math.cos(a) * r * 0.5, y: Math.sin(a) * r * 0.5, z: l / 2 })); }
  return [P("noir", disque(r, l * 0.9, 18)), P("galet", disque(r * 0.82, l, 16)), P("sombre", F.fusion(...trous)), P("acier", disque(r * 0.25, l + 0.06, 10))];
}
// ---------------------------------------------------------------- bogie : deux galets sur un balancier, ressort en volute vertical, bras de fixation
// centre du bogie en (0, 0) ; ecart = distance entre les deux galets ; z = plan des galets (côté +z vers l'extérieur)
export function bogie(r = 0.27, ecart = 0.62, { l = 0.16 } = {}) {
  const out = [];
  for (const x of [-ecart / 2, ecart / 2]) out.push(...galetBandage(r, l).map((p) => ({ tuile: p.tuile, m: T(p.m, { x }) })));
  out.push(P("acier", F.plaqueChanfreinee(ecart + 0.1, 0.1, 0.06, 0.02), { y: -0.05, z: -l / 2 - 0.06 }));   // balancier
  out.push(P("acier", T(ressort(0.08, r * 1.2, { spires: 5, fil: 0.016 }), {}), { y: 0.05, z: -l / 2 - 0.14 }));  // volute
  out.push(P("acier", F.plaqueChanfreinee(0.3, 0.12, 0.22, 0.03), { y: r * 1.2 + 0.05, z: -l / 2 - 0.14 }));  // support haut
  out.push(P("acier", F.extrusion([[-0.25, 0], [0.25, 0], [0.18, r * 1.4], [-0.18, r * 1.4]], 0.04, { chanfrein: 0.01 }), { y: -0.02, z: -l / 2 - 0.27 }));  // flasque
  return out;
}
// ---------------------------------------------------------------- train arrière à chenille : barbotin avant (denté), poulie arrière, n bogies, rouleaux porteurs
// x0 < x1 ; yc = hauteur des axes du barbotin/poulie ; renvoie aussi les points des galets (pour les déclarer au jeu)
export function trainArriere(x0, x1, { r = 0.31, yc = 0.33, largeur = 0.4, bogies = 2, rGalet = 0.27, yGalet = 0.327, ep = 0.05 } = {}) {
  const out = [], pts = [];
  out.push(P("chenille", F.chenille(x0, x1, r, largeur, { ep, crampon: ep * 0.7 }), { y: yc }));
  // barbotin avant à dents, poulie de tension arrière
  out.push(P("acier", disque(r * 0.85, largeur * 0.8, 14), { x: x1, y: yc }));
  const dents = []; for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; dents.push(T(F.plaqueChanfreinee(r * 0.18, r * 0.2, largeur * 0.8, 0.01), { x: Math.cos(a) * r * 0.86, y: Math.sin(a) * r * 0.86 - r * 0.1, rz: a + PI2 })); }
  out.push(P("acier", F.fusion(...dents), { x: x1, y: yc }));
  out.push(P("galet", disque(r * 0.82, largeur * 0.8, 16), { x: x0, y: yc }));
  out.push(P("acier", F.segment([x0, yc, 0], [x0 + 0.35, yc + 0.15, 0], 0.04, 6)));        // bras de tension
  // bogies répartis entre les deux poulies
  const lib = x1 - x0 - 2 * r, pas = lib / bogies, ec = Math.min(0.75 * pas, rGalet * 2.3);
  for (let i = 0; i < bogies; i++) {
    const cx = x0 + r + pas * (i + 0.5);
    out.push(...bogie(rGalet, ec, { l: largeur * 0.42 }).map((p) => ({ tuile: p.tuile, m: T(p.m, { x: cx, y: yGalet }) })));
    pts.push([cx - ec / 2, yGalet], [cx + ec / 2, yGalet]);
  }
  for (const x of [x0 + lib * 0.35 + r, x1 - lib * 0.35 - r]) out.push(P("galet", disque(r * 0.25, largeur * 0.6, 10), { x, y: yc + r - r * 0.12 }));
  return { pieces: out, galets: pts };
}

// ---------------------------------------------------------------- rouleau anti-fossé (avant) : tambour cannelé entre deux bras, axe z
export function rouleau(l = 1.6, r = 0.2) {
  const canne = []; for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; canne.push(T(F.boite(0.025, 0.02, l * 0.96), { x: Math.cos(a) * r, y: Math.sin(a) * r - 0.01, rz: a - PI2 })); }
  return [P("acier", T(F.prisme(r, l, 16, { chanfrein: 0.02 }), { rx: PI2, z: -l / 2 })), P("acier", F.fusion(...canne)),
    P("acier", F.fusion(...[-1, 1].map((s) => F.fusion(T(F.plaqueChanfreinee(0.55, 0.12, 0.05, 0.02), { x: -0.25, y: -0.06, z: s * (l / 2 + 0.04) }), T(disque(0.08, 0.1, 10), { z: s * (l / 2 + 0.06) })))))];
}

// ---------------------------------------------------------------- capot long : capot arrondi à ouïes, volets blindés du radiateur, phares sur ailes
// de x0 (pare-brise) à x1 (calandre), largeur w, hauteur du dessus h (au-dessus de y0)
export function capotLong(x0, x1, w, h, y0 = 0) {
  const sec = (x, k) => ({ x, profil: [[-w / 2 * k, y0], [w / 2 * k, y0], [w / 2 * k, y0 + h * 0.75], [w * 0.38 * k, y0 + h * 0.97], [0, y0 + h], [-w * 0.38 * k, y0 + h * 0.97], [-w / 2 * k, y0 + h * 0.75]] });
  const out = [P("corps", F.transition([sec(x0, 1), sec(x1 - 0.15, 0.97), sec(x1, 0.93)], { points: 24 }))];
  // ouïes d'aération sur les côtés
  const ouies = []; for (const s of [-1, 1]) for (let i = 0; i < 7; i++) ouies.push(T(F.biseau(0.05, 0.02, 0.22, 0.22), { x: x0 + 0.25 + i * 0.1, y: y0 + h * 0.3, z: s * (w / 2 + 0.005) }));
  out.push(P("sombre", F.fusion(...ouies)));
  // volets blindés (persienne inclinée) devant le radiateur
  const volets = []; const n = Math.round(h / 0.09);
  for (let i = 0; i < n; i++) volets.push(T(F.boite(0.02, 0.08, w * 0.86), { x: x1 + 0.03, y: y0 + 0.04 + i * (h * 0.85 / n), rz: -0.6 }));
  out.push(P("acier", F.fusion(...volets)), P("acier", F.fusion(T(F.boite(0.05, h * 0.9, 0.05), { x: x1 + 0.03, y: y0, z: w * 0.45 }), T(F.boite(0.05, h * 0.9, 0.05), { x: x1 + 0.03, y: y0, z: -w * 0.45 }))));
  out.push(P("acier", F.fusion(...[-1, 1].map((s) => F.segment([x0 + 0.3, y0 + h * 0.98, s * w * 0.12], [x1 - 0.2, y0 + h * 0.98, s * w * 0.12], 0.012, 4)))));   // charnières
  return out;
}
// ---------------------------------------------------------------- aile bombée de roue avant, avec marchepied qui file vers l'arrière (côté s)
export function aileBombee(xc, yc, r, l, s, { marchepied = 1.6, yMarche = 0.6 } = {}) {
  const pts = []; for (let i = 0; i <= 10; i++) { const a = Math.PI * (0.02 + 0.85 * i / 10); pts.push([xc + Math.cos(a) * (r + 0.1), yc + Math.sin(a) * (r + 0.1) * 0.9]); }
  const fin = pts[pts.length - 1], dessus = pts.concat([[fin[0] - 0.25, yMarche + 0.05], [fin[0] - marchepied, yMarche + 0.05]]);
  const dessous = dessus.slice().reverse().map(([x, y]) => [x, y - 0.06]);
  const out = [P("corps", F.extrusion(dessus.concat(dessous), l + 0.1, { chanfrein: 0.015 }), { z: s * 0.0 })];
  out.push(P("acier", F.fusion(...[0, 1, 2, 3].map((k) => T(F.boite(0.05, 0.012, l * 0.8), { x: fin[0] - 0.35 - k * 0.32, y: yMarche + 0.05 })))));   // stries antidérapantes
  return out.map((p) => ({ tuile: p.tuile, m: T(p.m, {}) }));
}

// ---------------------------------------------------------------- caisse blindée ouverte : flancs à pans rentrants, rabats supérieurs, porte arrière, banquettes
export function caisseOuverte(l = 3.5, w = 2.3, h = 0.9, { ep = 0.05, rabats = true } = {}) {
  const out = [], ip = w / 2 - ep;
  for (const s of [-1, 1]) {
    out.push(P("corps", F.extrusion([[-l / 2, 0], [l / 2, 0], [l / 2, h * 0.65], [-l / 2, h * 0.65]], ep, { chanfrein: 0.01 }), { z: s * (w / 2 - ep / 2) }));
    // pan supérieur incliné vers l'intérieur
    out.push(P("corps", T(F.extrusion([[-l / 2, 0], [l / 2, 0], [l / 2, h * 0.38], [-l / 2, h * 0.38]], ep, { chanfrein: 0.01 }), { rx: s * 0.18 }), { y: h * 0.64, z: s * (w / 2 - ep / 2) }));
    if (rabats) for (let i = 0; i < 3; i++) out.push(P("corps", F.plaqueChanfreinee(l / 3 - 0.06, h * 0.3, ep * 0.7, 0.01), { x: -l / 2 + l / 6 + i * l / 3, y: h * 0.62, z: s * (w / 2 + 0.03), rx: s * -0.35 }));   // rabats rabattus vers l'extérieur
    out.push(P("acier", F.rivets([-l / 2 + 0.1, h * 0.55, 0], [l / 2 - 0.1, h * 0.55, 0], Math.round(l / 0.25), { r: 0.016, axe: s > 0 ? "z" : "-z" }), { z: s * w / 2 }));
    out.push(P("toile", F.lisser(F.boite(l * 0.6, 0.12, 0.38), { iterations: 1, force: 0.4 }), { x: -l * 0.1, y: 0.35, z: s * (ip - 0.22) }));   // banquettes
  }
  out.push(P("corps", F.extrusion([[0, 0], [w, 0], [w, h * 0.95], [0, h * 0.95]].map(([z, y]) => [z - w / 2, y]), ep, { chanfrein: 0.01 }), { x: -l / 2 + ep / 2, ry: PI2 }));   // panneau arrière
  out.push(P("porte", F.boite(0.04, h * 0.75, 0.6), { x: -l / 2 - 0.02, y: 0.08 }));
  out.push(P("ventre", F.boite(l, 0.05, w - 2 * ep)));
  out.push(P("acier", F.fusion(...[-1, 1].map((s) => F.segment([-l / 2, h, s * ip * 0.95], [l / 2, h, s * ip * 0.95], 0.015, 4)))));   // arceaux de bâche
  return out;
}

// ---------------------------------------------------------------- affût bitube : deux canons de 20 mm, berceau, boucliers latéraux courbes, siège, viseur réflexe, boîtes-chargeurs
// canons parallèles à x, écartés de 2·ez, à la hauteur hc ; longueur des tubes l
export function affutBitube({ ez = 0.85, hc = 0.68, l = 2.1, x0 = 1.25 } = {}) {
  const out = [];
  for (const s of [-1, 1]) {
    const z = s * ez;
    out.push(P("acier", T(F.prisme(0.045, l, 10), { rz: -PI2 }), { x: x0, y: hc, z }));
    out.push(P("acier", F.anneaux(0.07, 0.04, 6, 0.1, { x0: x0 + 0.05, cotes: 10 }), { y: hc, z }));             // manchon de refroidissement
    out.push(P("acier", T(F.prisme(0.065, 0.2, 10, { chanfrein: 0.01 }), { rz: -PI2 }), { x: x0 + l - 0.05, y: hc, z }));   // cache-flamme
    out.push(P("sombre", T(F.prisme(0.035, 0.02, 8), { rz: -PI2 }), { x: x0 + l + 0.151, y: hc, z }));
    out.push(P("acier", F.plaqueChanfreinee(0.7, 0.22, 0.2, 0.04), { x: x0 - 0.35, y: hc - 0.11, z }));          // culasse
    out.push(P("jerry", T(F.prisme(0.16, 0.12, 14, { chanfrein: 0.02 }), { rx: PI2, z: -0.06 }), { x: x0 - 0.35, y: hc + 0.25, z }));   // chargeur tambour
    // bouclier latéral courbe (tôle cintrée)
    const arc = []; for (let i = 0; i <= 8; i++) { const a = -0.5 + i / 8 * 1.0; arc.push([Math.sin(a) * 0.55 + 0.35, Math.cos(a) * 0.08 * s]); }
    out.push(P("corps", T(F.extrusion(arc.concat(arc.slice().reverse().map(([x, zz]) => [x, zz + 0.04 * s])), 0.55, { chanfrein: 0.01 }), { rx: PI2 }), { x: 0, y: hc + 0.05, z: s * (ez + 0.13) }));
  }
  out.push(P("acier", F.plaqueChanfreinee(0.5, 0.5, 0.05, 0.02), { x: 0.45, y: hc - 0.08 }));       // bouclier central
  out.push(P("acier", F.segment([0.2, hc, -ez], [0.2, hc, ez], 0.05, 8)));                            // axe de tourillons
  out.push(P("toile", F.lisser(F.biseau(0.35, 0.4, 0.08, 0.08), { iterations: 1, force: 0.4 }), { x: -0.55, y: 0.42 }));   // siège du tireur
  out.push(P("toile", F.lisser(F.biseau(0.08, 0.4, 0.38, 0.38), { iterations: 1, force: 0.4 }), { x: -0.75, y: 0.45, rz: 0.2 }));
  out.push(P("acier", F.segment([-0.55, 0.12, 0], [-0.55, 0.42, 0], 0.04, 6)));
  out.push(P("acier", F.fusion(F.segment([-0.2, hc - 0.1, -0.15], [-0.35, hc - 0.2, -0.25], 0.015, 4), F.segment([-0.2, hc - 0.1, 0.15], [-0.35, hc - 0.2, 0.25], 0.015, 4))));   // poignées
  out.push(P("acier", F.fusion(F.segment([0.0, hc, 0], [0.0, hc + 0.3, 0], 0.012, 4), T(F.tube(0.09, 0.08, 0.01, 16), { ry: PI2, y: hc + 0.38 }))));   // viseur réflexe (anneau)
  return out;
}
