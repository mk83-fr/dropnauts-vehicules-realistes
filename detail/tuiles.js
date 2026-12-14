// Choix des textures (tuiles) d'un modèle détaillé à partir des tuiles de l'ancienne recette du véhicule.
const ALIAS = {
  blind: ["blind", "corps", "vert", "camo", "sable"], camo: ["camo", "corps", "vert", "sable", "blind"], vert: ["vert", "corps", "camo", "sable"], sable: ["sable", "corps", "camo", "vert"],
  corps: ["corps", "vert", "camo", "sable", "blind"], jaune: ["corps", "jaune"], nacelle: ["nacelle", "corps"], sombre: ["sombre", "noir"], noir: ["noir", "sombre"],
  chrome: ["chrome", "acier"], ski: ["noir", "acier"], sangle: ["toile", "noir"], bois: ["bois", "toile"], jupe: ["jupe", "noir"], marque: ["marque", "immat"], porte: ["porte", "acier"],
};
const SOMBRE = { color: 0x151513, fx: [["fill", 0x151513], ["mottle", 0.1], ["grime", 0.3, 0.2]], mat: "metal" };
// Chaque tuile du modèle est rattachée à une tuile source (nom + définition) : plusieurs noms qui tombent sur la même source
// partagent une seule texture dans le jeu (limite de 16 par modèle). Les hélices gardent la leur (elles tournent seules).
const A_PART = new Set(["helice", "helice2", "pneu", "jante", "galet", "chenille"]);
export function sourceTuile(propres, toutes, t) {
  for (const a of ALIAS[t] || [t]) if (propres[a]) return { nom: A_PART.has(t) ? t : a, def: propres[a] };
  if (t === "sombre" || t === "noir" || t === "ski") return { nom: A_PART.has(t) ? t : "sombre", def: SOMBRE };
  for (const r of toutes) if (r.tiles && r.tiles[t]) return { nom: t, def: r.tiles[t] };
  return { nom: A_PART.has(t) ? t : "acier", def: propres.acier || SOMBRE };
}
export function tuilesPour(propres, toutes) { return (t) => sourceTuile(propres, toutes, t).def; }
