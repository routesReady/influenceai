import { useTheme } from '../hooks/useTheme.jsx';
import { useState } from 'react';
import { Card, Badge, Button, Input, ProgressBar } from '../components/UI.jsx';

// Shared radius constants accessible to all components in this file
const radius = { sm: 6, md: 10, lg: 14, xl: 18, full: 9999 };

import { imageAPI, analysisAPI, socialAPI } from '../services/api.js';
import { useAuth } from '../hooks/useAuth.jsx';

// Real SVG platform logos (inline, no dependencies)
function PlatformIcon({ id, size = 18 }) {
  const icons = {
    instagram: (<svg width={size} height={size} viewBox="0 0 24 24" fill="none"><defs><linearGradient id="ig2" x1="0%" y1="100%" x2="100%" y2="0%"><stop offset="0%" stopColor="#FFDC80"/><stop offset="50%" stopColor="#F56040"/><stop offset="100%" stopColor="#833AB4"/></linearGradient></defs><rect x="2" y="2" width="20" height="20" rx="6" fill="url(#ig2)"/><circle cx="12" cy="12" r="4" stroke="white" strokeWidth="1.8" fill="none"/><circle cx="17.5" cy="6.5" r="1.2" fill="white"/></svg>),
    twitter:   (<svg width={size} height={size} viewBox="0 0 24 24" fill="none"><rect width="24" height="24" rx="6" fill="#000"/><path d="M13.26 10.89L18.5 5h-1.24l-4.55 5.12L9 5H5l5.51 7.78L5 19h1.24l4.82-5.43L14.99 19H19l-5.74-8.11z" fill="white"/></svg>),
    facebook:  (<svg width={size} height={size} viewBox="0 0 24 24" fill="none"><rect width="24" height="24" rx="6" fill="#1877F2"/><path d="M16 8h-2a1 1 0 00-1 1v2h3l-.5 3H13v7h-3v-7H8v-3h2V9a4 4 0 014-4h2v3z" fill="white"/></svg>),
    linkedin:  (<svg width={size} height={size} viewBox="0 0 24 24" fill="none"><rect width="24" height="24" rx="6" fill="#0A66C2"/><path d="M7 10h2v7H7v-7zM8 8.5a1 1 0 110-2 1 1 0 010 2zM11 10h2v1h.05A2.5 2.5 0 0115.5 10c2 0 2.5 1.3 2.5 3v4h-2v-3.5c0-.8-.3-1.5-1-1.5s-1.2.8-1.2 1.5V17H11v-7z" fill="white"/></svg>),
    tiktok:    (<svg width={size} height={size} viewBox="0 0 24 24" fill="none"><rect width="24" height="24" rx="6" fill="#010101"/><path d="M17 8.5a4 4 0 01-4-4v-.5h-2.5v10a2 2 0 11-2-2v-2.5a4.5 4.5 0 104.5 4.5V10a6.5 6.5 0 004 1.4V9A4 4 0 0117 8.5z" fill="white"/></svg>),
    pinterest: (<svg width={size} height={size} viewBox="0 0 24 24" fill="none"><rect width="24" height="24" rx="6" fill="#E60023"/><path d="M12 4C7.58 4 4 7.58 4 12c0 3.37 2.07 6.29 5.04 7.5-.07-.62-.14-1.57.03-2.25.15-.61 1.02-4.32 1.02-4.32s-.26-.52-.26-1.29c0-1.21.7-2.11 1.57-2.11.74 0 1.1.56 1.1 1.23 0 .75-.48 1.87-.73 2.9-.21.87.43 1.57 1.28 1.57 1.54 0 2.57-1.97 2.57-4.3 0-1.77-1.19-3.01-2.89-3.01-1.97 0-3.12 1.48-3.12 3.01 0 .59.23 1.23.51 1.57.06.07.07.13.05.2-.05.22-.17.69-.19.79-.03.13-.1.16-.23.09-1.06-.49-1.72-2.04-1.72-3.28 0-2.67 1.94-5.12 5.59-5.12 2.94 0 5.22 2.09 5.22 4.89 0 2.92-1.84 5.26-4.4 5.26-.86 0-1.67-.45-1.95-.97l-.53 1.97c-.19.74-.71 1.66-1.06 2.23.8.25 1.65.38 2.52.38 4.42 0 8-3.58 8-8s-3.58-8-8-8z" fill="white"/></svg>),
  };
  return icons[id] || <span style={{ fontSize: size * 0.7 }}>📱</span>;
}

const PLATFORM_COLORS = { instagram: '#E1306C', twitter: '#000', facebook: '#1877F2', linkedin: '#0A66C2', tiktok: '#69C9D0', pinterest: '#E60023' };

function PostModal({ imageData, platform, caption, hashtags, onClose, onPosted }) {
  const [mode, setMode] = useState('now');
  const [scheduleDate, setScheduleDate] = useState('');
  const [scheduleTime, setScheduleTime] = useState('');
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState('');
  const pColor = PLATFORM_COLORS[platform] || colors.blue;

  const submit = async () => {
    setLoading(true); setError('');
    try {
      const scheduledAt = mode === 'schedule' && scheduleDate && scheduleTime
        ? new Date(`${scheduleDate}T${scheduleTime}`).toISOString() : null;
      const res = await socialAPI.post(imageData._id, { platform, caption, hashtags, ...(scheduledAt ? { scheduledAt } : {}) });
      onPosted(res.message);
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  };

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.9)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
      <Card style={{ width: 420 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            <div style={{ width: 36, height: 36, borderRadius: radius.md, background: pColor + '18', border: `1px solid ${pColor}33`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <PlatformIcon id={platform} size={20} />
            </div>
            <span style={{ fontSize: 14, fontWeight: 700, color: colors.textPrimary }}>
              Post to {platform.charAt(0).toUpperCase() + platform.slice(1)}
            </span>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: colors.textMuted, cursor: 'pointer', fontSize: 18 }}>×</button>
        </div>

        {error && <div style={{ background: colors.red+'15', border:`1px solid ${colors.red}33`, borderRadius: radius.md, padding:'8px 12px', marginBottom:14, fontSize:12, color:colors.red }}>⚠ {error}</div>}

        <div style={{ background: colors.surfaceAlt, borderRadius: radius.md, padding: 12, marginBottom: 14, border: `1px solid ${colors.border}` }}>
          <div style={{ fontSize: 10, color: colors.textMuted, marginBottom: 6 }}>Caption preview</div>
          <div style={{ fontSize: 12, color: colors.textSecondary, lineHeight: 1.6 }}>{caption}</div>
          <div style={{ fontSize: 11, color: pColor, marginTop: 8 }}>{hashtags?.join(' ')}</div>
        </div>

        <div style={{ display: 'flex', gap: 6, marginBottom: 16 }}>
          {['now', 'schedule'].map(m => (
            <button key={m} onClick={() => setMode(m)} style={{
              flex: 1, padding: '8px', background: mode===m ? pColor + '22' : colors.surfaceAlt,
              color: mode===m ? pColor : colors.textSecondary,
              border: `1px solid ${mode===m ? pColor + '44' : colors.border}`, borderRadius: radius.md,
              fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit',
            }}>
              {m === 'now' ? '▶ Post Now' : '📅 Schedule'}
            </button>
          ))}
        </div>

        {mode === 'schedule' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 16 }}>
            <div>
              <label style={{ fontSize: 11, color: colors.textMuted, display: 'block', marginBottom: 5 }}>Date</label>
              <Input type="date" value={scheduleDate} onChange={e => setScheduleDate(e.target.value)} />
            </div>
            <div>
              <label style={{ fontSize: 11, color: colors.textMuted, display: 'block', marginBottom: 5 }}>Time</label>
              <Input type="time" value={scheduleTime} onChange={e => setScheduleTime(e.target.value)} />
            </div>
          </div>
        )}

        <div style={{ display: 'flex', gap: 8 }}>
          <Button variant="outline" fullWidth onClick={onClose}>Cancel</Button>
          <Button variant="primary" fullWidth onClick={submit} disabled={loading || (mode==='schedule' && (!scheduleDate||!scheduleTime))}>
            {loading ? '⚙ Processing...' : mode==='now' ? '▶ Post Now' : '📅 Schedule Post'}
          </Button>
        </div>
      </Card>
    </div>
  );
}

function CaptionBattleCard({ cap, idx, colors }) {
  const [votes, setVotes] = useState(() => {
    try { return JSON.parse(localStorage.getItem('captionVotes') || '{}'); } catch { return {}; }
  });
  const key = `battle_${idx}`;
  const myVotes = votes[key] || 0;
  const totalVotes = Object.values(votes).reduce((a,b) => a+b, 0) || 1;
  const pct = Math.round((myVotes / totalVotes) * 100);
  const label = idx === 0 ? '🥊 A' : '🥊 B';
  const c = idx === 0 ? colors.cyan : colors.purple;

  const vote = () => {
    const next = { ...votes, [key]: (votes[key] || 0) + 1 };
    localStorage.setItem('captionVotes', JSON.stringify(next));
    setVotes(next);
  };

  return (
    <div style={{ background: c + '08', border:`1px solid ${c}25`, borderRadius:8, padding:'8px 10px', marginBottom:8 }}>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:5 }}>
        <span style={{ fontSize:10, fontWeight:700, color:c }}>{label} · {cap.tag}</span>
        <span style={{ fontSize:10, color: colors.textMuted }}>{pct}% votes</span>
      </div>
      <p style={{ fontSize:10, color: colors.textSecondary, margin:'0 0 8px', lineHeight:1.5 }}>{cap.text.slice(0,80)}{cap.text.length > 80 ? '...' : ''}</p>
      <div style={{ display:'flex', gap:6, alignItems:'center' }}>
        <div style={{ flex:1, height:3, background: colors.surfaceAlt, borderRadius:99, overflow:'hidden' }}>
          <div style={{ width:`${pct}%`, height:'100%', background:c, borderRadius:99, transition:'width 0.4s ease' }} />
        </div>
        <button onClick={vote} style={{ fontSize:9, padding:'3px 8px', borderRadius:6, background: c+'20', border:`1px solid ${c}40`, color:c, cursor:'pointer', fontWeight:700, fontFamily:'inherit' }}>Vote</button>
      </div>
    </div>
  );
}

export default function ResultsPage({ imageData, imageUrl, imageName, onNewAnalysis }) {
  const { colors } = useTheme();
  const { user }                 = useAuth();
  const [copied, setCopied]     = useState(null);
  const [captions, setCaptions] = useState(imageData?.analysis?.captions || []);
  const [chatInput, setChat]    = useState('');
  const [messages, setMessages] = useState([]);
  const [saved, setSaved]       = useState(imageData?.isSaved || false);
  const [saving, setSaving]     = useState(false);
  const [regenLoading, setRegen]= useState(false);
  const [postModal, setPostModal] = useState(null);
  const [postSuccess, setPostSuccess] = useState('');
  const analysis = imageData?.analysis || {};
  const connectedAccounts = user?.socialAccounts?.filter(a => a.connected) || [];

  const copyCaption = (idx, text) => {
    navigator.clipboard.writeText(text).catch(()=>{});
    setCopied(idx); setTimeout(() => setCopied(null), 2000);
  };

  const toggleSave = async () => {
    setSaving(true);
    try { await imageAPI.toggleSave(imageData._id, analysis.scene); setSaved(!saved); }
    catch(e){} finally { setSaving(false); }
  };

  const regenerate = async () => {
    setRegen(true);
    try { const r = await analysisAPI.regen(imageData._id); setCaptions(r.captions); }
    catch(e){} finally { setRegen(false); }
  };

  const sendMsg = () => {
    if (!chatInput.trim()) return;
    setMessages(p => [...p,
      { role:'user', text: chatInput.trim() },
      { role:'ai', text: `Based on your ${analysis.scene||'image'} analysis (Viral Score: ${analysis.viralScore}/100), I recommend Caption #1 for maximum reach. ${connectedAccounts.length > 0 ? `Your connected accounts show the best time to post is ${analysis.postingTimes?.[0]?.time} on ${analysis.postingTimes?.[0]?.platform}.` : 'Connect your social accounts for personalized timing recommendations.'} 🎯` },
    ]);
    setChat('');
  };

  const viralScore = analysis.viralScore || 0;
  const viralColor = viralScore >= 80 ? colors.green : viralScore >= 60 ? colors.cyan : viralScore >= 40 ? colors.yellow : colors.red;

  if (!imageData) return (
    <div style={{ height:'100%', display:'flex', alignItems:'center', justifyContent:'center' }}>
      <div style={{ textAlign:'center', color: colors.textMuted }}>
        <div style={{ fontSize:36, marginBottom:12 }}>⬆</div>
        <div style={{ fontSize:14, marginBottom:16 }}>Upload an image to see AI results</div>
        {onNewAnalysis && <Button variant="primary" onClick={onNewAnalysis}>+ Upload Image</Button>}
      </div>
    </div>
  );

  return (
    <div style={{ display:'flex', flexDirection:'column', height:'100%' }}>
      {/* New Analysis bar */}
      <div style={{ padding:'8px 16px', background: colors.surface, borderBottom:`1px solid ${colors.border}`, display:'flex', alignItems:'center', gap:10, flexShrink:0 }}>
        <span style={{ fontSize:11, color: colors.textMuted, flex:1 }}>Analysis for: <span style={{ color: colors.textSecondary, fontWeight:600 }}>{imageName}</span></span>
        {onNewAnalysis && <Button variant="secondary" size="sm" onClick={onNewAnalysis}>+ New Analysis</Button>}
      </div>
      <div className="page-scroll page-pad" style={{ flex:1 }}>
        <div className="grid-results">

          {/* ── Main ── */}
          <div className="grid-results-main">

            {/* User message bubble */}
            <div style={{ display:'flex', justifyContent:'flex-end' }}>
              <div style={{ background: colors.surfaceAlt, border:`1px solid ${colors.border}`, borderRadius:'14px 14px 3px 14px', padding:14, maxWidth:'68%' }}>
                <p style={{ fontSize:13, color: colors.textSecondary, margin:'0 0 10px' }}>Analyze this image and generate viral captions</p>
                <div style={{ borderRadius: radius.md, overflow:'hidden', border:`1px solid ${colors.border}` }}>
                  <img src={imageUrl} alt="uploaded" style={{ width:'100%', maxHeight:200, objectFit:'cover', display:'block' }} />
                  <div style={{ background: colors.surface, padding:'5px 10px', fontSize:10, color: colors.textMuted }}>↑ {imageName}</div>
                </div>
              </div>
            </div>

            {/* AI response */}
            <div style={{ display:'flex', gap:10 }}>
              {/* AI Avatar */}
              <div style={{ width:30, height:30, borderRadius: radius.md, background: 'linear-gradient(135deg,#fff,#d0d0d0)', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                <svg width="16" height="16" viewBox="0 0 18 18" fill="none"><circle cx="9" cy="9" r="2.2" fill="#080808"/><path d="M5.5 9a3.5 3.5 0 013.5-3.5" stroke="#080808" strokeWidth="1.4" strokeLinecap="round"/><path d="M12.5 9a3.5 3.5 0 01-3.5 3.5" stroke="#080808" strokeWidth="1.4" strokeLinecap="round"/><circle cx="14.5" cy="3.5" r="1.2" fill="#080808"/></svg>
              </div>
              <div style={{ flex:1, display:'flex', flexDirection:'column', gap:12 }}>

                {/* Image Summary */}
                <Card>
                  <div style={{ display:'flex', gap:14, alignItems:'flex-start', marginBottom:14 }}>
                    <img src={imageUrl} alt="" style={{ width:72, height:72, borderRadius: radius.md, objectFit:'cover', flexShrink:0, border:`1px solid ${colors.border}` }} />
                    <div style={{ flex:1 }}>
                      <div style={{ fontSize:13, fontWeight:700, color: colors.green, marginBottom:6 }}>✓ Analysis Complete</div>
                      <p style={{ fontSize:12, color: colors.textSecondary, lineHeight:1.7, margin:'0 0 8px' }}>{analysis.description}</p>
                      <div style={{ display:'flex', gap:6, flexWrap:'wrap' }}>
                        {analysis.scene && <Badge color={colors.cyan}>{analysis.scene}</Badge>}
                        {analysis.mood  && <Badge color={colors.purple}>{analysis.mood}</Badge>}
                      </div>
                    </div>
                  </div>
                  {/* Viral Score */}
                  <div style={{ background: viralColor + '10', borderRadius: radius.md, padding:14, border:`1px solid ${viralColor}25` }}>
                    <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:8 }}>
                      <span style={{ fontSize:12, fontWeight:600, color: colors.textPrimary }}>Viral Potential</span>
                      <span style={{ fontSize:24, fontWeight:800, color: viralColor, fontFamily:"'JetBrains Mono',monospace" }}>{analysis.viralScore}<span style={{ fontSize:12, color: colors.textMuted }}>/100</span></span>
                    </div>
                    <ProgressBar value={analysis.viralScore} color={viralColor} height={5} />
                    {analysis.viralReason && <p style={{ fontSize:11, color: colors.textMuted, marginTop:8 }}>{analysis.viralReason}</p>}
                  </div>
                </Card>

                {/* Captions */}
                <Card>
                  <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:14 }}>
                    <div style={{ fontSize:13, fontWeight:700, color: colors.textPrimary }}>Caption Suggestions</div>
                    <Button variant="ghost" size="sm" onClick={regenerate} disabled={regenLoading}>{regenLoading ? '⚙ ...' : '↺ Regenerate'}</Button>
                  </div>
                  {captions.map((cap, idx) => {
                    const capColors = [colors.cyan, colors.purple, colors.green];
                    const c = capColors[idx % 3];
                    return (
                      <div key={idx} style={{ background: c + '08', border:`1px solid ${c}25`, borderRadius: radius.md, padding:14, marginBottom:10 }}>
                        <p style={{ fontSize:12, color: colors.textSecondary, lineHeight:1.7, margin:'0 0 10px' }}>{cap.text}</p>
                        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                          <div style={{ display:'flex', gap:6 }}>
                            <Badge color={c}>{cap.tag}</Badge>
                            <Badge color={colors.yellow}>⚡ {cap.viralScore}</Badge>
                          </div>
                          <Button variant="outline" size="sm" onClick={() => copyCaption(idx, cap.text)}>
                            {copied===idx ? '✓ Copied' : 'Copy'}
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </Card>

                {/* Hashtags */}
                <Card>
                  <div style={{ fontSize:13, fontWeight:700, color: colors.textPrimary, marginBottom:12 }}>Hashtags</div>
                  <div style={{ display:'flex', flexWrap:'wrap', gap:6 }}>
                    {analysis.hashtags?.map((h, hi) => {
                      const tagColor = [colors.cyan, colors.purple, colors.pink, colors.green, colors.yellow][hi % 5];
                      return (
                        <span key={h.tag} onClick={() => { navigator.clipboard.writeText(h.tag).catch(()=>{}); }} style={{
                          display:'inline-flex', alignItems:'center', gap:4,
                          background: tagColor + '12', border:`1px solid ${tagColor}30`,
                          borderRadius: radius.full, padding:'4px 10px', fontSize:11, color: tagColor, cursor:'pointer',
                          transition:'all 0.12s', fontWeight:500,
                        }}
                        onMouseEnter={e => { e.currentTarget.style.background = tagColor + '25'; }}
                        onMouseLeave={e => { e.currentTarget.style.background = tagColor + '12'; }}>
                          {h.tag} <span style={{ fontSize:9, color: colors.textMuted, marginLeft:2 }}>{h.estimatedPosts}</span>
                        </span>
                      );
                    })}
                  </div>
                </Card>

                {/* Posting Times */}
                <Card>
                  <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:14 }}>
                    <div>
                      <div style={{ fontSize:13, fontWeight:700, color: colors.textPrimary }}>Best Time to Post</div>
                      {connectedAccounts.length > 0
                        ? <div style={{ fontSize:10, color: colors.green, marginTop:2 }}>🎯 Personalized for your {connectedAccounts.length} linked account{connectedAccounts.length!==1?'s':''}</div>
                        : <div style={{ fontSize:10, color: colors.textMuted, marginTop:2 }}>Connect social accounts for personalized times</div>
                      }
                    </div>
                  </div>
                  <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
                    {analysis.postingTimes?.map((p, i) => {
                      const platformKey = p.platform.toLowerCase().replace('/x','').replace('/','-');
                      const isConnected = connectedAccounts.some(a => a.platform === platformKey || p.platform.toLowerCase().includes(a.platform));
                      const qColor = p.quality==='Best' ? colors.green : p.quality==='Good' ? colors.blue : colors.textMuted;
                      const pColor = PLATFORM_COLORS[platformKey] || colors.textMuted;
                      return (
                        <div key={i} style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'10px 12px', background: colors.surfaceAlt, borderRadius: radius.md, border:`1px solid ${pColor}20` }}>
                          <div style={{ display:'flex', alignItems:'center', gap:10, flex:1 }}>
                            <div style={{ width:30, height:30, borderRadius:8, background: pColor + '18', border:`1px solid ${pColor}30`, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                              <PlatformIcon id={platformKey} size={16} />
                            </div>
                            <div>
                              <div style={{ fontSize:12, fontWeight:600, color: colors.textPrimary }}>{p.platform}</div>
                              <div style={{ fontSize:10, color: colors.textMuted }}>{p.time} · {p.reason}</div>
                            </div>
                          </div>
                          <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                            <Badge color={qColor}>{p.quality}</Badge>
                            {isConnected ? (
                              <div className="posting-actions" style={{ display:'flex', gap:5 }}>
                                <Button variant="secondary" size="sm" onClick={() => setPostModal({ platform: platformKey, caption: captions[0]?.text||'', hashtags: analysis.hashtags?.map(h=>h.tag)||[] })}>▶ Post</Button>
                                <Button variant="outline" size="sm" onClick={() => setPostModal({ platform: platformKey, caption: captions[0]?.text||'', hashtags: analysis.hashtags?.map(h=>h.tag)||[], schedule: true })}>📅</Button>
                              </div>
                            ) : (
                              <span className="posting-actions" style={{ fontSize:10, color: colors.textFaint }}>Not connected</span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </Card>

                {/* Content Tips */}
                {analysis.contentTips?.length > 0 && (
                  <Card style={{ background: colors.green + '06', border:`1px solid ${colors.green}20` }}>
                    <div style={{ fontSize:13, fontWeight:700, color: colors.green, marginBottom:12 }}>💡 Content Tips</div>
                    {analysis.contentTips.map((tip,i) => (
                      <div key={i} style={{ display:'flex', gap:8, marginBottom:8, fontSize:12, color: colors.textSecondary }}>
                        <span style={{ color: colors.green, flexShrink:0, fontWeight:800 }}>›</span> {tip}
                      </div>
                    ))}
                  </Card>
                )}

                {/* Chat messages */}
                {messages.map((m, i) => (
                  <div key={i} style={{ display:'flex', justifyContent: m.role==='user'?'flex-end':'flex-start', gap:8 }}>
                    {m.role==='ai' && (
                      <div style={{ width:28, height:28, borderRadius: radius.md, background:'linear-gradient(135deg,#fff,#d0d0d0)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:12, flexShrink:0 }}>
                        <svg width="14" height="14" viewBox="0 0 18 18" fill="none"><circle cx="9" cy="9" r="2.2" fill="#080808"/><path d="M5.5 9a3.5 3.5 0 013.5-3.5" stroke="#080808" strokeWidth="1.4" strokeLinecap="round"/><circle cx="14.5" cy="3.5" r="1.2" fill="#080808"/></svg>
                      </div>
                    )}
                    <div style={{ background: m.role==='user'?colors.surfaceAlt:colors.surface, border:`1px solid ${colors.border}`, borderRadius: m.role==='user'?'14px 14px 3px 14px':'3px 14px 14px 14px', padding:'10px 14px', maxWidth:'70%', fontSize:12, lineHeight:1.7, color: colors.textSecondary }}>
                      {m.text}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* ── Right sidebar ── */}
          <div className="grid-results-aside">
            <Card padding={14} style={{ background:`linear-gradient(135deg, ${viralColor}10, ${colors.surface})`, border:`1px solid ${viralColor}25` }}>
              <div style={{ fontSize:12, fontWeight:700, color: viralColor, marginBottom:12 }}>Quick Stats</div>
              {[
                { label:'Viral Score', value:`${analysis.viralScore}/100`, color: viralColor },
                { label:'Captions',    value:`${captions.length}`,         color: colors.cyan   },
                { label:'Hashtags',    value:`${analysis.hashtags?.length||0}`, color: colors.purple },
                { label:'Est. Reach',  value: analysis.estimatedReach||'—', color: colors.yellow },
              ].map((s,i,arr) => (
                <div key={i} style={{ display:'flex', justifyContent:'space-between', padding:'7px 0', borderBottom: i<arr.length-1?`1px solid ${colors.border}`:'none' }}>
                  <span style={{ fontSize:11, color: colors.textMuted }}>{s.label}</span>
                  <span style={{ fontSize:11, fontWeight:700, color: s.color, fontFamily:"'JetBrains Mono',monospace" }}>{s.value}</span>
                </div>
              ))}
            </Card>

            {/* Platform Fit with real logos */}
            <Card padding={14}>
              <div style={{ fontSize:12, fontWeight:700, color: colors.textPrimary, marginBottom:12 }}>Platform Fit</div>
              {Object.entries(analysis.platformPerformance||{}).map(([plat, quality], i) => {
                const qColor = quality==='Excellent'?colors.green:quality==='Good'?colors.blue:colors.textMuted;
                const pColor = PLATFORM_COLORS[plat] || colors.textMuted;
                return (
                  <div key={i} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:8 }}>
                    <div style={{ display:'flex', gap:7, alignItems:'center' }}>
                      <div style={{ width:24, height:24, borderRadius:6, background: pColor + '18', display:'flex', alignItems:'center', justifyContent:'center' }}>
                        <PlatformIcon id={plat} size={14} />
                      </div>
                      <span style={{ fontSize:11, color: colors.textSecondary, textTransform:'capitalize' }}>{plat}</span>
                    </div>
                    <span style={{ fontSize:10, fontWeight:700, color: qColor }}>{quality}</span>
                  </div>
                );
              })}
            </Card>

            {/* Quick Post with logos */}
            {connectedAccounts.length > 0 && (
              <Card padding={14}>
                <div style={{ fontSize:12, fontWeight:700, color: colors.textPrimary, marginBottom:12 }}>Quick Post</div>
                {connectedAccounts.map((acct, i) => {
                  const pColor = PLATFORM_COLORS[acct.platform] || colors.textMuted;
                  return (
                    <div key={i} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:8 }}>
                      <div style={{ display:'flex', gap:7, alignItems:'center' }}>
                        <div style={{ width:24, height:24, borderRadius:6, background: pColor + '18', display:'flex', alignItems:'center', justifyContent:'center' }}>
                          <PlatformIcon id={acct.platform} size={14} />
                        </div>
                        <span style={{ fontSize:11, color: colors.textSecondary }}>@{acct.username}</span>
                      </div>
                      <div style={{ display:'flex', gap:4 }}>
                        <Button variant="secondary" size="sm" onClick={() => setPostModal({ platform: acct.platform, caption: captions[0]?.text||'', hashtags: analysis.hashtags?.map(h=>h.tag)||[] })}>▶</Button>
                        <Button variant="outline" size="sm" onClick={() => setPostModal({ platform: acct.platform, caption: captions[0]?.text||'', hashtags: analysis.hashtags?.map(h=>h.tag)||[], schedule:true })}>📅</Button>
                      </div>
                    </div>
                  );
                })}
              </Card>
            )}

            <Button variant="primary" fullWidth onClick={toggleSave} disabled={saving}
              style={{ background: saved ? colors.green + '22' : undefined, color: saved ? colors.green : undefined, border: saved ? `1px solid ${colors.green}44` : undefined }}>
              {saving ? '...' : saved ? '⭐ Saved' : '⭐ Save Post'}
            </Button>
            <Button variant="outline" fullWidth onClick={() => {
              const txt = captions.map(c=>c.text).join('\n\n') + '\n\n' + analysis.hashtags?.map(h=>h.tag).join(' ');
              const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt],{type:'text/plain'})); a.download='captions.txt'; a.click();
            }}>↓ Export</Button>

            {/* ── Caption Battle ── */}
            {captions.length >= 2 && (
              <Card padding={14} style={{ border:`1px solid ${colors.yellow}25`, background: colors.yellow + '05' }}>
                <div style={{ fontSize:12, fontWeight:700, color: colors.yellow, marginBottom:10 }}>⚔️ Caption Battle</div>
                <div style={{ fontSize:10, color: colors.textMuted, marginBottom:10 }}>Vote for the better caption:</div>
                {[captions[0], captions[1]].map((cap, idx) => (
                  <CaptionBattleCard key={idx} cap={cap} idx={idx} colors={colors} />
                ))}
              </Card>
            )}

            {/* ── Color Palette ── */}
            {analysis.dominantColors?.length > 0 && (
              <Card padding={14}>
                <div style={{ fontSize:12, fontWeight:700, color: colors.textPrimary, marginBottom:10 }}>🎨 Color Palette</div>
                <div style={{ display:'flex', gap:6, flexWrap:'wrap' }}>
                  {analysis.dominantColors.map((color, ci) => (
                    <div key={ci} title={color} onClick={() => navigator.clipboard.writeText(color).catch(()=>{})} style={{ cursor:'pointer', display:'flex', flexDirection:'column', alignItems:'center', gap:4 }}>
                      <div style={{ width:32, height:32, borderRadius:8, background:color, border:`1px solid ${colors.border}`, boxShadow:`0 2px 8px ${color}40` }} />
                      <span style={{ fontSize:8, color:colors.textMuted, fontFamily:"'JetBrains Mono',monospace" }}>{color.length > 10 ? color.slice(0,10) : color}</span>
                    </div>
                  ))}
                </div>
              </Card>
            )}
          </div>
        </div>
      </div>

      {postSuccess && (
        <div style={{ position:'fixed', bottom:24, right:24, background: colors.surface, border:`1px solid ${colors.green}44`, borderRadius: radius.md, padding:'12px 18px', fontSize:12, color: colors.green, zIndex:999, boxShadow:`0 4px 20px rgba(0,0,0,0.5)` }}>
          ✓ {postSuccess}
        </div>
      )}

      {/* Chat Input */}
      <div className="chat-bar" style={{ padding:'10px 18px', background: colors.surface, borderTop:`1px solid ${colors.border}`, display:'flex', gap:8, flexShrink:0 }}>
        <Input value={chatInput} onChange={e=>setChat(e.target.value)} onKeyDown={e=>e.key==='Enter'&&sendMsg()} placeholder="Ask follow-up questions..." />
        <Button variant="primary" onClick={sendMsg}>↑</Button>
      </div>

      {postModal && (
        <PostModal
          imageData={imageData}
          platform={postModal.platform}
          caption={postModal.caption}
          hashtags={postModal.hashtags}
          onClose={() => setPostModal(null)}
          onPosted={(msg) => { setPostSuccess(msg); setPostModal(null); setTimeout(()=>setPostSuccess(''), 4000); }}
        />
      )}
    </div>
  );
}
