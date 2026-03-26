import { NextRequest, NextResponse } from 'next/server';
import { getLeetCodeLogs, addLeetCodeLog } from '@/lib/db';

const DEFAULT_USER_ID = '00000000-0000-0000-0000-000000000001';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId') || DEFAULT_USER_ID;
    const startDate = searchParams.get('startDate') || undefined;
    const endDate = searchParams.get('endDate') || undefined;

    const { data, error } = await getLeetCodeLogs(userId, startDate, endDate);

    if (error) {
      return NextResponse.json({ error: 'Failed to fetch leetcode logs' }, { status: 500 });
    }

    return NextResponse.json({ data });
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const entry = {
      user_id: body.user_id || DEFAULT_USER_ID,
      problem_name: body.problem_name,
      problem_number: body.problem_number,
      difficulty: body.difficulty,
      category: body.category,
      time_min: body.time_min,
      solved: body.solved ?? true,
      notes: body.notes,
      date: body.date || new Date().toISOString().split('T')[0],
    };

    if (!entry.problem_name) {
      return NextResponse.json({ error: 'problem_name is required' }, { status: 400 });
    }

    const { data, error } = await addLeetCodeLog(entry);

    if (error) {
      return NextResponse.json({ error: 'Failed to add leetcode log' }, { status: 500 });
    }

    return NextResponse.json({ data }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
