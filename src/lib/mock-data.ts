import type { MockInsights, PillarMetric, Pillar } from '@/types';

function randomBetween(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function generateMockMetrics() {
  const followersCount = randomBetween(100, 500);
  const followsDelta = randomBetween(-5, 15);

  const pillarPerformance: Record<string, PillarMetric> = {
    prompt_del_dia: {
      posts: randomBetween(3, 5),
      avg_reach: randomBetween(80, 200),
      avg_saves: randomBetween(8, 25),    // 2x saves vs other pillars
      avg_shares: randomBetween(3, 10),
      avg_comments: randomBetween(2, 8),
    },
    ciencia: {
      posts: randomBetween(1, 3),
      avg_reach: randomBetween(50, 150),
      avg_saves: randomBetween(4, 12),
      avg_shares: randomBetween(2, 8),
      avg_comments: randomBetween(1, 5),
    },
    before_after: {
      posts: randomBetween(1, 2),
      avg_reach: randomBetween(40, 120),
      avg_saves: randomBetween(3, 8),
      avg_shares: randomBetween(1, 5),
      avg_comments: randomBetween(1, 4),
    },
  };

  // Hour performance — 7 AM is best
  const hourPerformance: Record<string, number> = {
    '6': randomBetween(50, 100),
    '7': randomBetween(120, 250),  // Best hour
    '8': randomBetween(80, 180),
    '9': randomBetween(60, 140),
    '12': randomBetween(40, 100),
    '18': randomBetween(70, 150),
    '20': randomBetween(60, 130),
  };

  const totalReach = Object.values(pillarPerformance).reduce(
    (sum, p) => sum + p.avg_reach * p.posts, 0
  );

  return {
    followers_count: followersCount,
    follows_delta: followsDelta,
    total_reach: totalReach,
    total_impressions: Math.floor(totalReach * 1.4),
    top_post_id: `mock_post_${Date.now()}`,
    top_post_saves: pillarPerformance.prompt_del_dia.avg_saves,
    top_post_shares: pillarPerformance.prompt_del_dia.avg_shares,
    pillar_performance: pillarPerformance,
    hour_performance: hourPerformance,
  };
}

export function generateMockInsights(_postId: string): MockInsights {
  return {
    reach: randomBetween(30, 200),
    saves: randomBetween(2, 20),
    shares: randomBetween(1, 10),
    comments: randomBetween(0, 8),
    likes: randomBetween(5, 40),
  };
}

export function generateMockBrief() {
  const pillars: Pillar[] = ['prompt_del_dia', 'ciencia', 'before_after'];
  const weights = [0.6, 0.25, 0.15];
  const dimensions = ['financiera', 'física', 'relacional', 'profesional', 'espiritual', 'temporal'];

  // Weighted random pillar selection
  const rand = Math.random();
  let cumulative = 0;
  let selectedPillar: Pillar = 'prompt_del_dia';
  for (let i = 0; i < pillars.length; i++) {
    cumulative += weights[i];
    if (rand <= cumulative) {
      selectedPillar = pillars[i];
      break;
    }
  }

  const avoidOptions = pillars.filter(p => p !== selectedPillar);
  const avoid = avoidOptions[Math.floor(Math.random() * avoidOptions.length)];

  return {
    recommended_pillar: selectedPillar,
    recommended_type: 'post' as const,
    recommended_hour: 7,
    reasoning: `Posts de "${selectedPillar}" tuvieron ${randomBetween(20, 60)}% más saves esta semana`,
    dimension_suggestion: dimensions[Math.floor(Math.random() * dimensions.length)],
    avoid: `${avoid} tuvo bajo engagement`,
  };
}
