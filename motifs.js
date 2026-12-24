// Motifs de camouflage : les mêmes que ceux du mod Soldats réalistes.
import { $t } from "./langue.js?v=2.0.1";
// nom ; motif ; teintes des pièces unies (jantes, toiles, jerricans, sièges)
const c = (nom, motif, jante, toile, jerrican, siege, pays) => ({ nom: $t(nom), motif, uni: { jante, toile, jerrican, siege }, pays });
export const PEINTURES = {
  origine: { nom: $t("D'origine") },
  foret: c("Forêt", "feuillage", 0x454a2c, 0x4d5233, 0x3f4428, 0x35361f), jungle: c("Jungle", "jungle", 0x2d4526, 0x35502c, 0x2a4023, 0x23301c), desert: c("Désert", "desert", 0x8a754d, 0x9a8459, 0x84704a, 0x6a593c),
  neige: c("Neige", "hiver", 0xb4b8b4, 0xb9bcb8, 0xa6aaa6, 0x7f8482), ville: c("Ville", "ville", 0x5a5c5e, 0x5c5e60, 0x434547, 0x2f3133), nuit: c("Nuit", "nuit", 0x22262b, 0x2a2f35, 0x1d2024, 0x17191d),
  france: c("France", "france", 0x566039, 0x6b6a45, 0x4c5534, 0x33361f, true), usa: c("États-Unis", "usa", 0x6d684a, 0x857b5b, 0x5f5a40, 0x463c2b, true),
  allemagne: c("Allemagne", "allemagne", 0x4d5836, 0x5c6242, 0x414b2f, 0x2b3021, true), royaumeuni: c("Royaume-Uni", "royaumeuni", 0x6a6a45, 0x857d57, 0x57593a, 0x3b3a26, true),
};

// ---------------------------------------------------------------- motifs (image carrée ; la bande du bas reste blanche pour les pièces unies)
export const TAILLE = 512, BANDE = 48;
const hach = (x, y, s) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1440662683); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
function bruit(x, y, s) { const a = Math.floor(x), b = Math.floor(y), f = x - a, g = y - b, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g), p = hach(a, b, s), q = hach(a + 1, b, s), r = hach(a, b + 1, s), t = hach(a + 1, b + 1, s); return p + (q - p) * u + (r - p) * v + (p - q - r + t) * u * v; }
const taches = (x, y, s) => 0.62 * bruit(x, y, s) + 0.26 * bruit(x * 2.3 + 7, y * 2.3 + 3, s + 1) + 0.12 * bruit(x * 5.1, y * 5.1, s + 2);
const COUL = {
  // liste [couleur, étirement x, étirement y, seuil, graine] peinte de bas en haut
  usa: { fond: 0xa59672, couches: [[0x7f7b57, 9, 15, 0.52, 11], [0x67704a, 11, 20, 0.6, 21], [0x6e5740, 12, 26, 0.625, 31], [0xc2b691, 14, 34, 0.665, 41], [0x463a2d, 20, 46, 0.7, 51]] },
  france: { fond: 0xa9986f, couches: [[0x59683f, 4.2, 9, 0.44, 13], [0x67482f, 4.6, 10, 0.565, 23], [0x20211d, 5.5, 15, 0.655, 33]] },
  feuillage: { fond: 0x6b6a3f, couches: [[0x4c5a30, 12, 14, 0.46, 61], [0x83774b, 14, 18, 0.58, 71], [0x33401f, 13, 20, 0.62, 81], [0x4a3b26, 16, 24, 0.67, 91]] },
  desert: { fond: 0xbfa878, couches: [[0xa58c5c, 6, 12, 0.5, 64], [0xd2c197, 8, 18, 0.61, 74], [0x7d6643, 11, 24, 0.68, 84]] },
  jungle: { fond: 0x4a7034, couches: [[0x2f5226, 6, 13, 0.48, 66], [0x7d8f45, 9, 20, 0.62, 76], [0x4a3a22, 10, 22, 0.65, 86], [0x1d2a18, 13, 26, 0.69, 96]] },
  nuit: { fond: 0x2a3037, couches: [[0x1c2026, 6, 11, 0.5, 67], [0x3a424c, 9, 17, 0.63, 77], [0x121417, 11, 22, 0.66, 87]] },
  ville: { fond: 0x8a8a86, couches: [[0x67696b, 7, 11, 0.5, 65], [0xa9a69c, 9, 15, 0.62, 75], [0x3f4143, 10, 20, 0.65, 85]] },
  hiver: { fond: 0xe4e6e3, couches: [[0xbfc6c6, 6, 11, 0.56, 63], [0x8d979a, 9, 18, 0.66, 73], [0x59605f, 14, 30, 0.72, 83]] },
  royaumeuni: { fond: 0xaa9f74, couches: [[0x6f7747, 6, 16, 0.5, 17], [0x5a4431, 7, 22, 0.6, 27], [0xc4b98f, 12, 40, 0.69, 37], [0x3f4a2c, 9, 34, 0.67, 47]] },
};
export function motif(nom) {
  const N = TAILLE, d = new Uint8Array(N * N * 4).fill(255);
  const pt = (i, hex) => { d[i] = hex >> 16; d[i + 1] = (hex >> 8) & 255; d[i + 2] = hex & 255; };
  if (nom === "allemagne") {           // flecktarn : grappes de petites taches rondes
    for (let y = BANDE; y < N; y++) for (let x = 0; x < N; x++) pt((y * N + x) * 4, 0x858a63);
    for (const [hex, s, seuil] of [[0x566a3c, 5, 0.44], [0x33452b, 6, 0.55], [0x6a432f, 7, 0.585], [0x20231c, 8, 0.64]]) {
      const pas = 9;
      for (let j = Math.ceil(BANDE / pas); j < N / pas; j++) for (let i = 0; i < N / pas; i++) {
        const cx = (i + hach(i, j, s)) * pas, cy = (j + hach(i, j, s + 90)) * pas;
        if (0.7 * bruit(cx / 46, cy / 46, s) + 0.3 * bruit(cx / 17, cy / 17, s + 40) < seuil) continue;
        const r = 4 + 4.5 * hach(i, j, s + 180), a = Math.max(BANDE, Math.floor(cy - r)), b = Math.min(N - 1, Math.ceil(cy + r));
        for (let y = a; y <= b; y++) for (let x = Math.max(0, Math.floor(cx - r)); x <= Math.min(N - 1, cx + r); x++) if ((x - cx) ** 2 + (y - cy) ** 2 < r * r) pt((y * N + x) * 4, hex);
      }
    }
  } else {
    const c = COUL[nom];
    for (let y = BANDE; y < N; y++) for (let x = 0; x < N; x++) { let h = c.fond; const u = x / N, v = y / N; for (const [hex, ex, ey, s, g] of c.couches) if (taches(u * ex, v * ey, g) > s) h = hex; pt((y * N + x) * 4, h); }
  }
  return d;
}

