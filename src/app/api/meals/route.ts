import { NextRequest, NextResponse } from 'next/server';
import { getMealLogs, addMealLog, deleteMealLog } from '@/lib/db';

const DEFAULT_USER_ID = '00000000-0000-0000-0000-000000000001';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const date = searchParams.get('date') || new Date().toISOString().split('T')[0];
    const userId = searchParams.get('userId') || DEFAULT_USER_ID;

    const { data, error } = await getMealLogs(userId, date);

    if (error) {
      return NextResponse.json({ error: 'Failed to fetch meal logs' }, { status: 500 });
    }

    return NextResponse.json({ data });
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const log = {
      user_id: body.user_id || DEFAULT_USER_ID,
      food_name: body.food_name,
      meal_type: body.meal_type,
      servings: body.servings || 1,
      calories: body.calories,
      protein: body.protein,
      carbs: body.carbs,
      fat: body.fat,
      date: body.date || new Date().toISOString().split('T')[0],
    };

    if (!log.food_name || !log.meal_type) {
      return NextResponse.json({ error: 'food_name and meal_type are required' }, { status: 400 });
    }

    const { data, error } = await addMealLog(log);

    if (error) {
      return NextResponse.json({ error: 'Failed to add meal log' }, { status: 500 });
    }

    return NextResponse.json({ data }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'id is required' }, { status: 400 });
    }

    const { data, error } = await deleteMealLog(id);

    if (error) {
      return NextResponse.json({ error: 'Failed to delete meal log' }, { status: 500 });
    }

    return NextResponse.json({ data });
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
