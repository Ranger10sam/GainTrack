import { NextRequest, NextResponse } from 'next/server';
import { getXPTransactions, addXPTransaction } from '@/lib/db';

const DEFAULT_USER_ID = '00000000-0000-0000-0000-000000000001';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId') || DEFAULT_USER_ID;

    const { data, error } = await getXPTransactions(userId);

    if (error) {
      return NextResponse.json({ error: 'Failed to fetch XP transactions' }, { status: 500 });
    }

    return NextResponse.json({ data });
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const tx = {
      user_id: body.user_id || DEFAULT_USER_ID,
      amount: body.amount,
      source: body.source,
      description: body.description,
    };

    if (!tx.amount || !tx.source) {
      return NextResponse.json({ error: 'amount and source are required' }, { status: 400 });
    }

    const { data, error } = await addXPTransaction(tx);

    if (error) {
      return NextResponse.json({ error: 'Failed to add XP transaction' }, { status: 500 });
    }

    return NextResponse.json({ data }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
