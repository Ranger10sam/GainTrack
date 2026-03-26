import { NextRequest, NextResponse } from 'next/server';
import { getHabits, getHabitLogs, toggleHabitLog } from '@/lib/db';

const DEFAULT_USER_ID = '00000000-0000-0000-0000-000000000001';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId') || DEFAULT_USER_ID;
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');

    const { data: habits, error: habitsError } = await getHabits(userId);

    if (habitsError) {
      return NextResponse.json({ error: 'Failed to fetch habits' }, { status: 500 });
    }

    // If date range provided, also fetch logs
    if (startDate && endDate) {
      const { data: logs, error: logsError } = await getHabitLogs(userId, startDate, endDate);

      if (logsError) {
        return NextResponse.json({ error: 'Failed to fetch habit logs' }, { status: 500 });
      }

      return NextResponse.json({ data: { habits, logs } });
    }

    return NextResponse.json({ data: { habits } });
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const userId = body.user_id || DEFAULT_USER_ID;
    const { habit_id, date, completed } = body;

    if (!habit_id || !date || typeof completed !== 'boolean') {
      return NextResponse.json(
        { error: 'habit_id, date, and completed (boolean) are required' },
        { status: 400 }
      );
    }

    const { data, error } = await toggleHabitLog(habit_id, userId, date, completed);

    if (error) {
      return NextResponse.json({ error: 'Failed to toggle habit log' }, { status: 500 });
    }

    return NextResponse.json({ data }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
