// Formes supplémentaires pour véhicules militaires réalistes :
// soudures, blindage grillagé, suspensions, câbles et tuyaux, filets de camouflage, pneus militaires.
import * as F from "./formes.js?v=1.8.0";
const T = F.transformer;
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a) => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

// ---------------------------------------------------------------- tube le long d'un chemin (base des câbles, ressorts, tuyaux)
// points : [[x,y,z],...] ; r : rayon (nombre ou fonction t → rayon) ; repère transporté pour éviter les torsions
export function tubeChemin(points, r, { cotes = 8, bouts = true } = {}) {
  const m = F.maillage(), n = points.length, rayon = typeof r === "function" ? r : () => r;
  const tang = points.map((p, i) => norm(sub(points[Math.min(n - 1, i + 1)], points[Math.max(0, i - 1)])));
  let ref = Math.abs(tang[0][1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
  let u = norm(cross(tang[0], ref));
  const anneaux = [];
  for (let i = 0; i < n; i++) {
    const t = tang[i];
    u = norm(sub(u, mul(t, dot(u, t))));                 // transport parallèle
    const v = cross(t, u), rr = rayon(i / (n - 1)), a = [];
    for (let k = 0; k <= cotes; k++) {
      const ang = k / cotes * Math.PI * 2, d = add(mul(u, Math.cos(ang)), mul(v, Math.sin(ang)));
      a.push(m.pos.length / 3); const p = add(points[i], mul(d, rr));
      m.pos.push(...p); m.nor.push(...d); m.uv.push(k / cotes, i / (n - 1));
    }
    anneaux.push(a);
  }
  for (let i = 0; i < n - 1; i++) for (let k = 0; k < cotes; k++) {
    const a = anneaux[i][k], b = anneaux[i][k + 1], c = anneaux[i + 1][k + 1], d = anneaux[i + 1][k];
    m.idx.push(a, c, b, a, d, c);
  }
  if (bouts) for (const [i, s] of [[0, -1], [n - 1, 1]]) {
    const c = m.pos.length / 3; m.pos.push(...points[i]); m.nor.push(...mul(tang[i], s)); m.uv.push(0.5, 0.5);
    for (let k = 0; k < cotes; k++) { const a = anneaux[i][k], b = anneaux[i][k + 1]; if (s > 0) m.idx.push(c, a, b); else m.idx.push(c, b, a); }
  }
  return m;
}
// Courbe lisse passant par des points de contrôle (Catmull-Rom)
export function courbe(ctrl, parSegment = 8) {
  const out = [];
  for (let i = 0; i < ctrl.length - 1; i++) {
    const p0 = ctrl[Math.max(0, i - 1)], p1 = ctrl[i], p2 = ctrl[i + 1], p3 = ctrl[Math.min(ctrl.length - 1, i + 2)];
    for (let s = 0; s < parSegment; s++) {
      const t = s / parSegment, t2 = t * t, t3 = t2 * t;
      out.push([0, 1, 2].map((k) => 0.5 * (2 * p1[k] + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3)));
    }
  }
  out.push(ctrl[ctrl.length - 1]);
  return out;
}
export function sphere(r, seg = 10) {
  const prof = []; for (let i = 0; i <= 6; i++) { const a = -Math.PI / 2 + i / 6 * Math.PI; prof.push([Math.cos(a) * r, Math.sin(a) * r]); }
  return F.revolution(prof, seg, { lisse: true, ferme: false });
}

// ---------------------------------------------------------------- 1. cordons de soudure
// Cordon de perles écrasées de a à b (posé sur la surface, déborde un peu)
export function soudure(a, b, { r = 0.014, pas = 0.05 } = {}) {
  const d = sub(b, a), L = Math.hypot(...d), n = Math.max(3, Math.round(L / (pas / 2))), pts = [];
  for (let i = 0; i <= n; i++) pts.push(add(a, mul(d, i / n)));
  // tube bosselé (une perle tous les « pas ») : léger, même rendu qu'une rangée de perles
  return tubeChemin(pts, (t) => r * (0.7 + 0.3 * Math.abs(Math.sin(t * n * Math.PI / 2))), { cotes: 4, bouts: false });
}
// Soudures autour d'une plaque posée à plat (contour du rectangle l × p, à la hauteur y)
export function souduresContour(l, p, y = 0, o = {}) {
  const c = [[-l / 2, y, -p / 2], [l / 2, y, -p / 2], [l / 2, y, p / 2], [-l / 2, y, p / 2]];
  return F.fusion(...c.map((q, i) => soudure(q, c[(i + 1) % 4], o)));
}

// ---------------------------------------------------------------- 2. blindage grillagé (slat armor)
// Panneau vertical dans le plan x-y (z = 0), longueur l, hauteur h, posé à ecart du blindage (supports vers -z)
export function grillage(l, h, { pas = 0.11, lame = 0.012, profondeur = 0.05, ecart = 0.3, rails = 3 } = {}) {
  const parts = [], n = Math.round(l / pas);
  for (let i = 0; i <= n; i++) parts.push(F.boite(lame, h, profondeur), );
  for (let i = 0; i <= n; i++) parts[i] = T(parts[i], { x: -l / 2 + i * l / n });
  for (let j = 0; j < rails; j++) parts.push(T(F.boite(l + 0.04, 0.03, 0.03), { y: j / (rails - 1) * (h - 0.03) }));
  for (const x of [-l / 2, l / 2]) parts.push(T(F.boite(0.04, h, 0.04), { x }));
  // supports (bras de fixation) vers le blindage, tous les ~0,8 m, en haut et en bas
  const ns = Math.max(2, Math.round(l / 0.8) + 1);
  for (let i = 0; i < ns; i++) for (const y of [0.1, h - 0.15]) {
    const x = -l / 2 + i * l / (ns - 1);
    parts.push(F.segment([x, y, 0], [x, y, -ecart], 0.018, 6));
    parts.push(F.segment([x, y, -ecart * 0.15], [x, y + 0.12, -ecart], 0.012, 6));
    parts.push(T(F.boite(0.08, 0.1, 0.012), { x, y: y - 0.02, z: -ecart }));
  }
  return F.fusion(...parts);
}

// ---------------------------------------------------------------- 3. suspensions
// Ressort hélicoïdal vertical (de y = 0 à y = h)
export function ressort(r, h, { spires = 6, fil = 0.018 } = {}) {
  const pts = [], n = spires * 14;
  for (let i = 0; i <= n; i++) { const a = i / 14 * Math.PI * 2, t = i / n; pts.push([Math.cos(a) * r, t * h, Math.sin(a) * r]); }
  return tubeChemin(pts, fil, { cotes: 6 });
}
// Amortisseur vertical : corps, tige chromée, œillets haut et bas
export function amortisseur(l, r = 0.035) {
  return F.fusion(
    T(F.prisme(r, l * 0.55, 10, { chanfrein: r * 0.2 }), { y: 0.04 }),
    T(F.prisme(r * 0.35, l * 0.4, 8), { y: l * 0.55 }),
    T(F.prisme(r * 1.2, 0.05, 10, { chanfrein: 0.01 }), { y: l * 0.55 }),
    T(F.tube(r * 0.9, r * 0.45, r * 1.2, 10), { rz: Math.PI / 2, y: 0, x: 0, ry: Math.PI / 2 }),
    T(F.tube(r * 0.9, r * 0.45, r * 1.2, 10), { ry: Math.PI / 2, y: l, x: 0 }));
}
// Combiné ressort-amortisseur (coilover)
export function combine(l, r = 0.09) {
  return F.fusion(amortisseur(l, r * 0.38), T(ressort(r, l * 0.62, { spires: 6, fil: r * 0.16 }), { y: l * 0.2 }),
    T(F.prisme(r * 1.15, 0.03, 12), { y: l * 0.18 }), T(F.prisme(r * 1.15, 0.03, 12), { y: l * 0.84 }));
}
// Bras triangulé (triangle de suspension) : du châssis (x0, ±e) vers le porte-moyeu (en z = longueur)
export function brasTriangle(longueur, e = 0.25, r = 0.025) {
  return F.fusion(F.segment([-e, 0, 0], [0, 0, longueur], r, 6), F.segment([e, 0, 0], [0, 0, longueur], r, 6),
    F.segment([-e * 0.6, 0, longueur * 0.3], [e * 0.6, 0, longueur * 0.3], r * 0.8, 6),
    T(F.tube(r * 2, r, 0.08, 8), { ry: 0, x: -e - 0.04 }), T(F.tube(r * 2, r, 0.08, 8), { x: e - 0.04 }),
    T(sphere(r * 2.2, 8), { z: longueur }));
}
// Suspension complète d'une roue (côté +z) : bras haut et bas, combiné incliné, porte-moyeu. Centre roue en (0, 0, z).
export function suspension(z, { voie = 0.55, h = 0.32 } = {}) {
  return F.fusion(
    T(brasTriangle(voie), { y: -h / 2, z: z - voie }), T(brasTriangle(voie * 0.85), { y: h / 2, z: z - voie * 0.85 }),
    T(F.boite(0.08, h + 0.08, 0.06), { y: -h / 2 - 0.04, z }),
    T(combine(h * 1.6, 0.075), { y: -h / 2 + 0.02, z: z - voie * 0.35, rx: -0.45 }));
}
// Barre de torsion avec bras de roue (chars) : axe le long de z, bras vers l'arrière
export function barreTorsion(l, bras = 0.4) {
  return F.fusion(T(F.prisme(0.03, l, 8), { rx: Math.PI / 2, z: -l / 2 }), T(F.plaqueChanfreinee(bras, 0.08, 0.07, 0.02), { x: -bras / 2, y: -0.04, z: l / 2 }));
}

// ---------------------------------------------------------------- 4. câbles, tuyaux, antennes
// Câble souple entre deux points, qui pend de « fleche » mètres
export function cable(a, b, { fleche = 0.15, r = 0.012, cotes = 6 } = {}) {
  const pts = []; for (let i = 0; i <= 16; i++) { const t = i / 16, p = add(a, mul(sub(b, a), t)); p[1] -= fleche * 4 * t * (1 - t); pts.push(p); }
  return tubeChemin(pts, r, { cotes });
}
// Câble de remorquage enroulé en bobine à plat (axe y), avec deux œillets
export function cableEnroule(R = 0.22, { tours = 4, r = 0.016 } = {}) {
  const pts = [], n = tours * 24;
  for (let i = 0; i <= n; i++) { const a = i / 24 * Math.PI * 2, t = i / n; pts.push([Math.cos(a) * (R - t * r * 2.2 * tours / 2), r * 2 * (i % 24 < 12 ? 0 : 1) * 0 + Math.sin(i * 0.5) * 0.004 + (t * tours % 1) * 0.004, Math.sin(a) * (R - t * r * 2.2 * tours / 2)]); }
  return F.fusion(tubeChemin(pts, r, { cotes: 6 }),
    T(F.tube(r * 3.5, r * 1.6, r * 2, 10), { x: R + r * 3, rz: Math.PI / 2 }),
    T(F.tube(r * 3.5, r * 1.6, r * 2, 10), { x: -R + r * 6, z: 0.05, rz: Math.PI / 2 }));
}
// Câble de remorquage en U le long d'un flanc (de x0 à x1), crochets aux deux bouts
export function cableFlanc(x0, x1, { y = 0, fleche = 0.05, r = 0.016 } = {}) {
  const pts = courbe([[x0, y, 0], [(x0 + x1) / 2, y - fleche, 0], [x1, y, 0], [x1 + 0.05, y + 0.08, 0], [(x0 + x1) / 2, y + 0.06 - fleche, 0], [x0 + 0.05, y + 0.12, 0]], 10);
  return F.fusion(tubeChemin(pts, r, { cotes: 6 }), T(F.tube(r * 3.5, r * 1.6, r * 2, 10), { x: x0 - r * 3, rz: Math.PI / 2, y }),
    T(F.boite(0.05, 0.06, 0.04), { x: (x0 + x1) / 2 - 0.4, y: y + 0.05 }), T(F.boite(0.05, 0.06, 0.04), { x: (x0 + x1) / 2 + 0.4, y: y + 0.05 }));
}
// Tuyau souple (hydraulique) passant par des points de contrôle, avec raccords aux bouts
export function tuyau(ctrl, r = 0.02) {
  const pts = courbe(ctrl, 8), a = pts[0], b = pts[pts.length - 1];
  return F.fusion(tubeChemin(pts, r, { cotes: 8 }), T(sphere(r * 1.6, 8), { x: a[0], y: a[1], z: a[2] }), T(sphere(r * 1.6, 8), { x: b[0], y: b[1], z: b[2] }));
}
// Antenne fouet : embase à ressort, brin qui se courbe (attachée ou non vers l'arrière)
export function antenne(h = 2.2, { courbure = 0.35, attachee = false } = {}) {
  const pts = [];
  for (let i = 0; i <= 20; i++) {
    const t = i / 20;
    pts.push(attachee ? [-(2 * (1 - t) * t * h * 0.1 + t * t * h * 0.6), 2 * (1 - t) * t * h * 0.55 + t * t * h * 0.12, 0] : [-courbure * t * t * h * 0.4, t * h, 0]);
  }
  return F.fusion(T(F.prisme(0.05, 0.06, 8, { chanfrein: 0.01 }), {}), T(ressort(0.022, 0.12, { spires: 3, fil: 0.007 }), { y: 0.06 }),
    T(tubeChemin(pts, (t) => 0.008 * (1 - t * 0.6), { cotes: 5 }), { y: 0.18 }));
}

// ---------------------------------------------------------------- 5. filet de camouflage drapé
// Nappe l × p (x, z) posée sur un support (hauteur(x, z) → y, ou boîte {l, p, h}), avec plis, bords qui tombent et lambeaux
export function filet(l, p, { support = null, plis = 0.06, tombe = 0.35, n = 28, lambeaux = 90, graine = 7 } = {}) {
  let s = graine; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const H = typeof support === "function" ? support : support ? (x, z) => {
    const dx = Math.max(0, Math.abs(x) - support.l / 2), dz = Math.max(0, Math.abs(z) - support.p / 2), d = Math.hypot(dx, dz);
    return support.h - d * d * 3 - d * 0.4;
  } : (x, z) => 0;
  const ph = [rnd() * 6, rnd() * 6, rnd() * 6], nx = n, nz = Math.max(4, Math.round(n * p / l));
  const Y = (x, z) => {
    const bord = Math.max(Math.abs(x) / (l / 2), Math.abs(z) / (p / 2));
    return Math.max(H(x, z), H(x, z) - tombe * Math.max(0, bord - 0.75) * 4) + plis * (Math.sin(x * 5.1 + ph[0]) * Math.cos(z * 4.3 + ph[1]) + 0.6 * Math.sin((x + z) * 9 + ph[2]));
  };
  const m = F.maillage(), id = [];
  for (let i = 0; i <= nx; i++) { id.push([]); for (let j = 0; j <= nz; j++) { const x = -l / 2 + i / nx * l, z = -p / 2 + j / nz * p; id[i].push(m.pos.length / 3); m.pos.push(x, Y(x, z), z); m.uv.push(i / nx, j / nz); m.nor.push(0, 1, 0); } }
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const a = id[i][j], b = id[i + 1][j], c = id[i + 1][j + 1], d = id[i][j + 1]; m.idx.push(a, c, b, a, d, c, a, b, c, a, c, d); }
  // normales : différences finies
  for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) {
    const x = -l / 2 + i / nx * l, z = -p / 2 + j / nz * p, e = 0.02;
    const nn = norm([Y(x - e, z) - Y(x + e, z), 2 * e, Y(x, z - e) - Y(x, z + e)]); m.nor.splice(id[i][j] * 3, 3, ...nn);
  }
  // lambeaux : petits morceaux de toile qui pendent sous la nappe
  const parts = [m];
  for (let k = 0; k < lambeaux; k++) {
    const x = (rnd() - 0.5) * l * 0.96, z = (rnd() - 0.5) * p * 0.96, w = 0.08 + rnd() * 0.1;
    parts.push(T(F.boite(w, 0.006, w * 0.7), { x, y: Y(x, z) + 0.012, z, ry: rnd() * 3, rx: (rnd() - 0.5) * 0.8, rz: (rnd() - 0.5) * 0.8 }));
  }
  return F.fusion(...parts);
}

// ---------------------------------------------------------------- 6. pneu militaire
// Renvoie des pièces { tuile, m } centrées sur l'axe z (roue verticale, face extérieure vers +z) :
// pneu à flancs bombés, sculptures en X (« x ») ou chevrons larges (« chevrons »), jante à voile percé et anneau beadlock boulonné.
export function pneuMilitaire(r, l, { motif = "x", jante = 0.58, trous = 6 } = {}) {
  const ri = r * jante, e = r - ri, prof = [];
  for (let i = 0; i <= 10; i++) { const a = -Math.PI / 2 + i / 10 * Math.PI; prof.push([ri + e * 0.25 + Math.cos(a) * e * 0.6 + (i > 2 && i < 8 ? e * 0.15 : 0), Math.sin(a) * l / 2]); }
  prof[0] = [ri, -l / 2 * 0.9]; prof[10] = [ri, l / 2 * 0.9];
  const pneu = F.revolution(prof.map(([a, b]) => [Math.min(a, r - 0.028), b]).reverse(), 18, { lisse: true, ferme: false });
  const n = Math.max(14, Math.round(2 * Math.PI * r / 0.15)), sc = [];
  for (let k = 0; k < n; k++) {
    const a = k / n * Math.PI * 2, h = 0.032;
    const pave = (dz, ang, lg) => T(T(F.biseau(0.07, lg, h, h), { ry: ang, z: dz }), { y: r - 0.034, rz: 0 });
    let p;
    if (motif === "x") p = F.fusion(pave(-l * 0.22, 0.5, l * 0.48), pave(l * 0.22, -0.5, l * 0.48));
    else p = F.fusion(pave(-l * 0.22, 0.75, l * 0.5), pave(l * 0.22, -0.75, l * 0.5));
    sc.push(T(T(p, k % 2 && motif === "x" ? { ry: Math.PI } : {}), { rz: a - Math.PI / 2 }));
  }
  // jante à voile percé : disque creusé, trous, anneau beadlock et boulons, moyeu
  const pz = l * 0.32, piecesJ = [
    T(F.prisme(ri, l * 0.82, 16, { chanfrein: 0.01 }), { rx: Math.PI / 2, z: -l * 0.41 }),
    T(F.prisme(ri * 1.02, 0.03, 16, { chanfrein: 0.008 }), { rx: Math.PI / 2, z: pz }),
    T(F.prisme(ri * 0.36, 0.1, 10, { chanfrein: 0.015 }), { rx: Math.PI / 2, z: pz }),
  ];
  const boulons = [], creux = [];
  for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; boulons.push(T(F.prisme(0.012, 0.025, 6), { rx: Math.PI / 2, x: Math.cos(a) * ri * 0.9, y: Math.sin(a) * ri * 0.9, z: pz + 0.03 })); }
  for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; boulons.push(T(F.prisme(0.014, 0.03, 6), { rx: Math.PI / 2, x: Math.cos(a) * ri * 0.24, y: Math.sin(a) * ri * 0.24, z: pz + 0.1 })); }
  for (let k = 0; k < trous; k++) { const a = (k + 0.5) / trous * Math.PI * 2; creux.push(T(F.prisme(ri * 0.15, 0.012, 10), { rx: Math.PI / 2, x: Math.cos(a) * ri * 0.6, y: Math.sin(a) * ri * 0.6, z: pz + 0.03 })); }
  return [
    { tuile: "pneu", m: F.fusion(pneu, ...sc) },
    { tuile: "jante", m: F.fusion(...piecesJ, ...boulons) },
    { tuile: "sombre", m: F.fusion(...creux) },
  ];
}
