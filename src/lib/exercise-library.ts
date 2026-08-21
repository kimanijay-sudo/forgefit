export type MuscleGroup =
  | "chest"
  | "back"
  | "shoulders"
  | "arms"
  | "legs"
  | "core"
  | "cardio";

export type ExerciseDefinition = {
  id: string;
  name: string;
  group: MuscleGroup;
  /** Bodyweight moves are logged by reps only. */
  bodyweight?: boolean;
};

export const MUSCLE_GROUPS: MuscleGroup[] = [
  "chest",
  "back",
  "shoulders",
  "arms",
  "legs",
  "core",
  "cardio",
];

export const EXERCISE_LIBRARY: ExerciseDefinition[] = [
  { id: "bench-press", name: "Barbell Bench Press", group: "chest" },
  { id: "incline-db-press", name: "Incline Dumbbell Press", group: "chest" },
  { id: "cable-fly", name: "Cable Fly", group: "chest" },
  { id: "push-up", name: "Push-up", group: "chest", bodyweight: true },

  { id: "deadlift", name: "Deadlift", group: "back" },
  { id: "barbell-row", name: "Barbell Row", group: "back" },
  { id: "lat-pulldown", name: "Lat Pulldown", group: "back" },
  { id: "pull-up", name: "Pull-up", group: "back", bodyweight: true },

  { id: "ohp", name: "Overhead Press", group: "shoulders" },
  { id: "lateral-raise", name: "Lateral Raise", group: "shoulders" },
  { id: "face-pull", name: "Face Pull", group: "shoulders" },

  { id: "barbell-curl", name: "Barbell Curl", group: "arms" },
  { id: "hammer-curl", name: "Hammer Curl", group: "arms" },
  { id: "triceps-pushdown", name: "Triceps Pushdown", group: "arms" },
  { id: "skullcrusher", name: "Skullcrusher", group: "arms" },

  { id: "back-squat", name: "Back Squat", group: "legs" },
  { id: "front-squat", name: "Front Squat", group: "legs" },
  { id: "romanian-deadlift", name: "Romanian Deadlift", group: "legs" },
  { id: "leg-press", name: "Leg Press", group: "legs" },
  { id: "walking-lunge", name: "Walking Lunge", group: "legs" },
  { id: "calf-raise", name: "Calf Raise", group: "legs" },

  { id: "plank", name: "Plank", group: "core", bodyweight: true },
  { id: "hanging-leg-raise", name: "Hanging Leg Raise", group: "core", bodyweight: true },
  { id: "cable-crunch", name: "Cable Crunch", group: "core" },

  { id: "row-erg", name: "Rowing Machine", group: "cardio", bodyweight: true },
  { id: "treadmill", name: "Treadmill", group: "cardio", bodyweight: true },
];

export const EXERCISES_BY_ID = new Map(EXERCISE_LIBRARY.map((e) => [e.id, e]));

export type WorkoutTemplate = {
  id: string;
  name: string;
  exerciseIds: string[];
};

export const WORKOUT_TEMPLATES: WorkoutTemplate[] = [
  {
    id: "push",
    name: "Push Day",
    exerciseIds: ["bench-press", "ohp", "incline-db-press", "lateral-raise", "triceps-pushdown"],
  },
  {
    id: "pull",
    name: "Pull Day",
    exerciseIds: ["deadlift", "pull-up", "barbell-row", "face-pull", "barbell-curl"],
  },
  {
    id: "legs",
    name: "Leg Day",
    exerciseIds: ["back-squat", "romanian-deadlift", "leg-press", "walking-lunge", "calf-raise"],
  },
  {
    id: "full-body",
    name: "Full Body",
    exerciseIds: ["back-squat", "bench-press", "barbell-row", "ohp", "plank"],
  },
];
