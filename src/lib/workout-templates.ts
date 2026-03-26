import { WorkoutTemplate } from '@/types';

export const workoutTemplates: WorkoutTemplate[] = [
  {
    id: 'upper_a',
    name: 'upper_a',
    label: 'Upper A (Strength Focus)',
    exercises: [
      { name: 'Barbell Bench Press', sets: 4, reps: '6-8', rpe: '7-8', restSeconds: 180 },
      { name: 'Barbell Row', sets: 4, reps: '6-8', rpe: '7-8', restSeconds: 180 },
      { name: 'Overhead Press', sets: 3, reps: '8-10', rpe: '7-8', restSeconds: 120 },
      { name: 'Lat Pulldown', sets: 3, reps: '10-12', rpe: '7-8', restSeconds: 90 },
      { name: 'Dumbbell Lateral Raise', sets: 3, reps: '12-15', rpe: '8-9', restSeconds: 60 },
      { name: 'Barbell Curl', sets: 3, reps: '10-12', rpe: '7-8', restSeconds: 60 },
      { name: 'Tricep Pushdown', sets: 3, reps: '10-12', rpe: '7-8', restSeconds: 60 },
    ],
  },
  {
    id: 'lower_a',
    name: 'lower_a',
    label: 'Lower A (Strength Focus)',
    exercises: [
      { name: 'Barbell Squat', sets: 4, reps: '6-8', rpe: '7-8', restSeconds: 180 },
      { name: 'Romanian Deadlift', sets: 4, reps: '8-10', rpe: '7-8', restSeconds: 150 },
      { name: 'Leg Press', sets: 3, reps: '10-12', rpe: '8-9', restSeconds: 120 },
      { name: 'Leg Curl', sets: 3, reps: '10-12', rpe: '7-8', restSeconds: 90 },
      { name: 'Calf Raise', sets: 4, reps: '12-15', rpe: '8-9', restSeconds: 60 },
      { name: 'Plank Hold', sets: 3, reps: '30-60s', rpe: '7-8', restSeconds: 60 },
    ],
  },
  {
    id: 'upper_b',
    name: 'upper_b',
    label: 'Upper B (Hypertrophy Focus)',
    exercises: [
      { name: 'Incline Dumbbell Press', sets: 4, reps: '10-12', rpe: '7-8', restSeconds: 120 },
      { name: 'Cable Row', sets: 4, reps: '10-12', rpe: '7-8', restSeconds: 120 },
      { name: 'Dumbbell Shoulder Press', sets: 3, reps: '10-12', rpe: '7-8', restSeconds: 90 },
      { name: 'Chin-ups', sets: 3, reps: '8-10', rpe: '8-9', restSeconds: 120 },
      { name: 'Face Pull', sets: 3, reps: '15-20', rpe: '7-8', restSeconds: 60 },
      { name: 'Hammer Curl', sets: 3, reps: '10-12', rpe: '7-8', restSeconds: 60 },
      { name: 'Overhead Tricep Extension', sets: 3, reps: '10-12', rpe: '7-8', restSeconds: 60 },
    ],
  },
  {
    id: 'lower_b',
    name: 'lower_b',
    label: 'Lower B (Hypertrophy Focus)',
    exercises: [
      { name: 'Front Squat', sets: 4, reps: '8-10', rpe: '7-8', restSeconds: 150 },
      { name: 'Bulgarian Split Squat', sets: 3, reps: '10-12', rpe: '8-9', restSeconds: 120 },
      { name: 'Leg Extension', sets: 3, reps: '12-15', rpe: '8-9', restSeconds: 90 },
      { name: 'Seated Leg Curl', sets: 3, reps: '10-12', rpe: '7-8', restSeconds: 90 },
      { name: 'Hip Thrust', sets: 3, reps: '10-12', rpe: '7-8', restSeconds: 120 },
      { name: 'Seated Calf Raise', sets: 4, reps: '15-20', rpe: '8-9', restSeconds: 60 },
      { name: 'Hanging Leg Raise', sets: 3, reps: '10-15', rpe: '8-9', restSeconds: 60 },
    ],
  },
];

export function getTemplateById(id: string): WorkoutTemplate | undefined {
  return workoutTemplates.find((t) => t.id === id);
}

export function getTemplateLabel(id: string): string {
  const template = getTemplateById(id);
  return template?.label ?? 'Custom Workout';
}
