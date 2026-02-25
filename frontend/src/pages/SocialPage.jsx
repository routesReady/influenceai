import { useTheme } from '../hooks/useTheme.jsx';
import { useState, useEffect } from 'react';
import { Card, Button, Input, Badge } from '../components/UI.jsx';

const radius = { sm: 6, md: 10, lg: 14, xl: 18, full: 9999 };

import { socialAPI } from '../services/api.js';
import { useAuth } from '../hooks/useAuth.jsx';

// Real SVG logos for social platforms
function PlatformLogo({ id, size = 22 }) {
  const logos = {
    instagram: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <defs>
          <linearGradient id="ig-grad" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#FFDC80"/>
            <stop offset="25%" stopColor="#FCAF45"/>
            <stop offset="50%" stopColor="#F77737"/>
            <stop offset="75%" stopColor="#F56040"/>
            <stop offset="100%" stopColor="#833AB4"/>
          </linearGradient>
        </defs>
        <rect x="2" y="2" width="20" height="20" rx="6" fill="url(#ig-grad)"/>
        <circle cx="12" cy="12" r="4" stroke="white" strokeWidth="1.8" fill="none"/>
        <circle cx="17.5" cy="6.5" r="1.2" fill="white"/>
      </svg>
    ),
    twitter: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <rect width="24" height="24" rx="6" fill="#000"/>
        <path d="M13.26 10.89L18.5 5h-1.24l-4.55 5.12L9 5H5l5.51 7.78L5 19h1.24l4.82-5.43L14.99 19H19l-5.74-8.11z" fill="white"/>
      </svg>
    ),
    facebook: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <rect width="24" height="24" rx="6" fill="#1877F2"/>
        <path d="M16 8h-2a1 1 0 00-1 1v2h3l-.5 3H13v7h-3v-7H8v-3h2V9a4 4 0 014-4h2v3z" fill="white"/>
      </svg>
    ),
    linkedin: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <rect width="24" height="24" rx="6" fill="#0A66C2"/>
        <path d="M7 10h2v7H7v-7zM8 8.5a1 1 0 110-2 1 1 0 010 2z" fill="white"/>
        <path d="M11 10h2v1h.05A2.5 2.5 0 0115.5 10c2 0 2.5 1.3 2.5 3v4h-2v-3.5c0-.8-.3-1.5-1-1.5s-1.2.8-1.2 1.5V17H11v-7z" fill="white"/>
      </svg>
    ),
    tiktok: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <rect width="24" height="24" rx="6" fill="#010101"/>
        <path d="M17 8.5a4 4 0 01-4-4v-.5h-2.5v10a2 2 0 11-2-2v-2.5a4.5 4.5 0 104.5 4.5V10a6.5 6.5 0 004 1.4V9A4 4 0 0117 8.5z" fill="white"/>
        <path d="M17 8.5a4 4 0 01-4-4v-.5h-2.5v10a2 2 0 11-2-2v-2.5" stroke="#69C9D0" strokeWidth="0.5" fill="none"/>
      </svg>
    ),
    pinterest: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <rect width="24" height="24" rx="6" fill="#E60023"/>
        <path d="M12 4C7.58 4 4 7.58 4 12c0 3.37 2.07 6.29 5.04 7.5-.07-.62-.14-1.57.03-2.25.15-.61 1.02-4.32 1.02-4.32s-.26-.52-.26-1.29c0-1.21.7-2.11 1.57-2.11.74 0 1.1.56 1.1 1.23 0 .75-.48 1.87-.73 2.9-.21.87.43 1.57 1.28 1.57 1.54 0 2.57-1.97 2.57-4.3 0-1.77-1.19-3.01-2.89-3.01-1.97 0-3.12 1.48-3.12 3.01 0 .59.23 1.23.51 1.57.06.07.07.13.05.2-.05.22-.17.69-.19.79-.03.13-.1.16-.23.09-1.06-.49-1.72-2.04-1.72-3.28 0-2.67 1.94-5.12 5.59-5.12 2.94 0 5.22 2.09 5.22 4.89 0 2.92-1.84 5.26-4.4 5.26-.86 0-1.67-.45-1.95-.97l-.53 1.97c-.19.74-.71 1.66-1.06 2.23.8.25 1.65.38 2.52.38 4.42 0 8-3.58 8-8s-3.58-8-8-8z" fill="white"/>
      </svg>
    ),
  };
  return logos[id] || <span style={{ fontSize: size * 0.7 }}>📱</span>;
}

const PLATFORMS = [
  { id: 'instagram', label: 'Instagram', color: '#E1306C', desc: 'Photos, Reels & Stories' },
  { id: 'twitter',   label: 'X (Twitter)', color: '#000000', desc: 'Tweets & Threads' },
  { id: 'facebook',  label: 'Facebook',   color: '#1877F2', desc: 'Posts & Stories' },
  { id: 'linkedin',  label: 'LinkedIn',   color: '#0A66C2', desc: 'Professional Content' },
  { id: 'tiktok',    label: 'TikTok',     color: '#69C9D0', desc: 'Short Videos & Posts' },
  { id: 'pinterest', label: 'Pinterest',  color: '#E60023', desc: 'Pins & Boards' },
];

function ConnectModal({ platform, onClose, onConnected }) {
  const { colors } = useTheme();
  const [form, setForm] = useState({ username: '', followers: '', following: '', engagementRate: '', avgLikes: '', avgComments: '', audienceTimezone: 'UTC' });
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState('');
  const p = PLATFORMS.find(p => p.id === platform);
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const submit = async () => {
    if (!form.username.trim()) { setError('Username is required'); return; }
    setLoading(true); setError('');
    try {
      const res = await socialAPI.connect({ platform, ...form });
      onConnected(res.user);
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  };

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.88)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
      <Card style={{ width: 460, maxHeight: '90vh', overflow: 'auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <div style={{ width: 42, height: 42, borderRadius: radius.md, background: p?.color + '18', border: `1px solid ${p?.color}33`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <PlatformLogo id={platform} size={24} />
            </div>
            <div>
              <div style={{ fontSize: 14, fontWeight: 700, color: colors.textPrimary }}>Connect {p?.label}</div>
              <div style={{ fontSize: 11, color: colors.textMuted }}>Enter your account details for personalized AI recommendations</div>
            </div>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: colors.textMuted, cursor: 'pointer', fontSize: 18 }}>×</button>
        </div>

        {error && <div style={{ background: colors.red + '15', border: `1px solid ${colors.red}33`, borderRadius: radius.md, padding: '8px 12px', marginBottom: 14, fontSize: 12, color: colors.red }}>⚠ {error}</div>}

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {[
            { key: 'username',       label: 'Username',         placeholder: '@yourusername' },
            { key: 'followers',      label: 'Followers',        placeholder: 'e.g. 12500' },
            { key: 'following',      label: 'Following',        placeholder: 'e.g. 800' },
            { key: 'engagementRate', label: 'Engagement Rate %',placeholder: 'e.g. 3.5' },
            { key: 'avgLikes',       label: 'Avg Likes/Post',   placeholder: 'e.g. 420' },
            { key: 'avgComments',    label: 'Avg Comments/Post',placeholder: 'e.g. 32' },
          ].map(f => (
            <div key={f.key}>
              <label style={{ fontSize: 11, fontWeight: 600, color: colors.textSecondary, display: 'block', marginBottom: 5 }}>{f.label}</label>
              <Input value={form[f.key]} onChange={e => set(f.key, e.target.value)} placeholder={f.placeholder} />
            </div>
          ))}
          <div>
            <label style={{ fontSize: 11, fontWeight: 600, color: colors.textSecondary, display: 'block', marginBottom: 5 }}>Audience Timezone</label>
            <select value={form.audienceTimezone} onChange={e => set('audienceTimezone', e.target.value)} style={{
              background: colors.surfaceAlt, border: `1px solid ${colors.border}`, borderRadius: radius.md,
              padding: '10px 14px', color: colors.textPrimary, fontSize: 13, outline: 'none', width: '100%', fontFamily: 'inherit',
            }}>
              {['UTC','US/Eastern','US/Pacific','US/Central','Europe/London','Europe/Paris','Asia/Kolkata','Asia/Tokyo','Asia/Dubai','Australia/Sydney'].map(tz => (
                <option key={tz} value={tz}>{tz}</option>
              ))}
            </select>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 8, marginTop: 20 }}>
          <Button variant="outline" fullWidth onClick={onClose}>Cancel</Button>
          <Button variant="primary" fullWidth onClick={submit} disabled={loading}>
            {loading ? '⚙ Connecting...' : `Connect ${p?.label}`}
          </Button>
        </div>
        <p style={{ fontSize: 10, color: colors.textMuted, marginTop: 14, textAlign: 'center', lineHeight: 1.6 }}>
          Your data is stored securely and used only to personalize AI posting time recommendations.
        </p>
      </Card>
    </div>
  );
}

export default function SocialPage() {
  const { colors } = useTheme();
  const radius = { sm: 6, md: 10, lg: 14, xl: 18, full: 9999 };
  const { user, setUser } = useAuth();
  const [connecting, setConnecting] = useState(null);
  const [disconnecting, setDisconnecting] = useState(null);
  const [msg, setMsg] = useState('');

  const connectedMap = {};
  (user?.socialAccounts || []).forEach(a => { connectedMap[a.platform] = a; });

  const handleConnected = (updatedUser) => {
    setUser(updatedUser);
    setConnecting(null);
    setMsg('Account connected! AI will now use your profile data for recommendations.');
    setTimeout(() => setMsg(''), 4000);
  };

  const disconnect = async (platform) => {
    setDisconnecting(platform);
    try {
      const res = await socialAPI.disconnect(platform);
      setUser(res.user);
      setMsg(`${platform} disconnected`);
      setTimeout(() => setMsg(''), 3000);
    } catch (e) { console.error(e); }
    finally { setDisconnecting(null); }
  };

  const connectedCount = user?.socialAccounts?.filter(a=>a.connected).length || 0;

  return (
    <div className="page-scroll page-pad-lg">
      <div className="animate-fadeInUp">
        {/* Header */}
        <div style={{ marginBottom: 24 }}>
          <h2 style={{ fontSize: 18, fontWeight: 800, color: colors.textPrimary, margin: 0, letterSpacing: '-0.02em' }}>Social Accounts</h2>
          <p style={{ fontSize: 12, color: colors.textMuted, margin: '4px 0 0' }}>
            Connect your accounts so AI can give you personalized, data-driven posting time recommendations
          </p>
        </div>

        {msg && (
          <div style={{ background: colors.green + '15', border: `1px solid ${colors.green}33`, borderRadius: radius.md, padding: '10px 14px', marginBottom: 18, fontSize: 12, color: colors.green }}>
            ✓ {msg}
          </div>
        )}

        {/* AI personalization banner */}
        {connectedCount > 0 && (
          <div style={{ background: 'linear-gradient(135deg, #A78BFA18, #60A5FA12)', border: `1px solid ${colors.purple}30`, borderRadius: radius.lg, padding: '14px 18px', marginBottom: 20, display: 'flex', gap: 12, alignItems: 'center' }}>
            <div style={{ width: 36, height: 36, borderRadius: radius.md, background: colors.purple + '22', border: `1px solid ${colors.purple}44`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, flexShrink: 0 }}>🤖</div>
            <div>
              <div style={{ fontSize: 13, fontWeight: 600, color: colors.textPrimary }}>AI Personalization Active</div>
              <div style={{ fontSize: 11, color: colors.textSecondary }}>
                <span style={{ color: colors.purple, fontWeight: 700 }}>{connectedCount}</span> account{connectedCount !== 1 ? 's' : ''} connected —
                your next analysis will include personalized posting time predictions.
              </div>
            </div>
          </div>
        )}

        {/* Platform grid */}
        <div className="social-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 14, marginBottom: 24 }}>
          {PLATFORMS.map(p => {
            const acct = connectedMap[p.id];
            return (
              <Card key={p.id} style={{ background: acct ? `${p.color}08` : colors.surface, border: `1px solid ${acct ? p.color + '30' : colors.border}` }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14 }}>
                  {/* Icon */}
                  <div style={{ width: 46, height: 46, borderRadius: radius.md, background: p.color + '12', border: `1px solid ${p.color}25`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <PlatformLogo id={p.id} size={26} />
                  </div>
                  {/* Info */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 2 }}>
                      <span style={{ fontSize: 13, fontWeight: 700, color: colors.textPrimary }}>{p.label}</span>
                      {acct
                        ? <Badge color={colors.green}>● Connected</Badge>
                        : <Badge color={colors.textMuted}>Not linked</Badge>
                      }
                    </div>
                    <div style={{ fontSize: 10, color: colors.textMuted, marginBottom: 10 }}>{p.desc}</div>

                    {acct ? (
                      <>
                        <div style={{ fontSize: 11, color: colors.textSecondary, marginBottom: 10 }}>@{acct.username}</div>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 6, marginBottom: 12 }}>
                          {[
                            { label: 'Followers', value: acct.followers >= 1000 ? `${(acct.followers/1000).toFixed(1)}K` : acct.followers },
                            { label: 'Eng. Rate', value: `${acct.engagementRate}%` },
                            { label: 'Avg Likes', value: acct.avgLikes },
                          ].map((s, i) => (
                            <div key={i} style={{ background: colors.surface, borderRadius: radius.sm, padding: '6px 8px', textAlign: 'center', border: `1px solid ${colors.border}` }}>
                              <div style={{ fontSize: 13, fontWeight: 700, color: p.color }}>{s.value}</div>
                              <div style={{ fontSize: 9, color: colors.textMuted }}>{s.label}</div>
                            </div>
                          ))}
                        </div>
                        {acct.bestPostingTimes?.length > 0 && (
                          <div style={{ marginBottom: 12 }}>
                            <div style={{ fontSize: 10, color: colors.textMuted, marginBottom: 5 }}>Best posting times:</div>
                            <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                              {acct.bestPostingTimes.slice(0,3).map((t, i) => (
                                <span key={i} style={{ fontSize: 10, background: p.color + '18', border: `1px solid ${p.color}33`, borderRadius: 4, padding: '2px 7px', color: p.color }}>
                                  {t.day} {t.time}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                        <div style={{ display: 'flex', gap: 6 }}>
                          <Button variant="outline" size="sm" onClick={() => setConnecting(p.id)}>Update</Button>
                          <Button variant="danger" size="sm" onClick={() => disconnect(p.id)} disabled={disconnecting === p.id}>
                            {disconnecting === p.id ? '...' : 'Disconnect'}
                          </Button>
                        </div>
                      </>
                    ) : (
                      <>
                        <div style={{ fontSize: 11, color: colors.textMuted, marginBottom: 12, lineHeight: 1.5 }}>
                          Connect to get AI-powered personalized posting time recommendations for your audience.
                        </div>
                        <Button variant="secondary" size="sm" onClick={() => setConnecting(p.id)}>
                          Connect {p.label}
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>

        {/* How it works */}
        <Card style={{ background: colors.surfaceAlt }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: colors.textPrimary, marginBottom: 14 }}>How AI uses your account data</div>
          <div className="how-ai-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 16 }}>
            {[
              { icon: '📊', title: 'Analyzes your audience', desc: 'Your follower count, engagement rate, and posting history tell AI when your audience is most active.', color: colors.blue },
              { icon: '⏰', title: 'Predicts optimal times',  desc: 'AI cross-references your profile data with platform-wide trends to give you a precise posting window.', color: colors.cyan },
              { icon: '🎯', title: 'Personalizes per image',  desc: 'Each image analysis includes custom timing specific to your account — not generic advice.', color: colors.purple },
            ].map((item, i) => (
              <div key={i} style={{ padding: '14px', background: item.color + '08', borderRadius: radius.md, border: `1px solid ${item.color}20` }}>
                <div style={{ fontSize: 20, marginBottom: 8 }}>{item.icon}</div>
                <div style={{ fontSize: 12, fontWeight: 600, color: colors.textPrimary, marginBottom: 4 }}>{item.title}</div>
                <div style={{ fontSize: 11, color: colors.textMuted, lineHeight: 1.6 }}>{item.desc}</div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {connecting && (
        <ConnectModal platform={connecting} onClose={() => setConnecting(null)} onConnected={handleConnected} />
      )}
    </div>
  );
}
