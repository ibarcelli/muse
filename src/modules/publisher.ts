import { supabaseAdmin } from '@/lib/supabase';
import { publishPost } from '@/lib/instagram';
import type { AgentContent } from '@/types';

export async function publishContent(contentId: string): Promise<boolean> {
  console.log('[MUSA] Publisher — Publicando contenido:', contentId);

  // Fetch content
  const { data: content, error: fetchError } = await supabaseAdmin
    .from('agent_content')
    .select('*')
    .eq('id', contentId)
    .single<AgentContent>();

  if (fetchError || !content) {
    console.error('[MUSA] Error fetching content:', fetchError?.message);
    throw new Error(`Content not found: ${contentId}`);
  }

  if (content.status !== 'approved') {
    console.error('[MUSA] Content not approved. Current status:', content.status);
    throw new Error(`Content must be approved before publishing. Status: ${content.status}`);
  }

  // Build caption with hashtags
  const fullCaption = `${content.caption}\n\n${content.hashtags.join(' ')}`;

  // Publish (simulated or real)
  const igPostId = await publishPost(content.image_url || '', fullCaption);

  // Update content status
  const { error: updateError } = await supabaseAdmin
    .from('agent_content')
    .update({
      status: 'published',
      published_at: new Date().toISOString(),
      ig_post_id: igPostId,
    })
    .eq('id', contentId);

  if (updateError) {
    console.error('[MUSA] Error updating content status:', updateError.message);
    throw new Error(`Failed to update content: ${updateError.message}`);
  }

  console.log('[MUSA] Publisher — Contenido publicado exitosamente');
  return true;
}
