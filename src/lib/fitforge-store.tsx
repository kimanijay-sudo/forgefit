import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  type ReactNode,
} from "react";

import { EXERCISES_BY_ID, type WorkoutTemplate } from "@/lib/exercise-library";
import { loadJSON, saveJSON } from "@/lib/storage";

const STORAGE_KEY = "fitforge:state:v1";

export type Unit = "kg" | "lb";

export type ExerciseSet = {
  id: string;
  reps: number;
  /** Stored in kilograms; converted at the edges for display. */
  weight: number;
  completed: boolean;
};

export type Exercise = {
  id: string;
  /** Points into EXERCISE_LIBRARY when the exercise came from the catalog. */
  definitionId: string | null;
  name: string;
  sets: ExerciseSet[];
};

export type WorkoutSession = {
  id: string;
  name: string;
  startedAt: number;
  finishedAt: number | null;
  exercises: Exercise[];
};

export type User = { name: string; email: string };

export type FitForgeState = {
  hydrated: boolean;
  user: User | null;
  unit: Unit;
  activeSession: WorkoutSession | null;
  history: WorkoutSession[];
};

/** The slice we persist — `hydrated` is runtime-only. */
type PersistedState = Omit<FitForgeState, "hydrated">;

const initialState: FitForgeState = {
  hydrated: false,
  user: null,
  unit: "kg",
  activeSession: null,
  history: [],
};

type Action =
  | { type: "hydrate"; state: PersistedState }
  | { type: "signIn"; user: User }
  | { type: "signOut" }
  | { type: "setUnit"; unit: Unit }
  | { type: "startSession"; session: WorkoutSession }
  | { type: "renameSession"; name: string }
  | { type: "addExercise"; exercise: Exercise }
  | { type: "removeExercise"; exerciseId: string }
  | { type: "addSet"; exerciseId: string; set: ExerciseSet }
  | { type: "updateSet"; exerciseId: string; setId: string; patch: Partial<ExerciseSet> }
  | { type: "removeSet"; exerciseId: string; setId: string }
  | { type: "finishSession"; finishedAt: number }
  | { type: "discardSession" }
  | { type: "deleteSession"; sessionId: string };

function mapActive(
  state: FitForgeState,
  update: (session: WorkoutSession) => WorkoutSession,
): FitForgeState {
  if (!state.activeSession) return state;
  return { ...state, activeSession: update(state.activeSession) };
}

function mapExercise(
  session: WorkoutSession,
  exerciseId: string,
  update: (exercise: Exercise) => Exercise,
): WorkoutSession {
  return {
    ...session,
    exercises: session.exercises.map((exercise) =>
      exercise.id === exerciseId ? update(exercise) : exercise,
    ),
  };
}

function reducer(state: FitForgeState, action: Action): FitForgeState {
  switch (action.type) {
    case "hydrate":
      return { ...state, ...action.state, hydrated: true };

    case "signIn":
      return { ...state, user: action.user };

    case "signOut":
      return { ...state, user: null, activeSession: null };

    case "setUnit":
      return { ...state, unit: action.unit };

    case "startSession":
      return { ...state, activeSession: action.session };

    case "renameSession":
      return mapActive(state, (session) => ({ ...session, name: action.name }));

    case "addExercise":
      return mapActive(state, (session) => ({
        ...session,
        exercises: [...session.exercises, action.exercise],
      }));

    case "removeExercise":
      return mapActive(state, (session) => ({
        ...session,
        exercises: session.exercises.filter((exercise) => exercise.id !== action.exerciseId),
      }));

    case "addSet":
      return mapActive(state, (session) =>
        mapExercise(session, action.exerciseId, (exercise) => ({
          ...exercise,
          sets: [...exercise.sets, action.set],
        })),
      );

    case "updateSet":
      return mapActive(state, (session) =>
        mapExercise(session, action.exerciseId, (exercise) => ({
          ...exercise,
          sets: exercise.sets.map((set) =>
            set.id === action.setId ? { ...set, ...action.patch } : set,
          ),
        })),
      );

    case "removeSet":
      return mapActive(state, (session) =>
        mapExercise(session, action.exerciseId, (exercise) => ({
          ...exercise,
          sets: exercise.sets.filter((set) => set.id !== action.setId),
        })),
      );

    case "finishSession": {
      if (!state.activeSession) return state;
      // Drop sets that were added but never completed, then drop any exercise
      // left with nothing logged — a finished workout should only contain work
      // that actually happened.
      const exercises = state.activeSession.exercises
        .map((exercise) => ({
          ...exercise,
          sets: exercise.sets.filter((set) => set.completed),
        }))
        .filter((exercise) => exercise.sets.length > 0);

      if (exercises.length === 0) {
        return { ...state, activeSession: null };
      }

      const finished: WorkoutSession = {
        ...state.activeSession,
        exercises,
        finishedAt: action.finishedAt,
      };
      return { ...state, activeSession: null, history: [finished, ...state.history] };
    }

    case "discardSession":
      return { ...state, activeSession: null };

    case "deleteSession":
      return {
        ...state,
        history: state.history.filter((session) => session.id !== action.sessionId),
      };
  }
}

let idCounter = 0;
function makeId(prefix: string) {
  idCounter += 1;
  return `${prefix}-${Date.now().toString(36)}-${idCounter.toString(36)}`;
}

/* ---------------------------------------------------------------- derived */

export function sessionVolume(session: WorkoutSession): number {
  return session.exercises.reduce(
    (total, exercise) =>
      total +
      exercise.sets.reduce(
        (sum, set) => (set.completed ? sum + set.weight * set.reps : sum),
        0,
      ),
    0,
  );
}

export function sessionSetCount(session: WorkoutSession): number {
  return session.exercises.reduce(
    (count, exercise) => count + exercise.sets.filter((set) => set.completed).length,
    0,
  );
}

export function sessionDurationMs(session: WorkoutSession): number {
  return (session.finishedAt ?? Date.now()) - session.startedAt;
}

export type PersonalRecord = {
  definitionId: string;
  name: string;
  weight: number;
  reps: number;
  achievedAt: number;
};

/** Heaviest completed set per catalog exercise, across finished workouts. */
export function computePersonalRecords(history: WorkoutSession[]): PersonalRecord[] {
  const best = new Map<string, PersonalRecord>();

  for (const session of history) {
    for (const exercise of session.exercises) {
      if (!exercise.definitionId) continue;
      const definition = EXERCISES_BY_ID.get(exercise.definitionId);
      if (definition?.bodyweight) continue;

      for (const set of exercise.sets) {
        if (!set.completed || set.weight <= 0) continue;
        const current = best.get(exercise.definitionId);
        if (!current || set.weight > current.weight) {
          best.set(exercise.definitionId, {
            definitionId: exercise.definitionId,
            name: exercise.name,
            weight: set.weight,
            reps: set.reps,
            achievedAt: session.startedAt,
          });
        }
      }
    }
  }

  return [...best.values()].sort((a, b) => b.weight - a.weight);
}

const DAY_MS = 24 * 60 * 60 * 1000;

function dayIndex(timestamp: number): number {
  const date = new Date(timestamp);
  date.setHours(0, 0, 0, 0);
  return Math.floor(date.getTime() / DAY_MS);
}

/** Consecutive days ending today (or yesterday) that have a finished workout. */
export function computeStreak(history: WorkoutSession[]): number {
  if (history.length === 0) return 0;

  const days = new Set(history.map((session) => dayIndex(session.startedAt)));
  const today = dayIndex(Date.now());

  // A streak stays alive until the end of the following day, so that not having
  // trained yet *today* does not read as a broken streak.
  let cursor = days.has(today) ? today : today - 1;
  if (!days.has(cursor)) return 0;

  let streak = 0;
  while (days.has(cursor)) {
    streak += 1;
    cursor -= 1;
  }
  return streak;
}

export function sessionsThisWeek(history: WorkoutSession[]): number {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  // Week starts Monday.
  start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
  return history.filter((session) => session.startedAt >= start.getTime()).length;
}

/* ---------------------------------------------------------------- context */

type FitForgeContextValue = FitForgeState & {
  signIn: (user: User) => void;
  signOut: () => void;
  setUnit: (unit: Unit) => void;
  startSession: (name: string) => void;
  startFromTemplate: (template: WorkoutTemplate) => void;
  repeatSession: (session: WorkoutSession) => void;
  renameSession: (name: string) => void;
  addExercise: (definitionId: string | null, name: string) => void;
  removeExercise: (exerciseId: string) => void;
  addSet: (exerciseId: string, set?: Partial<Omit<ExerciseSet, "id">>) => void;
  updateSet: (exerciseId: string, setId: string, patch: Partial<ExerciseSet>) => void;
  removeSet: (exerciseId: string, setId: string) => void;
  finishSession: () => void;
  discardSession: () => void;
  deleteSession: (sessionId: string) => void;
};

const FitForgeContext = createContext<FitForgeContextValue | null>(null);

export function FitForgeProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const hydratedRef = useRef(false);

  // Load persisted state once on mount.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const persisted = await loadJSON<PersistedState | null>(STORAGE_KEY, null);
      if (cancelled) return;
      dispatch({
        type: "hydrate",
        state: persisted ?? {
          user: null,
          unit: "kg",
          activeSession: null,
          history: [],
        },
      });
      hydratedRef.current = true;
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // Persist on change — but never before hydration, or we would write the
  // empty initial state over whatever is on disk.
  useEffect(() => {
    if (!state.hydrated || !hydratedRef.current) return;
    const { hydrated: _hydrated, ...persisted } = state;
    void saveJSON(STORAGE_KEY, persisted);
  }, [state]);

  const startSession = useCallback((name: string) => {
    dispatch({
      type: "startSession",
      session: {
        id: makeId("session"),
        name,
        startedAt: Date.now(),
        finishedAt: null,
        exercises: [],
      },
    });
  }, []);

  const startFromTemplate = useCallback((template: WorkoutTemplate) => {
    dispatch({
      type: "startSession",
      session: {
        id: makeId("session"),
        name: template.name,
        startedAt: Date.now(),
        finishedAt: null,
        exercises: template.exerciseIds.map((definitionId) => ({
          id: makeId("exercise"),
          definitionId,
          name: EXERCISES_BY_ID.get(definitionId)?.name ?? definitionId,
          sets: [],
        })),
      },
    });
  }, []);

  const repeatSession = useCallback((session: WorkoutSession) => {
    dispatch({
      type: "startSession",
      session: {
        id: makeId("session"),
        name: session.name,
        startedAt: Date.now(),
        finishedAt: null,
        // Carry the exercises and the weight/rep targets forward, but nothing
        // is marked done — the user re-logs each set as they do it.
        exercises: session.exercises.map((exercise) => ({
          id: makeId("exercise"),
          definitionId: exercise.definitionId,
          name: exercise.name,
          sets: exercise.sets.map((set) => ({
            id: makeId("set"),
            reps: set.reps,
            weight: set.weight,
            completed: false,
          })),
        })),
      },
    });
  }, []);

  const addExercise = useCallback((definitionId: string | null, name: string) => {
    dispatch({
      type: "addExercise",
      exercise: { id: makeId("exercise"), definitionId, name, sets: [] },
    });
  }, []);

  const addSet = useCallback(
    (exerciseId: string, set?: Partial<Omit<ExerciseSet, "id">>) => {
      dispatch({
        type: "addSet",
        exerciseId,
        set: {
          id: makeId("set"),
          reps: set?.reps ?? 8,
          weight: set?.weight ?? 0,
          completed: set?.completed ?? false,
        },
      });
    },
    [],
  );

  const value = useMemo<FitForgeContextValue>(
    () => ({
      ...state,
      signIn: (user) => dispatch({ type: "signIn", user }),
      signOut: () => dispatch({ type: "signOut" }),
      setUnit: (unit) => dispatch({ type: "setUnit", unit }),
      startSession,
      startFromTemplate,
      repeatSession,
      renameSession: (name) => dispatch({ type: "renameSession", name }),
      addExercise,
      removeExercise: (exerciseId) => dispatch({ type: "removeExercise", exerciseId }),
      addSet,
      updateSet: (exerciseId, setId, patch) =>
        dispatch({ type: "updateSet", exerciseId, setId, patch }),
      removeSet: (exerciseId, setId) => dispatch({ type: "removeSet", exerciseId, setId }),
      finishSession: () => dispatch({ type: "finishSession", finishedAt: Date.now() }),
      discardSession: () => dispatch({ type: "discardSession" }),
      deleteSession: (sessionId) => dispatch({ type: "deleteSession", sessionId }),
    }),
    [state, startSession, startFromTemplate, repeatSession, addExercise, addSet],
  );

  return <FitForgeContext.Provider value={value}>{children}</FitForgeContext.Provider>;
}

export function useFitForge() {
  const context = useContext(FitForgeContext);
  if (!context) {
    throw new Error("useFitForge must be used inside a <FitForgeProvider>");
  }
  return context;
}
