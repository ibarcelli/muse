import { generateMockMetrics, generateMockInsights } from './mock-data';
import type { PillarMetric } from '@/types';

function isSimulated() {
  return !process.env.INSTAGRAM_ACCESS_TOKEN;
}

export interface MetricsData {
  followers_count: number;
  follows_delta: number;
  total_reach: number;
  total_impressions: number;
  top_post_id: string;
  top_post_saves: number;
  top_post_shares: number;
  pillar_performance: Record<string, PillarMetric>;
  hour_performance: Record<string, number>;
}

export async function getMetrics(): Promise<MetricsData> {
  if (isSimulated()) {
    console.log('[MUSA] Modo simulado — usando datos mock para métricas de Instagram');
    return generateMockMetrics();
  }

  // Instagram Graph API — Fase 2
  // TODO: Transform real API response to MetricsData shape
  const accessToken = process.env.INSTAGRAM_ACCESS_TOKEN!;
  const accountId = process.env.INSTAGRAM_BUSINESS_ACCOUNT_ID!;

  const mediaRes = await fetch(
    `https://graph.facebook.com/v19.0/${accountId}/media?fields=id,timestamp,like_count,comments_count&access_token=${accessToken}`
  );
  const _mediaData = await mediaRes.json();

  const insightsRes = await fetch(
    `https://graph.facebook.com/v19.0/${accountId}/insights?metric=follower_count,reach,impressions&period=day&access_token=${accessToken}`
  );
  const _insightsData = await insightsRes.json();

  // Placeholder — will be transformed from real API data in Fase 2
  return generateMockMetrics();
}

export async function getPostInsights(postId: string) {
  if (isSimulated()) {
    console.log(`[MUSA] Modo simulado — insights mock para post ${postId}`);
    return generateMockInsights(postId);
  }

  const accessToken = process.env.INSTAGRAM_ACCESS_TOKEN!;
  const res = await fetch(
    `https://graph.facebook.com/v19.0/${postId}/insights?metric=reach,saved,shares&access_token=${accessToken}`
  );
  return res.json();
}

export async function publishPost(imageUrl: string, caption: string): Promise<string | null> {
  if (isSimulated()) {
    console.log('[MUSA] Modo simulado — publicación simulada:');
    console.log(`  Caption: ${caption.substring(0, 80)}...`);
    console.log(`  Image: ${imageUrl}`);
    return `mock_ig_post_${Date.now()}`;
  }

  // Instagram Graph API container → publish flow — Fase 2
  const accessToken = process.env.INSTAGRAM_ACCESS_TOKEN!;
  const accountId = process.env.INSTAGRAM_BUSINESS_ACCOUNT_ID!;

  // Step 1: Create media container
  const containerRes = await fetch(
    `https://graph.facebook.com/v19.0/${accountId}/media`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        image_url: imageUrl,
        caption,
        access_token: accessToken,
      }),
    }
  );
  const container = await containerRes.json();

  // Step 2: Publish
  const publishRes = await fetch(
    `https://graph.facebook.com/v19.0/${accountId}/media_publish`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        creation_id: container.id,
        access_token: accessToken,
      }),
    }
  );
  const published = await publishRes.json();
  return published.id;
}
