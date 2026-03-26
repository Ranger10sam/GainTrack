import { NextRequest, NextResponse } from 'next/server';
import { getWaterLogs, addWaterLog } from '@/lib/db';

const DEFAULT_USER_ID = '00000000-0000-0000-0000-000000000001';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const date = searchParams.get('date') || new Date().toISOString().split('T')[0];
    const userId = searchParams.get('userId') || DEFAULT_USER_ID;

    const { data, error } = await getWaterLogs(userId, date);

    if (error) {
      return NextResponse.json({ error: 'Failed to fetch water logs' }, { status: 500 });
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
      amount_ml: body.amount_ml,
      date: body.date || new Date().toISOString().split('T')[0],
    };

    if (!log.amount_ml || log.amount_ml <= 0) {
      return NextResponse.json({ error: 'amount_ml is required and must be positive' }, { status: 400 });
    }

    const { data, error } = await addWaterLog(log);

    if (error) {
      return NextResponse.json({ error: 'Failed to add water log' }, { status: 500 });
    }

    return NextResponse.json({ data }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
