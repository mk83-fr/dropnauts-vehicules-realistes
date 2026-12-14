// Formes pour aéroglisseurs et chenillettes des neiges : hélice carénée (pales, moyeu, conduit, grille de protection, supports),
// gouvernails, cabine arrondie à vitrage panoramique, attelage articulé, chenille large à crampons caoutchouc.
// Chaque fonction renvoie des pièces { tuile, m }.
import * as F from "./formes.js?v=1.8.0";
import { sphere, tubeChemin } from "./formes_plus.js?v=1.8.0";
const T = F.transformer, PI2 = Math.PI / 2;
const P = (tuile, m, o) => ({ tuile, m: o ? T(m, o) : m });

// ---------------------------------------------------------------- hélice (axe x) : n pales vrillées et cône de moyeu ; tuile à part pour la faire tourner
export function helice(r = 0.5, { n = 4, tuile = "helice" } = {}) {
  const pales = [];
  for (let k = 0; k < n; k++) {
    const a = k / n * Math.PI * 2;
    // pale : bloc effilé vrillé (plus large au pied), dans le plan y-z, tournée de a autour de x
    const pale = F.bloc([[-0.02, 0.06, -0.07], [0.02, 0.06, -0.07], [0.02, 0.06, 0.07], [-0.02, 0.06, 0.07]], [[-0.012, r * 0.95, -0.04], [0.012, r * 0.95, -0.04], [0.012, r * 0.95, 0.04], [-0.012, r * 0.95, 0.04]]);
    pales.push(T(T(pale, { ry: 0.35 }), { rx: a }));
  }
  return [P(tuile, F.fusion(...pales, T(F.revolution([[0, 0.16], [0.07, 0.1], [0.08, 0], [0.08, -0.06], [0, -0.06]], 12, { lisse: true }), { ry: PI2 })))];
}
// Conduit d'hélice : anneau profilé (axe x), grille arrière en croix, mât et jambes de force jusqu'au pont (hauteur hPied sous l'axe)
export function conduit(r = 0.55, { prof = 0.32, hPied = 0.7, tuile = "corps" } = {}) {
  const lip = [[r + 0.02, -prof / 2], [r + 0.08, -prof * 0.35], [r + 0.09, prof * 0.2], [r + 0.05, prof / 2], [r - 0.005, prof / 2], [r - 0.005, -prof / 2]];
  const anneau = T(F.revolution(lip.reverse(), 28, { lisse: true }), { ry: PI2 });
  const grille = [];
  for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI; grille.push(T(F.boite(0.012, 2 * r, 0.012), { y: -r, rx: a, x: -prof / 2 - 0.02 })); }
  for (const rr of [r * 0.4, r * 0.75]) grille.push(T(F.tube(rr + 0.008, rr - 0.008, 0.015, 20), { x: -prof / 2 - 0.03 }));
  return [P(tuile, anneau), P("acier", F.fusion(...grille)),
    P("acier", F.fusion(T(F.prisme(0.09, 0.22, 10, { chanfrein: 0.02 }), { rz: -PI2, x: 0.08 }), F.segment([0.05, 0, 0], [0.05, -r, 0], 0.035, 6))),   // nacelle moteur et mât
    P("acier", F.fusion(...[-1, 1].map((s) => F.segment([0, -r * 0.85, s * r * 0.5], [0.15, -r - hPied, s * r * 0.75], 0.03, 6)), F.segment([0, -r, 0], [0, -r - hPied, 0], 0.05, 8)))];
}
// Gouvernails verticaux derrière l'hélice (n volets, axe x vers l'avant)
export function gouvernails(h = 0.9, { n = 2, ecart = 0.45, corde = 0.35 } = {}) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const z = (i - (n - 1) / 2) * ecart;
    out.push(P("corps", F.extrusion([[0, 0], [corde, 0], [corde * 0.8, h], [0.05, h]], 0.03, { chanfrein: 0.008 }), { x: -corde, z }));
    out.push(P("acier", F.segment([0, -0.05, z], [0, h + 0.05, z], 0.015, 6)));
  }
  out.push(P("acier", F.boite(0.04, 0.03, ecart * (n - 1) + 0.1), { x: -corde * 0.5, y: h * 0.5 }));   // barre de liaison
  return out;
}
// ---------------------------------------------------------------- cabine arrondie à vitrage panoramique (le long de x, base à y = 0)
export function cabineArrondie(l = 1.8, h = 1.25, w = 1.95, { vitres = 3, tuile = "corps" } = {}) {
  const sec = (x, k, dh = 0) => ({ x, profil: F.profils.octogone(w * k, h - dh, 0.28) });
  const coque = F.lisser(F.transition([sec(-l / 2, 0.98, 0.05), sec(-l / 6, 1), sec(l / 4, 1), sec(l / 2, 0.86, h * 0.25)], { points: 32 }), { iterations: 1, force: 0.35 });
  const out = [P(tuile, coque)];
  // pare-brise incliné et vitres latérales en bandeau
  out.push(P("vitre", F.bloc([[l / 2 - 0.02, h * 0.45, -w * 0.32], [l / 2 - 0.02, h * 0.45, w * 0.32], [l / 2, h * 0.45, w * 0.32], [l / 2, h * 0.45, -w * 0.32]], [[l * 0.3, h * 0.82, -w * 0.3], [l * 0.3, h * 0.82, w * 0.3], [l * 0.32, h * 0.82, w * 0.3], [l * 0.32, h * 0.82, -w * 0.3]])));
  for (const s of [-1, 1]) for (let i = 0; i < vitres; i++) {
    const lv = (l * 0.75) / vitres - 0.06;
    out.push(P("vitre", F.boite(lv, h * 0.3, 0.02), { x: -l * 0.4 + lv / 2 + i * (lv + 0.06), y: h * 0.5, z: s * (w / 2 + 0.003) }));
  }
  out.push(P("noir", F.fusion(...[-1, 1].map((s) => T(F.boite(l * 0.85, 0.05, 0.02), { x: -l * 0.05, y: h * 0.47, z: s * (w / 2 + 0.006) })))));   // joint caoutchouc
  out.push(P("acier", F.fusion(...[-1, 1].map((s) => F.segment([-l * 0.4, h + 0.02, s * w * 0.32], [l * 0.25, h + 0.02, s * w * 0.32], 0.02, 6)))));   // galerie de toit
  return out;
}
// ---------------------------------------------------------------- attelage articulé entre deux modules (vers +x) : timon, rotule, vérins de direction, soufflet
export function attelage(l = 0.6) {
  return [
    P("acier", F.plaqueChanfreinee(l, 0.18, 0.5, 0.04), { x: l / 2, y: -0.09 }),
    P("acier", T(sphere(0.13, 10), { x: l + 0.05 })),
    P("noir", T(F.anneaux(0.2, 0.06, 4, 0.07, { x0: l * 0.2, cotes: 14 }), {})),   // soufflet
    P("chrome", F.fusion(...[-1, 1].map((s) => F.segment([0.05, 0.1, s * 0.3], [l, 0.06, s * 0.18], 0.03, 6)))),
    P("acier", F.fusion(...[-1, 1].map((s) => F.segment([0.0, 0.1, s * 0.3], [0.25, 0.1, s * 0.27], 0.05, 8)))),
  ];
}
