// Choix des textures (tuiles) d'un modèle détaillé à partir des tuiles de l'ancienne recette du véhicule.
const ALIAS = { blind: ["vert", "camo", "sable", "blind"], camo: ["camo", "vert", "sable", "blind"], vert: ["vert", "camo", "sable"], sable: ["sable", "camo", "vert"] };
const SOMBRE = { color: 0x151513, fx: [["fill", 0x151513], ["mottle", 0.1], ["grime", 0.3, 0.2]], mat: "metal" };
export function tuilesPour(propres, toutes) {
  return (t) => {
    if (propres[t]) return propres[t];
    for (const a of ALIAS[t] || []) if (propres[a]) return propres[a];
    if (t === "sombre") return SOMBRE;
    for (const r of toutes) if (r.tiles[t]) return r.tiles[t];
    return propres.acier || SOMBRE;
  };
}
