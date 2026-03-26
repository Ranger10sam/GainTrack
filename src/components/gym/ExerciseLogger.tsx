'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Plus, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import Card from '@/components/ui/Card';

interface ExerciseSet {
  id: string;
  session_id: string;
  exercise_name: string;
  set_number: number;
  weight_kg: number;
  reps: number;
  rpe?: number;
  is_pr: boolean;
}

interface ActiveExercise {
  name: string;
  targetSets: number;
  targetReps: string;
  targetRpe: string;
  completedSets: ExerciseSet[];
  previousBest?: { weight: number; reps: number };
}

interface ExerciseLoggerProps {
  exercise: ActiveExercise;
  exerciseIndex: number;
  onAddSet: (exerciseIndex: number, set: Omit<ExerciseSet, 'id' | 'session_id'>) => void;
}

export default function ExerciseLogger({ exercise, exerciseIndex, onAddSet }: ExerciseLoggerProps) {
  const [weight, setWeight] = useState<string>(
    exercise.completedSets.length > 0
      ? String(exercise.completedSets[exercise.completedSets.length - 1].weight_kg)
      : exercise.previousBest
        ? String(exercise.previousBest.weight)
        : ''
  );
  const [reps, setReps] = useState<string>(
    exercise.completedSets.length > 0
      ? String(exercise.completedSets[exercise.completedSets.length - 1].reps)
      : exercise.previousBest
        ? String(exercise.previousBest.reps)
        : ''
  );

  const handleConfirmSet = () => {
    const w = parseFloat(weight);
    const r = parseInt(reps);
    if (isNaN(w) || isNaN(r) || w < 0 || r <= 0) return;

    const isPr =
      exercise.previousBest != null &&
      w * r > exercise.previousBest.weight * exercise.previousBest.reps;

    onAddSet(exerciseIndex, {
      exercise_name: exercise.name,
      set_number: exercise.completedSets.length + 1,
      weight_kg: w,
      reps: r,
      is_pr: isPr,
    });
  };

  const getTrendIcon = () => {
    if (!exercise.previousBest || exercise.completedSets.length === 0) return null;
    const lastSet = exercise.completedSets[exercise.completedSets.length - 1];
    const lastVol = lastSet.weight_kg * lastSet.reps;
    const prevVol = exercise.previousBest.weight * exercise.previousBest.reps;
    if (lastVol > prevVol) return <TrendingUp size={14} className="text-[#C5F467]" />;
    if (lastVol < prevVol) return <TrendingDown size={14} className="text-red-400" />;
    return <Minus size={14} className="text-[#8888A0]" />;
  };

  return (
    <Card className="mb-3">
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div>
          <h3 className="font-semibold text-sm font-[family-name:var(--font-space-grotesk)]">
            {exercise.name}
          </h3>
          <p className="text-xs text-[#8888A0]">
            Target: {exercise.targetSets} x {exercise.targetReps} @ RPE {exercise.targetRpe}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {getTrendIcon()}
          <span className="text-xs text-[#555570]">
            {exercise.completedSets.length}/{exercise.targetSets} sets
          </span>
        </div>
      </div>

      {/* Previous best */}
      {exercise.previousBest && (
        <div className="text-xs text-[#555570] bg-[#1A1A25] rounded-lg px-3 py-1.5 mb-3">
          Previous best: {exercise.previousBest.weight} kg x {exercise.previousBest.reps} reps
        </div>
      )}

      {/* Completed sets */}
      {exercise.completedSets.length > 0 && (
        <div className="space-y-1 mb-3">
          {exercise.completedSets.map((s, i) => (
            <motion.div
              key={s.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex items-center gap-3 text-sm px-3 py-1.5 rounded-lg bg-[#1A1A25]/50"
            >
              <span className="text-[#555570] w-6 text-xs">#{i + 1}</span>
              <span className="flex-1">
                {s.weight_kg} kg x {s.reps}
              </span>
              {s.is_pr && (
                <span className="text-[10px] bg-[#C5F467]/20 text-[#C5F467] px-1.5 py-0.5 rounded-full font-medium">
                  PR
                </span>
              )}
              <Check size={14} className="text-green-400" />
            </motion.div>
          ))}
        </div>
      )}

      {/* Input row for next set */}
      <div className="flex items-center gap-2">
        <div className="flex-1">
          <label className="text-[10px] text-[#555570] uppercase tracking-wider">Weight (kg)</label>
          <input
            type="number"
            inputMode="decimal"
            value={weight}
            onChange={(e) => setWeight(e.target.value)}
            placeholder="0"
            className="w-full bg-[#1A1A25] border border-[#2A2A38] rounded-lg px-3 py-2 text-sm text-[#E8E8F0] focus:outline-none focus:border-[#C5F467]/50 transition-colors"
          />
        </div>
        <div className="flex-1">
          <label className="text-[10px] text-[#555570] uppercase tracking-wider">Reps</label>
          <input
            type="number"
            inputMode="numeric"
            value={reps}
            onChange={(e) => setReps(e.target.value)}
            placeholder="0"
            className="w-full bg-[#1A1A25] border border-[#2A2A38] rounded-lg px-3 py-2 text-sm text-[#E8E8F0] focus:outline-none focus:border-[#C5F467]/50 transition-colors"
          />
        </div>
        <div className="pt-3.5">
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={handleConfirmSet}
            className="w-10 h-10 rounded-xl bg-[#C5F467] flex items-center justify-center"
          >
            <Check size={18} className="text-black" />
          </motion.button>
        </div>
      </div>

      {/* Add Set hint */}
      {exercise.completedSets.length >= exercise.targetSets && (
        <button className="flex items-center gap-1 text-xs text-[#C5F467] mt-2 mx-auto">
          <Plus size={12} />
          Add bonus set
        </button>
      )}
    </Card>
  );
}
