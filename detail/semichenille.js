// Semi-chenillé antiaérien (aa_mk1) refait avec les formes de semi-chenillé.
import * as F from "./formes.js?v=1.8.0";
import * as P from "./formes_plus.js?v=1.8.0";
import * as S from "./formes_semichenille.js?v=1.8.0";
import * as E from "./formes_engins.js?v=1.8.0";
import { PI2, phare, feu, retro, jerrycan, vitre } from "./vehicules_commun.js?v=1.8.0";
import { roueMil } from "./groupe1.js?v=1.8.0";
const T = F.transformer;
const poser = (B, pieces, o = {}) => { for (const p of pieces) B.forme(p.tuile, T(p.m, o)); };

export function aa_mk1(B) {
  // roues avant directrices et train arrière à chenille (bogies à volute)
  for (const s of [-1, 1]) {
    roueMil(B, 2.3, 0.5, s * 0.98, 0.5, 0.32, { motif: "chevrons" });
    const tr = S.trainArriere(-2.95, 0.15, { r: 0.31, yc: 0.33, largeur: 0.4, bogies: 2, rGalet: 0.25, yGalet: 0.3 });
    poser(B, tr.pieces, { z: s * 0.98, ry: s > 0 ? 0 : Math.PI, x: s > 0 ? 0 : -2.8 });
    if (s > 0) {
      B.roue?.({ belt: true, tiles: ["chenille"], z: 0.98, w: 0.44, len: 3.1, per: 18 });
      for (const [x, y] of tr.galets) B.roue?.({ tiles: ["galet"], x, y, z: 0.98, w: 0.4, r: 0.25 });
      B.roue?.({ tiles: ["galet"], x: -2.95, y: 0.33, z: 0.98, w: 0.4, r: 0.26 });
    }
    poser(B, S.aileBombee(2.3, 0.5, 0.5, 0.36, s, { marchepied: 1.35, yMarche: 0.62 }), { z: s * 0.98 });
    B.forme("corps", F.plaqueChanfreinee(3.2, 0.06, 0.5, 0.02), { x: -1.4, y: 0.78, z: s * 0.98 });    // garde-chenille
    phare(B, 2.95, 1.32, s * 0.72, 0.09); feu(B, -3.08, 1.1, s * 1.0); retro(B, 1.55, 1.55, s * 1.05, s);
  }
  // châssis, caisse blindée ouverte, cabine à pare-brise rabattable, capot long à volets
  B.forme("ventre", F.boite(6.4, 0.3, 1.5), { y: 0.5 });
  poser(B, S.caisseOuverte(3.5, 2.3, 0.8), { x: -1.3, y: 0.85 });
  B.forme("corps", F.extrusion([[0.5, 0.85], [1.55, 0.85], [1.55, 1.55], [0.5, 1.6]], 2.1, { chanfrein: 0.03 }));
  for (const s of [-1, 1]) B.forme("porte", F.boite(0.6, 0.55, 0.04), { x: 1.0, y: 0.95, z: s * 1.06 });
  vitre(B, [[1.56, 1.6, -0.85], [1.56, 1.6, 0.85], [1.5, 1.95, 0.85], [1.5, 1.95, -0.85]], 0.03);
  B.forme("acier", F.plaqueChanfreinee(0.06, 0.32, 1.8, 0.02), { x: 1.58, y: 1.6, rz: -0.25 });   // volet blindé de pare-brise relevé
  poser(B, S.capotLong(1.55, 3.15, 1.15, 0.92, 0.82));
  poser(B, S.rouleau(1.7, 0.2), { x: 3.45, y: 0.62 });
  B.forme("acier", F.plaqueChanfreinee(0.15, 0.15, 2.0, 0.03), { x: 3.22, y: 0.48 });
  // équipement : jerrycans, pelle, câble, antenne
  for (const z of [-0.6, 0.6]) jerrycan(B, -3.1, 0.9, z, PI2);
  poser(B, E.outil("pelle", 1.0), { x: -2.4, y: 1.4, z: 1.2 });
  B.forme("noir", P.cableFlanc(-2.6, -0.4, { y: 1.15, r: 0.015 }), { z: 1.19 });
  B.forme("noir", P.antenne(1.6), { x: 0.7, y: 1.6, z: -0.9 });
  B.forme("marque", F.boite(0.5, 0.2, 0.012), { x: 2.4, y: 1.3, z: 0.58 });
}
export function aa_mk1_tourelle(B) {
  B.forme("corps", F.prisme(0.85, 0.14, 20, { chanfrein: 0.02 }));
  B.forme("acier", F.prisme(0.5, 0.12, 14), { y: 0.14 });
  poser(B, S.affutBitube({ ez: 0.85, hc: 0.68, l: 2.1, x0: 1.25 }));
  B.forme("camo", F.extrusion([[-0.8, 0.12], [0.6, 0.12], [0.75, 0.5], [-0.7, 0.5]], 1.4, { chanfrein: 0.03 }));   // tablier d'affût
  jerrycan(B, -1.0, 0.2, 0.6, 0);
  for (let i = 0; i < 3; i++) B.forme("jerry", F.plaqueChanfreinee(0.28, 0.2, 0.2, 0.02), { x: -1.0, y: 0.14 + i * 0.21, z: -0.55 });   // caisses de chargeurs
}
