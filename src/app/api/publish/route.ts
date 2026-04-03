import { NextResponse } from 'next/server';
import { publishContent } from '@/modules/publisher';

export async function POST(request: Request) {
  try {
    const { contentId } = await request.json();

    if (!contentId) {
      return NextResponse.json({ error: 'contentId is required' }, { status: 400 });
    }

    await publishContent(contentId);
    return NextResponse.json({ success: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    console.error('[MUSA] Publish error:', message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
