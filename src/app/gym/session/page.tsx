'use client';

import { useState, useEffect, useCallback, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  Square,
  Dumbbell,
} from 'lucide-react';
import { getTemplateById } from '@/lib/workout-templates';
import { useWorkoutStore } from '@/stores/useWorkoutStore';
import ExerciseLogger from '@/components/gym/ExerciseLogger';
import RestTimer from '@/components/gym/RestTimer';
import WorkoutSummary from '@/components/gym/WorkoutSummary';
import Button from '@/components/ui/Button';

interface WorkoutHistoryEntry {
  id: string;
  date: string;
  templateId: string;
  templateLabel: string;
  duration: number;
  totalVolume: number;
  prs: number;
}

function SessionContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const templateId = searchParams.get('template') || '';

  const {
    isActive,
    template,
    exercises,
    startTime,
    currentExerciseIndex,
    restTimerSeconds,
    isRestTimerRunning,
    startWorkout,
    addSet,
    nextExercise,
    previousExercise,
    startRestTimer,
    stopRestTimer,
    endWorkout,
    resetWorkout,
  } = useWorkoutStore();

  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [showSummary, setShowSummary] = useState(false);
  const [summaryData, setSummaryData] = useState<{
    duration: number;
    totalVolume: number;
    prs: number;
  } | null>(null);

  // Load previous bests from history
  const loadPreviousBests = useCallback((): Record<string, { weight: number; reps: number }> => {
    try {
      const historyRaw = localStorage.getItem('workout_sets_history');
      if (!historyRaw) return {};
      const all: Array<{ exercise_name: string; weight_kg: number; reps: number }> =
        JSON.parse(historyRaw);
      const bests: Record<string, { weight: number; reps: number }> = {};
      for (const s of all) {
        const key = s.exercise_name;
        const vol = s.weight_kg * s.reps;
        if (!bests[key] || vol > bests[key].weight * bests[key].reps) {
          bests[key] = { weight: s.weight_kg, reps: s.reps };
        }
      }
      return bests;
    } catch {
      return {};
    }
  }, []);

  // Initialize workout
  useEffect(() => {
    if (isActive) return;
    const tmpl = getTemplateById(templateId);
    if (tmpl) {
      startWorkout(tmpl);

      // Inject previous bests after starting
      const bests = loadPreviousBests();
      const storeState = useWorkoutStore.getState();
      const updatedExercises = storeState.exercises.map((ex) => ({
        ...ex,
        previousBest: bests[ex.name] || undefined,
      }));
      useWorkoutStore.setState({ exercises: updatedExercises });
    }
  }, [templateId, isActive, startWorkout, loadPreviousBests]);

  // Elapsed timer
  useEffect(() => {
    if (!isActive || !startTime) return;

    const updateTimer = () => {
      const start = new Date(startTime).getTime();
      setElapsedSeconds(Math.floor((Date.now() - start) / 1000));
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [isActive, startTime]);

  const formatElapsed = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const handleAddSet = useCallback(
    (exerciseIndex: number, setData: Parameters<typeof addSet>[1]) => {
      addSet(exerciseIndex, setData);

      // Start rest timer based on exercise rest seconds
      if (template) {
        const exerciseTemplate = template.exercises[exerciseIndex];
        if (exerciseTemplate) {
          startRestTimer(exerciseTemplate.restSeconds);
        }
      }
    },
    [addSet, startRestTimer, template]
  );

  const handleRestComplete = useCallback(() => {
    stopRestTimer();
  }, [stopRestTimer]);

  const handleEndWorkout = () => {
    const result = endWorkout();
    setSummaryData(result);

    // Save to history
    try {
      const existingHistory: WorkoutHistoryEntry[] = JSON.parse(
        localStorage.getItem('workout_history') || '[]'
      );
      const newEntry: WorkoutHistoryEntry = {
        id: crypto.randomUUID(),
        date: new Date().toISOString(),
        templateId: templateId,
        templateLabel: template?.label || 'Custom Workout',
        duration: result.duration,
        totalVolume: result.totalVolume,
        prs: result.prs,
      };
      existingHistory.unshift(newEntry);
      localStorage.setItem('workout_history', JSON.stringify(existingHistory.slice(0, 50)));

      // Save individual sets for previous bests tracking
      const allSets: Array<{ exercise_name: string; weight_kg: number; reps: number }> =
        JSON.parse(localStorage.getItem('workout_sets_history') || '[]');
      for (const ex of exercises) {
        for (const s of ex.completedSets) {
          allSets.push({
            exercise_name: s.exercise_name,
            weight_kg: s.weight_kg,
            reps: s.reps,
          });
        }
      }
      localStorage.setItem('workout_sets_history', JSON.stringify(allSets.slice(-500)));
    } catch {
      // ignore
    }

    setShowSummary(true);
  };

  const handleCloseSummary = () => {
    setShowSummary(false);
    resetWorkout();
    router.push('/gym');
  };

  if (!template && !showSummary) {
    return (
      <div className="min-h-screen bg-[#0A0A10] text-[#E8E8F0] flex items-center justify-center">
        <div className="text-center">
          <Dumbbell size={40} className="text-[#2A2A38] mx-auto mb-3" />
          <p className="text-[#8888A0]">Loading workout...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0A0A10] text-[#E8E8F0] pb-32">
      {/* Top bar */}
      <div className="sticky top-0 z-30 bg-[#0A0A10]/95 backdrop-blur-sm border-b border-[#1A1A25]">
        <div className="flex items-center justify-between px-4 py-3">
          <button onClick={() => router.push('/gym')} className="p-1">
            <ChevronLeft size={22} className="text-[#8888A0]" />
          </button>
          <div className="text-center">
            <h1 className="text-sm font-semibold font-[family-name:var(--font-space-grotesk)]">
              {template?.label || 'Workout'}
            </h1>
            <div className="flex items-center gap-1 justify-center text-xs text-[#C5F467]">
              <Clock size={12} />
              <span className="font-mono">{formatElapsed(elapsedSeconds)}</span>
            </div>
          </div>
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={handleEndWorkout}
            className="p-2 rounded-lg bg-red-500/10 text-red-400"
          >
            <Square size={18} />
          </motion.button>
        </div>

        {/* Exercise tabs */}
        <div className="flex overflow-x-auto gap-1 px-4 pb-2 scrollbar-none">
          {exercises.map((ex, i) => (
            <button
              key={i}
              onClick={() => useWorkoutStore.getState().setCurrentExercise(i)}
              className={`flex-shrink-0 px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                i === currentExerciseIndex
                  ? 'bg-[#C5F467] text-black'
                  : ex.completedSets.length >= ex.targetSets
                    ? 'bg-[#1A1A25] text-green-400 border border-green-400/20'
                    : ex.completedSets.length > 0
                      ? 'bg-[#1A1A25] text-[#C5F467] border border-[#C5F467]/20'
                      : 'bg-[#1A1A25] text-[#8888A0]'
              }`}
            >
              {ex.name.length > 15 ? ex.name.slice(0, 15) + '...' : ex.name}
            </button>
          ))}
        </div>
      </div>

      {/* Current exercise */}
      <div className="px-4 pt-4">
        <AnimatePresence mode="wait">
          {exercises[currentExerciseIndex] && (
            <motion.div
              key={currentExerciseIndex}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
            >
              <ExerciseLogger
                exercise={exercises[currentExerciseIndex]}
                exerciseIndex={currentExerciseIndex}
                onAddSet={handleAddSet}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Exercise navigation */}
        <div className="flex items-center justify-between mt-4 gap-3">
          <Button
            variant="secondary"
            onClick={previousExercise}
            disabled={currentExerciseIndex === 0}
            className="flex items-center gap-1"
          >
            <ChevronLeft size={16} />
            Previous
          </Button>

          <span className="text-xs text-[#555570]">
            {currentExerciseIndex + 1} / {exercises.length}
          </span>

          <Button
            variant="secondary"
            onClick={nextExercise}
            disabled={currentExerciseIndex >= exercises.length - 1}
            className="flex items-center gap-1"
          >
            Next
            <ChevronRight size={16} />
          </Button>
        </div>

        {/* End workout button */}
        <div className="mt-8">
          <Button
            fullWidth
            onClick={handleEndWorkout}
            className="bg-red-500/20 text-red-400 hover:bg-red-500/30 border border-red-500/20"
          >
            End Workout
          </Button>
        </div>
      </div>

      {/* Rest Timer Overlay */}
      <AnimatePresence>
        {isRestTimerRunning && (
          <RestTimer
            seconds={restTimerSeconds}
            isRunning={isRestTimerRunning}
            onComplete={handleRestComplete}
            onSkip={handleRestComplete}
          />
        )}
      </AnimatePresence>

      {/* Workout Summary Modal */}
      <AnimatePresence>
        {showSummary && summaryData && (
          <WorkoutSummary
            duration={summaryData.duration}
            totalVolume={summaryData.totalVolume}
            prs={summaryData.prs}
            templateName={template?.label || 'Custom Workout'}
            onClose={handleCloseSummary}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

export default function SessionPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#0A0A10] text-[#E8E8F0] flex items-center justify-center">
          <Dumbbell size={40} className="text-[#2A2A38] animate-pulse" />
        </div>
      }
    >
      <SessionContent />
    </Suspense>
  );
}
