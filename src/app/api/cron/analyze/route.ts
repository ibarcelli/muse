import { NextResponse } from 'next/server';
import { analyzeMetrics } from '@/modules/analyst';

export async function POST(request: Request) {
  const cronSecret = request.headers.get('authorization');
  if (cronSecret !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const brief = await analyzeMetrics();
    return NextResponse.json({ success: true, brief });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    console.error('[MUSA] Cron analyze error:', message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

// Vercel Cron handler
export async function GET(request: Request) {
  const cronSecret = request.headers.get('authorization');
  if (cronSecret !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const brief = await analyzeMetrics();
    return NextResponse.json({ success: true, brief });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
