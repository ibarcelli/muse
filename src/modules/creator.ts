import { supabaseAdmin } from '@/lib/supabase';
import { generateContent } from '@/lib/anthropic';
import { generateImage } from '@/lib/image-generator';
import { CONTENT_CREATOR_SYSTEM_PROMPT } from '@/lib/prompts/content-creator';
import type { Brief, CreatorOutput } from '@/types';

export async function createContent(brief: Brief): Promise<string> {
  console.log('[MUSA] Creator — Generando contenido para pilar:', brief.recommended_pillar);

  const userMessage = `Genera un post de Instagram para el pilar "${brief.recommended_pillar}".

Contexto del análisis:
- Dimensión sugerida: ${brief.dimension_suggestion}
- Razonamiento: ${brief.reasoning}
- Evitar: ${brief.avoid}
- Tipo de contenido: ${brief.recommended_type}
- Hora de publicación sugerida: ${brief.recommended_hour}:00

Genera el contenido siguiendo las reglas de la marca.`;

  const rawResponse = await generateContent(CONTENT_CREATOR_SYSTEM_PROMPT, userMessage);

  let parsed: CreatorOutput;
  try {
    // Clean potential markdown wrapping
    const cleaned = rawResponse.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    parsed = JSON.parse(cleaned);
  } catch {
    console.error('[MUSA] Error parsing Claude response:', rawResponse);
    throw new Error('Failed to parse content from Claude API');
  }

  // Generate image
  let imageUrl: string | null = null;
  try {
    const imageContent = parsed.pillar === 'prompt_del_dia'
      ? { prompt_text: parsed.prompt_text }
      : parsed.pillar === 'ciencia'
        ? { title: 'Neurociencia del Priming', body: parsed.caption.substring(0, 120) }
        : { before: 'Sin priming: reacciono automáticamente.', after: parsed.prompt_text || parsed.caption.substring(0, 100) };

    imageUrl = await generateImage(parsed.pillar, imageContent);
    console.log('[MUSA] Creator — Imagen generada:', imageUrl);
  } catch (imgError) {
    console.error('[MUSA] Error generating image:', imgError);
    // Continue without image — not a blocker
  }

  // Save to Supabase
  const { data, error } = await supabaseAdmin
    .from('agent_content')
    .insert({
      type: parsed.type || brief.recommended_type,
      pillar: parsed.pillar || brief.recommended_pillar,
      caption: parsed.caption,
      hashtags: parsed.hashtags,
      cta: parsed.cta,
      image_url: imageUrl,
      image_type: 'template',
      brief_data: brief,
      status: 'pending',
    })
    .select('id')
    .single();

  if (error) {
    console.error('[MUSA] Error saving content:', error.message);
    throw new Error(`Failed to save content: ${error.message}`);
  }

  console.log('[MUSA] Creator — Contenido guardado con ID:', data.id);
  return data.id;
}
