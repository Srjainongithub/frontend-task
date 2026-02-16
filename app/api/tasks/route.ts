import { NextRequest, NextResponse } from 'next/server';
import { query } from '../../../lib/db';
import { authMiddleware } from '../../../lib/auth/middleware';

export async function GET(request: NextRequest) {
  try {
    const decoded = await authMiddleware(request);
    if (decoded instanceof NextResponse) return decoded;

    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search') || '';

    const result = await query(
      `SELECT * FROM tasks 
       WHERE user_id = $1 AND title ILIKE $2
       ORDER BY created_at DESC`,
      [decoded.id, `%${search}%`]
    );

    return NextResponse.json(result.rows);
  } catch (error) {
    console.error('Tasks fetch error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const decoded = await authMiddleware(request);
    if (decoded instanceof NextResponse) return decoded;

    const { title, description, status } = await request.json();

    if (!title) {
      return NextResponse.json(
        { error: 'Title is required' },
        { status: 400 }
      );
    }

    const result = await query(
      `INSERT INTO tasks (user_id, title, description, status) 
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [decoded.id, title, description, status || 'pending']
    );

    return NextResponse.json(result.rows[0]);
  } catch (error) {
    console.error('Task creation error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}