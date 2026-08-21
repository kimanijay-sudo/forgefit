import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useReducer,
  type ReactNode,
} from "react";

export type ExerciseSet = {
  reps: number;
  /** Weight in the unit stored on the session. */
  weight: number;
  completed: boolean;
};

export type Exercise = {
  id: string;
  name: string;
  sets: ExerciseSet[];
};

export type WorkoutSession = {
  id: string;
  name: string;
  startedAt: number;
  finishedAt: number | null;
  unit: "kg" | "lb";
  exercises: Exercise[];
};

export type FitForgeState = {
  activeSession: WorkoutSession | null;
  history: WorkoutSession[];
};

type Action =
  | { type: "startSession"; session: WorkoutSession }
  | { type: "addExercise"; exercise: Exercise }
  | { type: "logSet"; exerciseId: string; set: ExerciseSet }
  | { type: "finishSession"; finishedAt: number }
  | { type: "discardSession" };

const initialState: FitForgeState = { activeSession: null, history: [] };

function reducer(state: FitForgeState, action: Action): FitForgeState {
  switch (action.type) {
    case "startSession":
      return { ...state, activeSession: action.session };

    case "addExercise": {
      if (!state.activeSession) return state;
      return {
        ...state,
        activeSession: {
          ...state.activeSession,
          exercises: [...state.activeSession.exercises, action.exercise],
        },
      };
    }

    case "logSet": {
      if (!state.activeSession) return state;
      return {
        ...state,
        activeSession: {
          ...state.activeSession,
          exercises: state.activeSession.exercises.map((exercise) =>
            exercise.id === action.exerciseId
              ? { ...exercise, sets: [...exercise.sets, action.set] }
              : exercise,
          ),
        },
      };
    }

    case "finishSession": {
      if (!state.activeSession) return state;
      const finished = { ...state.activeSession, finishedAt: action.finishedAt };
      return { activeSession: null, history: [finished, ...state.history] };
    }

    case "discardSession":
      return { ...state, activeSession: null };
  }
}

type FitForgeContextValue = FitForgeState & {
  startSession: (name: string, unit?: WorkoutSession["unit"]) => void;
  addExercise: (name: string) => void;
  logSet: (exerciseId: string, set: ExerciseSet) => void;
  finishSession: () => void;
  discardSession: () => void;
};

const FitForgeContext = createContext<FitForgeContextValue | null>(null);

export function FitForgeProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  const startSession = useCallback((name: string, unit: WorkoutSession["unit"] = "kg") => {
    dispatch({
      type: "startSession",
      session: {
        id: `session-${Date.now()}`,
        name,
        startedAt: Date.now(),
        finishedAt: null,
        unit,
        exercises: [],
      },
    });
  }, []);

  const addExercise = useCallback((name: string) => {
    dispatch({
      type: "addExercise",
      exercise: { id: `exercise-${Date.now()}`, name, sets: [] },
    });
  }, []);

  const logSet = useCallback((exerciseId: string, set: ExerciseSet) => {
    dispatch({ type: "logSet", exerciseId, set });
  }, []);

  const finishSession = useCallback(() => {
    dispatch({ type: "finishSession", finishedAt: Date.now() });
  }, []);

  const discardSession = useCallback(() => {
    dispatch({ type: "discardSession" });
  }, []);

  const value = useMemo(
    () => ({ ...state, startSession, addExercise, logSet, finishSession, discardSession }),
    [state, startSession, addExercise, logSet, finishSession, discardSession],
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
