// Formes pour marcheurs : cockpit blindé, bassin et moteurs de hanche, jambe digitigrade (genou inversé),
// pied articulé, faisceaux de flexibles, radiateurs, nacelle de missiles d'épaule, tête de capteurs, blindage en écailles.
// Chaque fonction renvoie des pièces { tuile, m }.
import * as F from "./formes.js?v=1.8.0";
import { tubeChemin, sphere, courbe } from "./formes_plus.js?v=1.8.0";
import { verin, rotule } from "./formes_engins.js?v=1.8.0";
const T = F.transformer, PI2 = Math.PI / 2;
const P = (tuile, m, o) => ({ tuile, m: o ? T(m, o) : m });
const deplacer = (pieces, o) => pieces.map((p) => ({ tuile: p.tuile, m: T(p.m, o) }));
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];

// ---------------------------------------------------------------- moteur rotatif (articulation motorisée) : tambour, couronne boulonnée, capot
export function moteurArticulation(r = 0.22, l = 0.3) {
  const boulons = []; for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2; boulons.push(T(F.prisme(0.014, 0.03, 6), { rx: PI2, x: Math.cos(a) * r * 0.82, y: Math.sin(a) * r * 0.82, z: l / 2 + 0.02 })); }
  return [
    P("blind", T(F.prisme(r, l, 14, { chanfrein: r * 0.12 }), { rx: PI2, z: -l / 2 })),
    P("acier", T(F.prisme(r * 1.08, 0.05, 14, { chanfrein: 0.01 }), { rx: PI2, z: l / 2 - 0.03 })),
    P("acier", F.fusion(...boulons)),
    P("sombre", T(F.prisme(r * 0.45, 0.04, 10), { rx: PI2, z: l / 2 + 0.02 })),
    P("acier", T(F.prisme(r * 0.3, 0.06, 10, { chanfrein: 0.01 }), { rx: PI2, z: l / 2 + 0.05 })),
  ];
}

// ---------------------------------------------------------------- cockpit blindé : coque à facettes, bandeau vitré, fentes de vision, trappe
export function cockpit(l = 1.6, h = 1.0, w = 1.4) {
  const sec = (x, k, dy = 0) => ({ x, profil: [[-w / 2 * k, dy], [w / 2 * k, dy], [w / 2 * k * 1.02, h * 0.55 + dy], [w / 2 * k * 0.75, h + dy], [-w / 2 * k * 0.75, h + dy], [-w / 2 * k * 1.02, h * 0.55 + dy]] });
  const out = [P("blind", F.transition([sec(-l / 2, 0.9, 0.05), sec(-l * 0.1, 1), sec(l * 0.3, 0.96), sec(l / 2, 0.62, 0.18)], { points: 24 }))];
  // bandeau vitré incliné à l'avant et fentes de vision latérales
  out.push(P("vitre", F.bloc([[l * 0.38, h * 0.56, -w * 0.33], [l * 0.38, h * 0.56, w * 0.33], [l * 0.4, h * 0.56, w * 0.33], [l * 0.4, h * 0.56, -w * 0.33]], [[l * 0.3, h * 0.82, -w * 0.3], [l * 0.3, h * 0.82, w * 0.3], [l * 0.32, h * 0.82, w * 0.3], [l * 0.32, h * 0.82, -w * 0.3]])));
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) out.push(P("vitre", F.boite(0.16, 0.05, 0.02), { x: l * 0.1 - k * 0.22, y: h * 0.7, z: s * (w / 2 * 0.98) }));
  out.push(P("acier", F.fusion(...[-1, 1].map((s) => T(F.plaqueChanfreinee(l * 0.5, 0.08, 0.05, 0.015), { x: l * 0.15, y: h * 0.86, z: s * w * 0.31 })))));  // visières
  out.push(P("blind", F.prisme(w * 0.2, 0.06, 12, { chanfrein: 0.015 }), { x: -l * 0.15, y: h }));
  out.push(P("acier", F.boite(0.18, 0.04, 0.05), { x: -l * 0.15 - w * 0.16, y: h + 0.06 }));
  out.push(P("acier", F.rivets([-l * 0.45, h * 0.98, -w * 0.36], [l * 0.25, h * 0.98, -w * 0.36], 9, { r: 0.016, axe: "y" })));
  out.push(P("acier", F.rivets([-l * 0.45, h * 0.98, w * 0.36], [l * 0.25, h * 0.98, w * 0.36], 9, { r: 0.016, axe: "y" })));
  return out;
}

// ---------------------------------------------------------------- bassin : bloc central, deux moteurs de hanche, couronne de rotation du torse
export function bassin(w = 1.4, { r = 0.24 } = {}) {
  const out = [P("blind", F.plaqueChanfreinee(0.8, 0.5, w * 0.62, 0.08), { y: -0.25 }), P("acier", F.prisme(0.42, 0.1, 16, { chanfrein: 0.02 }), { y: 0.25 }), P("sombre", F.prisme(0.36, 0.06, 16), { y: 0.33 })];
  for (const s of [-1, 1]) out.push(...deplacer(moteurArticulation(r, 0.32), { z: s * (w * 0.31 + 0.16), ry: s > 0 ? 0 : Math.PI }));
  out.push(P("acier", F.fusion(...[-1, 1].map((s) => F.segment([0, 0, s * w * 0.15], [0, 0, s * (w * 0.31 + 0.02)], 0.1, 10)))));
  return out;
}

// ---------------------------------------------------------------- jambe digitigrade (genou inversé) : hanche → genou (vers l'avant) → cheville (vers l'arrière) → pied
// h = hauteur de la hanche au-dessus du sol ; renvoie les pièces et les points (pour accrocher le pied et les flexibles)
export function jambeDigitigrade(h = 2.0, { epaisseur = 0.14, avant = 0.55, arriere = 0.45 } = {}) {
  const hanche = [0, h, 0], genou = [avant, h * 0.55, 0], cheville = [-arriere * 0.6, h * 0.2, 0], sol = [0, 0.18, 0];
  const out = [];
  // cuisse : poutre caissonnée effilée habillée d'écailles ; tibia : tube + vérin ; métatarse court
  const poutre = (a, b, e, t = "blind") => { const d = sub(b, a), L = Math.hypot(...d), ang = Math.atan2(d[1], d[0]); return P(t, T(F.plaqueChanfreinee(L, e * 1.4, e * 1.6, e * 0.3), { y: -e * 0.7 }), { x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, rz: ang }); };
  out.push(poutre(hanche, genou, epaisseur * 1.3));
  const e1 = epaisseur * 1.3, lc = Math.hypot(genou[0] - hanche[0], genou[1] - hanche[1]);
  for (const s of [-1, 1]) out.push(...blindageEcailles(lc * 0.75, e1 * 1.7, { n: 4 }).map((p) => ({ tuile: p.tuile, m: T(T(p.m, s < 0 ? { ry: Math.PI } : {}), { rz: Math.atan2(genou[1] - hanche[1], genou[0] - hanche[0]), x: (hanche[0] + genou[0]) / 2, y: (hanche[1] + genou[1]) / 2 - e1 * 0.1, z: s * (e1 * 0.8 + 0.005) }) })));
  out.push(poutre(genou, cheville, epaisseur, "acier"));
  out.push(poutre(cheville, sol, epaisseur * 0.9));
  // articulations
  out.push(...deplacer(moteurArticulation(Math.max(0.2, epaisseur * 1.1), epaisseur * 2.4 + 0.1), { x: hanche[0], y: hanche[1] }));
  out.push(...deplacer(moteurArticulation(Math.max(0.16, epaisseur * 0.95), epaisseur * 2.2 + 0.1), { x: genou[0], y: genou[1] }));
  out.push(...deplacer(rotule(Math.max(0.12, epaisseur * 0.7)), { x: cheville[0], y: cheville[1] }));
  // vérins : un pour le genou (devant la cuisse), un pour la cheville (derrière le tibia)
  const dec = (p, dx, dy, dz = 0) => [p[0] + dx, p[1] + dy, p[2] + dz];
  for (const z of [-epaisseur * 0.9, epaisseur * 0.9]) {
    out.push(...verin(dec(hanche, 0.12, -0.25, z), dec(genou, -0.05, 0.22, z), { r: 0.045, sortie: 0.45 }));
    out.push(...verin(dec(genou, -0.18, -0.1, z), dec(cheville, -0.05, 0.25, z), { r: 0.04, sortie: 0.5 }));
  }
  out.push(...faisceau([dec(hanche, -0.15, -0.05, 0.12), dec(hanche, -0.1, -0.5, 0.18), dec(genou, -0.2, 0.15, 0.18), dec(cheville, 0.05, 0.25, 0.14)], { n: 3 }));
  return { pieces: out, points: { hanche, genou, cheville, sol } };
}

// ---------------------------------------------------------------- pied articulé : plateau, 3 orteils à deux phalanges, ergot, amortisseur de cheville
export function piedArticule(l = 0.9, w = 0.6) {
  const out = [P("blind", F.plaqueChanfreinee(l * 0.45, 0.16, w * 0.55, 0.05), { y: 0.02 })];
  for (const [z, ang] of [[-w * 0.34, -0.35], [0, 0], [w * 0.34, 0.35]]) {
    const o = { ry: -ang, z };
    out.push(P("blind", T(F.plaqueChanfreinee(l * 0.3, 0.1, 0.14, 0.03), { x: l * 0.3 }), o));
    out.push(P("acier", T(T(F.prisme(0.05, 0.16, 8), { rx: PI2, z: -0.08 }), { x: l * 0.15, y: 0.06 }), o));
    out.push(P("acier", T(F.extrusion([[0, 0], [0.22, -0.02], [0.3, 0.04], [0.2, 0.1], [0, 0.1]], 0.12, { chanfrein: 0.01 }), { x: l * 0.45 }), o));
    out.push(P("sombre", T(F.plaqueChanfreinee(l * 0.5, 0.03, 0.15, 0.01), { x: l * 0.4, y: -0.02 }), o));   // semelle caoutchouc
  }
  out.push(P("acier", F.extrusion([[0, 0], [-0.3, -0.02], [-0.12, 0.16], [0, 0.16]], 0.16, { chanfrein: 0.012 }), { x: -l * 0.18 }));
  out.push(...deplacer(rotule(0.1), { y: 0.3 }));
  return out;
}

// ---------------------------------------------------------------- faisceau de flexibles hydrauliques (n tuyaux parallèles) passant par des points
export function faisceau(ctrl, { n = 3, r = 0.016, ecart = 0.04 } = {}) {
  const pts = courbe(ctrl, 8), tubes = [];
  for (let i = 0; i < n; i++) { const dz = (i - (n - 1) / 2) * ecart; tubes.push(tubeChemin(pts.map((p) => [p[0], p[1] + Math.sin(i * 1.7) * 0.01, p[2] + dz]), r, { cotes: 6 })); }
  const colliers = []; for (let k = 4; k < pts.length - 2; k += 6) colliers.push(T(F.boite(0.05, 0.06, n * ecart + 0.04), { x: pts[k][0], y: pts[k][1] - 0.03, z: pts[k][2] }));
  return [P("sombre", F.fusion(...tubes)), P("acier", F.fusion(...colliers))];
}

// ---------------------------------------------------------------- radiateur / dissipateur : ailettes parallèles dans un cadre, avec grille
export function radiateur(l = 0.8, h = 0.5, p = 0.35, { ailettes = 12 } = {}) {
  const ai = []; for (let i = 0; i < ailettes; i++) ai.push(T(F.boite(0.012, h * 0.85, p * 0.9), { x: -l / 2 + 0.05 + i * (l - 0.1) / (ailettes - 1), y: h * 0.05 }));
  return [P("acier", F.fusion(...ai)), P("blind", F.fusion(T(F.boite(l, 0.04, p), {}), T(F.boite(l, 0.04, p), { y: h - 0.04 }), T(F.boite(0.04, h, p), { x: -l / 2 }), T(F.boite(0.04, h, p), { x: l / 2 }))),
    P("grille", F.grille(l * 0.95, h * 0.9, { barresV: 3, barresH: 3, ep: 0.012, cadre: 0.015 }), { y: h * 0.05, z: p / 2 + 0.01 })];
}

// ---------------------------------------------------------------- nacelle de missiles d'épaule : caisson, cellules (cols × rangs), volet relevé, bras de fixation
export function podMissiles(cols = 3, rangs = 2, { c = 0.16, l = 0.8, ouvert = true } = {}) {
  const W = cols * c + 0.08, H = rangs * c + 0.08, out = [P("blind", F.plaqueChanfreinee(l, H, W, 0.03))];
  const tetes = [], trous = [];
  for (let i = 0; i < cols; i++) for (let j = 0; j < rangs; j++) {
    const z = -W / 2 + 0.04 + c / 2 + i * c, y = 0.04 + c / 2 + j * c;
    trous.push(T(T(F.prisme(c * 0.38, 0.02, 10), { rz: -PI2 }), { x: l / 2 + 0.001, y, z }));
    tetes.push(T(sphere(c * 0.3, 8), { x: l / 2 - 0.05, y, z, sx: 1.6 }));
  }
  out.push(P("sombre", F.fusion(...trous)), P("rouge", F.fusion(...tetes)));
  if (ouvert) out.push(P("blind", F.plaqueChanfreinee(0.04, H * 0.95, W * 0.95, 0.01), { x: l / 2 + 0.02, y: H * 0.95, rz: -1.2 }));
  out.push(P("acier", F.fusion(F.segment([0, 0, 0], [-0.1, -0.35, 0], 0.06, 8), T(F.prisme(0.1, 0.12, 10), { rx: PI2, x: -0.1, y: -0.35, z: -0.06 }))));
  return out;
}

// ---------------------------------------------------------------- tête de capteurs : boîtier, 3 optiques, projecteur, antennes courtes
export function teteCapteurs(l = 0.5, h = 0.3, w = 0.4) {
  const out = [P("blind", F.plaqueChanfreinee(l, h, w, 0.06)), P("acier", T(F.prisme(0.08, 0.16, 8), {}), { y: -0.16 })];
  for (const [z, y, r] of [[-w * 0.22, h * 0.55, 0.07], [w * 0.15, h * 0.62, 0.05], [w * 0.15, h * 0.3, 0.04]]) {
    out.push(P("acier", T(F.prisme(r * 1.25, 0.08, 12, { chanfrein: 0.01 }), { rz: -PI2 }), { x: l / 2 - 0.03, y, z }));
    out.push(P("vitre", T(F.prisme(r, 0.02, 12), { rz: -PI2 }), { x: l / 2 + 0.05, y, z }));
  }
  out.push(P("phare", T(F.prisme(0.04, 0.02, 10), { rz: -PI2 }), { x: l / 2 + 0.001, y: h * 0.25, z: -w * 0.25 }));
  out.push(P("sombre", F.fusion(F.segment([-l * 0.3, h, w * 0.3], [-l * 0.4, h + 0.35, w * 0.3], 0.008, 4), F.segment([-l * 0.3, h, -w * 0.3], [-l * 0.35, h + 0.25, -w * 0.3], 0.008, 4))));
  return out;
}

// ---------------------------------------------------------------- blindage en écailles : n plaques courbes qui se chevauchent (le long de x)
export function blindageEcailles(l = 1.0, h = 0.4, { n = 4, ep = 0.04, courbure = 0.06 } = {}) {
  const out = [], pas = l / n;
  for (let i = 0; i < n; i++) {
    const prof = []; for (let k = 0; k <= 6; k++) { const t = k / 6; prof.push([-pas * 0.62 + t * pas * 1.24, Math.sin(t * Math.PI) * courbure]); }
    const plaque = F.extrusion(prof.concat(prof.slice().reverse().map(([x, z]) => [x, z + ep])), h, { chanfrein: 0.01 });   // profil (x, épaisseur) extrudé sur la hauteur
    out.push(P("camo", T(plaque, { rx: PI2 }), { x: -l / 2 + pas / 2 + i * pas, y: 0, z: i * 0.012, rz: 0 }));
    out.push(P("acier", F.rivets([-l / 2 + pas * 0.2 + i * pas, h * 0.35, ep + courbure + i * 0.012 + 0.005], [-l / 2 + pas * 0.2 + i * pas, -h * 0.35, ep + courbure + i * 0.012 + 0.005], 2, { r: 0.014 })));
  }
  return out;
}
