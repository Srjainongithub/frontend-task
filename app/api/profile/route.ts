import { NextRequest, NextResponse } from 'next/server';
import { query } from '../../../lib/db';
import { authMiddleware } from '../../../lib/auth/middleware';

export async function GET(request: NextRequest) {
  try {
    const decoded = await authMiddleware(request);
    if (decoded instanceof NextResponse) return decoded;

    const result = await query(
      'SELECT id, name, email, created_at FROM users WHERE id = $1',
      [decoded.id]
    );

    return NextResponse.json(result.rows[0]);
  } catch (error) {
    console.error('Profile fetch error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const decoded = await authMiddleware(request);
    if (decoded instanceof NextResponse) return decoded;

    const { name } = await request.json();

    const result = await query(
      'UPDATE users SET name = $1 WHERE id = $2 RETURNING id, name, email',
      [name, decoded.id]
    );

    return NextResponse.json(result.rows[0]);
  } catch (error) {
    console.error('Profile update error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}