import { useTheme } from '../hooks/useTheme.jsx';
import { useState, useEffect } from 'react';
import { Card, StatCard } from '../components/UI.jsx';
import { analyticsAPI } from '../services/api.js';

const radius = { sm: 6, md: 10, lg: 14, xl: 18, full: 9999 };

function BarChart({ data, labels, color = '#22D3EE', colors }) {
  const max = Math.max(...data, 1);
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', gap: 6, height: 110 }}>
      {data.map((v, i) => {
        const isLast = i === data.length - 1;
        const pct = (v / max) * 100;
        return (
          <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 5, height: '100%', justifyContent: 'flex-end' }}>
            <div style={{
              width: '100%', borderRadius: '4px 4px 0 0',
              background: isLast
                ? `linear-gradient(180deg, ${color}, ${color}88)`
                : `linear-gradient(180deg, ${colors.surfaceHover}, ${colors.surfaceAlt})`,
              height: `${pct}%`, minHeight: v > 0 ? 3 : 0,
              transition: 'height 0.7s ease',
              boxShadow: isLast ? `0 0 8px ${color}44` : 'none',
            }} />
            <span style={{ fontSize: 9, color: colors.textMuted, fontFamily: "'JetBrains Mono',monospace" }}>{labels[i]}</span>
          </div>
        );
      })}
    </div>
  );
}

// Mini sparkline
function Sparkline({ data, color }) {
  if (!data || data.length < 2) return null;
  const max = Math.max(...data, 1);
  const w = 60, h = 24;
  const pts = data.map((v, i) => `${(i / (data.length - 1)) * w},${h - (v / max) * h}`).join(' ');
  return (
    <svg width={w} height={h} style={{ display: 'block' }}>
      <polyline points={pts} fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function DashboardPage() {
  const { colors } = useTheme();
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);
  const [mode,    setMode]    = useState('count');

  useEffect(() => {
    analyticsAPI.overview().then(r => setData(r.data)).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 12 }}>
      <div className="animate-spin" style={{ fontSize: 28, color: colors.cyan }}>⚙</div>
      <div style={{ fontSize: 12, color: colors.textMuted }}>Loading analytics...</div>
    </div>
  );
  if (!data) return null;

  const { totals, weeklyData, topHashtags, recentImages } = data;
  const chartVals   = weeklyData.map(d => mode === 'count' ? d.count : d.score);
  const chartLabels = weeklyData.map(d => d.label);

  // Stat cards config with distinct colors
  const stats = [
    { icon: '↑', label: 'Total Uploads',      value: totals.total,                 color: colors.blue,   gradient: 'blue'   },
    { icon: '✓', label: 'Completed Analyses', value: totals.completed,             color: colors.green,  gradient: 'green'  },
    { icon: '⭐',label: 'Saved Posts',         value: totals.saved,                 color: colors.yellow, gradient: 'yellow' },
    { icon: '⚡', label: 'Avg Viral Score',    value: totals.avgViralScore || '—',  color: colors.purple, gradient: 'purple' },
  ];

  return (
    <div className="page-scroll page-pad-lg">
      <div className="animate-fadeInUp">

        {/* Header */}
        <div style={{ marginBottom: 20 }}>
          <h2 style={{ fontSize: 18, fontWeight: 800, color: colors.textPrimary, margin: 0, letterSpacing: '-0.03em' }}>
            Analytics Overview
          </h2>
          <p style={{ fontSize: 12, color: colors.textMuted, margin: '4px 0 0' }}>Your content performance at a glance</p>
        </div>

        {/* KPIs */}
        <div className="grid-dash" style={{ marginBottom: 20 }}>
          {stats.map((s, i) => (
            <StatCard key={i} icon={s.icon} label={s.label} value={s.value} color={s.color} gradient={s.gradient} />
          ))}
        </div>

        <div className="dash-bottom" style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 16, marginBottom: 16 }}>
          {/* Chart */}
          <Card>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
              <div>
                <div style={{ fontSize: 13, fontWeight: 700, color: colors.textPrimary }}>Activity — Last 7 Days</div>
                <div style={{ fontSize: 10, color: colors.textMuted, marginTop: 2 }}>Daily uploads and viral scores</div>
              </div>
              <div style={{ display: 'flex', gap: 5 }}>
                {[
                  { id: 'count', label: 'Uploads', color: colors.cyan },
                  { id: 'score', label: 'Scores',  color: colors.purple },
                ].map(m => (
                  <button key={m.id} onClick={() => setMode(m.id)} style={{
                    padding: '4px 10px', borderRadius: radius.sm, fontSize: 10, fontWeight: 600,
                    background: mode === m.id ? m.color + '22' : 'transparent',
                    color: mode === m.id ? m.color : colors.textMuted,
                    border: `1px solid ${mode === m.id ? m.color + '44' : colors.border}`,
                    cursor: 'pointer', fontFamily: 'inherit',
                  }}>
                    {m.label}
                  </button>
                ))}
              </div>
            </div>
            <BarChart data={chartVals} labels={chartLabels} color={mode === 'count' ? colors.cyan : colors.purple} colors={colors} />
          </Card>

          {/* Top Hashtags */}
          <Card>
            <div style={{ fontSize: 13, fontWeight: 700, color: colors.textPrimary, marginBottom: 14 }}>Top Hashtags</div>
            {topHashtags.length === 0
              ? <div style={{ fontSize: 11, color: colors.textMuted, textAlign: 'center', padding: '20px 0' }}>Analyze images to see hashtags</div>
              : topHashtags.map((h, i) => {
                  const tagColor = [colors.cyan, colors.purple, colors.green, colors.pink, colors.yellow][i % 5];
                  return (
                    <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '7px 0', borderBottom: i < topHashtags.length - 1 ? `1px solid ${colors.border}` : 'none' }}>
                      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                        <span style={{ fontSize: 9, color: tagColor, fontWeight: 800, fontFamily: "'JetBrains Mono',monospace", width: 14 }}>#{i + 1}</span>
                        <span style={{ fontSize: 11, color: colors.textSecondary }}>{h._id}</span>
                      </div>
                      <span style={{ fontSize: 10, background: tagColor + '18', color: tagColor, padding: '1px 6px', borderRadius: 4, fontWeight: 600 }}>×{h.count}</span>
                    </div>
                  );
                })
            }
          </Card>
        </div>

        {/* Recent */}
        <Card>
          <div style={{ fontSize: 13, fontWeight: 700, color: colors.textPrimary, marginBottom: 14 }}>Recent Analyses</div>
          {recentImages.length === 0
            ? <div style={{ fontSize: 12, color: colors.textMuted, textAlign: 'center', padding: '28px 0' }}>No analyses yet — upload your first image</div>
            : (
              <div className="recent-strip" style={{ display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gap: 10 }}>
                {recentImages.map((img, i) => {
                  const score = img.analysis?.viralScore || 0;
                  const scoreColor = score >= 80 ? colors.green : score >= 60 ? colors.cyan : score >= 40 ? colors.yellow : colors.textMuted;
                  return (
                    <div key={i} style={{ background: colors.surfaceAlt, borderRadius: radius.md, overflow: 'hidden', border: `1px solid ${colors.border}`, transition: 'border-color 0.15s' }}
                      onMouseEnter={e => e.currentTarget.style.borderColor = colors.borderHover}
                      onMouseLeave={e => e.currentTarget.style.borderColor = colors.border}>
                      <img src={img.url} alt="" style={{ width: '100%', height: 90, objectFit: 'cover', display: 'block' }} />
                      <div style={{ padding: 9 }}>
                        <div style={{ fontSize: 10, color: colors.textMuted, marginBottom: 3, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{img.originalName || img.analysis?.scene || 'Image'}</div>
                        <div style={{ fontSize: 18, fontWeight: 800, color: scoreColor, fontFamily: "'JetBrains Mono',monospace" }}>{img.analysis?.viralScore || '—'}</div>
                        <div style={{ fontSize: 9, color: colors.textMuted }}>viral score</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )
          }
        </Card>
      </div>
    </div>
  );
}
