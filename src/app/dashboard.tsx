'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { createClient } from '@supabase/supabase-js';

type ContentItem = {
  id: string;
  type: string;
  pillar: string;
  caption: string;
  hashtags: string[];
  cta: string | null;
  image_url: string | null;
  status: string;
  published_at: string | null;
  created_at: string;
};

type MetricItem = {
  metric_date: string;
  followers_count: number;
  total_reach: number;
  top_post_saves: number;
};

type SettingItem = {
  setting_key: string;
  setting_value: string;
};

const PILLAR_LABELS: Record<string, string> = {
  prompt_del_dia: 'Prompt del día',
  ciencia: 'Ciencia detrás',
  before_after: 'Before/After',
};

export default function Dashboard() {
  const supabase = useMemo(() => createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  ), []);
  const [authenticated, setAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [tab, setTab] = useState<'pending' | 'published' | 'metrics' | 'settings'>('pending');
  const [pending, setPending] = useState<ContentItem[]>([]);
  const [published, setPublished] = useState<ContentItem[]>([]);
  const [metrics, setMetrics] = useState<MetricItem[]>([]);
  const [settings, setSettings] = useState<SettingItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [message, setMessage] = useState('');

  const fetchData = useCallback(async () => {
    const [pendingRes, publishedRes, metricsRes, settingsRes] = await Promise.all([
      supabase.from('agent_content').select('*').in('status', ['pending', 'approved']).order('created_at', { ascending: false }),
      supabase.from('agent_content').select('*').eq('status', 'published').order('published_at', { ascending: false }).limit(20),
      supabase.from('agent_metrics').select('*').order('metric_date', { ascending: false }).limit(7),
      supabase.from('agent_settings').select('*'),
    ]);

    setPending(pendingRes.data || []);
    setPublished(publishedRes.data || []);
    setMetrics(metricsRes.data || []);
    setSettings(settingsRes.data || []);
  }, []);

  useEffect(() => {
    if (authenticated) fetchData();
  }, [authenticated, fetchData]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === process.env.NEXT_PUBLIC_DASHBOARD_PASSWORD) {
      setAuthenticated(true);
    } else {
      setMessage('Contraseña incorrecta');
    }
  };

  const handleAction = async (contentId: string, action: 'approve' | 'reject' | 'regenerate') => {
    setLoading(true);
    setMessage('');
    try {
      const res = await fetch('/api/approve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contentId, action }),
      });
      const data = await res.json();
      if (data.success) {
        setMessage(`${action === 'approve' ? 'Aprobado' : action === 'reject' ? 'Rechazado' : 'Regenerando'}...`);
        await fetchData();
      } else {
        setMessage(`Error: ${data.error}`);
      }
    } catch {
      setMessage('Error de conexión');
    }
    setLoading(false);
  };

  const handlePublish = async (contentId: string) => {
    setLoading(true);
    try {
      const res = await fetch('/api/publish', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contentId }),
      });
      const data = await res.json();
      if (data.success) {
        setMessage('Publicado exitosamente');
        await fetchData();
      } else {
        setMessage(`Error: ${data.error}`);
      }
    } catch {
      setMessage('Error de conexión');
    }
    setLoading(false);
  };

  const handleGenerate = async () => {
    setGenerating(true);
    setMessage('Generando contenido...');
    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (data.success) {
        setMessage('Contenido generado exitosamente');
        await fetchData();
      } else {
        setMessage(`Error: ${data.error}`);
      }
    } catch {
      setMessage('Error al generar contenido');
    }
    setGenerating(false);
  };

  const handleSettingUpdate = async (key: string, value: string) => {
    await supabase
      .from('agent_settings')
      .update({ setting_value: value, updated_at: new Date().toISOString() })
      .eq('setting_key', key);
    await fetchData();
  };

  if (!authenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <form onSubmit={handleLogin} className="bg-[#1a1a1a] p-8 rounded-lg border border-[#2a2a2a] w-80">
          <h1 className="text-2xl font-bold text-[#c9a96e] mb-1 font-[family-name:var(--font-cormorant)]">MUSA</h1>
          <p className="text-[#888] text-sm mb-6">Dashboard de @promptyou.app</p>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Contraseña"
            className="w-full bg-[#0d0d0d] border border-[#2a2a2a] rounded px-3 py-2 mb-4 text-sm focus:outline-none focus:border-[#c9a96e]"
          />
          <button type="submit" className="w-full bg-[#c9a96e] text-[#0d0d0d] py-2 rounded font-semibold text-sm hover:bg-[#e2d1a8] transition">
            Entrar
          </button>
          {message && <p className="text-red-400 text-xs mt-3">{message}</p>}
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-[#c9a96e] font-[family-name:var(--font-cormorant)]">MUSA</h1>
          <p className="text-[#888] text-sm">AI Content Agent — @promptyou.app</p>
        </div>
        <button
          onClick={handleGenerate}
          disabled={generating}
          className="bg-[#c9a96e] text-[#0d0d0d] px-5 py-2 rounded font-semibold text-sm hover:bg-[#e2d1a8] transition disabled:opacity-50"
        >
          {generating ? 'Generando...' : 'Generar Ahora'}
        </button>
      </div>

      {message && (
        <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded px-4 py-2 mb-4 text-sm text-[#e2d1a8]">
          {message}
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-1 mb-6 border-b border-[#2a2a2a]">
        {(['pending', 'published', 'metrics', 'settings'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 text-sm font-medium transition ${
              tab === t
                ? 'text-[#c9a96e] border-b-2 border-[#c9a96e]'
                : 'text-[#888] hover:text-[#f0f0f0]'
            }`}
          >
            {t === 'pending' ? 'Pendiente' : t === 'published' ? 'Publicado' : t === 'metrics' ? 'Métricas' : 'Settings'}
            {t === 'pending' && pending.length > 0 && (
              <span className="ml-1.5 bg-[#c9a96e] text-[#0d0d0d] text-xs px-1.5 py-0.5 rounded-full">{pending.length}</span>
            )}
          </button>
        ))}
      </div>

      {/* Pending Content */}
      {tab === 'pending' && (
        <div className="space-y-4">
          {pending.length === 0 && <p className="text-[#888] text-sm">No hay contenido pendiente.</p>}
          {pending.map((item) => (
            <div key={item.id} className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg p-5">
              <div className="flex items-start gap-4">
                {item.image_url && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={item.image_url} alt="" className="w-32 h-40 object-cover rounded" />
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-xs bg-[#2a2a2a] text-[#c9a96e] px-2 py-0.5 rounded">
                      {PILLAR_LABELS[item.pillar] || item.pillar}
                    </span>
                    <span className="text-xs text-[#888]">{item.type}</span>
                    <span className={`text-xs px-2 py-0.5 rounded ${
                      item.status === 'approved' ? 'bg-green-900/30 text-green-400' : 'bg-yellow-900/30 text-yellow-400'
                    }`}>
                      {item.status}
                    </span>
                  </div>
                  <p className="text-sm mb-2 whitespace-pre-wrap">{item.caption}</p>
                  <p className="text-xs text-[#888] mb-3">{item.hashtags?.join(' ')}</p>
                  <div className="flex gap-2">
                    {item.status === 'pending' && (
                      <>
                        <button onClick={() => handleAction(item.id, 'approve')} disabled={loading}
                          className="bg-green-700 text-white px-3 py-1 rounded text-xs hover:bg-green-600 disabled:opacity-50">
                          Aprobar
                        </button>
                        <button onClick={() => handleAction(item.id, 'reject')} disabled={loading}
                          className="bg-red-800 text-white px-3 py-1 rounded text-xs hover:bg-red-700 disabled:opacity-50">
                          Rechazar
                        </button>
                        <button onClick={() => handleAction(item.id, 'regenerate')} disabled={loading}
                          className="bg-[#2a2a2a] text-[#e2d1a8] px-3 py-1 rounded text-xs hover:bg-[#333] disabled:opacity-50">
                          Regenerar
                        </button>
                      </>
                    )}
                    {item.status === 'approved' && (
                      <button onClick={() => handlePublish(item.id)} disabled={loading}
                        className="bg-[#c9a96e] text-[#0d0d0d] px-4 py-1 rounded text-xs font-semibold hover:bg-[#e2d1a8] disabled:opacity-50">
                        Publicar
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Published Content */}
      {tab === 'published' && (
        <div className="space-y-3">
          {published.length === 0 && <p className="text-[#888] text-sm">No hay contenido publicado aún.</p>}
          {published.map((item) => (
            <div key={item.id} className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg p-4 flex items-center gap-4">
              {item.image_url && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={item.image_url} alt="" className="w-16 h-20 object-cover rounded" />
              )}
              <div className="flex-1 min-w-0">
                <span className="text-xs text-[#c9a96e]">{PILLAR_LABELS[item.pillar]}</span>
                <p className="text-sm truncate">{item.caption}</p>
              </div>
              <span className="text-xs text-[#888] whitespace-nowrap">
                {item.published_at ? new Date(item.published_at).toLocaleDateString('es') : ''}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Metrics */}
      {tab === 'metrics' && (
        <div>
          {metrics.length === 0 && <p className="text-[#888] text-sm">No hay métricas aún. Ejecuta &quot;Generar Ahora&quot; primero.</p>}
          <div className="grid grid-cols-3 gap-4 mb-6">
            {metrics[0] && (
              <>
                <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg p-4 text-center">
                  <p className="text-2xl font-bold text-[#c9a96e]">{metrics[0].followers_count}</p>
                  <p className="text-xs text-[#888] mt-1">Seguidores</p>
                </div>
                <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg p-4 text-center">
                  <p className="text-2xl font-bold text-[#c9a96e]">{metrics[0].total_reach}</p>
                  <p className="text-xs text-[#888] mt-1">Reach Total</p>
                </div>
                <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg p-4 text-center">
                  <p className="text-2xl font-bold text-[#c9a96e]">{metrics[0].top_post_saves}</p>
                  <p className="text-xs text-[#888] mt-1">Top Saves</p>
                </div>
              </>
            )}
          </div>
          {/* Simple bar chart */}
          <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg p-5">
            <h3 className="text-sm text-[#888] mb-4">Reach — Últimos 7 días</h3>
            <div className="flex items-end gap-2 h-32">
              {[...metrics].reverse().map((m) => {
                const maxReach = Math.max(...metrics.map((x) => x.total_reach || 1));
                const pct = ((m.total_reach || 0) / maxReach) * 100;
                return (
                  <div key={m.metric_date} className="flex-1 flex flex-col items-center gap-1">
                    <span className="text-xs text-[#888]">{m.total_reach}</span>
                    <div className="w-full bg-[#c9a96e] rounded-t" style={{ height: `${pct}%` }} />
                    <span className="text-xs text-[#666]">{m.metric_date.slice(5)}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Settings */}
      {tab === 'settings' && (
        <div className="space-y-3">
          {settings.map((s) => (
            <div key={s.setting_key} className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg p-4 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">{s.setting_key.replace(/_/g, ' ')}</p>
              </div>
              {['true', 'false'].includes(s.setting_value) ? (
                <button
                  onClick={() => handleSettingUpdate(s.setting_key, s.setting_value === 'true' ? 'false' : 'true')}
                  className={`w-12 h-6 rounded-full transition ${
                    s.setting_value === 'true' ? 'bg-[#c9a96e]' : 'bg-[#2a2a2a]'
                  } relative`}
                >
                  <span className={`absolute w-5 h-5 rounded-full bg-white top-0.5 transition ${
                    s.setting_value === 'true' ? 'right-0.5' : 'left-0.5'
                  }`} />
                </button>
              ) : s.setting_value === 'manual' || s.setting_value === 'auto' ? (
                <button
                  onClick={() => handleSettingUpdate(s.setting_key, s.setting_value === 'manual' ? 'auto' : 'manual')}
                  className={`px-3 py-1 rounded text-xs font-semibold ${
                    s.setting_value === 'auto' ? 'bg-[#c9a96e] text-[#0d0d0d]' : 'bg-[#2a2a2a] text-[#888]'
                  }`}
                >
                  {s.setting_value}
                </button>
              ) : (
                <input
                  defaultValue={s.setting_value}
                  onBlur={(e) => handleSettingUpdate(s.setting_key, e.target.value)}
                  className="bg-[#0d0d0d] border border-[#2a2a2a] rounded px-2 py-1 text-sm w-20 text-center focus:outline-none focus:border-[#c9a96e]"
                />
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
