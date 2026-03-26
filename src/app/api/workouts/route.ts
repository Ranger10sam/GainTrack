import { NextRequest, NextResponse } from 'next/server';
import { getWorkoutSessions, addWorkoutSession, addExerciseSets } from '@/lib/db';

const DEFAULT_USER_ID = '00000000-0000-0000-0000-000000000001';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId') || DEFAULT_USER_ID;
    const startDate = searchParams.get('startDate') || undefined;
    const endDate = searchParams.get('endDate') || undefined;

    const { data, error } = await getWorkoutSessions(userId, startDate, endDate);

    if (error) {
      return NextResponse.json({ error: 'Failed to fetch workout sessions' }, { status: 500 });
    }

    return NextResponse.json({ data });
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const session = {
      user_id: body.user_id || DEFAULT_USER_ID,
      name: body.name,
      type: body.type || 'strength',
      duration_min: body.duration_min,
      notes: body.notes,
      date: body.date || new Date().toISOString().split('T')[0],
    };

    if (!session.name) {
      return NextResponse.json({ error: 'name is required' }, { status: 400 });
    }

    const { data: sessionData, error: sessionError } = await addWorkoutSession(session);

    if (sessionError || !sessionData) {
      return NextResponse.json({ error: 'Failed to create workout session' }, { status: 500 });
    }

    // If sets are provided, insert them
    if (body.sets && Array.isArray(body.sets) && body.sets.length > 0) {
      const sets = body.sets.map((set: {
        exercise_name: string;
        set_number?: number;
        reps?: number;
        weight_kg?: number;
        duration_sec?: number;
        rpe?: number;
      }, index: number) => ({
        session_id: sessionData.id,
        exercise_name: set.exercise_name,
        set_number: set.set_number || index + 1,
        reps: set.reps,
        weight_kg: set.weight_kg,
        duration_sec: set.duration_sec,
        rpe: set.rpe,
      }));

      const { data: setsData, error: setsError } = await addExerciseSets(sets);

      if (setsError) {
        return NextResponse.json(
          { data: sessionData, warning: 'Session created but failed to add some sets' },
          { status: 207 }
        );
      }

      return NextResponse.json({ data: { ...sessionData, exercise_sets: setsData } }, { status: 201 });
    }

    return NextResponse.json({ data: sessionData }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
