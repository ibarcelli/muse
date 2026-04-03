import { NextResponse } from 'next/server';
import { analyzeMetrics } from '@/modules/analyst';
import { createContent } from '@/modules/creator';

export async function POST(request: Request) {
  // Validate dashboard password
  const { password } = await request.json();
  if (password !== process.env.DASHBOARD_PASSWORD) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const brief = await analyzeMetrics();
    const contentId = await createContent(brief);
    return NextResponse.json({ success: true, contentId, brief });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    console.error('[MUSA] Generate error:', message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
