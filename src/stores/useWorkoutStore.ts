import { create } from 'zustand';
import type { ExerciseSet, WorkoutTemplate } from '@/types';

interface ActiveExercise {
  name: string;
  targetSets: number;
  targetReps: string;
  targetRpe: string;
  completedSets: ExerciseSet[];
  previousBest?: { weight: number; reps: number };
}

interface WorkoutState {
  isActive: boolean;
  template: WorkoutTemplate | null;
  exercises: ActiveExercise[];
  startTime: string | null;
  currentExerciseIndex: number;
  restTimerSeconds: number;
  isRestTimerRunning: boolean;

  // Actions
  startWorkout: (template: WorkoutTemplate) => void;
  addSet: (exerciseIndex: number, set: Omit<ExerciseSet, 'id' | 'session_id'>) => void;
  nextExercise: () => void;
  previousExercise: () => void;
  setCurrentExercise: (index: number) => void;
  startRestTimer: (seconds: number) => void;
  stopRestTimer: () => void;
  endWorkout: () => { duration: number; totalVolume: number; prs: number };
  resetWorkout: () => void;
}

const initialState = {
  isActive: false,
  template: null as WorkoutTemplate | null,
  exercises: [] as ActiveExercise[],
  startTime: null as string | null,
  currentExerciseIndex: 0,
  restTimerSeconds: 0,
  isRestTimerRunning: false,
};

export const useWorkoutStore = create<WorkoutState>()((set, get) => ({
  ...initialState,

  startWorkout: (template) => {
    const exercises: ActiveExercise[] = template.exercises.map((ex) => ({
      name: ex.name,
      targetSets: ex.sets,
      targetReps: ex.reps,
      targetRpe: ex.rpe,
      completedSets: [],
    }));
    set({
      isActive: true,
      template,
      exercises,
      startTime: new Date().toISOString(),
      currentExerciseIndex: 0,
      restTimerSeconds: 0,
      isRestTimerRunning: false,
    });
  },

  addSet: (exerciseIndex, setData) => {
    set((state) => {
      const exercises = state.exercises.map((exercise, i) => {
        if (i !== exerciseIndex) return exercise;
        const newSet: ExerciseSet = {
          id: crypto.randomUUID(),
          session_id: '',
          ...setData,
        };
        return {
          ...exercise,
          completedSets: [...exercise.completedSets, newSet],
        };
      });
      return { exercises };
    });
  },

  nextExercise: () => {
    set((state) => {
      const nextIndex = state.currentExerciseIndex + 1;
      if (nextIndex >= state.exercises.length) return state;
      return { currentExerciseIndex: nextIndex };
    });
  },

  previousExercise: () => {
    set((state) => {
      const prevIndex = state.currentExerciseIndex - 1;
      if (prevIndex < 0) return state;
      return { currentExerciseIndex: prevIndex };
    });
  },

  setCurrentExercise: (index) => {
    const { exercises } = get();
    if (index >= 0 && index < exercises.length) {
      set({ currentExerciseIndex: index });
    }
  },

  startRestTimer: (seconds) => {
    set({ restTimerSeconds: seconds, isRestTimerRunning: true });
  },

  stopRestTimer: () => {
    set({ restTimerSeconds: 0, isRestTimerRunning: false });
  },

  endWorkout: () => {
    const state = get();
    const startTime = state.startTime ? new Date(state.startTime).getTime() : Date.now();
    const duration = Math.round((Date.now() - startTime) / 60000); // minutes

    let totalVolume = 0;
    let prs = 0;

    for (const exercise of state.exercises) {
      for (const s of exercise.completedSets) {
        totalVolume += s.weight_kg * s.reps;
        if (s.is_pr) prs++;
      }
    }

    set({ ...initialState });

    return { duration, totalVolume, prs };
  },

  resetWorkout: () => {
    set({ ...initialState });
  },
}));
