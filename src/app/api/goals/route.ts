import { NextRequest, NextResponse } from 'next/server';
import { getCareerGoals, addCareerGoal, updateCareerGoal } from '@/lib/db';

const DEFAULT_USER_ID = '00000000-0000-0000-0000-000000000001';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId') || DEFAULT_USER_ID;

    const { data, error } = await getCareerGoals(userId);

    if (error) {
      return NextResponse.json({ error: 'Failed to fetch career goals' }, { status: 500 });
    }

    return NextResponse.json({ data });
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Support PUT-like updates via _method field
    if (body._method === 'PUT' && body.id) {
      const { id, _method, user_id, ...updates } = body;
      void _method;
      void user_id;

      // If marking as completed, set completed_at
      if (updates.status === 'completed' && !updates.completed_at) {
        updates.completed_at = new Date().toISOString();
      }

      const { data, error } = await updateCareerGoal(id, updates);

      if (error) {
        return NextResponse.json({ error: 'Failed to update career goal' }, { status: 500 });
      }

      return NextResponse.json({ data });
    }

    // Regular create
    const goal = {
      user_id: body.user_id || DEFAULT_USER_ID,
      title: body.title,
      description: body.description,
      category: body.category,
      status: body.status || 'not_started',
      target_date: body.target_date,
    };

    if (!goal.title) {
      return NextResponse.json({ error: 'title is required' }, { status: 400 });
    }

    const { data, error } = await addCareerGoal(goal);

    if (error) {
      return NextResponse.json({ error: 'Failed to create career goal' }, { status: 500 });
    }

    return NextResponse.json({ data }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
