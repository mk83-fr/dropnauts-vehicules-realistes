// Armes de véhicules détaillées, construites avec la bibliothèque de formes.
// Chaque arme renvoie une liste de pièces { tuile, m } orientée vers +x (origine = tourillon / fixation),
// à poser avec poserArme(B, pieces, opts) — B.forme(tuile, maillage, opts) comme pour les chars.
// Tuiles utilisées : "acier" (métal), "sombre" (âme, ouvertures), "vitre" (optiques), "camo" (peinture du véhicule).
import * as F from "./formes.js?v=1.8.0";
const PI2 = Math.PI / 2;
const P = (tuile, m, o) => ({ tuile, m: o ? F.transformer(m, o) : m });
const cyl = (r, l, cotes = 12, o = {}) => F.transformer(F.prisme(r, l, cotes, { rHaut: o.rHaut ?? r, chanfrein: o.ch ?? 0 }), { rz: -PI2, x: o.x || 0, y: o.y || 0, z: o.z || 0 }); // le long de +x

export function poserArme(B, pieces, opts = {}) { for (const p of pieces) B.forme(p.tuile, F.transformer(p.m, opts)); }

// Bouche creuse : tube + fond sombre
function bouche(rExt, rInt, l, x, cotes = 12) {
  return [P("acier", F.tube(rExt, rInt, l, cotes), { x }), P("sombre", F.rondelle(rInt * 1.02, cotes), { x: x + l * 0.35 })];
}
// Freins de bouche
function frein(type, r, x) {
  if (type === "double") return [                         // deux chambres avec ouvertures latérales
    ...bouche(r * 1.5, r * 0.75, r * 0.9, x), ...bouche(r * 1.5, r * 0.75, r * 0.9, x + r * 1.6),
    P("acier", F.boite(r * 0.75, r * 0.5, r * 2.4), { x: x + r * 1.25, y: r * 0.95 }), P("acier", F.boite(r * 0.75, r * 0.5, r * 2.4), { x: x + r * 1.25, y: -r * 1.45 }),
  ];
  if (type === "fentes") {                                // bouche à fentes
    const out = [...bouche(r * 1.3, r * 0.75, r * 3.2, x)];
    for (let i = 0; i < 4; i++) for (const s of [-1, 1]) out.push(P("sombre", F.boite(r * 0.35, r * 0.9, r * 0.1), { x: x + r * (0.7 + i * 0.6), y: -r * 0.45, z: s * r * 1.27 }));
    return out;
  }
  return bouche(r * 1.25, r * 0.75, r * 0.5, x);
}

// Canon de char : fût, manchon thermique segmenté, évacuateur de fumées, capteur de bouche, frein optionnel
export function canon(l = 4.3, r = 0.085, { evacuateur = true, frein: fr = "aucun", masque = true } = {}) {
  const out = [];
  out.push(P("acier", cyl(r, l * 0.97, 12, { rHaut: r * 0.92 })));
  out.push(P("camo", F.anneaux(r * 1.38, l * 0.13, 4, l * 0.145, { x0: 0.12 * l })));              // manchon thermique en segments
  out.push(P("acier", F.anneaux(r * 1.46, 0.03, 5, l * 0.145, { x0: 0.12 * l - 0.015 })));          // colliers
  if (evacuateur) out.push(P("camo", cyl(r * 1.65, l * 0.11, 12, { x: l * 0.42, ch: r * 0.3 })));
  out.push(...(fr === "aucun" ? bouche(r * 1.1, r * 0.72, l * 0.05, l * 0.95) : frein(fr, r, l * 0.95)));
  out.push(P("acier", F.plaqueChanfreinee(0.08, 0.06, 0.1, 0.012), { x: l * 0.93, y: r * 1.05 }));   // capteur de bouche
  if (masque) {
    out.push(P("acier", F.plaqueChanfreinee(0.5, 0.56, 0.82, 0.07), { x: -0.25, y: -0.28 }));
    out.push(P("acier", F.rivets([-0.42, 0.25, 0.41], [-0.08, 0.25, 0.41], 4, { r: 0.018 })), P("acier", F.rivets([-0.42, 0.25, -0.41], [-0.08, 0.25, -0.41], 4, { r: 0.018, axe: "-z" })));
    out.push(P("acier", cyl(r * 1.8, 0.25, 12, { x: 0.22 })));
  }
  return out;
}

// Canon automatique (20–40 mm) : manchon perforé, frein à fentes ; double = deux fûts côte à côte
export function autocanon(l = 2.2, r = 0.04, { double = false } = {}) {
  const fut = (z) => [
    P("acier", cyl(r, l, 10, { z })),
    P("acier", F.anneaux(r * 1.7, 0.035, 9, 0.09, { x0: 0.25, cotes: 10 }), { z }),              // manchon perforé (anneaux)
    P("sombre", cyl(r * 1.45, 0.75, 10, { x: 0.25, z })),
    ...frein("fentes", r, l).map((p) => ({ tuile: p.tuile, m: F.transformer(p.m, { z }) })),
  ];
  const out = double ? [...fut(-0.13), ...fut(0.13)] : fut(0);
  out.push(P("acier", F.plaqueChanfreinee(0.55, 0.3, double ? 0.52 : 0.3, 0.04), { x: -0.35, y: -0.15 }));  // culasse
  out.push(P("acier", F.plaqueChanfreinee(0.3, 0.22, 0.24, 0.03), { x: -0.4, y: -0.12, z: double ? 0.42 : 0.26 }));  // boîte d'alimentation
  return out;
}

// Mitrailleuse (légère ou lourde) : boîtier, couvercle, poignées, canon à manchon, cache-flamme, caisse de munitions, bande
export function mitrailleuse(type = "legere") {
  const k = type === "lourde" ? 1.45 : 1, out = [];
  out.push(P("acier", F.plaqueChanfreinee(0.42 * k, 0.12 * k, 0.1 * k, 0.015), { x: -0.2 * k, y: -0.06 * k }));
  out.push(P("acier", F.biseau(0.3 * k, 0.09 * k, 0.04 * k, 0.03 * k), { x: -0.15 * k, y: 0.06 * k }));          // couvercle
  out.push(P("acier", cyl(0.018 * k, 0.75 * k, 8, { x: 0.0 })));
  if (type === "lourde") out.push(P("acier", F.anneaux(0.034 * k, 0.02, 10, 0.045 * k, { x0: 0.02, cotes: 8 })));
  else out.push(P("acier", cyl(0.03 * k, 0.32 * k, 8, { x: 0.02 })));
  out.push(...bouche(0.026 * k, 0.012 * k, 0.07 * k, 0.75 * k, 8));                                                 // cache-flamme
  out.push(P("acier", F.plaqueChanfreinee(0.06 * k, 0.05 * k, 0.03 * k, 0.008), { x: 0.3 * k, y: 0.04 * k }));      // guidon
  for (const s of [-1, 1]) out.push(P("acier", cyl(0.012 * k, 0.1 * k, 6, { x: -0.48 * k, y: 0.0, z: s * 0.04 * k })));  // poignées de tir
  out.push(P("camo", F.plaqueChanfreinee(0.2 * k, 0.15 * k, 0.1 * k, 0.012), { x: -0.18 * k, y: -0.2 * k, z: 0.11 * k })); // caisse de munitions
  for (let i = 0; i < 6; i++) out.push(P("acier", F.boite(0.012 * k, 0.03 * k, 0.018 * k), { x: -0.24 * k + i * 0.022 * k, y: -0.05 * k + Math.sin(i * 0.6) * 0.01, z: 0.07 * k }));
  return out;
}

// Mitrailleuse rotative (6 canons) avec carter moteur et colliers
export function rotative(l = 1.3, n = 6) {
  const out = [], R = 0.06;
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; out.push(P("acier", cyl(0.016, l, 8, { y: Math.cos(a) * R, z: Math.sin(a) * R }))); out.push(...bouche(0.019, 0.009, 0.04, l - 0.02, 8).map((p) => ({ tuile: p.tuile, m: F.transformer(p.m, { y: Math.cos(a) * R, z: Math.sin(a) * R }) }))); }
  out.push(P("acier", F.anneaux(R + 0.035, 0.04, 3, l * 0.33, { x0: 0.15 })));
  out.push(P("acier", cyl(R + 0.06, 0.35, 12, { x: -0.35, ch: 0.02 })));
  out.push(P("camo", F.plaqueChanfreinee(0.3, 0.26, 0.3, 0.04), { x: -0.55, y: -0.13 }));
  return out;
}

// Panier de roquettes : caisson à pans coupés percé de tubes (colonnes × rangées)
export function panierRoquettes(cols = 4, rangs = 3, { r = 0.07, l = 1.4 } = {}) {
  const pas = r * 2.5, w = cols * pas + 0.1, h = rangs * pas + 0.1, out = [];
  out.push(P("camo", F.extrusion([[-w / 2, 0], [w / 2, 0], [w / 2, h - 0.08], [w / 2 - 0.08, h], [-w / 2 + 0.08, h], [-w / 2, h - 0.08]], l, { chanfrein: 0.02 }), { ry: PI2, x: l / 2, y: -h / 2 }));
  for (let c = 0; c < cols; c++) for (let g = 0; g < rangs; g++) {
    const z = -w / 2 + 0.05 + pas / 2 + c * pas, y = -h / 2 + 0.05 + pas / 2 + g * pas;
    out.push(...bouche(r, r * 0.8, 0.04, l + 0.005, 10).map((p) => ({ tuile: p.tuile, m: F.transformer(p.m, { y, z }) })));
    out.push(P("acier", F.transformer(F.rondelle(r * 0.55, 8), { x: l - 0.05, y, z })));                  // ogive de roquette au fond
  }
  out.push(P("acier", F.rivets([0.15, h / 2 + 0.002, -w / 2 + 0.1], [l - 0.15, h / 2 + 0.002, -w / 2 + 0.1], 6, { r: 0.015, axe: "y" })));
  return out;
}

// Lance-missiles antichar : deux conteneurs avec capots, viseur et support
export function lanceMissiles(n = 2) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const z = (i - (n - 1) / 2) * 0.26;
    out.push(P("camo", cyl(0.1, 1.2, 12, { z, ch: 0.01 })));
    out.push(P("acier", F.anneaux(0.112, 0.03, 3, 0.5, { x0: 0.08 }), { z }));
    out.push(P("sombre", F.transformer(F.rondelle(0.085, 12), { x: 1.201, z })));
    out.push(P("acier", F.transformer(F.prisme(0.1, 0.03, 12), { rz: PI2, x: -0.002, z })));
  }
  out.push(P("acier", F.plaqueChanfreinee(0.34, 0.24, 0.26, 0.04), { x: 0.3, y: -0.38, z: 0 }));
  out.push(P("vitre", F.transformer(F.rondelle(0.06, 10), { x: 0.475, y: -0.26 })));
  out.push(P("acier", F.plaqueChanfreinee(0.5, 0.1, n * 0.28, 0.02), { x: 0.35, y: -0.14 }));
  return out;
}

// Tourelleau téléopéré : berceau, boîtier d'optiques (2 objectifs), mitrailleuse lourde, caisse de munitions
export function tourelleauRWS() {
  const out = [];
  out.push(P("camo", F.prisme(0.24, 0.1, 10, { chanfrein: 0.02 }), { y: -0.35 }));
  out.push(P("camo", F.extrusion([[-0.25, 0], [0.15, 0], [0.22, 0.12], [0.22, 0.3], [-0.25, 0.3]], 0.06, { chanfrein: 0.01 }), { y: -0.27, z: -0.2 }));
  out.push(P("camo", F.extrusion([[-0.25, 0], [0.15, 0], [0.22, 0.12], [0.22, 0.3], [-0.25, 0.3]], 0.06, { chanfrein: 0.01 }), { y: -0.27, z: 0.2 }));
  out.push(...mitrailleuse("lourde").map((p) => ({ tuile: p.tuile, m: F.transformer(p.m, { x: -0.15, y: 0.0 }) })));
  out.push(P("camo", F.plaqueChanfreinee(0.28, 0.2, 0.2, 0.03), { x: 0.0, y: 0.06, z: -0.3 }));       // boîtier optique
  out.push(P("vitre", F.transformer(F.rondelle(0.045, 10), { x: 0.142, y: 0.16, z: -0.34 })));
  out.push(P("vitre", F.transformer(F.rondelle(0.03, 10), { x: 0.142, y: 0.12, z: -0.25 })));
  out.push(P("camo", F.plaqueChanfreinee(0.26, 0.2, 0.16, 0.025), { x: -0.25, y: -0.22, z: 0.32 }));   // caisse de munitions
  return out;
}

// Lance-fumigènes : batterie de tubes creux sur un support incliné
export function lanceFumigenes(n = 4) {
  const out = [P("acier", F.plaqueChanfreinee(0.12, 0.05, n * 0.11 + 0.04, 0.01), { x: -0.06, y: -0.07 })];
  for (let i = 0; i < n; i++) out.push(...bouche(0.045, 0.035, 0.26, 0, 10).map((p) => ({ tuile: p.tuile, m: F.transformer(p.m, { z: (i - (n - 1) / 2) * 0.11, rz: 0.6 }) })));
  return out;
}

// Mortier embarqué : tube court incliné sur plaque de base, bipied
export function mortier() {
  const out = [], ang = 1.0, c = Math.cos(ang), sn = Math.sin(ang);
  out.push(...bouche(0.07, 0.055, 1.1, 0, 12).map((p) => ({ tuile: p.tuile, m: F.transformer(p.m, { rz: ang }) })));
  out.push(P("acier", F.anneaux(0.085, 0.04, 2, 0.12, { x0: 0.38 }), { rz: ang }));
  out.push(P("acier", F.prisme(0.22, 0.05, 10, { chanfrein: 0.015 }), { y: -0.08 }));
  const haut = [0.55 * c, 0.55 * sn, 0];
  for (const s of [-1, 1]) out.push(P("acier", F.segment(haut, [0.62, -0.08, s * 0.28], 0.016, 6)));
  out.push(P("acier", F.segment([0.6, 0.05, -0.2], [0.6, 0.05, 0.2], 0.012, 6)));
  return out;
}
