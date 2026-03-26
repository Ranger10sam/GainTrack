import { NextRequest, NextResponse } from 'next/server';
import { getBodyLogs, addBodyLog } from '@/lib/db';

const DEFAULT_USER_ID = '00000000-0000-0000-0000-000000000001';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId') || DEFAULT_USER_ID;

    const { data, error } = await getBodyLogs(userId);

    if (error) {
      return NextResponse.json({ error: 'Failed to fetch body logs' }, { status: 500 });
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
      weight_kg: body.weight_kg,
      body_fat_pct: body.body_fat_pct,
      chest_cm: body.chest_cm,
      waist_cm: body.waist_cm,
      hips_cm: body.hips_cm,
      bicep_cm: body.bicep_cm,
      thigh_cm: body.thigh_cm,
      notes: body.notes,
      date: body.date || new Date().toISOString().split('T')[0],
    };

    const { data, error } = await addBodyLog(log);

    if (error) {
      return NextResponse.json({ error: 'Failed to add body log' }, { status: 500 });
    }

    return NextResponse.json({ data }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
