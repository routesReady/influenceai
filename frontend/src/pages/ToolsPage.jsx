import { useState } from 'react';
import { useTheme } from '../hooks/useTheme.jsx';
import { Card, Button, Input, Badge } from '../components/UI.jsx';
import { aiToolsAPI } from '../services/api.js';

const radius = { sm:6, md:10, lg:14, xl:18, full:9999 };

// ── Shared helpers ──
function Section({ title, sub, color, children }) {
  const { colors } = useTheme();
  return (
    <div style={{ marginBottom:24 }}>
      <div style={{ marginBottom:14 }}>
        <div style={{ fontSize:15, fontWeight:700, color:color||colors.textPrimary, letterSpacing:'-0.02em' }}>{title}</div>
        {sub && <div style={{ fontSize:11, color:colors.textMuted, marginTop:3 }}>{sub}</div>}
      </div>
      {children}
    </div>
  );
}

function Textarea({ value, onChange, placeholder, rows=4 }) {
  const { colors } = useTheme();
  return (
    <textarea value={value} onChange={onChange} placeholder={placeholder} rows={rows}
      style={{ width:'100%', background:colors.surfaceAlt, border:`1px solid ${colors.border}`, borderRadius:radius.md, padding:'10px 14px', color:colors.textPrimary, fontSize:13, outline:'none', resize:'vertical', fontFamily:'inherit', lineHeight:1.6 }}
      onFocus={e=>{e.target.style.borderColor='#22D3EE';e.target.style.boxShadow='0 0 0 2px #22D3EE22'}}
      onBlur={e=>{e.target.style.borderColor=colors.border;e.target.style.boxShadow='none'}}
    />
  );
}

function Select({ value, onChange, options }) {
  const { colors } = useTheme();
  return (
    <select value={value} onChange={e=>onChange(e.target.value)} style={{ width:'100%', background:colors.surfaceAlt, border:`1px solid ${colors.border}`, borderRadius:radius.md, padding:'10px 14px', color:colors.textPrimary, fontSize:13, outline:'none', cursor:'pointer', fontFamily:'inherit' }}>
      {options.map(o => <option key={o} value={o}>{o}</option>)}
    </select>
  );
}

function ResultBox({ data, render }) {
  const { colors } = useTheme();
  if (!data) return null;
  return (
    <div className="anim-up" style={{ marginTop:16, background:colors.surfaceAlt, border:`1px solid ${colors.border}`, borderRadius:radius.lg, padding:16 }}>
      {render(data)}
    </div>
  );
}

function LoadBtn({ loading, onClick, label, color }) {
  const { colors } = useTheme();
  const c = color || colors.cyan;
  return (
    <button onClick={onClick} disabled={loading} style={{ display:'flex', alignItems:'center', gap:8, padding:'10px 20px', background:c+'18', border:`1px solid ${c}40`, borderRadius:radius.md, color:c, fontSize:13, fontWeight:600, cursor:loading?'not-allowed':'pointer', fontFamily:'inherit', opacity:loading?.7:1, transition:'all .15s', marginTop:12, width:'100%', justifyContent:'center' }}
      onMouseEnter={e=>{if(!loading)e.currentTarget.style.background=c+'28'}}
      onMouseLeave={e=>{e.currentTarget.style.background=c+'18'}}>
      {loading ? <><span className="anim-spin">⚙</span> Generating...</> : label}
    </button>
  );
}

function CopyBtn({ text }) {
  const [copied, setCopied] = useState(false);
  const { colors } = useTheme();
  return (
    <button onClick={() => { navigator.clipboard.writeText(text).catch(()=>{}); setCopied(true); setTimeout(()=>setCopied(false),2000); }}
      style={{ fontSize:10, padding:'3px 9px', borderRadius:6, background:copied?colors.green+'20':colors.surfaceHover, border:`1px solid ${copied?colors.green+'40':colors.border}`, color:copied?colors.green:colors.textMuted, cursor:'pointer', fontFamily:'inherit', transition:'all .15s' }}>
      {copied?'✓ Copied':'Copy'}
    </button>
  );
}

// ── TOOLS ──

// 1. REPURPOSE CONTENT
function RepurposeTool() {
  const { colors } = useTheme();
  const [content,  setContent]  = useState('');
  const [niche,    setNiche]    = useState('');
  const [loading,  setLoading]  = useState(false);
  const [result,   setResult]   = useState(null);
  const [error,    setError]    = useState('');

  const run = async () => {
    if(!content.trim()) return setError('Paste your content first');
    setLoading(true); setError(''); setResult(null);
    try { const r = await aiToolsAPI.repurpose({ content, niche }); setResult(r.data); }
    catch(e) { setError(e.message); } finally { setLoading(false); }
  };

  const PLAT_COLORS = { Instagram:'#E1306C', 'Twitter/X':'#000', LinkedIn:'#0A66C2', TikTok:'#69C9D0', Facebook:'#1877F2', Pinterest:'#E60023' };

  return (
    <div>
      <Section title="📝 Repurpose Engine" sub="Turn one piece of content into 6 platform-ready posts" color={colors.cyan}>
        <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
          <div>
            <label style={{ fontSize:11, color:colors.textMuted, display:'block', marginBottom:5 }}>Your content (blog post, caption, idea, script...)</label>
            <Textarea value={content} onChange={e=>setContent(e.target.value)} placeholder="Paste your blog post, YouTube script, or any content here..." rows={5} />
          </div>
          <div>
            <label style={{ fontSize:11, color:colors.textMuted, display:'block', marginBottom:5 }}>Your niche (optional)</label>
            <Input value={niche} onChange={e=>setNiche(e.target.value)} placeholder="e.g. fitness, travel, personal finance..." />
          </div>
          {error && <div style={{ fontSize:12, color:colors.red, background:colors.red+'12', borderRadius:radius.md, padding:'8px 12px' }}>⚠ {error}</div>}
          <LoadBtn loading={loading} onClick={run} label="🔄 Repurpose Content" color={colors.cyan} />
        </div>
      </Section>
      {result?.posts && (
        <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
          {result.posts.map((p,i) => {
            const c = PLAT_COLORS[p.platform] || colors.textMuted;
            return (
              <div key={i} className="anim-up" style={{ background:colors.surface, border:`1px solid ${c}30`, borderRadius:radius.lg, padding:16, animationDelay:`${i*60}ms` }}>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:10 }}>
                  <div style={{ fontSize:12, fontWeight:700, color:c }}>{p.platform}</div>
                  <CopyBtn text={p.post + '\n\n' + (p.hashtags||[]).join(' ')} />
                </div>
                <p style={{ fontSize:12, color:colors.textSecondary, lineHeight:1.7, marginBottom:10 }}>{p.post}</p>
                <div style={{ display:'flex', gap:5, flexWrap:'wrap', marginBottom:8 }}>
                  {(p.hashtags||[]).map(h=><span key={h} style={{ fontSize:10, color:c, background:c+'12', padding:'2px 7px', borderRadius:radius.full, fontWeight:600 }}>{h}</span>)}
                </div>
                {p.tip && <div style={{ fontSize:10, color:colors.textMuted, fontStyle:'italic', borderTop:`1px solid ${colors.border}`, paddingTop:8 }}>💡 {p.tip}</div>}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// 2. COMMENT REPLY GENERATOR
function CommentReplyTool() {
  const { colors } = useTheme();
  const [comment,  setComment]  = useState('');
  const [context,  setContext]  = useState('');
  const [tone,     setTone]     = useState('friendly');
  const [loading,  setLoading]  = useState(false);
  const [result,   setResult]   = useState(null);
  const [error,    setError]    = useState('');

  const run = async () => {
    if(!comment.trim()) return setError('Paste a comment first');
    setLoading(true); setError(''); setResult(null);
    try { const r = await aiToolsAPI.commentReply({ comment, context, tone }); setResult(r.data); }
    catch(e) { setError(e.message); } finally { setLoading(false); }
  };

  const TONE_COLORS = { witty:colors.yellow, professional:colors.blue, empathetic:colors.green, playful:colors.pink };

  return (
    <div>
      <Section title="💬 Comment Reply Generator" sub="Generate 4 perfect replies for any comment" color={colors.yellow}>
        <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
          <div>
            <label style={{ fontSize:11, color:colors.textMuted, display:'block', marginBottom:5 }}>Comment you received</label>
            <Textarea value={comment} onChange={e=>setComment(e.target.value)} placeholder="e.g. This is amazing! How long did this take you?" rows={2} />
          </div>
          <div className="g-2" style={{ gap:10, display:"grid" }}>
            <div>
              <label style={{ fontSize:11, color:colors.textMuted, display:'block', marginBottom:5 }}>Your account type</label>
              <Input value={context} onChange={e=>setContext(e.target.value)} placeholder="e.g. fitness coach, travel blogger..." />
            </div>
            <div>
              <label style={{ fontSize:11, color:colors.textMuted, display:'block', marginBottom:5 }}>Tone preference</label>
              <Select value={tone} onChange={setTone} options={['friendly','witty','professional','empathetic','playful']} />
            </div>
          </div>
          {error && <div style={{ fontSize:12, color:colors.red, background:colors.red+'12', borderRadius:radius.md, padding:'8px 12px' }}>⚠ {error}</div>}
          <LoadBtn loading={loading} onClick={run} label="💬 Generate Replies" color={colors.yellow} />
        </div>
      </Section>
      {result?.replies && (
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
          {result.replies.map((r,i) => {
            const c = TONE_COLORS[r.tone] || colors.textMuted;
            return (
              <div key={i} className="anim-up" style={{ background:colors.surface, border:`1px solid ${c}30`, borderRadius:radius.lg, padding:14, animationDelay:`${i*60}ms` }}>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:8 }}>
                  <span style={{ fontSize:18 }}>{r.emoji}</span>
                  <div style={{ display:'flex', gap:6, alignItems:'center' }}>
                    <Badge color={c}>{r.tone}</Badge>
                    <CopyBtn text={r.text} />
                  </div>
                </div>
                <p style={{ fontSize:12, color:colors.textPrimary, lineHeight:1.6, marginBottom:8 }}>{r.text}</p>
                <p style={{ fontSize:10, color:colors.textMuted, fontStyle:'italic' }}>{r.why}</p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// 3. HOOK GENERATOR
function HookGeneratorTool() {
  const { colors } = useTheme();
  const [topic,    setTopic]    = useState('');
  const [platform, setPlatform] = useState('Instagram');
  const [goal,     setGoal]     = useState('engagement');
  const [loading,  setLoading]  = useState(false);
  const [result,   setResult]   = useState(null);
  const [error,    setError]    = useState('');

  const run = async () => {
    if(!topic.trim()) return setError('Enter a topic first');
    setLoading(true); setError(''); setResult(null);
    try { const r = await aiToolsAPI.hookGenerator({ topic, platform, goal }); setResult(r.data); }
    catch(e) { setError(e.message); } finally { setLoading(false); }
  };

  const TRIGGER_COLORS = { curiosity:colors.cyan, fomo:colors.yellow, controversy:colors.red, value:colors.green, story:colors.purple, shock:colors.orange, question:colors.blue, challenge:colors.pink };

  return (
    <div>
      <Section title="🎣 Hook Generator" sub="8 psychological opening hooks that stop the scroll" color={colors.purple}>
        <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
          <div>
            <label style={{ fontSize:11, color:colors.textMuted, display:'block', marginBottom:5 }}>What's your content about?</label>
            <Input value={topic} onChange={e=>setTopic(e.target.value)} placeholder="e.g. morning routine for entrepreneurs, budget travel tips..." />
          </div>
          <div className="g-2" style={{ gap:10, display:"grid" }}>
            <div>
              <label style={{ fontSize:11, color:colors.textMuted, display:'block', marginBottom:5 }}>Platform</label>
              <Select value={platform} onChange={setPlatform} options={['Instagram','TikTok','YouTube','Twitter/X','LinkedIn','Facebook']} />
            </div>
            <div>
              <label style={{ fontSize:11, color:colors.textMuted, display:'block', marginBottom:5 }}>Goal</label>
              <Select value={goal} onChange={setGoal} options={['engagement','saves','shares','follows','sales','clicks']} />
            </div>
          </div>
          {error && <div style={{ fontSize:12, color:colors.red, background:colors.red+'12', borderRadius:radius.md, padding:'8px 12px' }}>⚠ {error}</div>}
          <LoadBtn loading={loading} onClick={run} label="🎣 Generate Hooks" color={colors.purple} />
        </div>
      </Section>
      {result?.hooks && (
        <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
          {result.hooks.map((h,i) => {
            const c = TRIGGER_COLORS[h.trigger] || colors.textMuted;
            return (
              <div key={i} className="anim-up" style={{ background:colors.surface, border:`1px solid ${c}28`, borderRadius:radius.lg, padding:14, display:'flex', gap:14, alignItems:'flex-start', animationDelay:`${i*50}ms` }}>
                <div style={{ background:c+'18', border:`1px solid ${c}30`, borderRadius:radius.md, padding:'6px 10px', flexShrink:0, textAlign:'center' }}>
                  <div style={{ fontSize:18, fontWeight:800, color:c, fontFamily:"'JetBrains Mono',monospace" }}>{h.strength}</div>
                  <div style={{ fontSize:8, color:c, fontWeight:600 }}>STRENGTH</div>
                </div>
                <div style={{ flex:1, minWidth:0 }}>
                  <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:6 }}>
                    <Badge color={c}>{h.trigger}</Badge>
                    <CopyBtn text={h.text} />
                  </div>
                  <p style={{ fontSize:13, color:colors.textPrimary, fontWeight:600, lineHeight:1.5, marginBottom:6 }}>"{h.text}"</p>
                  <p style={{ fontSize:11, color:colors.textMuted }}>{h.explanation}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// 4. AUDIENCE PERSONA BUILDER
function PersonaTool() {
  const { colors } = useTheme();
  const [niche,     setNiche]     = useState('');
  const [audience,  setAudience]  = useState('');
  const [goals,     setGoals]     = useState('');
  const [platforms, setPlatforms] = useState('Instagram');
  const [loading,   setLoading]   = useState(false);
  const [result,    setResult]    = useState(null);
  const [error,     setError]     = useState('');

  const run = async () => {
    if(!niche.trim()) return setError('Enter your niche first');
    setLoading(true); setError(''); setResult(null);
    try { const r = await aiToolsAPI.persona({ niche, audience, goals, platforms }); setResult(r.data); }
    catch(e) { setError(e.message); } finally { setLoading(false); }
  };

  const p = result?.persona;
  const cs = result?.contentStrategy;

  return (
    <div>
      <Section title="👥 Audience Persona Builder" sub="Get a detailed profile of your ideal follower" color={colors.green}>
        <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
          <div>
            <label style={{ fontSize:11, color:colors.textMuted, display:'block', marginBottom:5 }}>Your niche</label>
            <Input value={niche} onChange={e=>setNiche(e.target.value)} placeholder="e.g. sustainable fashion, crypto investing, home cooking..." />
          </div>
          <div className="g-2" style={{ gap:10, display:"grid" }}>
            <div>
              <label style={{ fontSize:11, color:colors.textMuted, display:'block', marginBottom:5 }}>Target audience</label>
              <Input value={audience} onChange={e=>setAudience(e.target.value)} placeholder="e.g. women 25-40, tech bros, college students..." />
            </div>
            <div>
              <label style={{ fontSize:11, color:colors.textMuted, display:'block', marginBottom:5 }}>Your goal</label>
              <Input value={goals} onChange={e=>setGoals(e.target.value)} placeholder="e.g. sell courses, brand deals, grow following..." />
            </div>
          </div>
          {error && <div style={{ fontSize:12, color:colors.red, background:colors.red+'12', borderRadius:radius.md, padding:'8px 12px' }}>⚠ {error}</div>}
          <LoadBtn loading={loading} onClick={run} label="👥 Build My Persona" color={colors.green} />
        </div>
      </Section>

      {p && (
        <div className="anim-up" style={{ display:'flex', flexDirection:'column', gap:12 }}>
          {/* Persona card */}
          <div style={{ background:`linear-gradient(135deg,${colors.green}08,${colors.cyan}06)`, border:`1px solid ${colors.green}25`, borderRadius:radius.lg, padding:18 }}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:14 }}>
              <div>
                <div style={{ fontSize:18, fontWeight:800, color:colors.textPrimary }}>{p.name}</div>
                <div style={{ fontSize:12, color:colors.textMuted }}>{p.age} · {p.occupation} · {p.location}</div>
              </div>
              <div style={{ fontSize:32 }}>👤</div>
            </div>
            <div className="g-2" style={{ gap:12, display:"grid" }}>
              {[
                { label:'Interests', items:p.interests, color:colors.cyan },
                { label:'Pain Points', items:p.painPoints, color:colors.red },
                { label:'Goals', items:p.goals, color:colors.green },
                { label:'Content They Love', items:p['contentThey Love'], color:colors.purple },
              ].map((sec,i) => (
                <div key={i} style={{ background:colors.surface, borderRadius:radius.md, padding:12, border:`1px solid ${sec.color}20` }}>
                  <div style={{ fontSize:11, fontWeight:700, color:sec.color, marginBottom:8 }}>{sec.label}</div>
                  {(sec.items||[]).map((it,j) => (
                    <div key={j} style={{ fontSize:11, color:colors.textSecondary, marginBottom:4, display:'flex', gap:6 }}>
                      <span style={{ color:sec.color }}>›</span>{it}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>

          {/* Content Strategy */}
          {cs && (
            <div style={{ background:colors.surface, border:`1px solid ${colors.purple}25`, borderRadius:radius.lg, padding:16 }}>
              <div style={{ fontSize:13, fontWeight:700, color:colors.purple, marginBottom:12 }}>📋 Content Strategy</div>
              <div className="g-2" style={{ gap:10, display:"grid" }}>
                <div>
                  <div style={{ fontSize:11, color:colors.textMuted, marginBottom:6 }}>✅ Do This</div>
                  {(cs.doThis||[]).map((t,i) => <div key={i} style={{ fontSize:11, color:colors.green, marginBottom:4 }}>+ {t}</div>)}
                </div>
                <div>
                  <div style={{ fontSize:11, color:colors.textMuted, marginBottom:6 }}>❌ Avoid This</div>
                  {(cs.avoidThis||[]).map((t,i) => <div key={i} style={{ fontSize:11, color:colors.red, marginBottom:4 }}>- {t}</div>)}
                </div>
              </div>
            </div>
          )}

          {/* Topic ideas */}
          {result.topicIdeas && (
            <div style={{ background:colors.surface, border:`1px solid ${colors.yellow}25`, borderRadius:radius.lg, padding:16 }}>
              <div style={{ fontSize:13, fontWeight:700, color:colors.yellow, marginBottom:12 }}>💡 Content Ideas for This Persona</div>
              <div style={{ display:'flex', flexWrap:'wrap', gap:8 }}>
                {result.topicIdeas.map((t,i) => (
                  <span key={i} style={{ fontSize:11, background:colors.yellow+'12', border:`1px solid ${colors.yellow}30`, color:colors.yellow, padding:'4px 10px', borderRadius:radius.full }}>{t}</span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// 5. VIDEO TITLE GENERATOR
function VideoTitleTool() {
  const { colors } = useTheme();
  const [topic,    setTopic]    = useState('');
  const [platform, setPlatform] = useState('YouTube');
  const [keywords, setKeywords] = useState('');
  const [loading,  setLoading]  = useState(false);
  const [result,   setResult]   = useState(null);
  const [error,    setError]    = useState('');

  const run = async () => {
    if(!topic.trim()) return setError('Enter a topic first');
    setLoading(true); setError(''); setResult(null);
    try { const r = await aiToolsAPI.videoTitle({ topic, platform, keywords }); setResult(r.data); }
    catch(e) { setError(e.message); } finally { setLoading(false); }
  };

  const STYLE_COLORS = { 'how-to':colors.blue, list:colors.cyan, story:colors.purple, controversy:colors.red, challenge:colors.orange, transformation:colors.green, reaction:colors.yellow };

  return (
    <div>
      <Section title="🎬 Video Title Generator" sub="High-CTR titles that get clicks and views" color={colors.blue}>
        <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
          <div>
            <label style={{ fontSize:11, color:colors.textMuted, display:'block', marginBottom:5 }}>Video topic</label>
            <Input value={topic} onChange={e=>setTopic(e.target.value)} placeholder="e.g. how I lost 20lbs in 3 months, my NYC apartment tour..." />
          </div>
          <div className="g-2" style={{ gap:10, display:"grid" }}>
            <div>
              <label style={{ fontSize:11, color:colors.textMuted, display:'block', marginBottom:5 }}>Platform</label>
              <Select value={platform} onChange={setPlatform} options={['YouTube','TikTok','Instagram Reels','Facebook','Shorts']} />
            </div>
            <div>
              <label style={{ fontSize:11, color:colors.textMuted, display:'block', marginBottom:5 }}>Keywords (optional)</label>
              <Input value={keywords} onChange={e=>setKeywords(e.target.value)} placeholder="e.g. beginner, 2024, under $100..." />
            </div>
          </div>
          {error && <div style={{ fontSize:12, color:colors.red, background:colors.red+'12', borderRadius:radius.md, padding:'8px 12px' }}>⚠ {error}</div>}
          <LoadBtn loading={loading} onClick={run} label="🎬 Generate Titles" color={colors.blue} />
        </div>
      </Section>
      {result?.titles && (
        <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
          {result.titles.map((t,i) => {
            const c = STYLE_COLORS[t.style] || colors.textMuted;
            return (
              <div key={i} className="anim-up" style={{ background:colors.surface, border:`1px solid ${c}25`, borderRadius:radius.lg, padding:14, animationDelay:`${i*50}ms` }}>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:8 }}>
                  <div style={{ display:'flex', gap:8, alignItems:'center' }}>
                    <Badge color={c}>{t.style}</Badge>
                    <Badge color={colors.yellow}>⚡ CTR {t.ctr_score}</Badge>
                  </div>
                  <CopyBtn text={t.title} />
                </div>
                <p style={{ fontSize:13, fontWeight:600, color:colors.textPrimary, marginBottom:6 }}>{t.title}</p>
                {t.thumbnail_text && (
                  <div style={{ background:c+'12', border:`1px solid ${c}25`, borderRadius:radius.sm, padding:'5px 10px', fontSize:11, color:c, marginBottom:6, display:'inline-block' }}>
                    🖼 Thumbnail: "{t.thumbnail_text}"
                  </div>
                )}
                <p style={{ fontSize:11, color:colors.textMuted }}>{t.why}</p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// 6. COMPETITOR SPY
function CompetitorSpyTool() {
  const { colors } = useTheme();
  const [handle,       setHandle]       = useState('');
  const [niche,        setNiche]        = useState('');
  const [observations, setObservations] = useState('');
  const [loading,      setLoading]      = useState(false);
  const [result,       setResult]       = useState(null);
  const [error,        setError]        = useState('');

  const run = async () => {
    if(!handle.trim()) return setError('Enter a handle first');
    setLoading(true); setError(''); setResult(null);
    try { const r = await aiToolsAPI.competitorSpy({ handle, niche, observations }); setResult(r.data); }
    catch(e) { setError(e.message); } finally { setLoading(false); }
  };

  return (
    <div>
      <Section title="🕵️ Competitor Spy Tool" sub="Reverse-engineer what's working for your competitors" color={colors.orange}>
        <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
          <div className="g-2" style={{ gap:10, display:"grid" }}>
            <div>
              <label style={{ fontSize:11, color:colors.textMuted, display:'block', marginBottom:5 }}>Competitor handle</label>
              <Input value={handle} onChange={e=>setHandle(e.target.value)} placeholder="@username" />
            </div>
            <div>
              <label style={{ fontSize:11, color:colors.textMuted, display:'block', marginBottom:5 }}>Their niche</label>
              <Input value={niche} onChange={e=>setNiche(e.target.value)} placeholder="e.g. travel vlogging, personal finance..." />
            </div>
          </div>
          <div>
            <label style={{ fontSize:11, color:colors.textMuted, display:'block', marginBottom:5 }}>What you've observed about them (optional)</label>
            <Textarea value={observations} onChange={e=>setObservations(e.target.value)} placeholder="They post Reels daily, their best performing posts are about X, they have Y followers..." rows={3} />
          </div>
          {error && <div style={{ fontSize:12, color:colors.red, background:colors.red+'12', borderRadius:radius.md, padding:'8px 12px' }}>⚠ {error}</div>}
          <LoadBtn loading={loading} onClick={run} label="🕵️ Analyze Competitor" color={colors.orange} />
        </div>
      </Section>
      {result && (
        <div className="anim-up" style={{ display:'flex', flexDirection:'column', gap:12 }}>
          <div className="g-2" style={{ gap:12, display:"grid" }}>
            {[
              { title:'✅ Copy This', items:result.copyThis, color:colors.green },
              { title:'❌ Avoid',     items:result.avoid,    color:colors.red },
              { title:'🎯 Opportunities', items:result.opportunities, color:colors.cyan },
              { title:'⚠️ Weaknesses',   items:result.weaknesses,    color:colors.yellow },
            ].map((sec,i) => (
              <div key={i} style={{ background:colors.surface, border:`1px solid ${sec.color}25`, borderRadius:radius.lg, padding:14 }}>
                <div style={{ fontSize:12, fontWeight:700, color:sec.color, marginBottom:10 }}>{sec.title}</div>
                {(sec.items||[]).map((it,j) => (
                  <div key={j} style={{ fontSize:11, color:colors.textSecondary, marginBottom:5, display:'flex', gap:6 }}>
                    <span style={{ color:sec.color, flexShrink:0 }}>›</span>{it}
                  </div>
                ))}
              </div>
            ))}
          </div>
          {result.uniqueAngle && (
            <div style={{ background:`linear-gradient(135deg,${colors.orange}10,${colors.yellow}08)`, border:`1px solid ${colors.orange}30`, borderRadius:radius.lg, padding:16 }}>
              <div style={{ fontSize:12, fontWeight:700, color:colors.orange, marginBottom:6 }}>🚀 Your Unique Angle</div>
              <p style={{ fontSize:13, color:colors.textPrimary, lineHeight:1.6 }}>{result.uniqueAngle}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// 7. ENGAGEMENT CALCULATOR
function EngagementCalcTool() {
  const { colors } = useTheme();
  const [form, setForm] = useState({ followers:'', likes:'', comments:'', shares:'', saves:'', platform:'Instagram' });
  const [loading, setLoading] = useState(false);
  const [result,  setResult]  = useState(null);
  const [error,   setError]   = useState('');

  const set = (k, v) => setForm(p => ({ ...p, [k]:v }));

  const run = async () => {
    if(!form.followers || !form.likes) return setError('Enter followers and likes at minimum');
    setLoading(true); setError(''); setResult(null);
    try { const r = await aiToolsAPI.engagementCalc(form); setResult(r.data); }
    catch(e) { setError(e.message); } finally { setLoading(false); }
  };

  const RATING_COLOR = { Poor:colors.red, 'Below Average':colors.orange, Average:colors.yellow, Good:colors.blue, Excellent:colors.green, Viral:colors.cyan };
  const rc = result ? RATING_COLOR[result.rating] || colors.textMuted : null;

  return (
    <div>
      <Section title="📊 Engagement Rate Calculator" sub="See how you stack up against your niche benchmark" color={colors.pink}>
        <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
          <div>
            <label style={{ fontSize:11, color:colors.textMuted, display:'block', marginBottom:5 }}>Platform</label>
            <Select value={form.platform} onChange={v=>set('platform',v)} options={['Instagram','TikTok','YouTube','Twitter/X','LinkedIn','Facebook']} />
          </div>
          <div className="g-2" style={{ gap:10, display:"grid" }}>
            {[['followers','👥 Followers'],['likes','❤️ Likes'],['comments','💬 Comments'],['shares','🔁 Shares'],['saves','🔖 Saves']].map(([k,label]) => (
              <div key={k}>
                <label style={{ fontSize:11, color:colors.textMuted, display:'block', marginBottom:5 }}>{label}</label>
                <Input type="number" value={form[k]} onChange={e=>set(k,e.target.value)} placeholder="0" />
              </div>
            ))}
          </div>
          {error && <div style={{ fontSize:12, color:colors.red, background:colors.red+'12', borderRadius:radius.md, padding:'8px 12px' }}>⚠ {error}</div>}
          <LoadBtn loading={loading} onClick={run} label="📊 Calculate Engagement" color={colors.pink} />
        </div>
      </Section>
      {result && (
        <div className="anim-up" style={{ display:'flex', flexDirection:'column', gap:12 }}>
          <div style={{ background:`linear-gradient(135deg,${rc}12,${rc}06)`, border:`1px solid ${rc}30`, borderRadius:radius.lg, padding:20, textAlign:'center' }}>
            <div style={{ fontSize:48, fontWeight:900, color:rc, fontFamily:"'JetBrains Mono',monospace", letterSpacing:'-0.04em' }}>{result.rate}</div>
            <div style={{ fontSize:18, fontWeight:700, color:rc, marginBottom:8 }}>{result.rating}</div>
            <div style={{ fontSize:12, color:colors.textMuted }}>Estimated Reach: <span style={{ color:colors.textPrimary, fontWeight:600 }}>{result.estimatedReach}</span></div>
          </div>
          <div style={{ background:colors.surface, border:`1px solid ${colors.border}`, borderRadius:radius.lg, padding:16 }}>
            <div style={{ fontSize:12, fontWeight:700, color:colors.textPrimary, marginBottom:10 }}>📈 Platform Benchmarks</div>
            <div style={{ fontSize:12, color:colors.textSecondary, lineHeight:1.7 }}>{result.analysis}</div>
          </div>
          <div style={{ background:colors.surface, border:`1px solid ${colors.green}25`, borderRadius:radius.lg, padding:16 }}>
            <div style={{ fontSize:12, fontWeight:700, color:colors.green, marginBottom:10 }}>💡 How to Improve</div>
            {(result.improvements||[]).map((tip,i) => (
              <div key={i} style={{ fontSize:12, color:colors.textSecondary, marginBottom:6, display:'flex', gap:8 }}>
                <span style={{ color:colors.green }}>›</span>{tip}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// 8. TREND ALERTS
function TrendAlertsTool() {
  const { colors } = useTheme();
  const [niche,    setNiche]    = useState('');
  const [platform, setPlatform] = useState('Instagram');
  const [loading,  setLoading]  = useState(false);
  const [result,   setResult]   = useState(null);
  const [error,    setError]    = useState('');

  const run = async () => {
    setLoading(true); setError(''); setResult(null);
    try { const r = await aiToolsAPI.trendAlert({ niche, platform }); setResult(r.data); }
    catch(e) { setError(e.message); } finally { setLoading(false); }
  };

  const DIFF_COLOR = { Easy:colors.green, Medium:colors.yellow, Hard:colors.red };

  return (
    <div>
      <Section title="📈 Viral Trend Alerts" sub="What's blowing up right now in your niche" color={colors.red}>
        <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
          <div className="g-2" style={{ gap:10, display:"grid" }}>
            <div>
              <label style={{ fontSize:11, color:colors.textMuted, display:'block', marginBottom:5 }}>Your niche</label>
              <Input value={niche} onChange={e=>setNiche(e.target.value)} placeholder="e.g. fitness, food, tech..." />
            </div>
            <div>
              <label style={{ fontSize:11, color:colors.textMuted, display:'block', marginBottom:5 }}>Platform</label>
              <Select value={platform} onChange={setPlatform} options={['Instagram','TikTok','YouTube','Twitter/X','LinkedIn','Pinterest']} />
            </div>
          </div>
          {error && <div style={{ fontSize:12, color:colors.red, background:colors.red+'12', borderRadius:radius.md, padding:'8px 12px' }}>⚠ {error}</div>}
          <LoadBtn loading={loading} onClick={run} label="📈 Get Trend Report" color={colors.red} />
        </div>
      </Section>
      {result && (
        <div className="anim-up" style={{ display:'flex', flexDirection:'column', gap:12 }}>
          {result.tip && (
            <div style={{ background:`linear-gradient(135deg,${colors.red}10,${colors.orange}08)`, border:`1px solid ${colors.red}30`, borderRadius:radius.lg, padding:14 }}>
              <div style={{ fontSize:11, fontWeight:700, color:colors.red, marginBottom:4 }}>🔥 KEY INSIGHT</div>
              <p style={{ fontSize:13, color:colors.textPrimary, lineHeight:1.6 }}>{result.tip}</p>
            </div>
          )}
          {(result.trends||[]).map((t,i) => {
            const dc = DIFF_COLOR[t.difficulty] || colors.textMuted;
            return (
              <div key={i} className="anim-up" style={{ background:colors.surface, border:`1px solid ${colors.border}`, borderRadius:radius.lg, padding:14, animationDelay:`${i*60}ms` }}>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:8 }}>
                  <div>
                    <div style={{ fontSize:13, fontWeight:700, color:colors.textPrimary }}>{t.trend}</div>
                    <div style={{ fontSize:11, color:colors.textMuted }}>{t.bestFor}</div>
                  </div>
                  <div style={{ display:'flex', gap:6 }}>
                    <Badge color={dc}>{t.difficulty}</Badge>
                    <Badge color={colors.yellow}>⚡{t.viralPotential}</Badge>
                  </div>
                </div>
                <p style={{ fontSize:12, color:colors.textSecondary, marginBottom:10 }}>{t.description}</p>
                <div style={{ display:'flex', gap:6, flexWrap:'wrap', marginBottom:8 }}>
                  {(t.hashtags||[]).map(h=><span key={h} style={{ fontSize:10, color:colors.cyan, background:colors.cyan+'12', padding:'2px 7px', borderRadius:radius.full }}>{h}</span>)}
                </div>
                <div>
                  <div style={{ fontSize:10, color:colors.textMuted, marginBottom:4 }}>Content ideas:</div>
                  {(t.contentIdeas||[]).map((idea,j)=><div key={j} style={{ fontSize:11, color:colors.textSecondary, marginBottom:3 }}>• {idea}</div>)}
                </div>
              </div>
            );
          })}
          {result.hotHashtags && (
            <div style={{ background:colors.surface, border:`1px solid ${colors.purple}25`, borderRadius:radius.lg, padding:14 }}>
              <div style={{ fontSize:12, fontWeight:700, color:colors.purple, marginBottom:10 }}>🔥 Hot Hashtags Right Now</div>
              <div style={{ display:'flex', flexWrap:'wrap', gap:8 }}>
                {result.hotHashtags.map(h=>(
                  <span key={h} onClick={()=>navigator.clipboard.writeText(h).catch(()=>{})} style={{ fontSize:11, color:colors.purple, background:colors.purple+'15', padding:'4px 10px', borderRadius:radius.full, cursor:'pointer', fontWeight:600, border:`1px solid ${colors.purple}30` }}>{h}</span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// 9. CONTENT CALENDAR
function ContentCalendarTool() {
  const { colors } = useTheme();
  const [niche,        setNiche]        = useState('');
  const [platforms,    setPlatforms]    = useState('Instagram');
  const [postsPerWeek, setPostsPerWeek] = useState('5');
  const [goals,        setGoals]        = useState('');
  const [loading,      setLoading]      = useState(false);
  const [result,       setResult]       = useState(null);
  const [error,        setError]        = useState('');

  const run = async () => {
    if(!niche.trim()) return setError('Enter your niche');
    setLoading(true); setError(''); setResult(null);
    try { const r = await aiToolsAPI.contentCalendar({ niche, platforms, postsPerWeek:Number(postsPerWeek), goals }); setResult(r.data); }
    catch(e) { setError(e.message); } finally { setLoading(false); }
  };

  const TYPE_COLORS = { Reel:colors.pink, Post:colors.blue, Story:colors.purple, Carousel:colors.green, Video:colors.orange, TikTok:colors.cyan };
  const DAY_EMOJIS = { Monday:'🌅', Tuesday:'🔥', Wednesday:'💡', Thursday:'⚡', Friday:'🎉', Saturday:'🌟', Sunday:'✨' };

  return (
    <div>
      <Section title="📅 Content Calendar Generator" sub="7-day posting plan with topics, times and captions" color={colors.yellow}>
        <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
          <div className="g-2" style={{ gap:10, display:"grid" }}>
            <div>
              <label style={{ fontSize:11, color:colors.textMuted, display:'block', marginBottom:5 }}>Your niche</label>
              <Input value={niche} onChange={e=>setNiche(e.target.value)} placeholder="e.g. wellness, startup, beauty..." />
            </div>
            <div>
              <label style={{ fontSize:11, color:colors.textMuted, display:'block', marginBottom:5 }}>Posts per week</label>
              <Select value={postsPerWeek} onChange={setPostsPerWeek} options={['3','4','5','6','7','10','14']} />
            </div>
          </div>
          <div className="g-2" style={{ gap:10, display:"grid" }}>
            <div>
              <label style={{ fontSize:11, color:colors.textMuted, display:'block', marginBottom:5 }}>Platforms</label>
              <Input value={platforms} onChange={e=>setPlatforms(e.target.value)} placeholder="e.g. Instagram, TikTok, LinkedIn..." />
            </div>
            <div>
              <label style={{ fontSize:11, color:colors.textMuted, display:'block', marginBottom:5 }}>Goal</label>
              <Input value={goals} onChange={e=>setGoals(e.target.value)} placeholder="e.g. grow following, sell products..." />
            </div>
          </div>
          {error && <div style={{ fontSize:12, color:colors.red, background:colors.red+'12', borderRadius:radius.md, padding:'8px 12px' }}>⚠ {error}</div>}
          <LoadBtn loading={loading} onClick={run} label="📅 Generate My Calendar" color={colors.yellow} />
        </div>
      </Section>
      {result && (
        <div className="anim-up" style={{ display:'flex', flexDirection:'column', gap:12 }}>
          {result.strategy && (
            <div style={{ background:`linear-gradient(135deg,${colors.yellow}10,${colors.orange}06)`, border:`1px solid ${colors.yellow}30`, borderRadius:radius.lg, padding:14 }}>
              <div style={{ fontSize:11, fontWeight:700, color:colors.yellow, marginBottom:4 }}>📋 WEEK STRATEGY</div>
              <p style={{ fontSize:12, color:colors.textPrimary, lineHeight:1.6 }}>{result.strategy}</p>
            </div>
          )}
          {(result.week||[]).map((day,i) => (
            <div key={i} className="anim-up" style={{ background:colors.surface, border:`1px solid ${colors.border}`, borderRadius:radius.lg, padding:16, animationDelay:`${i*60}ms` }}>
              <div style={{ fontSize:13, fontWeight:700, color:colors.textPrimary, marginBottom:12, display:'flex', alignItems:'center', gap:8 }}>
                <span>{DAY_EMOJIS[day.day]||'📅'}</span>{day.day}
              </div>
              <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
                {(day.posts||[]).map((post,j) => {
                  const tc = TYPE_COLORS[post.type] || colors.textMuted;
                  return (
                    <div key={j} style={{ background:colors.surfaceAlt, borderRadius:radius.md, padding:12, border:`1px solid ${tc}20` }}>
                      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:6 }}>
                        <div style={{ display:'flex', gap:6 }}>
                          <Badge color={tc}>{post.type}</Badge>
                          <span style={{ fontSize:11, color:colors.textMuted }}>{post.platform} · {post.time}</span>
                        </div>
                        <CopyBtn text={`${post.caption_hook}\n\n${(post.hashtags||[]).join(' ')}`} />
                      </div>
                      <div style={{ fontSize:12, fontWeight:600, color:colors.textPrimary, marginBottom:4 }}>{post.topic}</div>
                      <div style={{ fontSize:11, color:colors.textSecondary, fontStyle:'italic', marginBottom:6 }}>"{post.caption_hook}"</div>
                      <div style={{ display:'flex', gap:5, flexWrap:'wrap' }}>
                        {(post.hashtags||[]).map(h=><span key={h} style={{ fontSize:9, color:colors.cyan, background:colors.cyan+'12', padding:'1px 6px', borderRadius:radius.full }}>{h}</span>)}
                      </div>
                      {post.note && <div style={{ fontSize:10, color:colors.textMuted, marginTop:6, borderTop:`1px solid ${colors.border}`, paddingTop:6 }}>💡 {post.note}</div>}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── MAIN TOOLS PAGE ──
const TOOLS = [
  { id:'repurpose',   icon:'🔄', label:'Repurpose Engine',      desc:'Turn 1 post into 6 platform-ready versions', color:'#22D3EE',  component: RepurposeTool },
  { id:'hooks',       icon:'🎣', label:'Hook Generator',         desc:'8 scroll-stopping opening lines',            color:'#A78BFA',  component: HookGeneratorTool },
  { id:'comments',    icon:'💬', label:'Comment Replies',        desc:'Perfect replies for any comment',            color:'#FBBF24',  component: CommentReplyTool },
  { id:'persona',     icon:'👥', label:'Persona Builder',        desc:'Ideal follower profile + strategy',          color:'#4ADE80',  component: PersonaTool },
  { id:'videotitles', icon:'🎬', label:'Video Title Generator',  desc:'High-CTR titles for any platform',           color:'#60A5FA',  component: VideoTitleTool },
  { id:'competitor',  icon:'🕵️', label:'Competitor Spy',         desc:'Reverse-engineer top competitors',           color:'#FB923C',  component: CompetitorSpyTool },
  { id:'engagement',  icon:'📊', label:'Engagement Calculator',  desc:'Rate vs niche benchmarks',                   color:'#F472B6',  component: EngagementCalcTool },
  { id:'trends',      icon:'📈', label:'Trend Alerts',           desc:'What\'s viral in your niche right now',      color:'#F87171',  component: TrendAlertsTool },
  { id:'calendar',    icon:'📅', label:'Content Calendar',       desc:'7-day AI-generated posting plan',            color:'#FBBF24',  component: ContentCalendarTool },
];

export default function ToolsPage() {
  const { colors } = useTheme();
  const [active, setActive] = useState(null);

  const ActiveTool = active ? TOOLS.find(t => t.id === active)?.component : null;
  const activeMeta = active ? TOOLS.find(t => t.id === active) : null;

  if (active && ActiveTool) {
    return (
      <div className="page-scroll page-pad">
        <div style={{ maxWidth:720, margin:'0 auto' }}>
          <button onClick={() => setActive(null)} style={{ display:'flex', alignItems:'center', gap:8, background:'none', border:'none', color:colors.textMuted, fontSize:12, cursor:'pointer', marginBottom:20, fontFamily:'inherit', padding:0 }}
            onMouseEnter={e=>e.currentTarget.style.color=colors.textPrimary}
            onMouseLeave={e=>e.currentTarget.style.color=colors.textMuted}>
            ← Back to Tools
          </button>
          <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:24 }}>
            <div style={{ width:44, height:44, borderRadius:radius.lg, background:activeMeta.color+'18', border:`1px solid ${activeMeta.color}30`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:22 }}>{activeMeta.icon}</div>
            <div>
              <div style={{ fontSize:17, fontWeight:700, color:colors.textPrimary }}>{activeMeta.label}</div>
              <div style={{ fontSize:12, color:colors.textMuted }}>{activeMeta.desc}</div>
            </div>
          </div>
          <ActiveTool />
        </div>
      </div>
    );
  }

  return (
    <div className="page-scroll page-pad">
      <div style={{ maxWidth:900, margin:'0 auto' }}>
        {/* Header */}
        <div className="anim-up" style={{ marginBottom:28 }}>
          <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:6 }}>
            <div style={{ fontSize:24 }}>🛠️</div>
            <h1 style={{ fontSize:20, fontWeight:800, color:colors.textPrimary, letterSpacing:'-0.03em' }}>AI Growth Tools</h1>
            <span style={{ fontSize:10, background:colors.cyan+'20', color:colors.cyan, padding:'2px 8px', borderRadius:radius.full, fontWeight:700, border:`1px solid ${colors.cyan}30` }}>9 TOOLS</span>
          </div>
          <p style={{ fontSize:13, color:colors.textMuted, maxWidth:480 }}>Everything you need to grow faster on social media — powered by Groq AI</p>
        </div>

        {/* Tools grid */}
        <div className="g-tools stagger" style={{ display:"grid" }}>
          {TOOLS.map((tool, i) => (
            <div key={tool.id} className="tool-card anim-up card-lift"
              style={{ animationDelay:`${i*50}ms` }}
              onClick={() => setActive(tool.id)}
              onMouseEnter={e=>{e.currentTarget.style.borderColor=tool.color+'50';e.currentTarget.style.boxShadow=`0 0 20px ${tool.color}18`}}
              onMouseLeave={e=>{e.currentTarget.style.borderColor=colors.border;e.currentTarget.style.boxShadow='none'}}>
              <div style={{ width:40, height:40, borderRadius:radius.md, background:tool.color+'18', border:`1px solid ${tool.color}30`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:20, marginBottom:12 }}>
                {tool.icon}
              </div>
              <div style={{ fontSize:13, fontWeight:700, color:colors.textPrimary, marginBottom:5 }}>{tool.label}</div>
              <div style={{ fontSize:11, color:colors.textMuted, lineHeight:1.5, marginBottom:14 }}>{tool.desc}</div>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                <span style={{ fontSize:10, color:tool.color, fontWeight:600 }}>Free · AI-Powered</span>
                <span style={{ fontSize:12, color:colors.textMuted }}>→</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
