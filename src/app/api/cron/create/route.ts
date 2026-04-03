import { NextResponse } from 'next/server';
import { analyzeMetrics } from '@/modules/analyst';
import { createContent } from '@/modules/creator';

export async function POST(request: Request) {
  const cronSecret = request.headers.get('authorization');
  if (cronSecret !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    // Get latest brief (or generate new one)
    const brief = await analyzeMetrics();
    const contentId = await createContent(brief);
    return NextResponse.json({ success: true, contentId });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    console.error('[MUSA] Cron create error:', message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function GET(request: Request) {
  const cronSecret = request.headers.get('authorization');
  if (cronSecret !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const brief = await analyzeMetrics();
    const contentId = await createContent(brief);
    return NextResponse.json({ success: true, contentId });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
