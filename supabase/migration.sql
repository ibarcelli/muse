-- MUSA — Supabase Migration
-- Proyecto: etyenbpxatetgtgaqmsr
-- Ejecutar en Supabase SQL Editor

-- Piezas de contenido generadas por el agente
CREATE TABLE agent_content (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  type TEXT NOT NULL CHECK (type IN ('post', 'carousel', 'reel_script', 'story')),
  pillar TEXT NOT NULL CHECK (pillar IN ('prompt_del_dia', 'ciencia', 'before_after')),
  caption TEXT NOT NULL,
  hashtags TEXT[] NOT NULL,
  cta TEXT,
  image_url TEXT,
  image_type TEXT CHECK (image_type IN ('template', 'ai_generated')),
  reel_script TEXT,
  brief_data JSONB,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'published', 'rejected')),
  scheduled_at TIMESTAMPTZ,
  published_at TIMESTAMPTZ,
  ig_post_id TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Métricas diarias de Instagram
CREATE TABLE agent_metrics (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  metric_date DATE NOT NULL UNIQUE,
  followers_count INTEGER,
  follows_delta INTEGER,
  total_reach INTEGER,
  total_impressions INTEGER,
  top_post_id TEXT,
  top_post_saves INTEGER,
  top_post_shares INTEGER,
  pillar_performance JSONB,
  hour_performance JSONB,
  recommendations JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Respuestas a comentarios y DMs
CREATE TABLE agent_replies (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  source TEXT NOT NULL CHECK (source IN ('comment', 'dm')),
  ig_item_id TEXT,
  original_text TEXT NOT NULL,
  generated_reply TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'sent', 'rejected')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Settings del agente
CREATE TABLE agent_settings (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  setting_key TEXT NOT NULL UNIQUE,
  setting_value TEXT NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Insertar settings iniciales
INSERT INTO agent_settings (setting_key, setting_value) VALUES
  ('publish_approval', 'required'),
  ('comment_reply_approval', 'required'),
  ('dm_reply_approval', 'required'),
  ('daily_post_enabled', 'true'),
  ('max_posts_per_day', '1'),
  ('posting_hour', '7'),
  ('autonomy_mode', 'manual');

-- Log de WhatsApp (para cuando se conecte)
CREATE TABLE agent_whatsapp_log (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  direction TEXT NOT NULL CHECK (direction IN ('inbound', 'outbound')),
  message_text TEXT,
  media_url TEXT,
  action_taken TEXT,
  related_content_id UUID REFERENCES agent_content(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS: habilitar con políticas permisivas (agente interno, no multiusuario)
ALTER TABLE agent_content ENABLE ROW LEVEL SECURITY;
ALTER TABLE agent_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE agent_replies ENABLE ROW LEVEL SECURITY;
ALTER TABLE agent_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE agent_whatsapp_log ENABLE ROW LEVEL SECURITY;

CREATE POLICY "agent_content_all" ON agent_content FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "agent_metrics_all" ON agent_metrics FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "agent_replies_all" ON agent_replies FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "agent_settings_all" ON agent_settings FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "agent_whatsapp_log_all" ON agent_whatsapp_log FOR ALL USING (true) WITH CHECK (true);

-- Bucket de Storage para imágenes (ejecutar manualmente o via API)
-- INSERT INTO storage.buckets (id, name, public) VALUES ('agent-images', 'agent-images', true);
