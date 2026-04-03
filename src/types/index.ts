export type ContentType = 'post' | 'carousel' | 'reel_script' | 'story';
export type Pillar = 'prompt_del_dia' | 'ciencia' | 'before_after';
export type ContentStatus = 'pending' | 'approved' | 'published' | 'rejected';
export type ReplySource = 'comment' | 'dm';
export type ReplyStatus = 'pending' | 'approved' | 'sent' | 'rejected';
export type ImageType = 'template' | 'ai_generated';
export type ApprovalAction = 'approve' | 'reject' | 'regenerate';

export interface AgentContent {
  id: string;
  type: ContentType;
  pillar: Pillar;
  caption: string;
  hashtags: string[];
  cta: string | null;
  image_url: string | null;
  image_type: ImageType | null;
  reel_script: string | null;
  brief_data: Brief | null;
  status: ContentStatus;
  scheduled_at: string | null;
  published_at: string | null;
  ig_post_id: string | null;
  created_at: string;
}

export interface AgentMetrics {
  id: string;
  metric_date: string;
  followers_count: number | null;
  follows_delta: number | null;
  total_reach: number | null;
  total_impressions: number | null;
  top_post_id: string | null;
  top_post_saves: number | null;
  top_post_shares: number | null;
  pillar_performance: Record<string, PillarMetric> | null;
  hour_performance: Record<string, number> | null;
  recommendations: Brief | null;
  created_at: string;
}

export interface PillarMetric {
  posts: number;
  avg_reach: number;
  avg_saves: number;
  avg_shares: number;
  avg_comments: number;
}

export interface Brief {
  recommended_pillar: Pillar;
  recommended_type: ContentType;
  recommended_hour: number;
  reasoning: string;
  dimension_suggestion: string;
  avoid: string;
}

export interface AgentReply {
  id: string;
  source: ReplySource;
  ig_item_id: string | null;
  original_text: string;
  generated_reply: string;
  status: ReplyStatus;
  created_at: string;
}

export interface AgentSetting {
  id: string;
  setting_key: string;
  setting_value: string;
  updated_at: string;
}

export interface CreatorOutput {
  caption: string;
  hashtags: string[];
  prompt_text?: string;
  pillar: Pillar;
  cta: string;
  type: ContentType;
}

export interface MockInsights {
  reach: number;
  saves: number;
  shares: number;
  comments: number;
  likes: number;
}
