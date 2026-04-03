import { supabaseAdmin } from '@/lib/supabase';
import { getMetrics } from '@/lib/instagram';
import { generateMockBrief } from '@/lib/mock-data';
import type { Brief } from '@/types';

export async function analyzeMetrics(): Promise<Brief> {
  console.log('[MUSA] Analyst — Iniciando análisis de métricas...');

  const metrics = await getMetrics();

  const today = new Date().toISOString().split('T')[0];
  const brief = generateMockBrief();

  // Save metrics to Supabase
  const { error } = await supabaseAdmin
    .from('agent_metrics')
    .upsert(
      {
        metric_date: today,
        followers_count: metrics.followers_count,
        follows_delta: metrics.follows_delta,
        total_reach: metrics.total_reach,
        total_impressions: metrics.total_impressions,
        top_post_id: metrics.top_post_id,
        top_post_saves: metrics.top_post_saves,
        top_post_shares: metrics.top_post_shares,
        pillar_performance: metrics.pillar_performance,
        hour_performance: metrics.hour_performance,
        recommendations: brief,
      },
      { onConflict: 'metric_date' }
    );

  if (error) {
    console.error('[MUSA] Error saving metrics:', error.message);
    throw new Error(`Failed to save metrics: ${error.message}`);
  }

  console.log('[MUSA] Analyst — Métricas guardadas. Brief generado:', brief.recommended_pillar);
  return brief;
}
