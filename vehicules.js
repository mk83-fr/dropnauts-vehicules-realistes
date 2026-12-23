import { $t } from "./langue.js?v=2.0.0";
import { installerAtelier } from "./atelier.js?v=2.0.0";
// Véhicules réalistes — Dropnauts
// Ajoute 3 versions (Mk1, Mk2, Mk3) au buggy, à l'APC, au camion, au char, à la moto, à l'obusier, à l'AA, au bulldozer,
// à l'ambulance, au traîneau, à la chenillette des neiges, au marcheur, au Bastion et au véhicule Arch, avec leurs propres modèles 3D,
// et une ligne « VERSION » dans le menu de construction du Motor Pool pour choisir la version.
import { RECETTES as RECETTES_BASE } from "./recettes.js?v=1.4.0";
import { CHARS } from "./chars.js?v=1.4.0";
import { NOUVEAUX, RADARS } from "./nouveaux.js?v=1.5.0";
import { BLINDES } from "./blindes.js?v=1.6.0";
import * as DETAIL from "./detail/detail.js?v=1.8.2";
const RECETTES = { ...RECETTES_BASE, ...CHARS, ...NOUVEAUX, ...BLINDES };

// --- Humvee (Buggy Mk3) : vrai modèle 3D chargé depuis modeles/humvee.json.
// La recette ci-dessous n'est qu'une silhouette aux mêmes dimensions : le jeu s'en sert pour la taille,
// puis le mod remplace son maillage par celui du Humvee dès qu'il est posé dans la scène.
const HUMVEE_ID = "mickael.vehicules:buggy_mk3";
const HV_TAILLE = [4.959, 2.595, 2.656];
{
  const [L, H, W] = HV_TAILLE, sable = 12101758;
  RECETTES[HUMVEE_ID] = { id: HUMVEE_ID, wheel: [], tiles: {}, parts: [
    { op: "box", color: sable, w: L, h: 0.75, d: W - 0.4, x: 0, y: 0.55, z: 0 },
    { op: "box", color: sable, w: 2.4, h: 0.6, d: W - 0.5, x: -0.4, y: 1.3, z: 0 },
    ...[[1.98, 1], [1.98, -1], [-1.51, 1], [-1.51, -1]].map(([x, c]) => ({ op: "box", color: 2236962, w: 0.96, h: 0.96, d: 0.36, x, y: 0, z: c * 0.95 })),
    { op: "box", color: 3355443, w: 0.1, h: 0.4, d: 0.1, x: 0.78, y: 1.9, z: 0 },
    { op: "box", color: sable, w: 0.01, h: 0.01, d: 0.01, x: L / 2 - 0.005, y: H - 0.01, z: W / 2 - 0.005 },
    { op: "box", color: sable, w: 0.01, h: 0.01, d: 0.01, x: -L / 2 + 0.005, y: 0, z: -W / 2 + 0.005 },
  ] };
}

const VERSION = "2.0.0";
const NS = "mickael.vehicules:";
const P = (n) => NS + n;

// Versions : clé du jeu → [Mk1, Mk2, Mk3]
const VARIANTES = {
  buggy: [
    { k: "buggy_mk1", mk: "Mk1", nom: "Buggy Mk1", type: $t("Tout-terrain léger"), prop: "buggy_mk1",
      stats: { hp: 180, armour: 2, speed: 12.5, cost: 60, build: 30, gun: { fwd: .5, h: 1.96, barrel: .6 }, bbox: [3.4, 1.8, 1.9],
               info: $t("tout-terrain ultraléger, arceaux, mitrailleuse sur pivot, 3 places") } },
    { k: "buggy_mk2", mk: "Mk2", nom: "Buggy Mk2", type: $t("Véhicule d'attaque"), prop: "buggy_mk2",
      stats: { hp: 200, armour: 3, speed: 11, cost: 75, build: 35, gun: { fwd: -.15, h: 2.2, barrel: .7 }, bbox: [4.0, 2.2, 2.0],
               info: $t("véhicule léger d'attaque, cage d'arceaux, mitrailleuse sur affût, 3 places") } },
    { k: "buggy_mk3", mk: "Mk3", nom: "Humvee", type: $t("Humvee blindé"), prop: "buggy_mk3",
      stats: { hp: 240, armour: 4, speed: 10, cost: 95, build: 40, gun: { fwd: 0.78, h: 2.48, barrel: 1.36 }, bbox: [4.959, 2.595, 2.656],
               info: $t("Humvee blindé, mitrailleuse lourde M2 sur affût tournant, 3 places") } },
  ],
  apc: [
    { k: "apc_mk1", mk: "Mk1", nom: "APC Mk1", type: "BTR 8x8", prop: "apc_mk1",
      stats: { hp: 440, armour: 6, speed: 8.5, cost: 130, build: 50, bbox: [7.1, 2.4, 2.9],
               turret: { prop: P("apc_mk1_tourelle"), x: .4, y: 1.8, traverse: 2.5 }, gun: { fwd: .4, h: 2.22, barrel: 2.6 },
               info: $t("8x8 à coque en bateau, portes latérales, tourelle conique, emporte 6") } },
    { k: "apc_mk2", mk: "Mk2", nom: "APC Mk2", type: $t("MRAP 6x6 anti-mines"), prop: "apc_mk2",
      stats: { hp: 560, armour: 9, speed: 7, cost: 160, build: 55, bbox: [7.4, 3.3, 3.0], weapon: "vMg", turret: null, pintle: true,
               gun: { fwd: -.6, h: 3.15, barrel: .9 }, info: $t("MRAP 6x6, coque en V, vitres blindées, tourelleau mitrailleuse, emporte 6") } },
    { k: "apc_mk3", mk: "Mk3", nom: "APC Mk3", type: $t("VBTT 8x8 canon de 25 mm"), prop: "apc_mk3",
      stats: { hp: 540, armour: 8, speed: 7.5, cost: 190, build: 60, bbox: [7.8, 2.9, 3.0],
               turret: { prop: P("apc_mk3_tourelle"), x: .6, y: 1.91, traverse: 2.8 }, gun: { fwd: .6, h: 2.39, barrel: 3.6 },
               info: $t("8x8 blindé, tourelle téléopérée 25 mm, grilles anti-roquettes, emporte 6") } },
    { k: "maxxpro", mk: "MaxxPro", nom: "MRAP MaxxPro", type: $t("MRAP 4x4 M1224, tourelleau M2"), prop: "maxxpro",
      stats: { hp: 480, armour: 7, speed: 8.5, cost: 130, build: 48, weapon: "vMg", gunPart: null,
               turret: { prop: P("maxxpro_tourelle"), x: -.95, y: 2.72, traverse: 2.5 }, gun: { fwd: -.95, h: 3.38, barrel: 1.7 },
               info: $t("MRAP 4x4 à capsule blindée et coque en V, tourelleau mitrailleuse lourde M2, emporte 6") } },
    { k: "cougar", mk: "Cougar", nom: "MRAP Cougar", type: $t("MRAP 6x6, tourelleau M2"), prop: "cougar",
      stats: { hp: 560, armour: 8, speed: 7.5, cost: 150, build: 55, weapon: "vMg", gunPart: null,
               turret: { prop: P("cougar_tourelle"), x: -1.1, y: 2.72, traverse: 2.5 }, gun: { fwd: -1.1, h: 3.38, barrel: 1.7 },
               info: $t("MRAP 6x6 monocoque à coque en V, pare-brise incliné, tourelleau M2, emporte 10") } },
    { k: "bradley", mk: "M2A3", nom: "Bradley M2A3", type: $t("Blindé d'infanterie, 25 mm + missiles TOW"), prop: "bradley",
      stats: { hp: 680, armour: 9, speed: 7, cost: 210, build: 70, weapon2: "vPintleAt", gunPart: null,
               seats: ["driver", "gunner", "commander", "passenger", "passenger", "passenger"],
               turret: { prop: P("bradley_tourelle"), x: .2, y: 2.0, traverse: 2.2 }, gun: { fwd: .2, h: 2.35, barrel: 3.55 }, gun2: { fwd: .2, along: .5, side: 1.3, h: 2.61 },
               info: $t("véhicule de combat d'infanterie chenillé, canon de 25 mm, missiles antichars TOW, emporte 6") } },
  ],
  truck: [
    { k: "camion_mk1", mk: "Mk1", nom: $t("Camion Mk1"), type: $t("6x6 cabine ouverte"), prop: "camion_mk1",
      stats: { hp: 320, armour: 3, speed: 8.5, cost: 85, build: 38, bbox: [7.6, 2.9, 2.4], info: $t("6x6 cabine ouverte bâchée, emporte 7, sans arme") } },
    { k: "camion_mk2", mk: "Mk2", nom: $t("Camion Mk2"), type: $t("6x6 à long capot"), prop: "camion_mk2",
      stats: { hp: 360, armour: 4, speed: 8, cost: 100, build: 40, bbox: [7.7, 3.0, 2.5], info: $t("6x6 à long capot, plateau bâché, emporte 7, sans arme") } },
    { k: "camion_mk3", mk: "Mk3", nom: $t("Camion Mk3"), type: $t("6x6 cabine blindée"), prop: "camion_mk3",
      stats: { hp: 420, armour: 5, speed: 7.5, cost: 120, build: 45, bbox: [7.6, 3.1, 2.6], info: $t("6x6 cabine blindée, trappe de tir, emporte 7, sans arme") } },
  ],
  tank: [
    { k: "char_mk1", mk: "Mk1", nom: $t("Char Mk1"), type: $t("Char léger de reconnaissance"), prop: "char_mk1",
      stats: { hp: 520, armour: 8, speed: 7.5, cost: 150, build: 50,
               turret: { prop: P("char_mk1_tourelle"), x: .2, y: 1.33, traverse: 1.6 }, gun: { fwd: .2, h: 1.73, barrel: 3.3 }, gun2: { fwd: .2, along: .6, side: -.35, h: 2.25 },
               info: $t("char léger rapide, canon court, mitrailleuse de coupole") } },
    { k: "char_mk2", mk: "Mk2", nom: $t("Char Mk2"), type: $t("Char de combat moderne"), prop: "char_mk2",
      stats: { hp: 900, armour: 14, speed: 5.2, cost: 240, build: 80,
               turret: { prop: P("char_mk2_tourelle"), x: -.3, y: 1.4, traverse: 1.3 }, gun: { fwd: -.3, h: 1.86, barrel: 5.8 }, gun2: { fwd: -.3, along: 1.1, side: .62, h: 2.42 },
               info: $t("tourelle en flèche, jupes latérales, mitrailleuse téléopérée") } },
    { k: "char_mk3", mk: "Mk3", nom: $t("Char Mk3"), type: $t("Char lourd d'assaut"), prop: "char_mk3",
      stats: { hp: 1150, armour: 18, speed: 4.2, cost: 300, build: 95,
               turret: { prop: P("char_mk3_tourelle"), x: -.2, y: 1.55, traverse: 1.0 }, gun: { fwd: -.2, h: 2.05, barrel: 6.55 }, gun2: { fwd: -.2, along: .95, side: -.7, h: 2.8 },
               info: $t("char lourd, blindage réactif, grilles anti-roquettes, 2 mitrailleuses") } },
    { k: "sherman_m4", mk: "M4", nom: "Sherman M4", type: $t("Char moyen de 1944, canon de 75 mm"), prop: "sherman_m4",
      stats: { hp: 750, armour: 11, speed: 6.5, cost: 190, build: 65, gunPart: null,
               turret: { prop: P("sherman_m4_tourelle"), x: .15, y: 1.84, traverse: 1.4 }, gun: { fwd: .15, h: 2.23, barrel: 3.6 }, gun2: { fwd: .15, along: .5, side: -.4, h: 3.06 },
               info: $t("char moyen M4 Sherman, canon de 75 mm, mitrailleuse lourde .50 sur la tourelle") } },
  ],
};


// --- nouvelles versions (1.5.0)
const T = (id, x, y, traverse) => ({ prop: P(id), x, y, traverse });
Object.assign(VARIANTES, {
  bike: [
    { k: "moto_mk1", mk: "Mk1", nom: $t("Moto tout-terrain"), type: $t("Moto d'éclaireur légère"), prop: "moto_mk1",
      stats: { hp: 80, armour: 0, speed: 14, cost: 25, build: 15, info: $t("moto tout-terrain, 2 places, non armée") } },
    { k: "moto_mk2", mk: "Mk2", nom: $t("Side-car armé"), type: $t("Side-car, mitrailleuse"), prop: "moto_mk2",
      stats: { hp: 110, armour: 1, speed: 11.5, cost: 45, build: 22, weapon: "vMg", pintle: true, seats: ["driver", "gunner"], gun: { fwd: .45, h: 1.25, barrel: .8 },
               info: $t("moto à side-car, mitrailleuse sur le panier, 2 places") } },
    { k: "moto_mk3", mk: "Mk3", nom: $t("Quad de patrouille"), type: $t("Quad blindé, mitrailleuse"), prop: "moto_mk3",
      stats: { hp: 150, armour: 2, speed: 12, cost: 60, build: 25, weapon: "vMg", pintle: true, seats: ["driver", "gunner"], gun: { fwd: .25, h: 1.35, barrel: .75 },
               info: $t("quad blindé, mitrailleuse sur pivot, 2 places") } },
  ],
  spg: [
    { k: "obusier_mk1", mk: "Mk1", nom: $t("Obusier sur camion"), type: $t("Canon de 155 mm sur 6x6"), prop: "obusier_mk1",
      stats: { hp: 320, armour: 3, speed: 8, turn: 1.2, pivot: false, cost: 150, build: 55, gunPart: null, turret: T("obusier_mk1_tourelle", -1.3, 1.25, .9),
               gun: { fwd: -1.3, h: 2.5, barrel: 6.7 }, info: $t("canon de 155 mm sur camion 6x6, rapide sur route, se déploie à l'arrêt") } },
    { k: "obusier_mk2", mk: "Mk2", nom: $t("Obusier chenillé"), type: $t("Automoteur à tourelle fermée"), prop: "obusier_mk2",
      stats: { hp: 420, armour: 5, speed: 5, cost: 175, build: 65, gunPart: null, turret: T("obusier_mk2_tourelle", -.7, 1.4, .7),
               gun: { fwd: -.7, h: 2.15, barrel: 7.6 }, info: $t("obusier chenillé à tourelle fermée, équipage protégé") } },
    { k: "obusier_mk3", mk: "Mk3", nom: $t("Obusier lourd sur roues"), type: $t("8x8 blindé, tourelle automatisée"), prop: "obusier_mk3",
      stats: { hp: 460, armour: 6, speed: 6.5, turn: 1.1, pivot: false, cost: 210, build: 75, gunPart: null, turret: T("obusier_mk3_tourelle", -1.3, 1.85, .6),
               gun: { fwd: -1.3, h: 2.63, barrel: 9.1 }, info: $t("obusier lourd sur 8x8 blindé, tourelle automatisée, tube long") } },
    { k: "himars", mk: "M142", nom: "M142 HIMARS", type: $t("Lance-roquettes sur 6x6"), prop: "himars",
      stats: { hp: 420, armour: 4, speed: 8, turn: 1.2, pivot: false, cost: 240, build: 75, weapon: "vRockets", minRange: 15, gunPart: null,
               turret: { prop: P("himars_tourelle"), x: -2.0, y: 1.56, traverse: 1.0 }, gun: { fwd: -2.0, h: 3.76, barrel: 2.4 },
               info: $t("lance-roquettes sur camion 6x6 FMTV, 6 roquettes guidées, ne tire pas à moins de 15 m, fragile") } },
  ],
  aaHalftrack: [
    { k: "aa_mk1", mk: "Mk1", nom: $t("Semi-chenillé AA"), type: $t("Bitube de 20 mm"), prop: "aa_mk1",
      stats: { hp: 280, armour: 3, speed: 8, cost: 110, build: 42, gunPart: null, turret: T("aa_mk1_tourelle", -1.3, 1.65, 3.5), gun: { fwd: -1.3, h: 2.33, barrel: 3.4 },
               info: $t("semi-chenillé, bitube de 20 mm à visée optique") } },
    { k: "aa_mk2", mk: "Mk2", nom: $t("Char antiaérien"), type: $t("Bitube de 35 mm avec radar"), prop: "aa_mk2",
      stats: { hp: 420, armour: 7, speed: 5.5, turn: 1.1, pivot: true, cost: 160, build: 60, gunPart: null, turret: T("aa_mk2_tourelle", -.3, 1.42, 3.2), gun: { fwd: -.3, h: 2.1, barrel: 4.0 },
               info: $t("char antiaérien chenillé, bitube de 35 mm, radar de veille tournant") } },
    { k: "aa_mk3", mk: "Mk3", nom: $t("Système canon-missiles"), type: $t("8x8, canons et missiles, radar"), prop: "aa_mk3",
      stats: { hp: 460, armour: 6, speed: 7, cost: 190, build: 70, gunPart: null, turret: T("aa_mk3_tourelle", -1.1, 1.95, 3.0), gun: { fwd: -1.1, h: 2.63, barrel: 3.7 },
               info: $t("système canon-missiles sur 8x8, radar tournant") } },
  ],
  dozer: [
    { k: "bulldozer_mk1", mk: "Mk1", nom: $t("Bulldozer de chantier"), type: $t("Cabine ouverte, ripper"), prop: "bulldozer_mk1",
      stats: { hp: 420, armour: 5, speed: 5.5, cost: 75, build: 35, gun: { fwd: -1.0, h: 2.3, barrel: .7 }, info: $t("bulldozer de chantier, cabine ouverte, ripper arrière") } },
    { k: "bulldozer_mk2", mk: "Mk2", nom: $t("Bulldozer militaire"), type: $t("Cabine fermée, mitrailleuse"), prop: "bulldozer_mk2",
      stats: { hp: 540, armour: 9, speed: 5, cost: 95, build: 42, gun: { fwd: -1.3, h: 2.95, barrel: .7 }, info: $t("bulldozer militaire, cabine fermée, mitrailleuse sur pivot") } },
    { k: "bulldozer_mk3", mk: "Mk3", nom: $t("Engin blindé du génie"), type: $t("Lame, bras de pelle, blindage"), prop: "bulldozer_mk3",
      stats: { hp: 700, armour: 13, speed: 4.5, cost: 130, build: 55, gun: { fwd: -1.2, h: 3.0, barrel: .7 }, info: $t("engin blindé du génie, lame et bras de pelle, mitrailleuse") } },
  ],
  ambulance: [
    { k: "ambulance_mk1", mk: "Mk1", nom: $t("Ambulance 4x4"), type: $t("Cellule sanitaire, gyrophares"), prop: "ambulance_mk1",
      stats: { hp: 200, armour: 2, speed: 10.5, cost: 45, build: 24, litters: 3, info: $t("ambulance 4x4 légère et rapide, 3 civières") } },
    { k: "ambulance_mk2", mk: "Mk2", nom: $t("Ambulance blindée 6x6"), type: $t("Cabine blindée, cellule climatisée"), prop: "ambulance_mk2",
      stats: { hp: 320, armour: 6, speed: 8.5, cost: 75, build: 34, litters: 4, info: $t("ambulance blindée 6x6, 4 civières") } },
    { k: "ambulance_mk3", mk: "Mk3", nom: $t("Ambulance chenillée"), type: $t("Blindée, surélévation sanitaire"), prop: "ambulance_mk3",
      stats: { hp: 420, armour: 9, speed: 6.5, pivot: true, cost: 95, build: 42, litters: 5, info: $t("ambulance chenillée blindée, 5 civières") } },
  ],
  hoverSled: [
    { k: "traineau_mk1", mk: "Mk1", nom: $t("Aéroglisseur d'éclaireur"), type: $t("Une hélice, mitrailleuse"), prop: "traineau_mk1",
      stats: { hp: 100, armour: 1, speed: 14, cost: 50, build: 22, gun: { fwd: .4, h: 1.58, barrel: .7 }, info: $t("aéroglisseur léger à une hélice, MG sur pivot") } },
    { k: "traineau_mk2", mk: "Mk2", nom: $t("Aéroglisseur d'assaut"), type: $t("Deux hélices, cabine"), prop: "traineau_mk2",
      stats: { hp: 160, armour: 2, speed: 12.5, cost: 70, build: 28, gun: { fwd: -.6, h: 2.33, barrel: .8 }, info: $t("aéroglisseur d'assaut, deux hélices, cabine fermée") } },
    { k: "traineau_mk3", mk: "Mk3", nom: $t("Aéroglisseur blindé"), type: $t("Coque blindée, tourelleau"), prop: "traineau_mk3",
      stats: { hp: 240, armour: 4, speed: 11, cost: 95, build: 36, gun: { fwd: -.2, h: 2.73, barrel: .9 }, info: $t("aéroglisseur blindé, tourelleau mitrailleuse") } },
  ],
  snowCrawler: [
    { k: "neige_mk1", mk: "Mk1", nom: $t("Chenillette légère"), type: $t("Cabine arrondie, plateau bâché"), prop: null, sections: ["neige_mk1", "neige_mk1_arriere"],
      stats: { hp: 300, armour: 3, speed: 7.5, cost: 70, build: 34, gun: { fwd: 2.2, h: 2.31, barrel: .6 }, info: $t("petite chenillette articulée, remorque plateau à arceaux") } },
    { k: "neige_mk2", mk: "Mk2", nom: $t("Chenillette de transport"), type: $t("Deux cabines vitrées"), prop: null, sections: ["neige_mk2", "neige_mk2_arriere"],
      stats: { hp: 380, armour: 4, speed: 6.5, cost: 85, build: 40, gun: { fwd: 3.2, h: 2.66, barrel: .7 }, info: $t("chenillette articulée de transport, deux cabines chauffées") } },
    { k: "neige_mk3", mk: "Mk3", nom: $t("Chenillette blindée"), type: $t("Coque en V, tourelleau"), prop: null, sections: ["neige_mk3", "neige_mk3_arriere"],
      stats: { hp: 520, armour: 8, speed: 5.8, cost: 120, build: 50, gun: { fwd: 1.6, h: 2.79, barrel: .95 }, info: $t("chenillette articulée blindée, coque en V, tourelleau") } },
  ],
  walker: [
    { k: "marcheur_mk1", mk: "Mk1", nom: $t("Marcheur éclaireur"), type: $t("Léger, canon rotatif + roquettes"), prop: null,
      stats: { hp: 420, armour: 6, speed: 5, cost: 140, build: 50, turret: T("marcheur_mk1_torse", 0, 3.0, 2.6), legs: { prop: P("marcheur_mk1_jambe"), hip: 3.2, spread: 1.25 },
               gun: { fwd: 0, h: 3.81, barrel: 2.2 }, bbox: [3.84, 6.0, 3.58], info: $t("marcheur léger et rapide, canon rotatif et roquettes") } },
    { k: "marcheur_mk2", mk: "Mk2", nom: $t("Marcheur d'assaut"), type: $t("Jupes latérales, tibias blindés"), prop: null,
      stats: { hp: 560, armour: 9, speed: 4, cost: 180, build: 62, turret: T("marcheur_mk2_torse", 0, 3.3, 2.2), legs: { prop: P("marcheur_mk2_jambe"), hip: 3.5, spread: 1.45 },
               gun: { fwd: 0, h: 4.18, barrel: 2.4 }, bbox: [4.12, 6.45, 4.12], info: $t("marcheur d'assaut blindé, canon rotatif et roquettes") } },
    { k: "marcheur_mk3", mk: "Mk3", nom: $t("Marcheur lourd"), type: $t("Canon + roquettes, tourelleau"), prop: null,
      stats: { hp: 760, armour: 12, speed: 3.3, cost: 230, build: 80, weapon: "vCannon", weapon2: "vRockets", turret: T("marcheur_mk3_torse", 0, 3.6, 1.6),
               legs: { prop: P("marcheur_mk3_jambe"), hip: 3.8, spread: 1.65 }, gun: { fwd: 0, h: 4.55, barrel: 3.6 }, bbox: [5.56, 6.9, 4.52], info: $t("marcheur lourd, canon et roquettes, gros blindage") } },
  ],
  bastionWalker: [
    { k: "bastion_mk1", mk: "Mk1", nom: $t("Bastion bitube"), type: $t("Deux canons courts"), prop: null,
      stats: { hp: 1400, armour: 15, speed: 4.4, cost: 300, build: 95, turret: T("bastion_mk1_tourelle", .4, 7.62, 1.4), gun: { fwd: .4, h: 8.5, barrel: 8.0 }, info: $t("Bastion à tourelle bitube") } },
    { k: "bastion_mk2", mk: "Mk2", nom: $t("Bastion de siège"), type: $t("Canon long"), prop: null,
      stats: { hp: 1550, armour: 16, speed: 4.2, cost: 330, build: 100, turret: T("bastion_mk2_tourelle", .4, 7.62, 1.3), gun: { fwd: .4, h: 8.5, barrel: 9.9 }, info: $t("Bastion à canon de siège long") } },
    { k: "bastion_mk3", mk: "Mk3", nom: $t("Bastion lourd"), type: $t("Canon long + missiles"), prop: null,
      stats: { hp: 1750, armour: 18, speed: 3.8, cost: 380, build: 115, weapon2: "vRockets", turret: T("bastion_mk3_tourelle", .4, 7.62, 1.1), gun: { fwd: .4, h: 8.5, barrel: 10.8 },
               info: $t("Bastion lourd, canon long et deux nacelles de missiles") } },
  ],
});
// --- véhicule Arch : trois assemblages fixes des pièces de l'éditeur Arch du jeu (le jeu construit le modèle à partir des « slots »)
const ARCH = [
  { k: "arch_mk1", mk: "Mk1", nom: $t("Arch éclaireur"), type: $t("Coque légère, roues, mitrailleuse"), slots: { primary: "vMg", turret: "light", secondary: "none", hull: "light", mobility: "wheels" },
    stats: { hp: 250, armour: 3, speed: 10, turn: 1.8, pivot: false, seats: ["driver", "gunner", "passenger", "passenger"], weapon: "vMg", weapon2: null, k: .767, deck: .728, top: 1.728,
             turret: { prop: "archTurretLight", x: -.1, y: 1.728, traverse: 2.6 }, gun: { fwd: -.1, h: 2.278, barrel: 1.875 }, tank: 120, burn: .014, cost: 105, build: 40, wreck: "debrisBuggyWreck", bbox: [4.6, 2.51, 2.4] } },
  { k: "arch_mk2", mk: "Mk2", nom: $t("Arch d'appui"), type: $t("Coque moyenne, sustentation, roquettes"), slots: { primary: "vRockets", turret: "light", secondary: "vMg", hull: "medium", mobility: "hover" },
    stats: { hp: 450, armour: 6, speed: 10.8, turn: 2.02, pivot: true, crossesWater: true, drive: "hover", hover: .3, seats: ["driver", "gunner", "commander", "passenger", "passenger", "passenger"],
             weapon: "vRockets", weapon2: "vMg", k: 1, deck: .6, top: 1.8, turret: { prop: "archTurretLight", x: 0, y: 1.8, traverse: 2.6 }, gun: { fwd: 0, h: 2.55, barrel: 1.79 },
             tank: 160, burn: .028, cost: 225, build: 50, wreck: "debrisApcHulk", bbox: [6, 2.58, 3] } },
  { k: "arch_mk3", mk: "Mk3", nom: $t("Arch lourd"), type: $t("Coque lourde, chenilles, canon"), slots: { primary: "vCannon", turret: "heavy", secondary: "vPintleAt", hull: "heavy", mobility: "tracks" },
    stats: { hp: 780, armour: 15, speed: 4.88, turn: 1.01, pivot: true, seats: ["driver", "gunner", "commander", "passenger", "passenger"], weapon: "vCannon", weapon2: "vPintleAt", k: 1.167, deck: .992, top: 2.392,
             turret: { prop: "archTurretHeavy", x: -.3, y: 2.392, traverse: 1.2 }, gun: { fwd: -.3, h: 3.217, barrel: 4.84 }, tank: 200, burn: .034, cost: 365, build: 60, wreck: "debrisTankHulk", bbox: [7, 3.49, 3.5] } },
];

// --- construction d'un modèle à partir d'une recette JSON, avec dimensions réelles (bbox) et roues qui tournent.
// Le jeu anime les roues d'un modèle quand celui-ci déclare « wheel » (centres, largeur, rayon, textures du pneu et de la jante).
const NFS = ["round", "rTop", "seg", "rings", "open", "center", "uvWhole", "rx", "ry", "rz", "sx", "sy", "sz", "tension", "radial"];
const options = (p) => { const o = {}; for (const k of NFS) if (p[k] != null) o[k] = p[k]; return o; };
const arr = (v, n = 3) => Math.round(v * 10 ** n) / 10 ** n;

function roues(r) {
  const parts = r.parts || [];
  const groupes = new Map();
  for (const p of parts) {
    if (p.op !== "cyl" || p.tile !== "pneu" || Math.abs((p.rx || 0) - Math.PI / 2) > .05 || Math.abs(p.z || 0) < .3) continue;
    const x = p.x || 0, y = p.y || 0, z = p.z || 0;
    let w = p.h;
    for (const q of parts) {
      if ((q.x || 0) !== x || (q.y || 0) !== y || (q.z || 0) !== z) continue;
      if (q.op === "cyl" && q.tile === "jante") w = Math.max(w, q.h);
      if (q.op === "torus" && q.tile === "pneu") w = Math.max(w, q.tube * 2);
    }
    let R = p.r;
    for (const q of parts) if (q.op === "torus" && q.tile === "pneu" && (q.x || 0) === x && (q.y || 0) === y && (q.z || 0) === z) R = Math.max(R, q.r + q.tube);
    const cle = [arr(Math.abs(z)), arr(R), arr(w)].join("|");
    let g = groupes.get(cle);
    if (!g) groupes.set(cle, g = { tiles: ["pneu", "jante"].filter((t) => r.tiles && r.tiles[t]), pts: [], z: Math.abs(z), w, r: R });
    if (!g.pts.some((c) => c[0] === x && c[1] === y)) g.pts.push([x, y]);
  }
  const sortie = [];
  for (const g of groupes.values()) for (let i = 0; i < g.pts.length; i += 8) sortie.push({ ...g, pts: g.pts.slice(i, i + 8) });
  return sortie;
}

function modele(id, r, bbox) {
  const listeRoues = r.wheel ? r.wheel : roues(r);
  return {
    id, name: id, bbox: bbox || undefined,
    build(n) {
      if (r.origin) n.origin = [r.origin[0], r.origin[1]];
      // le jeu refuse un modèle de plus de 16 textures : on ne déclare que celles que le modèle utilise vraiment
      const utiles = new Set(r.parts.map((p) => p.tile).filter((t) => t != null));
      for (const g of listeRoues) for (const t of g.tiles || []) utiles.add(t);
      const tuiles = new Map();
      for (const [nom, t] of Object.entries(r.tiles || {})) {
        if (!utiles.has(nom)) continue;
        tuiles.set(nom, n.tile(nom, (l) => { l.fill(t.color ?? 8421504); for (const [c, ...d] of t.fx || []) l[c](...d); },
          t.mat || t.sway != null ? { mat: t.mat, sway: t.sway } : null));
      }
      const couleurs = new Map();
      const tuileCouleur = (p) => {
        const c = p.color ?? 8421504, cle = c.toString(16) + "|" + (p.mat || "");
        let t = couleurs.get(cle);
        if (!t) { t = n.tile("mod_" + cle.replace("|", "_"), (l) => { l.fill(c); l.mottle(.08); }, p.mat ? { mat: p.mat } : null); couleurs.set(cle, t); }
        return t;
      };
      for (const p of r.parts) {
        const t = p.tile != null ? tuiles.get(p.tile) : tuileCouleur(p), o = options(p), x = p.x || 0, y = p.y || 0, z = p.z || 0;
        switch (p.op) {
          case "box": n.box(t, p.w, p.h, p.d, x, y, z, o); break;
          case "rbox": n.rbox(t, p.w, p.h, p.d, x, y, z, o); break;
          case "cyl": n.cyl(t, p.r, p.h, x, y, z, o); break;
          case "cone": n.cone(t, p.r, p.h, x, y, z, o); break;
          case "sphere": n.sphere(t, p.r, x, y, z, o); break;
          case "torus": n.torus(t, p.r, p.tube, x, y, z, o); break;
          case "pipe": n.pipe(t, p.pts, p.radius, o); break;
          case "lathe": n.lathe(t, p.profile, x, y, z, o); break;
        }
      }
      if (listeRoues.length) { const w = n.wheel || (n.wheel = []); for (const g of listeRoues) w.push(g.belt ? { ...g } : { tiles: g.tiles, pts: g.pts, z: g.z, w: g.w, r: g.r }); }
    },
  };
}

// Taille réelle d'un modèle (même calcul que le jeu) : le jeu met le modèle à l'échelle min(bbox / taille),
// donc avec bbox = taille réelle le modèle garde exactement ses dimensions.
function tourne(p, [x, y, z]) {
  const rx = p.rx || 0, ry = p.ry || 0, rz = p.rz || 0;
  let a = [x, y * Math.cos(rx) - z * Math.sin(rx), y * Math.sin(rx) + z * Math.cos(rx)];
  a = [a[0] * Math.cos(ry) + a[2] * Math.sin(ry), a[1], -a[0] * Math.sin(ry) + a[2] * Math.cos(ry)];
  return [a[0] * Math.cos(rz) - a[1] * Math.sin(rz), a[0] * Math.sin(rz) + a[1] * Math.cos(rz), a[2]];
}
function taille(r) {
  const mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
  const add = (q) => { for (let i = 0; i < 3; i++) { mn[i] = Math.min(mn[i], q[i]); mx[i] = Math.max(mx[i], q[i]); } };
  for (const p of r.parts || []) {
    const sx = p.sx || 1, sy = p.sy || 1, sz = p.sz || 1, c = !!p.center; let lo, hi;
    switch (p.op) {
      case "box": case "rbox": lo = [-p.w / 2, c ? -p.h / 2 : 0, -p.d / 2]; hi = [p.w / 2, c ? p.h / 2 : p.h, p.d / 2]; break;
      case "cyl": case "cone": lo = [-p.r, c ? -p.h / 2 : 0, -p.r]; hi = [p.r, c ? p.h / 2 : p.h, p.r]; break;
      case "sphere": lo = [-p.r, -p.r, -p.r]; hi = [p.r, p.r, p.r]; break;
      case "torus": { const R = p.r + p.tube; lo = [-R, -R, -p.tube]; hi = [R, R, p.tube]; break; }
      case "pipe": for (const q of p.pts) add(q); continue;
      case "lathe": { const R = Math.max(...p.profile.map((q) => q[0])), H = Math.max(...p.profile.map((q) => q[1])); lo = [-R, 0, -R]; hi = [R, H, R]; break; }
      default: continue;
    }
    for (const x of [lo[0] * sx, hi[0] * sx]) for (const y of [lo[1] * sy, hi[1] * sy]) for (const z of [lo[2] * sz, hi[2] * sz]) {
      const q = tourne(p, [x, y, z]); add([q[0] + (p.x || 0), q[1] + (p.y || 0), q[2] + (p.z || 0)]);
    }
  }
  return mx.map((v, i) => Math.round((v - mn[i]) * 1000) / 1000);
}
const TAILLE = {};
for (const [id, r] of Object.entries(RECETTES)) TAILLE[id] = taille(r);
// Modèles détaillés (bibliothèque de formes) : ils remplacent les anciennes recettes des buggys, APC, camions et chars, avec leurs vraies dimensions
const DETAILLES = {};
for (const nom of Object.keys(DETAIL.MODELES)) { try { TAILLE[NS + nom] = DETAIL.taille(nom); DETAILLES[NS + nom] = nom; } catch (err) { console.warn("[véhicules réalistes] modèle détaillé", nom, err); } }
const BASE_DE = {};
for (const [base, liste] of Object.entries(VARIANTES)) for (const v of liste) BASE_DE[P(v.k)] = base;

// --- Humvee : chargement du modèle et remplacement du maillage du Buggy Mk3
function installerHumvee(etat) {
  const HV = { pret: false, attente: new Set(), donnees: null };
  const NOM = "prop:" + HUMVEE_ID;
  const estHumvee = (o) => o && o.isMesh && typeof o.name === "string" && o.name.startsWith(NOM) &&
    (o.name.length === NOM.length || o.name[NOM.length] === ":");
  const b64 = (s, T) => { const bin = atob(s), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return new T(u.buffer); };

  // fabrique les géométries avec les classes du jeu (prises sur le premier maillage rencontré)
  function geometries(m) {
    if (HV.geo) return true;
    const D = HV.donnees;
    if (!D) return false;
    const G = m.geometry.constructor, A = m.geometry.attributes.position.constructor;
    const faire = (p) => {
      const q = b64(p.pos, Int16Array), c = b64(p.col, Uint8Array), pos = new Float32Array(p.n * 3), col = new Float32Array(p.n * 3);
      for (let i = 0; i < p.n * 3; i++) { const k = i % 3; pos[i] = p.lo[k] + (q[i] + 32768) / 65535 * (p.hi[k] - p.lo[k]); col[i] = (c[i] / 255) ** 2.2; }
      const g = new G();
      g.setAttribute("position", new A(pos, 3));
      g.setAttribute("color", new A(col, 3));
      g.setIndex(Array.from(b64(p.idx, p.i32 ? Uint32Array : Uint16Array)));
      g.computeVertexNormals(); g.computeBoundingBox(); g.computeBoundingSphere();
      g.userData.humvee = true;
      return g;
    };
    HV.geo = faire(D.corps); HV.arme = faire(D.arme); HV.roue = faire(D.roue);
    HV.mat = new m.material.constructor({ vertexColors: true, flatShading: true });
    return true;
  }

  function habiller(m) {
    if (m.userData.hv) return;
    if (!HV.pret || !geometries(m)) { HV.attente.add(m); return; }
    const D = HV.donnees, M = m.constructor;
    m.userData.hv = true;
    m.geometry = HV.geo; m.material = HV.mat;
    const roues = D.roues.map(([x, y, z]) => {
      const r = new M(HV.roue, HV.mat); r.position.set(x, y, z); r.castShadow = true; m.add(r); return r;
    });
    const arme = new M(HV.arme, HV.mat);
    arme.position.set(D.pivot[0], 0, D.pivot[2]); arme.castShadow = true; m.add(arme);
    m.userData.hvRoues = roues; m.userData.hvArme = arme;
    etat.humvees = (etat.humvees || 0) + 1;
  }

  // on intercepte l'ajout des objets 3D : tout maillage « prop:…buggy_mk3 » prend le modèle du Humvee
  let Obj = null, add0 = null;
  const ajouter = function (...a) {
    const r = add0.apply(this, a);
    for (let i = 0; i < a.length; i++) if (estHumvee(a[i])) { try { habiller(a[i]); } catch (err) { etat.erreurs.push("humvee : " + (err?.message || err)); } }
    return r;
  };
  (async () => {
    const url = performance.getEntriesByType("resource").map((e) => e.name).find((u) => /\/assets\/three-[^/]*\.js$/.test(u));
    if (!url) throw new Error("module three introuvable");
    const T = await import(url);
    for (const k in T) {
      const c = T[k], p = c && c.prototype;
      if (p && Object.prototype.hasOwnProperty.call(p, "add") && Object.prototype.hasOwnProperty.call(p, "removeFromParent")) { Obj = c; break; }
    }
    if (!Obj) throw new Error("Object3D introuvable");
    add0 = Obj.prototype.add;
    Obj.prototype.add = ajouter;
    const rep = await fetch(new URL("./modeles/humvee.json?v=" + VERSION, import.meta.url));
    HV.donnees = await rep.json();
    HV.pret = true;
    // maillages posés avant la fin du chargement
    for (const m of HV.attente) { HV.attente.delete(m); if (m.parent) habiller(m); }
    const g = window.__game;
    for (const v of (g && (g.vehicleAll || g.vehicles)) || []) v?.body?.traverse?.((o) => { if (estHumvee(o)) habiller(o); });
  })().catch((err) => { etat.erreurs.push("humvee : " + (err?.message || err)); console.warn("[véhicules réalistes] Humvee", err); });

  // roues qui tournent et mitrailleuse qui suit la visée
  const suivi = new WeakMap();
  let raf = 0;
  const anim = () => {
    raf = requestAnimationFrame(anim);
    const g = window.__game, liste = g && (g.vehicleAll || g.vehicles);
    if (!liste || !HV.pret) return;
    for (const v of liste) {
      if (!v || v.kind !== HUMVEE_ID || v.dead || !v.body) continue;
      let m = v._hvM;
      if (!m || m.parent?.parent !== v.body) {
        m = null;
        v.body.traverse((o) => { if (!m && o.userData?.hv) m = o; });
        v._hvM = m;
        if (!m) continue;
      }
      const s = suivi.get(v) || { x: v.pos.x, z: v.pos.z };
      const dx = v.pos.x - s.x, dz = v.pos.z - s.z;
      s.x = v.pos.x; s.z = v.pos.z; suivi.set(v, s);
      let d = Math.hypot(dx, dz);
      if (d > 3) d = 0;
      if (d > 0) {
        if (dx * Math.sin(v.yaw) + dz * Math.cos(v.yaw) < 0) d = -d;
        const a = d / HV.donnees.rayon;
        for (const r of m.userData.hvRoues) r.rotation.z -= a;
      }
      const ar = m.userData.hvArme;
      if (ar) ar.rotation.y = v.turretYaw || 0;
    }
  };
  raf = requestAnimationFrame(anim);

  return () => {
    cancelAnimationFrame(raf);
    if (Obj && Obj.prototype.add === ajouter) Obj.prototype.add = add0;
  };
}


// --- antennes radar qui tournent (AA Mk2 et Mk3) : une pièce ajoutée sur la tourelle, que l'on fait tourner à chaque image
function installerRadars(etat) {
  const NOMS = Object.keys(RADARS).map((k) => ["prop:" + NS + k, RADARS[k]]);
  const geos = new Map();
  let mat = null, raf = 0, prec = performance.now();
  function geometrie(m, def) {
    if (geos.has(def)) return geos.get(def);
    const G = m.geometry.constructor, A = m.geometry.attributes.position.constructor, pos = [], nor = [], col = [];
    const faces = [[0, 1, [1, 0, 0]], [0, -1, [-1, 0, 0]], [1, 1, [0, 1, 0]], [1, -1, [0, -1, 0]], [2, 1, [0, 0, 1]], [2, -1, [0, 0, -1]]];
    for (const [w, h, d, x, y, z, c] of def.boites) {
      const demi = [w / 2, h / 2, d / 2], centre = [x, y + h / 2, z], rgb = [(c >> 16 & 255) / 255, (c >> 8 & 255) / 255, (c & 255) / 255].map((v) => v ** 2.2);
      for (const [ax, sg, n] of faces) {
        const u = (ax + 1) % 3, v = (ax + 2) % 3, coin = (a, b) => { const p = [0, 0, 0]; p[ax] = sg * demi[ax]; p[u] = a * demi[u]; p[v] = b * demi[v]; return p.map((q, i) => q + centre[i]); };
        const q = sg > 0 ? [coin(-1, -1), coin(1, -1), coin(1, 1), coin(-1, -1), coin(1, 1), coin(-1, 1)] : [coin(-1, -1), coin(1, 1), coin(1, -1), coin(-1, -1), coin(-1, 1), coin(1, 1)];
        for (const p of q) { pos.push(...p); nor.push(...n); col.push(...rgb); }
      }
    }
    const g = new G(); g.setAttribute("position", new A(new Float32Array(pos), 3)); g.setAttribute("normal", new A(new Float32Array(nor), 3)); g.setAttribute("color", new A(new Float32Array(col), 3));
    g.computeBoundingBox(); g.computeBoundingSphere(); geos.set(def, g); return g;
  }
  const anim = () => {
    raf = requestAnimationFrame(anim);
    const t = performance.now(), dt = Math.min(.1, (t - prec) / 1000); prec = t;
    const g = window.__game, liste = g && (g.vehicleAll || g.vehicles); if (!liste) return;
    for (const v of liste) {
      if (!v || v.dead || typeof v.kind !== "string" || !v.kind.startsWith(NS + "aa_") || !v.mesh) continue;
      let r = v._vrRadar;
      if (!r || !r.parent || r.parent.parent == null) {
        r = null;
        v.mesh.traverse((o) => {
          if (r || !o.isMesh || typeof o.name !== "string") return;
          const e = NOMS.find(([n]) => o.name === n || o.name.startsWith(n + ":")); if (!e) return;
          const def = e[1];
          if (!mat) mat = new o.material.constructor({ vertexColors: true, flatShading: true });
          r = new o.constructor(geometrie(o, def), mat); r.name = "radar"; r.castShadow = true; r.userData.vitesse = def.vitesse;
          r.position.set(...def.pivot); o.add(r); etat.radars = (etat.radars || 0) + 1;
        });
        v._vrRadar = r; if (!r) continue;
      }
      r.rotation.y += r.userData.vitesse * dt;
    }
  };
  raf = requestAnimationFrame(anim);
  return () => cancelAnimationFrame(raf);
}

export default function setup(api) {
  const etat = window.__vehiculesRealistes = { version: VERSION, recettes: 0, vehicules: 0, erreurs: [], roues: {} };

  // --- modèles 3D
  const mesRecettes = new Map();
  for (const [id, r] of Object.entries(RECETTES)) {
    try { const m = DETAILLES[id] ? DETAIL.recette(DETAILLES[id], r, Object.values(RECETTES), TAILLE[id]) : modele(id, r, TAILLE[id]); mesRecettes.set(id, m); api.registerRecipe(id, m); etat.recettes++; } catch (err) { etat.erreurs.push(String(err?.message || err)); }
  }

  // --- atelier de peinture (camouflages)
  let peintres = null;
  try { peintres = installerAtelier(api, etat, { variantes: VARIANTES, P, noter: (t) => { if (etat.erreurs.length < 40) etat.erreurs.push(t); } }); for (const [id, m] of mesRecettes) etat.atelier.peinture.recettes.set(id, m); } catch (err) { etat.erreurs.push("atelier : " + (err?.message || err)); }

  let finRadars = null;
  try { finRadars = installerRadars(etat); } catch (err) { etat.erreurs.push("radars : " + (err?.message || err)); }
  let finHumvee = null;
  try { finHumvee = installerHumvee(etat); } catch (err) { etat.erreurs.push("humvee : " + (err?.message || err)); }

  for (const [id, r] of Object.entries(RECETTES)) etat.roues[id] = (r.wheel || roues(r)).reduce((a, g) => a + (g.pts ? g.pts.length : 1), 0);

  // --- nouveaux véhicules : copies des véhicules du jeu avec leur modèle et leurs statistiques
  // Certains véhicules du jeu (bulldozer, ambulance, traîneau, chenillette, Arch…) sont ajoutés à la table plus tard,
  // quand leur module se charge : on ajoute leurs versions dès qu'ils apparaissent.
  const construire = (table, bases) => {
  const ajout = {}, manquants = [];
  for (const [base, liste] of Object.entries(VARIANTES)) {
    if (!bases.includes(base)) continue;
    const b = table[base];
    if (!b) { manquants.push(base); continue; }
    for (const v of liste) {
      const d = JSON.parse(JSON.stringify(b));
      Object.assign(d, v.stats, { name: v.nom });
      if (v.prop) { d.prop = P(v.prop); d.bbox = TAILLE[P(v.prop)]; } else { d.prop = null; if (!v.stats.bbox && b.bbox) d.bbox = b.bbox.slice(); }
      if (v.sections && d.sections) {           // véhicule articulé : modèle avant et arrière
        d.sections.front = { ...d.sections.front, prop: P(v.sections[0]), bbox: TAILLE[P(v.sections[0])] };
        d.sections.rear = { ...d.sections.rear, prop: P(v.sections[1]), bbox: TAILLE[P(v.sections[1])] };
      }
      if (v.stats.turret === null) d.turret = null;
      if (v.stats.gunPart === null) delete d.gunPart;   // le tube fait partie de notre tourelle
      delete d.compose;
      ajout[P(v.k)] = d;
    }
  }
  // véhicule Arch : assemblages fixes, construits par le jeu à partir des pièces de l'éditeur
  {
    const b = bases.includes("arch") ? table.arch : null;
    if (bases.includes("arch") && !b) manquants.push("arch");
    else if (b) for (const a of ARCH) {
      const d = JSON.parse(JSON.stringify(b)), s = a.stats;
      Object.assign(d, s, { name: a.nom, arch: true, prop: null, noPool: false, model: "AV-" + a.mk.toUpperCase(),
        turret: { ...s.turret, arch: { ...a.slots } }, archParts: { k: s.k, deck: s.deck, top: s.top, slots: { ...a.slots } },
        info: a.type + $t(" (assemblage Arch fixe, construit au Motor Pool)") });
      if (a.slots.mobility !== "hover") { delete d.drive; delete d.hover; delete d.crossesWater; }
      for (const x of ["k", "deck", "top", "compose"]) delete d[x];
      ajout[P(a.k)] = d;
    }
  }
  return { ajout, manquants };
  };
  const REGLAGES_TARDIFS = ["gun2", "minRange", "utility", "litters", "drive", "crossesWater", "hover", "heated", "sections", "arch", "model", "dps", "archParts", "noPool"];
  const ajouter = (bases) => {
    const { ajout, manquants } = construire(api.getTable("VEHICLES") || {}, bases);
    if (Object.keys(ajout).length) {
      // Le jeu signale un « problème » pour chaque réglage qu'il ne connaît pas encore au chargement (civières, survol,
      // remorque, seconde arme…), alors que ses modules ou ce mod s'en servent ensuite : on les pose sur la fiche une fois créée.
      const plus = {};
      for (const [id, d] of Object.entries(ajout)) for (const c of REGLAGES_TARDIFS) if (c in d) { (plus[id] ||= {})[c] = d[c]; delete d[c]; }
      try {
        etat.vehicules += api.patchTable({ table: "VEHICLES", add: ajout }).added;
        const table = api.getTable("VEHICLES");
        for (const [id, p] of Object.entries(plus)) { if (table?.[id]) Object.assign(table[id], p); else etat.erreurs.push("fiche absente : " + id); }
      } catch (err) { etat.erreurs.push(String(err?.message || err)); }
    }
    return manquants;
  };
  let attente = ajouter([...Object.keys(VARIANTES), "arch"]), essais = 0;
  const minuterieBases = setInterval(() => {
    if (!attente.length || ++essais > 600) {
      clearInterval(minuterieBases);
      for (const base of attente) etat.erreurs.push("véhicule de base introuvable : " + base);
      if (etat.erreurs.length) console.warn("[véhicules réalistes]", etat.erreurs);
      return;
    }
    try { attente = ajouter(attente); } catch (err) { etat.erreurs.push("ajout différé : " + (err?.message || err)); attente = []; }
  }, 1000);
  etat.enAttente = () => attente.slice();


  // --- véhicules déjà posés (sauvegardes) : ils gardent l'ancienne taille 2 x 2 x 2, on les remet à la bonne taille

  // --- mitrailleuse : le jeu fait partir tous les tirs d'un véhicule de la bouche du canon.
  // Pour les véhicules qui ont « gun2 », le tir de l'arme secondaire part de la mitrailleuse du modèle.
  const descMuzzle = (o) => { for (let q = Object.getPrototypeOf(o); q; q = Object.getPrototypeOf(q)) { const d = Object.getOwnPropertyDescriptor(q, "muzzle"); if (d && d.get) return d.get; } return null; };
  const mitrailleuse = (v) => {
    if (v._vrMg || !v.def || !v.def.gun2) return;
    const get = descMuzzle(v), fire = v.fire;
    if (!get || typeof fire !== "function") return;
    v._vrMg = true;
    v.fire = function (t, w, sec) { this._vrSec = !!sec; try { return fire.call(this, t, w, sec); } finally { this._vrSec = false; } };
    Object.defineProperty(v, "muzzle", { configurable: true, get() {
      const m = get.call(this), g2 = this.def && this.def.gun2;
      if (!this._vrSec || !g2 || !m) return m;
      const n = this.yaw + (this.turretYaw || 0);
      m.x = this.pos.x + Math.sin(this.yaw) * g2.fwd + Math.sin(n) * g2.along - Math.cos(n) * g2.side;
      m.z = this.pos.z + Math.cos(this.yaw) * g2.fwd + Math.cos(n) * g2.along + Math.sin(n) * g2.side;
      m.y = g2.h + (this.gy || 0);
      return m;
    } });
  };
  // --- portée minimale (HIMARS) : le jeu ne connaît que la portée maximale des armes de véhicule.
  // Si la cible est plus près que « minRange », l'arme principale ne tire pas.
  const porteeMin = (v) => {
    if (v._vrMin || !v.def || !v.def.minRange || typeof v.fire !== "function") return;
    v._vrMin = true;
    const fire = v.fire, min = v.def.minRange;
    v.fire = function (t, w, sec) {
      const c = this.target;
      if (!sec && c && c.pos && Math.hypot(c.pos.x - this.pos.x, c.pos.z - this.pos.z) < min) return;
      return fire.call(this, t, w, sec);
    };
  };
  const reparer = () => {
    const g = window.__game;
    const liste = g && (g.vehicleAll || g.vehicles);
    if (!liste) return;
    for (const v of liste) {
      if (!v || typeof v.kind !== "string" || !v.kind.startsWith(NS) || v.dead) continue;
      try { mitrailleuse(v); } catch (err) { etat.erreurs.push("mitrailleuse : " + (err?.message || err)); }
      try { porteeMin(v); } catch (err) { etat.erreurs.push("portée minimale : " + (err?.message || err)); }
      const bon = TAILLE[v.prop];
      if (!bon || (v.bbox && v.bbox[0] === bon[0] && v.bbox[2] === bon[2])) continue;
      const avant = Math.max(v.len || 2, v.width || 2);
      v.bbox = bon.slice(); v.len = bon[0]; v.width = bon[2]; v.r = v.width / 2 + .35;
      try { v.buildBody(); } catch (err) { etat.erreurs.push("reconstruction : " + (err?.message || err)); }
      if (v.ring) v.ring.scale.setScalar(Math.max(v.len, v.width) / avant);
      etat.repares = (etat.repares || 0) + 1;
    }
  };
  const minuterie = setInterval(() => { try { reparer(); } catch (err) { console.warn("[véhicules réalistes]", err); } }, 1500);

  // --- menu du Motor Pool : on cache les tuiles des versions et on ajoute la ligne « VERSION »
  const style = document.createElement("style");
  style.id = "vehicules-realistes-style";
  style.textContent = `
    .vb [data-vb-tile^="${NS}"]:not([data-vb-tile^="${NS}arch_"]){display:none!important}
    .vb [data-vb-tile].vr-base{outline:2px solid #e4b21e;outline-offset:-2px}
    .vr-row{display:flex;gap:8px;margin:0 0 10px 0;flex-wrap:wrap}
    .vr-row__t{width:100%;font:600 11px 'Barlow Condensed','Arial Narrow',sans-serif;letter-spacing:1.5px;color:#9a9a8a}
    .vr-btn{flex:1 1 0;min-width:92px;text-align:left;cursor:pointer;background:#23282c;border:1px solid #3a3f44;color:#e6e2cf;
            padding:6px 8px;font:13px 'Barlow Condensed','Arial Narrow',sans-serif;line-height:1.15}
    .vr-btn b{display:block;font-size:17px;color:#e4b21e}
    .vr-btn.is-std b{color:#e6e2cf}
    .vr-btn i{display:block;font-style:normal;opacity:.7;font-size:11.5px}
    .vr-btn:hover{border-color:#8a7a3a}
    .vr-btn.is-on{background:#2a2a1c;border:2px solid #e4b21e;padding:5px 7px}`;
  document.head.appendChild(style);

  const g0 = () => window.__game;
  const tuile = (vb, k) => vb.querySelector(`[data-vb-tile="${CSS.escape(k)}"]`);
  const choisir = (vb, k) => {
    const t = tuile(vb, k);
    if (!t) return false;
    t.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, cancelable: true, button: 0, pointerType: "mouse" }));
    return true;
  };
  const prix = (k) => { const d = (api.getTable("VEHICLES") || {})[k]; return d ? d.cost : "?"; };

  const cacheLignes = new Map();
  function ligne(vb) {
    peintres?.onglet(vb);
    const sel = vb.querySelector("[data-vb-tile].is-sel")?.dataset.vbTile || null;
    const base = sel ? (BASE_DE[sel] || (VARIANTES[sel] ? sel : null)) : null;
    vb.querySelectorAll("[data-vb-tile].vr-base").forEach((t) => { if (t.dataset.vbTile !== base || !BASE_DE[sel]) t.classList.remove("vr-base"); });
    const detail = vb.querySelector("[data-vb-detail]");
    if (!detail) return;
    let row = detail.querySelector(".vr-row");
    if (!base) { row?.remove(); return; }
    if (BASE_DE[sel]) tuile(vb, base)?.classList.add("vr-base");
    const sig = base + "|" + sel;
    if (row && row.dataset.sig === sig && detail.firstElementChild === row) return;
    row?.remove();
    // on réutilise la ligne déjà construite (le jeu redessine souvent ce panneau)
    if (!cacheLignes.has(sig)) {
      const r = document.createElement("div");
      r.className = "vr-row"; r.dataset.sig = sig;
      const opts = [{ k: base, mk: "Standard", type: $t("modèle du jeu"), std: true }, ...VARIANTES[base].map((v) => ({ k: P(v.k), mk: v.mk, type: v.type }))];
      r.innerHTML = `<div class="vr-row__t">VERSION</div>` + opts.map((o) =>
        `<button type="button" class="vr-btn${o.std ? " is-std" : ""}${o.k === sel ? " is-on" : ""}" data-vr-k="${o.k}"><b>${o.mk}</b>${prix(o.k)}${$t(" ravit.")}<i>${o.type}</i></button>`).join("");
      cacheLignes.set(sig, r);
    }
    detail.prepend(cacheLignes.get(sig));
  }

  // clic sur une version : on sélectionne sa tuile (cachée) comme si le joueur avait cliqué dessus
  const clic = (e) => {
    const b = e.target.closest?.("[data-vr-k]");
    if (!b) return;
    const vb = b.closest(".vb");
    e.stopImmediatePropagation(); e.preventDefault();
    if (vb && choisir(vb, b.dataset.vrK)) setTimeout(() => ligne(vb), 0);
  };
  window.addEventListener("pointerdown", clic, true);

  // dès que le jeu redessine le menu, on remet la ligne tout de suite (avant l'affichage) : plus de sautillement
  let vbObs = null, vbVu = null;
  const surveiller = () => {
    const vb = document.querySelector(".vb");
    if (vb !== vbVu) {
      vbObs?.disconnect(); vbObs = null; vbVu = vb;
      if (vb) {
        vbObs = new MutationObserver(() => { try { ligne(vb); } catch (err) { console.warn("[véhicules réalistes] menu", err); } });
        vbObs.observe(vb, { childList: true, subtree: true });
      }
    }
    if (vb) try { ligne(vb); } catch (err) { console.warn("[véhicules réalistes] menu", err); }
  };
  const boucle = setInterval(surveiller, 250);

  return () => {
    peintres?.retirer();
    finHumvee?.();
    finRadars?.();
    clearInterval(boucle);
    vbObs?.disconnect();
    clearInterval(minuterie);
    clearInterval(minuterieBases);
    window.removeEventListener("pointerdown", clic, true);
    style.remove();
    document.querySelectorAll(".vr-row").forEach((r) => r.remove());
    delete window.__vehiculesRealistes;
  };
}
