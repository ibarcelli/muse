import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';
import { createContent } from '@/modules/creator';
import type { ApprovalAction, AgentContent } from '@/types';

export async function POST(request: Request) {
  try {
    const { contentId, action } = (await request.json()) as {
      contentId: string;
      action: ApprovalAction;
    };

    if (!contentId || !action) {
      return NextResponse.json(
        { error: 'contentId and action are required' },
        { status: 400 }
      );
    }

    if (!['approve', 'reject', 'regenerate'].includes(action)) {
      return NextResponse.json(
        { error: 'action must be approve, reject, or regenerate' },
        { status: 400 }
      );
    }

    if (action === 'approve') {
      const { error } = await supabaseAdmin
        .from('agent_content')
        .update({ status: 'approved' })
        .eq('id', contentId);

      if (error) throw new Error(error.message);
      return NextResponse.json({ success: true, status: 'approved' });
    }

    if (action === 'reject') {
      const { error } = await supabaseAdmin
        .from('agent_content')
        .update({ status: 'rejected' })
        .eq('id', contentId);

      if (error) throw new Error(error.message);
      return NextResponse.json({ success: true, status: 'rejected' });
    }

    // Regenerate: get original brief and create new content
    const { data: original, error: fetchError } = await supabaseAdmin
      .from('agent_content')
      .select('brief_data')
      .eq('id', contentId)
      .single<Pick<AgentContent, 'brief_data'>>();

    if (fetchError || !original?.brief_data) {
      throw new Error('Could not find original brief for regeneration');
    }

    // Reject old content
    await supabaseAdmin
      .from('agent_content')
      .update({ status: 'rejected' })
      .eq('id', contentId);

    // Create new content with same brief
    const newContentId = await createContent(original.brief_data);
    return NextResponse.json({ success: true, status: 'regenerated', newContentId });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    console.error('[MUSA] Approve error:', message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
