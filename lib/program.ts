export type ExerciseId =
  | "elevation" | "alphabet" | "pompe" | "cercles"
  | "eversion" | "pointes" | "chiffon" | "dorsale"
  | "mur" | "libre" | "yeux" | "marche";

export type Phase = 1 | 2 | 3;

type Mode =
  | { kind: "reps"; reps: number; sets: number }
  | { kind: "time"; seconds: number }
  | { kind: "hold"; reps: number };

export type Exercise = {
  id: ExerciseId;
  phase: Phase;
  name: string;
  why: string;
  steps: string[];
  dose: string;
  /** Seconds for one full movement: the animation runs at exactly this tempo. */
  cycle: number;
  mode: Mode;
  /** One short sentence spoken aloud when the exercise is announced. */
  cue: string;
  caution?: string;
  key?: boolean;
};

export const PHASES: Record<Phase, { title: string; when: string; goal: string }> = {
  1: { title: "Désenfler et débloquer", when: "Semaine 1", goal: "Faire partir le gonflement et retrouver du mouvement, en douceur." },
  2: { title: "Renforcer", when: "Après environ une semaine, selon ton kiné", goal: "Réveiller les muscles qui tiennent maintenant ta cheville." },
  3: { title: "Retrouver l’équilibre", when: "Quand ton kiné te le dit", goal: "Réapprendre à ta cheville à réagir vite. C’est la clé pour éviter une nouvelle entorse." },
};

export const EXERCISES: Exercise[] = [
  {
    id: "pompe", phase: 1, name: "La pompe de cheville",
    why: "Le mollet fait pompe : il chasse le gonflement et assouplit la cheville.",
    steps: ["Assieds-toi ou allonge-toi, jambe tendue.", "Ramène les orteils vers toi.", "Puis pointe le pied loin devant."],
    dose: "20 fois, plusieurs fois par jour", cycle: 2, mode: { kind: "reps", reps: 20, sets: 1 },
    cue: "Ramène les orteils vers toi, puis pointe le pied.",
  },
  {
    id: "cercles", phase: 1, name: "Les cercles vers l’extérieur",
    why: "Tu retrouves de la mobilité du côté qui ne tire pas sur le ligament.",
    steps: ["Jambe tendue, talon dans le vide ou sur un coussin.", "Orteils vers toi, ouvre vers l’extérieur, puis descends.", "Remonte par le milieu, sans jamais le dépasser."],
    dose: "10 cercles lents", cycle: 4, mode: { kind: "reps", reps: 10, sets: 1 },
    cue: "Ouvre vers l’extérieur, descends, et remonte par le milieu.",
    caution: "Ne tourne jamais le pied vers l’intérieur pour l’instant. C’est ce mouvement qui a déchiré le ligament.",
  },
  {
    id: "alphabet", phase: 1, name: "L’alphabet avec le pied",
    why: "Écrire dans l’air fait bouger la cheville dans plein de petites directions.",
    steps: ["Jambe tendue, talon posé sur un coussin.", "Dessine chaque lettre avec le gros orteil.", "Fais de petites lettres, du milieu vers l’extérieur."],
    dose: "De A à Z, 2 fois par jour", cycle: 4, mode: { kind: "reps", reps: 26, sets: 1 },
    cue: "Dessine de petites lettres dans l’air avec le gros orteil.",
    caution: "Garde les lettres petites et ne laisse pas le pied partir vers l’intérieur.",
  },
  {
    id: "elevation", phase: 1, name: "La jambe surélevée",
    why: "Le pied plus haut que le cœur, le gonflement redescend tout seul.",
    steps: ["Allonge-toi, la jambe gauche sur des coussins.", "Le pied doit être plus haut que ton cœur.", "Respire, il n’y a rien d’autre à faire."],
    dose: "15 minutes, 3 à 4 fois par jour", cycle: 10, mode: { kind: "time", seconds: 900 },
    cue: "Installe ta jambe sur les coussins, plus haut que ton cœur, et repose-toi.",
  },
  {
    id: "eversion", phase: 2, name: "Ouvrir le pied contre l’élastique",
    why: "Ces muscles sur le côté du mollet remplacent maintenant le ligament rompu. Ce sont eux qui te tiennent.",
    steps: ["Assise, l’élastique autour de l’avant-pied, fixé côté intérieur.", "Pousse le pied vers l’extérieur, le talon ne bouge pas.", "Reviens lentement au milieu, en freinant."],
    dose: "3 séries de 15", cycle: 4, mode: { kind: "reps", reps: 15, sets: 3 },
    cue: "Pousse le pied vers l’extérieur, puis reviens lentement.",
    caution: "Freine le retour et arrête-toi au milieu : l’élastique ne doit pas tirer ton pied vers l’intérieur.",
    key: true,
  },
  {
    id: "pointes", phase: 2, name: "Monter sur la pointe des pieds",
    why: "Un mollet solide te redonne de l’élan pour marcher.",
    steps: ["Debout sur les deux pieds, tiens-toi à un meuble stable.", "Monte sur la pointe, le poids sur les gros orteils.", "Redescends lentement."],
    dose: "15 fois, 2 fois par jour", cycle: 4, mode: { kind: "reps", reps: 15, sets: 1 },
    cue: "Tiens-toi bien. Monte sur la pointe des pieds, puis redescends lentement.",
    caution: "Toujours sur les deux pieds. Un seul pied, ce sera plus tard, quand ton kiné te le dira.",
  },
  {
    id: "chiffon", phase: 2, name: "Ramasser le chiffon",
    why: "Les petits muscles du pied soutiennent la voûte et stabilisent chaque pas.",
    steps: ["Assise, un chiffon ou des billes devant le pied.", "Attrape avec les orteils et soulève un peu.", "Relâche en ouvrant bien les orteils."],
    dose: "10 fois", cycle: 5, mode: { kind: "reps", reps: 10, sets: 1 },
    cue: "Attrape le chiffon avec les orteils, soulève, puis relâche.",
  },
  {
    id: "dorsale", phase: 2, name: "Ramener le pied contre l’élastique",
    why: "Tu renforces le muscle qui relève le pied, pour ne plus accrocher le sol.",
    steps: ["Assise, jambe tendue, l’élastique fixé loin devant toi.", "Passe-le sur le dessus du pied.", "Ramène les orteils vers toi, puis relâche lentement."],
    dose: "2 séries de 15", cycle: 4, mode: { kind: "reps", reps: 15, sets: 2 },
    cue: "Ramène les orteils vers toi, puis relâche lentement.",
  },
  {
    id: "mur", phase: 3, name: "Sur un pied, les doigts au mur",
    why: "Ta cheville réapprend à se corriger toute seule, en sécurité.",
    steps: ["Face au mur, pose le bout des doigts dessus.", "Lève le pied droit et tiens sur le gauche.", "Garde le genou gauche souple."],
    dose: "5 fois, en commençant par 5 secondes", cycle: 7, mode: { kind: "hold", reps: 5 },
    cue: "Le bout des doigts au mur, tiens sur le pied gauche.",
  },
  {
    id: "libre", phase: 3, name: "Sur un pied, sans les mains",
    why: "Sans appui, c’est ta cheville qui fait tout le travail.",
    steps: ["Reste tout près du mur, au cas où.", "Lève le pied droit, bras légèrement ouverts.", "Regarde un point fixe devant toi."],
    dose: "5 fois", cycle: 7, mode: { kind: "hold", reps: 5 },
    cue: "Reste près du mur, et tiens sur le pied gauche sans les mains.",
  },
  {
    id: "yeux", phase: 3, name: "Sur un pied, les yeux fermés",
    why: "Sans la vue, ce sont les capteurs de ta cheville qui prennent le relais.",
    steps: ["Tout près du mur, trouve d’abord ton équilibre.", "Lève le pied droit, puis ferme les yeux.", "Rouvre-les et touche le mur dès que ça vacille."],
    dose: "5 fois", cycle: 7, mode: { kind: "hold", reps: 5 },
    cue: "Trouve ton équilibre près du mur, puis ferme les yeux.",
    caution: "Passe d’abord par l’exercice yeux ouverts, et garde le mur à portée de main.",
  },
  {
    id: "marche", phase: 3, name: "Dérouler le pied",
    why: "Un pas bien déroulé protège ta cheville et fait disparaître la boiterie.",
    steps: ["Pose d’abord le talon.", "Roule sur toute la plante du pied.", "Pousse avec la pointe pour repartir."],
    dose: "2 minutes, à ton rythme", cycle: 2.4, mode: { kind: "time", seconds: 120 },
    cue: "Marche lentement : le talon, la plante, puis la pointe.",
  },
];

export const byId = (id: ExerciseId) => EXERCISES.find((e) => e.id === id)!;
export const inPhase = (p: Phase) => EXERCISES.filter((e) => e.phase === p);

/* ---- Guided workout ---- */

export type Segment = {
  kind: "prep" | "work" | "rest";
  ex: Exercise;
  seconds: number;
  set: number;
  sets: number;
  /** True for the final work segment of an exercise: finishing it counts as done. */
  last: boolean;
};

const PREP = 8;
const REST_BETWEEN_SETS = 30;
const REST_BETWEEN_EXERCISES = 20;
const REST_BETWEEN_HOLDS = 6;

export function buildSegments(list: Exercise[], holdTarget: (id: ExerciseId) => number): Segment[] {
  const out: Segment[] = [];
  list.forEach((ex, i) => {
    out.push({ kind: "prep", ex, seconds: i ? REST_BETWEEN_EXERCISES : PREP, set: 1, sets: 1, last: false });
    const m = ex.mode;
    const sets = m.kind === "reps" ? m.sets : m.kind === "hold" ? m.reps : 1;
    const seconds = m.kind === "reps" ? m.reps * ex.cycle : m.kind === "hold" ? holdTarget(ex.id) : m.seconds;
    for (let s = 1; s <= sets; s++) {
      out.push({ kind: "work", ex, seconds, set: s, sets, last: s === sets });
      if (s < sets) out.push({ kind: "rest", ex, seconds: m.kind === "hold" ? REST_BETWEEN_HOLDS : REST_BETWEEN_SETS, set: s + 1, sets, last: false });
    }
  });
  return out;
}
