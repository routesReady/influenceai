import { useState, useEffect, useRef } from 'react';

/* ─── Design Tokens ─────────────────────────────────────────────── */
const T = {
  accent:  '#A78BFA',
  cyan:    '#22D3EE',
  green:   '#4ADE80',
  pink:    '#F472B6',
  yellow:  '#FBBF24',
  orange:  '#FB923C',
  bg:      '#080808',
  surface: '#111111',
  border:  'rgba(255,255,255,0.07)',
  text:    '#F5F5F5',
  muted:   '#606060',
  sub:     '#A0A0A0',
};

/* ─── Animated Counter (intersection-triggered) ─────────────────── */
function Counter({ target, suffix = '', duration = 1800 }) {
  const [val, setVal] = useState(0);
  const raf = useRef();
  const started = useRef(false);
  const elRef = useRef();

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !started.current) {
        started.current = true;
        const t0 = performance.now();
        const step = (now) => {
          const p = Math.min((now - t0) / duration, 1);
          const ease = 1 - Math.pow(1 - p, 3);
          setVal(Math.round(ease * target));
          if (p < 1) raf.current = requestAnimationFrame(step);
        };
        raf.current = requestAnimationFrame(step);
      }
    }, { threshold: 0.3 });
    if (elRef.current) observer.observe(elRef.current);
    return () => { observer.disconnect(); cancelAnimationFrame(raf.current); };
  }, [target, duration]);

  return <span ref={elRef}>{val.toLocaleString()}{suffix}</span>;
}

/* ─── Bidirectional scroll reveal ───────────────────────────────── */
/* Plays forward on scroll down, reverses on scroll up               */
function Reveal({ children, delay = 0, direction = 'up', style }) {
  const ref = useRef();
  const [vis, setVis] = useState(false);
  useEffect(() => {
    const obs = new IntersectionObserver(
      ([e]) => setVis(e.isIntersecting),
      { threshold: 0.12 }
    );
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);
  const fromMap = { up: 'translateY(36px)', left: 'translateX(-32px)', right: 'translateX(32px)', none: 'none' };
  const hidden = fromMap[direction] || fromMap.up;
  return (
    <div ref={ref} style={{
      opacity: vis ? 1 : 0,
      transform: vis ? 'none' : hidden,
      transition: vis
        ? `opacity 0.65s ${delay}s cubic-bezier(.22,1,.36,1), transform 0.65s ${delay}s cubic-bezier(.22,1,.36,1)`
        : 'opacity 0.28s ease-in, transform 0.28s ease-in',
      ...style,
    }}>
      {children}
    </div>
  );
}

/* ─── Gradient text span ─────────────────────────────────────────── */
function Grad({ children, g, style }) {
  return (
    <span style={{
      background: g || `linear-gradient(135deg, ${T.accent}, ${T.cyan})`,
      WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
      backgroundClip: 'text', ...style,
    }}>{children}</span>
  );
}

/* ─── Logo icon ──────────────────────────────────────────────────── */
function LogoIcon({ size = 22, dark = false }) {
  const c = dark ? '#080808' : '#F5F5F5';
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="3" fill={c} />
      <path d="M7 12a5 5 0 015-5" stroke={c} strokeWidth="1.8" strokeLinecap="round" />
      <path d="M17 12a5 5 0 01-5 5" stroke={c} strokeWidth="1.8" strokeLinecap="round" />
      <path d="M4 12a8 8 0 018-8" stroke={c} strokeWidth="1.8" strokeLinecap="round" />
      <path d="M20 12a8 8 0 01-8 8" stroke={c} strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="19" cy="5" r="1.5" fill={c} />
    </svg>
  );
}

/* ─── Watch Demo Modal — Animated Video-style Walkthrough ──────── */
function DemoModal({ onClose, onGetStarted }) {
  const [activeStep, setActiveStep] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [progress, setProgress] = useState(0);
  const timerRef = useRef();
  const STEP_DURATION = 3200; // ms per step

  const STEPS = [
    {
      id: 'upload',
      label: 'Upload Your Image',
      tag: 'STEP 01',
      color: '#A78BFA',
      desc: 'Drop any photo — product shots, travel pics, food, lifestyle. Any format.',
      Screen: () => (
        <div style={{ display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', height:'100%', gap:16 }}>
          <div style={{ width:120, height:120, borderRadius:20, border:'2px dashed #A78BFA88', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:8, animation:'uploadPulse 1.8s ease-in-out infinite' }}>
            <div style={{ fontSize:36 }}>📸</div>
            <div style={{ fontSize:10, color:'#A78BFA', fontWeight:600 }}>DROP IMAGE</div>
          </div>
          <div style={{ display:'flex', gap:8 }}>
            {['🌆','🚗','🍕','✈️'].map((e,i)=>(
              <div key={i} style={{ width:44, height:44, borderRadius:10, background:'rgba(167,139,250,0.12)', border:'1px solid rgba(167,139,250,0.25)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:20, animation:`fadeInScale 0.4s ${i*0.1+0.3}s both` }}>
                {e}
              </div>
            ))}
          </div>
          <div style={{ fontSize:11, color:'#606060' }}>Supports JPG, PNG, WebP · Any size</div>
        </div>
      ),
    },
    {
      id: 'analyze',
      label: 'AI Deep Analysis',
      tag: 'STEP 02',
      color: '#22D3EE',
      desc: 'Gemini AI reads composition, colors, mood, emotion, and viral hooks simultaneously.',
      Screen: () => (
        <div style={{ display:'flex', flexDirection:'column', gap:10, padding:'8px 0' }}>
          <div style={{ display:'flex', gap:8, alignItems:'center', marginBottom:4 }}>
            <div style={{ width:40, height:40, borderRadius:10, background:'linear-gradient(135deg,#16213E,#1A1A2E)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:20 }}>🌆</div>
            <div>
              <div style={{ fontSize:12, fontWeight:600 }}>cityscape_golden.jpg</div>
              <div style={{ fontSize:10, color:'#606060' }}>Analyzing with Gemini AI…</div>
            </div>
            <div style={{ marginLeft:'auto', width:20, height:20, borderRadius:'50%', border:`2px solid #22D3EE`, borderTopColor:'transparent', animation:'spin 0.8s linear infinite' }}/>
          </div>
          {[
            { label:'Composition',  val:92, c:'#22D3EE' },
            { label:'Color Mood',   val:87, c:'#A78BFA' },
            { label:'Hook Strength',val:78, c:'#F472B6' },
            { label:'Authenticity', val:94, c:'#4ADE80' },
          ].map((r,i)=>(
            <div key={i} style={{ animation:`fadeInScale 0.35s ${i*0.12}s both` }}>
              <div style={{ display:'flex', justifyContent:'space-between', fontSize:10, marginBottom:3 }}>
                <span style={{ color:'#A0A0A0' }}>{r.label}</span>
                <span style={{ color:r.c, fontWeight:700 }}>{r.val}/100</span>
              </div>
              <div style={{ height:3, borderRadius:99, background:'#1A1A1A', overflow:'hidden' }}>
                <div style={{ height:'100%', width:`${r.val}%`, borderRadius:99, background:r.c, animation:`barGrow 0.8s ${i*0.12+0.1}s both` }}/>
              </div>
            </div>
          ))}
        </div>
      ),
    },
    {
      id: 'score',
      label: 'Viral Score Revealed',
      tag: 'STEP 03',
      color: '#4ADE80',
      desc: 'A 0–100 viral potential score with platform-by-platform fit ratings.',
      Screen: () => (
        <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
          <div style={{ textAlign:'center', padding:'8px 0 4px' }}>
            <div style={{ fontSize:11, color:'#606060', marginBottom:4 }}>Viral Score</div>
            <div style={{ fontSize:52, fontWeight:900, color:'#4ADE80', letterSpacing:'-0.04em', lineHeight:1, animation:'scoreCount 1.2s cubic-bezier(.22,1,.36,1) both' }}>87</div>
            <div style={{ fontSize:13, color:'#606060', marginTop:2 }}>/100 · Excellent</div>
            <div style={{ height:6, borderRadius:99, background:'#1A1A1A', margin:'10px 0 0', overflow:'hidden' }}>
              <div style={{ height:'100%', width:'87%', borderRadius:99, background:'linear-gradient(90deg,#4ADE80,#22D3EE)', animation:'barGrow 1s 0.2s both' }}/>
            </div>
          </div>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:6 }}>
            {[{p:'Instagram',v:'Excellent',c:'#E1306C'},{p:'TikTok',v:'Excellent',c:'#69C9D0'},{p:'LinkedIn',v:'Good',c:'#0A66C2'},{p:'Twitter',v:'Good',c:'#fff'},{p:'Facebook',v:'Fair',c:'#1877F2'},{p:'Pinterest',v:'Good',c:'#E60023'}].map((r,i)=>(
              <div key={i} style={{ padding:'6px 8px', borderRadius:8, background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.07)', textAlign:'center', animation:`fadeInScale 0.3s ${i*0.07+0.3}s both` }}>
                <div style={{ fontSize:9, color:'#606060', marginBottom:2 }}>{r.p}</div>
                <div style={{ fontSize:10, fontWeight:700, color:r.v==='Excellent'?'#4ADE80':r.v==='Good'?'#22D3EE':'#606060' }}>{r.v}</div>
              </div>
            ))}
          </div>
        </div>
      ),
    },
    {
      id: 'captions',
      label: 'Caption Battle',
      tag: 'STEP 04',
      color: '#F472B6',
      desc: 'Two AI-crafted captions battle for viral supremacy. Vote the winner.',
      Screen: () => (
        <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
          <div style={{ fontSize:11, color:'#606060', marginBottom:2 }}>Vote for the better caption:</div>
          {[
            { tag:'🥊 A · Most Viral', pct:72, c:'#A78BFA', text:'Golden hour magic 🌆✨ The city never sleeps but it does glow... Where’s your favorite rooftop?' },
            { tag:'🥊 B · Trending',   pct:28, c:'#22D3EE', text:'City lights, rooftop vibes 🏙️🌟 Where’s your go-to spot to relax and unwind?' },
          ].map((cap,i)=>(
            <div key={i} style={{ padding:12, borderRadius:12, background:`${cap.c}10`, border:`1px solid ${cap.c}30`, animation:`fadeInScale 0.4s ${i*0.2+0.1}s both` }}>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:6 }}>
                <span style={{ fontSize:10, fontWeight:700, color:cap.c }}>{cap.tag}</span>
                <span style={{ fontSize:10, color:'#606060' }}>{cap.pct}% votes</span>
              </div>
              <p style={{ fontSize:11, color:'#A0A0A0', margin:'0 0 8px', lineHeight:1.5 }}>{cap.text}</p>
              <div style={{ height:3, borderRadius:99, background:'rgba(255,255,255,0.06)', overflow:'hidden' }}>
                <div style={{ height:'100%', width:`${cap.pct}%`, borderRadius:99, background:cap.c, animation:`barGrow 0.9s ${i*0.2+0.3}s both` }}/>
              </div>
            </div>
          ))}
        </div>
      ),
    },
    {
      id: 'hashtags',
      label: 'Hashtag Strategy',
      tag: 'STEP 05',
      color: '#FBBF24',
      desc: 'Trend-aware hashtags generated per platform. No guessing, no shadow bans.',
      Screen: () => (
        <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
          <div style={{ fontSize:11, color:'#606060' }}>Generated hashtags for your image:</div>
          <div style={{ display:'flex', flexWrap:'wrap', gap:6 }}>
            {['#GoldenHour','#CityVibes','#SunsetPhotography','#UrbanLife','#Rooftop','#CityLights','#TravelGram','#Wanderlust','#SkylineView','#PhotoOfTheDay','#VisualStorytelling','#MagicHour'].map((h,i)=>(
              <span key={i} style={{ fontSize:10, fontWeight:600, color:'#FBBF24', background:'rgba(251,191,36,0.1)', border:'1px solid rgba(251,191,36,0.25)', borderRadius:6, padding:'3px 8px', animation:`fadeInScale 0.3s ${i*0.06}s both` }}>{h}</span>
            ))}
          </div>
          <div style={{ padding:10, borderRadius:10, background:'rgba(251,191,36,0.08)', border:'1px solid rgba(251,191,36,0.2)', fontSize:11, color:'#A0A0A0', lineHeight:1.5, animation:'fadeInScale 0.5s 0.5s both' }}>
            ✓ Reach score: <span style={{ color:'#FBBF24', fontWeight:700 }}>94/100</span> · Trending match: <span style={{ color:'#4ADE80', fontWeight:700 }}>High</span>
          </div>
        </div>
      ),
    },
    {
      id: 'timing',
      label: 'Perfect Posting Times',
      tag: 'STEP 06',
      color: '#FB923C',
      desc: 'Personalized best-time predictions based on your real follower activity.',
      Screen: () => (
        <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
          <div style={{ fontSize:11, color:'#606060' }}>Best times to post today:</div>
          {[
            { platform:'Instagram', time:'7:30 PM',  day:'Today',    reach:'Est. 4.2K reach', c:'#E1306C', icon:'📸' },
            { platform:'TikTok',    time:'9:00 PM',  day:'Today',    reach:'Est. 12K views',  c:'#69C9D0', icon:'♪' },
            { platform:'LinkedIn',  time:'8:00 AM',  day:'Tomorrow', reach:'Est. 890 impr.',  c:'#0A66C2', icon:'in' },
          ].map((t,i)=>(
            <div key={i} style={{ display:'flex', alignItems:'center', gap:12, padding:'10px 12px', borderRadius:10, background:`${t.c}0D`, border:`1px solid ${t.c}30`, animation:`fadeInScale 0.35s ${i*0.15+0.1}s both` }}>
              <div style={{ width:36, height:36, borderRadius:8, background:`${t.c}18`, border:`1px solid ${t.c}30`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:16, flexShrink:0 }}>{t.icon}</div>
              <div style={{ flex:1 }}>
                <div style={{ fontSize:12, fontWeight:700, marginBottom:1 }}>{t.platform}</div>
                <div style={{ fontSize:10, color:'#606060' }}>{t.day} · {t.reach}</div>
              </div>
              <div style={{ fontSize:13, fontWeight:800, color:t.c }}>{t.time}</div>
            </div>
          ))}
        </div>
      ),
    },
  ];

  const totalSteps = STEPS.length;

  // Auto-advance timer
  useEffect(() => {
    if (!playing) return;
    setProgress(0);
    const startTime = performance.now();
    const tick = () => {
      const elapsed = performance.now() - startTime;
      const pct = Math.min(elapsed / STEP_DURATION * 100, 100);
      setProgress(pct);
      if (pct < 100) {
        timerRef.current = requestAnimationFrame(tick);
      } else {
        setActiveStep(s => (s + 1) % totalSteps);
      }
    };
    timerRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(timerRef.current);
  }, [activeStep, playing, totalSteps]);

  // Escape key
  useEffect(() => {
    const fn = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', fn);
    return () => window.removeEventListener('keydown', fn);
  }, [onClose]);

  const step = STEPS[activeStep];
  const ActiveScreen = step.Screen;

  return (
    <div
      onClick={onClose}
      style={{ position:'fixed', inset:0, zIndex:99999, background:'rgba(0,0,0,0.95)', backdropFilter:'blur(12px)', display:'flex', alignItems:'center', justifyContent:'center', padding:20 }}
    >
      <div onClick={e=>e.stopPropagation()} style={{ background:'#0E0E0E', borderRadius:24, border:'1px solid rgba(255,255,255,0.1)', width:'100%', maxWidth:680, maxHeight:'95vh', display:'flex', flexDirection:'column', boxShadow:`0 40px 100px rgba(0,0,0,0.95), 0 0 0 1px ${step.color}20`, animation:'demoModalIn 0.35s cubic-bezier(.22,1,.36,1) both', overflow:'hidden' }}>

        {/* ── Top bar */}
        <div style={{ padding:'18px 22px 14px', borderBottom:'1px solid rgba(255,255,255,0.07)', flexShrink:0 }}>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:14 }}>
            <div>
              <div style={{ fontSize:15, fontWeight:800, letterSpacing:'-0.02em' }}>How InfluenceAI Works</div>
              <div style={{ fontSize:11, color:'#606060', marginTop:2 }}>Interactive walkthrough · 6 features</div>
            </div>
            <button onClick={onClose} style={{ width:30, height:30, borderRadius:8, background:'rgba(255,255,255,0.06)', border:'1px solid rgba(255,255,255,0.1)', color:'#A0A0A0', cursor:'pointer', fontSize:16, display:'flex', alignItems:'center', justifyContent:'center', fontFamily:'inherit', lineHeight:1 }}>×</button>
          </div>

          {/* Step tabs */}
          <div style={{ display:'flex', gap:4, overflowX:'auto', paddingBottom:2 }}>
            {STEPS.map((s, i) => (
              <button key={i} onClick={() => { setActiveStep(i); setProgress(0); }} style={{ padding:'5px 10px', borderRadius:7, background: activeStep===i ? `${s.color}18` : 'transparent', border: activeStep===i ? `1px solid ${s.color}40` : '1px solid transparent', color: activeStep===i ? s.color : '#606060', fontSize:10, fontWeight:700, cursor:'pointer', fontFamily:'inherit', whiteSpace:'nowrap', transition:'all 0.2s', flexShrink:0 }}>
                {s.tag}
              </button>
            ))}
          </div>
        </div>

        {/* ── Main content area */}
        <div style={{ display:'flex', flex:1, overflow:'hidden', minHeight:0 }}>

          {/* Left: animated screen */}
          <div className="demo-content" style={{ flex:1, padding:22, borderRight:'1px solid rgba(255,255,255,0.06)', display:'flex', flexDirection:'column', minWidth:0 }}>
            {/* Screen header */}
            <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:16 }}>
              <div style={{ padding:'4px 10px', borderRadius:6, background:`${step.color}15`, border:`1px solid ${step.color}30`, fontSize:10, fontWeight:700, color:step.color, letterSpacing:'0.05em' }}>{step.tag}</div>
              <div style={{ fontSize:13, fontWeight:700 }}>{step.label}</div>
            </div>

            {/* Animated screen */}
            <div key={activeStep} style={{ flex:1, background:'#080808', borderRadius:14, border:'1px solid rgba(255,255,255,0.07)', padding:'16px 18px', overflow:'hidden', position:'relative', minHeight:0 }}>
              {/* Glow */}
              <div style={{ position:'absolute', top:0, left:'50%', transform:'translateX(-50%)', width:200, height:60, background:`${step.color}20`, filter:'blur(30px)', pointerEvents:'none' }}/>
              <div style={{ position:'relative', zIndex:1, height:'100%' }}>
                <ActiveScreen />
              </div>
            </div>

            {/* Progress bar */}
            <div style={{ marginTop:12, height:3, borderRadius:99, background:'rgba(255,255,255,0.07)', overflow:'hidden' }}>
              <div style={{ height:'100%', borderRadius:99, background:step.color, width:`${progress}%`, transition:'width 0.05s linear' }}/>
            </div>
          </div>

          {/* Right: step list */}
          <div className="demo-step-list" style={{ width:200, padding:'16px 14px', display:'flex', flexDirection:'column', gap:6, overflowY:'auto', flexShrink:0 }}>
            {STEPS.map((s, i) => (
              <button key={i} onClick={() => { setActiveStep(i); setProgress(0); setPlaying(true); }} style={{ padding:'9px 10px', borderRadius:10, background: activeStep===i ? `${s.color}12` : 'transparent', border: activeStep===i ? `1px solid ${s.color}30` : '1px solid transparent', textAlign:'left', cursor:'pointer', fontFamily:'inherit', transition:'all 0.2s' }}>
                <div style={{ fontSize:9, color: activeStep===i ? s.color : '#606060', fontWeight:700, letterSpacing:'0.05em', marginBottom:3 }}>{s.tag}</div>
                <div style={{ fontSize:11, fontWeight:600, color: activeStep===i ? '#F5F5F5' : '#606060', lineHeight:1.3 }}>{s.label}</div>
                {activeStep===i && <div style={{ fontSize:10, color:'#A0A0A0', marginTop:4, lineHeight:1.4 }}>{s.desc}</div>}
              </button>
            ))}
          </div>
        </div>

        {/* ── Bottom controls */}
        <div style={{ padding:'14px 22px', borderTop:'1px solid rgba(255,255,255,0.07)', display:'flex', gap:10, alignItems:'center', flexShrink:0 }}>
          <button onClick={() => setPlaying(p=>!p)} style={{ width:34, height:34, borderRadius:8, background:'rgba(255,255,255,0.06)', border:'1px solid rgba(255,255,255,0.1)', color:'#A0A0A0', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', fontSize:14, fontFamily:'inherit' }}>
            {playing ? '⏸' : '▶'}
          </button>
          <button onClick={() => setActiveStep(s => s === 0 ? totalSteps-1 : s-1)} style={{ width:34, height:34, borderRadius:8, background:'rgba(255,255,255,0.06)', border:'1px solid rgba(255,255,255,0.1)', color:'#A0A0A0', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', fontSize:14, fontFamily:'inherit' }}>‹</button>
          <button onClick={() => setActiveStep(s => (s+1) % totalSteps)} style={{ width:34, height:34, borderRadius:8, background:'rgba(255,255,255,0.06)', border:'1px solid rgba(255,255,255,0.1)', color:'#A0A0A0', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', fontSize:14, fontFamily:'inherit' }}>›</button>
          <div style={{ flex:1, display:'flex', gap:4, justifyContent:'center' }}>
            {STEPS.map((_,i)=>(
              <div key={i} onClick={()=>{setActiveStep(i);setProgress(0);}} style={{ width: activeStep===i ? 18 : 5, height:5, borderRadius:99, background: activeStep===i ? step.color : 'rgba(255,255,255,0.15)', transition:'all 0.3s', cursor:'pointer' }}/>
            ))}
          </div>
          <button onClick={() => { onClose(); onGetStarted(); }} style={{ padding:'8px 18px', borderRadius:8, background:`linear-gradient(135deg,${T.accent},${T.cyan})`, border:'none', color:'#000', fontWeight:800, fontSize:12, cursor:'pointer', fontFamily:'inherit', whiteSpace:'nowrap' }}>
            Try Free →
          </button>
        </div>
      </div>
    </div>
  );
}

/* ─── Data ───────────────────────────────────────────────────────── */
const PLATFORMS = [
  { label: 'Instagram', color: '#E1306C' },
  { label: 'X (Twitter)', color: '#ffffff' },
  { label: 'TikTok',    color: '#69C9D0' },
  { label: 'LinkedIn',  color: '#0A66C2' },
  { label: 'Facebook',  color: '#1877F2' },
  { label: 'Pinterest', color: '#E60023' },
];

const FEATURES = [
  { icon: '🧠', title: 'Viral Score Engine',    desc: 'Every image gets a 0–100 viral potential score powered by Gemini AI — composition, mood, and hooks all factored in.', color: T.accent },
  { icon: '⏰', title: 'Smart Posting Times',   desc: 'Connect your accounts. AI cross-references your follower behavior with platform-wide trends to find your exact golden hour.', color: T.cyan },
  { icon: '✍️', title: 'Caption Battle',        desc: 'Two AI captions go head-to-head. Vote the winner. Either caption still outperforms anything you\'d write alone.', color: T.green },
  { icon: '🎯', title: 'Platform Fit Score',    desc: 'See Excellent / Good / Fair ratings for Instagram, TikTok, Twitter, LinkedIn, Facebook and Pinterest before you post.', color: T.pink },
  { icon: '#️⃣', title: 'Hashtag Intelligence', desc: 'Trend-aware hashtags generated per platform and image. No more guessing, no more shadow bans from irrelevant tags.', color: T.yellow },
  { icon: '📊', title: 'Analytics Dashboard',  desc: 'Track viral scores over time, see your top-performing hashtags, and measure growth with beautiful visual reports.', color: T.orange },
];

const STEPS = [
  { n: '01', icon: '📤', title: 'Upload',      desc: 'Drop any image — product, travel, food, lifestyle.' },
  { n: '02', icon: '🤖', title: 'AI Reads',    desc: 'Gemini analyzes colors, mood, composition and hooks.' },
  { n: '03', icon: '✨', title: 'Get Results', desc: 'Score, captions, hashtags, timing — all instant.' },
  { n: '04', icon: '🚀', title: 'Post & Grow', desc: 'Share or schedule. Watch engagement skyrocket.' },
];

const TESTIMONIALS = [
  { avatar: '🧑‍🎤', name: 'Sarah K.',  handle: '@sarahcreates', platform: 'Instagram', score: 92, text: 'My engagement literally doubled in 3 weeks. The AI posting time suggestions are scary accurate for my audience.' },
  { avatar: '🧑‍💻', name: 'Marcus T.', handle: '@marcustech',   platform: 'LinkedIn',  score: 88, text: 'I used to spend hours on captions. InfluenceAI does it in 10 seconds and they perform way better than mine did.' },
  { avatar: '🧑‍🎨', name: 'Priya M.',  handle: '@priyamakes',   platform: 'TikTok',    score: 95, text: 'Viral score 85+ almost always hits 10k+ views for me now. It\'s like having a data scientist as my assistant.' },
];

/* ════════════════════════════════════════════════════════════════════
   LANDING PAGE
════════════════════════════════════════════════════════════════════ */
export default function LandingPage({ onGetStarted }) {
  const [scrolled, setScrolled] = useState(false);
  const [demoOpen, setDemoOpen] = useState(false);

  /* Unlock root overflow so the landing page can scroll */
  useEffect(() => {
    const html  = document.documentElement;
    const body  = document.body;
    const root  = document.getElementById('root');

    const prev = {
      htmlOF: html.style.overflow,   htmlH: html.style.height,
      bodyOF: body.style.overflow,   bodyH: body.style.height,
      rootOF: root?.style.overflow,  rootH: root?.style.height,
    };

    html.style.overflow  = 'visible';
    html.style.height    = 'auto';
    body.style.overflow  = 'visible';
    body.style.height    = 'auto';
    if (root) { root.style.overflow = 'visible'; root.style.height = 'auto'; }

    return () => {
      html.style.overflow  = prev.htmlOF;
      html.style.height    = prev.htmlH;
      body.style.overflow  = prev.bodyOF;
      body.style.height    = prev.bodyH;
      if (root) { root.style.overflow = prev.rootOF; root.style.height = prev.rootH; }
    };
  }, []);

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', fn, { passive: true });
    return () => window.removeEventListener('scroll', fn);
  }, []);

  return (
    <div style={{ background: T.bg, color: T.text, fontFamily: "'Inter', system-ui, sans-serif", overflowX: 'hidden', minHeight: '100vh', width: '100%' }}>

      <style>{`
        *, *::before, *::after { box-sizing: border-box; }

        @keyframes floatBob {
          0%,100% { transform: translateY(0px); }
          50%      { transform: translateY(-14px); }
        }
        @keyframes scanLine {
          0%   { top: 0%;   opacity: 0.8; }
          100% { top: 100%; opacity: 0;   }
        }
        @keyframes gradShift {
          0%,100% { background-position: 0% 50%; }
          50%     { background-position: 100% 50%; }
        }
        @keyframes pulseDot {
          0%,100% { transform: scale(1);   opacity: 0.8; }
          50%     { transform: scale(1.5); opacity: 1; }
        }
        @keyframes barFill {
          from { width: 0; }
        }
        @keyframes barGrow {
          from { width: 0; }
        }
        @keyframes uploadPulse {
          0%,100% { border-color: rgba(167,139,250,0.4); transform: scale(1); }
          50%     { border-color: rgba(167,139,250,0.9); transform: scale(1.03); }
        }
        @keyframes fadeInScale {
          from { opacity:0; transform: scale(0.85) translateY(6px); }
          to   { opacity:1; transform: scale(1) translateY(0); }
        }
        @keyframes scoreCount {
          from { opacity:0; transform: scale(0.5); }
          to   { opacity:1; transform: scale(1); }
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        @keyframes demoModalIn {
          from { opacity: 0; transform: scale(0.92) translateY(20px); }
          to   { opacity: 1; transform: scale(1)    translateY(0); }
        }
        @keyframes demoStepIn {
          from { opacity: 0; transform: translateX(-18px); }
          to   { opacity: 1; transform: translateX(0); }
        }

        /* Nav buttons */
        .ln-nav-signin {
          cursor:pointer; font-family:inherit;
          padding:7px 14px; border-radius:8px;
          background:transparent; border:1px solid rgba(255,255,255,0.15);
          color:#fff; font-size:13px; font-weight:500;
          transition:all 0.18s ease;
        }
        .ln-nav-signin:hover { background:rgba(255,255,255,0.08); }

        .ln-nav-cta {
          cursor:pointer; font-family:inherit;
          padding:7px 18px; border-radius:8px;
          background:${T.accent}; border:none;
          color:#000; font-size:13px; font-weight:700;
          transition:all 0.18s ease; white-space:nowrap;
        }
        .ln-nav-cta:hover { transform:scale(1.04); box-shadow:0 4px 20px ${T.accent}60; }

        /* Hero buttons */
        .ln-hero-primary {
          cursor:pointer; font-family:inherit;
          padding:15px 34px; border-radius:12px;
          background:linear-gradient(135deg,${T.accent},${T.cyan});
          border:none; color:#000; font-size:16px; font-weight:800;
          transition:all 0.2s ease; white-space:nowrap;
          box-shadow:0 4px 28px ${T.accent}50;
        }
        .ln-hero-primary:hover { transform:scale(1.04); box-shadow:0 8px 44px ${T.accent}70; }

        .ln-hero-secondary {
          cursor:pointer; font-family:inherit;
          padding:15px 34px; border-radius:12px;
          background:rgba(255,255,255,0.05);
          border:1px solid rgba(255,255,255,0.14);
          color:#fff; font-size:16px; font-weight:600;
          transition:all 0.2s ease; white-space:nowrap;
        }
        .ln-hero-secondary:hover { background:rgba(255,255,255,0.1); border-color:rgba(255,255,255,0.28); }

        /* Feature cards */
        .ln-feat-card {
          padding:24px; border-radius:16px;
          background:#111; border:1px solid rgba(255,255,255,0.07);
          transition:all 0.25s ease; cursor:default;
        }
        .ln-feat-card:hover { transform:translateY(-6px); border-color:rgba(255,255,255,0.14); }

        /* Step card */
        .ln-step-card { text-align:center; transition:all 0.25s ease; }
        .ln-step-card:hover { transform:translateY(-4px); }

        /* Testimonial card */
        .ln-test-card {
          padding:24px; border-radius:16px;
          background:#111; border:1px solid rgba(255,255,255,0.07);
          transition:all 0.25s ease;
        }
        .ln-test-card:hover { transform:translateY(-4px); border-color:rgba(255,255,255,0.14); }

        /* Platform pill */
        .ln-pill {
          padding:8px 16px; border-radius:8px;
          font-size:13px; font-weight:600;
          transition:all 0.2s; white-space:nowrap;
        }
        .ln-pill:hover { transform:scale(1.06); }

        /* Big CTA */
        .ln-big-cta {
          cursor:pointer; font-family:inherit;
          padding:18px 48px; border-radius:14px;
          background:linear-gradient(135deg,${T.accent},${T.cyan},${T.pink});
          background-size:200% 200%;
          animation:gradShift 4s ease infinite;
          border:none; color:#000; font-size:18px; font-weight:800;
          transition:transform 0.2s, box-shadow 0.2s;
          white-space:nowrap;
        }
        .ln-big-cta:hover { transform:scale(1.04); box-shadow:0 10px 50px ${T.accent}60; }

        /* ── RESPONSIVE ── */
        @media(max-width:860px) {
          .ln-feat-grid  { grid-template-columns:repeat(2,1fr) !important; }
          .ln-test-grid  { grid-template-columns:repeat(2,1fr) !important; }
        }
        /* Demo modal mobile */
        @media(max-width:600px) {
          .demo-step-list { display:none !important; }
          .demo-content   { border-right:none !important; }
        }
        @media(max-width:640px) {
          .ln-hero-btns  { flex-direction:column !important; }
          .ln-hero-btns button { width:100%; }
          .ln-feat-grid  { grid-template-columns:1fr !important; }
          .ln-steps-grid { grid-template-columns:1fr 1fr !important; gap:16px !important; }
          .ln-test-grid  { grid-template-columns:1fr !important; }
          .ln-pills-row  { gap:8px !important; }
          .ln-stats-row  { gap:20px !important; }
          .ln-mock-right { display:none !important; }
          .ln-mock-grid  { grid-template-columns:1fr !important; }
          .ln-connector  { display:none !important; }
          .ln-logo-label { display:none; }
          .ln-big-cta    { padding:15px 24px !important; font-size:15px !important; }
        }
        @media(max-width:400px) {
          .ln-steps-grid { grid-template-columns:1fr !important; }
          .ln-stats-row  { grid-template-columns:1fr 1fr !important; display:grid !important; }
        }
      `}</style>

      {/* Demo modal */}
      {demoOpen && <DemoModal onClose={() => setDemoOpen(false)} onGetStarted={onGetStarted} />}

      {/* ══════════════ NAV ══════════════════════════════════════════ */}
      <nav style={{
        position: 'sticky', top: 0, zIndex: 200,
        background: scrolled ? 'rgba(8,8,8,0.96)' : 'transparent',
        backdropFilter: scrolled ? 'blur(16px)' : 'none',
        borderBottom: scrolled ? `1px solid ${T.border}` : 'none',
        transition: 'all 0.3s ease',
      }}>
        <div style={{ maxWidth: 1100, margin: '0 auto', padding: '0 20px', height: 64, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 32, height: 32, borderRadius: 8, background: 'linear-gradient(135deg,#fff,#c0c0c0)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <LogoIcon size={18} dark />
            </div>
            <span className="ln-logo-label" style={{ fontSize: 16, fontWeight: 800, letterSpacing: '-0.02em' }}>InfluenceAI</span>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="ln-nav-signin" onClick={onGetStarted}>Sign In</button>
            <button className="ln-nav-cta"    onClick={onGetStarted}>Get Started Free</button>
          </div>
        </div>
      </nav>

      {/* ══════════════ HERO ═════════════════════════════════════════ */}
      <section style={{ position: 'relative', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '80px 20px 60px', overflow: 'hidden' }}>
        {/* Blobs */}
        <div style={{ position:'absolute',top:'8%',  left:'6%',   width:500, height:500, borderRadius:'50%',background:`${T.accent}07`,filter:'blur(100px)',pointerEvents:'none' }}/>
        <div style={{ position:'absolute',bottom:'8%',right:'5%', width:420, height:420, borderRadius:'50%',background:`${T.cyan}07`,  filter:'blur(100px)',pointerEvents:'none' }}/>
        <div style={{ position:'absolute',top:'45%', left:'2%',   width:300, height:300, borderRadius:'50%',background:`${T.pink}05`,  filter:'blur(80px)', pointerEvents:'none' }}/>

        {/* Dot grid */}
        <div style={{ position:'absolute',inset:0,backgroundImage:`radial-gradient(rgba(255,255,255,0.055) 1px,transparent 1px)`,backgroundSize:'36px 36px',pointerEvents:'none',maskImage:'radial-gradient(ellipse 80% 80% at 50% 50%,black 30%,transparent 100%)' }}/>

        {/* Floating dots */}
        {[
          { t:'12%',l:'8%',   c:T.accent, s:5, d:'0s',   dur:'4s'   },
          { t:'20%',l:'87%',  c:T.cyan,   s:4, d:'1.2s', dur:'3.5s' },
          { t:'72%',l:'4%',   c:T.pink,   s:6, d:'0.5s', dur:'5s'   },
          { t:'78%',l:'91%',  c:T.green,  s:4, d:'2s',   dur:'4.2s' },
          { t:'40%',l:'93%',  c:T.yellow, s:3, d:'0.8s', dur:'3.8s' },
          { t:'56%',l:'3%',   c:T.orange, s:3, d:'1.8s', dur:'4.5s' },
        ].map((p,i)=>(
          <div key={i} style={{ position:'absolute',top:p.t,left:p.l,width:p.s,height:p.s,borderRadius:'50%',background:p.c,opacity:0.5,animation:`floatBob ${p.dur} ${p.d} ease-in-out infinite`,pointerEvents:'none' }}/>
        ))}

        <div style={{ position:'relative',zIndex:1,maxWidth:820,width:'100%',textAlign:'center' }}>
          {/* Badge */}
          <div style={{ display:'inline-flex',alignItems:'center',gap:8,padding:'6px 16px',borderRadius:999,background:`${T.accent}12`,border:`1px solid ${T.accent}30`,fontSize:12,fontWeight:600,color:T.accent,marginBottom:28 }}>
            <span style={{ width:6,height:6,borderRadius:'50%',background:T.green,boxShadow:`0 0 8px ${T.green}`,display:'inline-block',animation:'pulseDot 2s ease infinite' }}/>
            Powered by Google Gemini AI
          </div>

          <h1 style={{ fontSize:'clamp(42px,7.5vw,84px)',fontWeight:900,lineHeight:1.05,letterSpacing:'-0.04em',margin:'0 0 24px' }}>
            Post Smarter.<br />
            <Grad g={`linear-gradient(135deg,${T.accent} 0%,${T.cyan} 50%,${T.pink} 100%)`}>Go Viral Faster.</Grad>
          </h1>

          <p style={{ fontSize:'clamp(15px,2.5vw,19px)',color:T.sub,lineHeight:1.7,maxWidth:560,margin:'0 auto 40px' }}>
            Upload any image. Our AI analyzes viral potential, writes captions, finds perfect hashtags, and tells you the <em>exact</em> best time to post — on every platform.
          </p>

          <div className="ln-hero-btns" style={{ display:'flex',gap:12,justifyContent:'center',flexWrap:'wrap' }}>
            <button className="ln-hero-primary"   onClick={onGetStarted}>Start For Free →</button>
            <button className="ln-hero-secondary" onClick={() => setDemoOpen(true)}>▶ Watch Demo</button>
          </div>

          {/* Stats */}
          <div className="ln-stats-row" style={{ display:'flex',gap:40,justifyContent:'center',marginTop:64,flexWrap:'wrap' }}>
            {[
              { val:12400,   suf:'+', lbl:'Creators' },
              { val:98,      suf:'%', lbl:'Satisfaction' },
              { val:3200000, suf:'+', lbl:'Posts Analyzed' },
              { val:6,       suf:'',  lbl:'Platforms' },
            ].map((s,i)=>(
              <div key={i} style={{ textAlign:'center' }}>
                <div style={{ fontSize:'clamp(22px,4vw,32px)',fontWeight:900,letterSpacing:'-0.03em' }}>
                  <Counter target={s.val} suffix={s.suf} />
                </div>
                <div style={{ fontSize:12,color:T.muted,marginTop:3 }}>{s.lbl}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════ MOCK APP PREVIEW ═════════════════════════════ */}
      <section style={{ padding:'0 20px 100px' }}>
        <div style={{ maxWidth:920,margin:'0 auto',position:'relative' }}>
          <div style={{ position:'absolute',inset:-60,background:`radial-gradient(ellipse at center,${T.accent}12 0%,transparent 70%)`,filter:'blur(30px)',pointerEvents:'none' }}/>
          <Reveal direction="up">
            <div style={{ background:'#111',borderRadius:20,border:'1px solid rgba(255,255,255,0.08)',overflow:'hidden',boxShadow:'0 30px 80px rgba(0,0,0,0.8)',animation:'floatBob 7s 0.5s ease-in-out infinite' }}>
              {/* Window bar */}
              <div style={{ padding:'12px 20px',background:'#161616',borderBottom:'1px solid rgba(255,255,255,0.06)',display:'flex',alignItems:'center',gap:8 }}>
                {['#FF5F56','#FFBD2E','#27C93F'].map((c,i)=><div key={i} style={{ width:11,height:11,borderRadius:'50%',background:c }}/>)}
                <div style={{ flex:1,margin:'0 12px',height:24,borderRadius:6,background:'rgba(255,255,255,0.04)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:11,color:T.muted }}>
                  app.influenceai.co
                </div>
              </div>
              {/* Grid */}
              <div className="ln-mock-grid" style={{ display:'grid',gridTemplateColumns:'1fr 1fr' }}>
                {/* Left panel */}
                <div style={{ padding:24,borderRight:'1px solid rgba(255,255,255,0.05)' }}>
                  <div style={{ aspectRatio:'1',borderRadius:14,background:'linear-gradient(135deg,#1A1A2E,#16213E)',display:'flex',alignItems:'center',justifyContent:'center',position:'relative',overflow:'hidden',marginBottom:16 }}>
                    <div style={{ position:'absolute',inset:0,background:`linear-gradient(135deg,${T.accent}20,${T.cyan}20)` }}/>
                    <span style={{ fontSize:60,zIndex:1 }}>🌆</span>
                    <div style={{ position:'absolute',left:0,right:0,height:2,background:`linear-gradient(90deg,transparent,${T.cyan}90,transparent)`,animation:'scanLine 2.5s ease-in-out infinite' }}/>
                  </div>
                  <div style={{ fontSize:11,color:T.muted,marginBottom:6 }}>cityscape_golden.jpg</div>
                  <div style={{ height:4,borderRadius:99,background:'#1A1A1A',overflow:'hidden' }}>
                    <div style={{ height:'100%',width:'85%',borderRadius:99,background:`linear-gradient(90deg,${T.accent},${T.cyan})`,animation:'barFill 2s ease both' }}/>
                  </div>
                  <div style={{ fontSize:10,color:T.muted,marginTop:6 }}>Analyzing… 85%</div>
                </div>
                {/* Right panel */}
                <div className="ln-mock-right" style={{ padding:24 }}>
                  <div style={{ display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:18 }}>
                    <span style={{ fontSize:12,fontWeight:700,color:T.green }}>● LIVE</span>
                    <span style={{ fontSize:11,color:T.muted }}>AI Results</span>
                  </div>
                  <div style={{ padding:14,borderRadius:12,background:`${T.green}10`,border:`1px solid ${T.green}25`,marginBottom:14 }}>
                    <div style={{ fontSize:10,color:T.muted,marginBottom:3 }}>Viral Score</div>
                    <div style={{ fontSize:28,fontWeight:900,color:T.green,letterSpacing:'-0.03em' }}>87<span style={{ fontSize:13,color:T.muted }}>/100</span></div>
                    <div style={{ height:3,borderRadius:99,background:'#1A1A1A',marginTop:7,overflow:'hidden' }}>
                      <div style={{ height:'100%',width:'87%',borderRadius:99,background:`linear-gradient(90deg,${T.green},${T.cyan})`,animation:'barFill 2.5s 0.5s both' }}/>
                    </div>
                  </div>
                  {[{p:'Instagram',v:'Excellent',c:'#E1306C'},{p:'TikTok',v:'Excellent',c:'#69C9D0'},{p:'LinkedIn',v:'Good',c:'#0A66C2'}].map((r,i)=>(
                    <div key={i} style={{ display:'flex',justifyContent:'space-between',marginBottom:8,fontSize:11 }}>
                      <span style={{ color:T.sub }}>{r.p}</span>
                      <span style={{ fontWeight:700,color:r.v==='Excellent'?T.green:T.cyan }}>{r.v}</span>
                    </div>
                  ))}
                  <div style={{ marginTop:12,padding:10,borderRadius:8,background:`${T.accent}10`,border:`1px solid ${T.accent}20`,fontSize:10,color:T.sub,lineHeight:1.5 }}>
                    "Golden hour magic 🌆✨ The city never sleeps but it does glow..."
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ══════════════ PLATFORMS ════════════════════════════════════ */}
      <section style={{ padding:'40px 20px',borderTop:`1px solid ${T.border}`,borderBottom:`1px solid ${T.border}`,background:'rgba(255,255,255,0.012)' }}>
        <div style={{ maxWidth:900,margin:'0 auto',textAlign:'center' }}>
          <div style={{ fontSize:11,color:T.muted,marginBottom:20,letterSpacing:'0.08em',textTransform:'uppercase' }}>Works with every platform you create for</div>
          <div className="ln-pills-row" style={{ display:'flex',gap:10,justifyContent:'center',flexWrap:'wrap' }}>
            {PLATFORMS.map((p,i)=>(
              <div key={i} className="ln-pill" style={{ background:`${p.color}10`,border:`1px solid ${p.color}25`,color:p.color }}>{p.label}</div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════ FEATURES ═════════════════════════════════════ */}
      <section style={{ padding:'100px 20px' }}>
        <div style={{ maxWidth:1100,margin:'0 auto' }}>
          <Reveal>
            <div style={{ textAlign:'center',marginBottom:60 }}>
              <div style={{ fontSize:11,color:T.accent,fontWeight:700,letterSpacing:'0.1em',textTransform:'uppercase',marginBottom:12 }}>Everything You Need</div>
              <h2 style={{ fontSize:'clamp(28px,4vw,48px)',fontWeight:900,letterSpacing:'-0.03em',margin:'0 0 16px' }}>
                Your complete <Grad>growth engine</Grad>
              </h2>
              <p style={{ fontSize:15,color:T.sub,maxWidth:480,margin:'0 auto' }}>Every tool a content creator needs, powered by AI, in one place.</p>
            </div>
          </Reveal>
          <div className="ln-feat-grid" style={{ display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:16 }}>
            {FEATURES.map((f,i)=>(
              <Reveal key={i} delay={0.06*i} direction="up">
                <div className="ln-feat-card">
                  <div style={{ width:44,height:44,borderRadius:12,background:`${f.color}15`,border:`1px solid ${f.color}30`,display:'flex',alignItems:'center',justifyContent:'center',fontSize:20,marginBottom:16 }}>{f.icon}</div>
                  <h3 style={{ fontSize:15,fontWeight:700,margin:'0 0 8px' }}>{f.title}</h3>
                  <p style={{ fontSize:13,color:T.sub,lineHeight:1.65,margin:'0 0 14px' }}>{f.desc}</p>
                  <span style={{ fontSize:12,color:f.color,fontWeight:600 }}>Learn more →</span>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════ HOW IT WORKS ═════════════════════════════════ */}
      <section style={{ padding:'80px 20px 100px',background:'rgba(255,255,255,0.012)',borderTop:`1px solid ${T.border}` }}>
        <div style={{ maxWidth:900,margin:'0 auto' }}>
          <Reveal>
            <div style={{ textAlign:'center',marginBottom:60 }}>
              <div style={{ fontSize:11,color:T.cyan,fontWeight:700,letterSpacing:'0.1em',textTransform:'uppercase',marginBottom:12 }}>How It Works</div>
              <h2 style={{ fontSize:'clamp(28px,4vw,48px)',fontWeight:900,letterSpacing:'-0.03em',margin:0 }}>
                From upload to <Grad g={`linear-gradient(135deg,${T.cyan},${T.green})`}>viral post</Grad> in seconds
              </h2>
            </div>
          </Reveal>
          <div className="ln-steps-grid" style={{ display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:24,position:'relative' }}>
            <div className="ln-connector" style={{ position:'absolute',top:28,left:'12.5%',right:'12.5%',height:1,background:`linear-gradient(90deg,transparent,rgba(255,255,255,0.08),rgba(255,255,255,0.08),transparent)`,zIndex:0 }}/>
            {STEPS.map((s,i)=>(
              <Reveal key={i} delay={0.1*i} direction="up">
                <div className="ln-step-card">
                  <div style={{ width:56,height:56,borderRadius:16,margin:'0 auto 16px',background:`linear-gradient(135deg,${T.accent}20,${T.cyan}10)`,border:`1px solid ${T.accent}30`,display:'flex',alignItems:'center',justifyContent:'center',fontSize:22,position:'relative',zIndex:1 }}>{s.icon}</div>
                  <div style={{ fontSize:10,color:T.accent,fontWeight:700,letterSpacing:'0.1em',marginBottom:8 }}>STEP {s.n}</div>
                  <div style={{ fontSize:14,fontWeight:700,marginBottom:8 }}>{s.title}</div>
                  <div style={{ fontSize:12,color:T.sub,lineHeight:1.6 }}>{s.desc}</div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════ TESTIMONIALS ═════════════════════════════════ */}
      <section style={{ padding:'100px 20px' }}>
        <div style={{ maxWidth:1000,margin:'0 auto' }}>
          <Reveal>
            <div style={{ textAlign:'center',marginBottom:60 }}>
              <div style={{ fontSize:11,color:T.pink,fontWeight:700,letterSpacing:'0.1em',textTransform:'uppercase',marginBottom:12 }}>Social Proof</div>
              <h2 style={{ fontSize:'clamp(28px,4vw,48px)',fontWeight:900,letterSpacing:'-0.03em',margin:0 }}>
                Creators are <Grad g={`linear-gradient(135deg,${T.pink},${T.yellow})`}>obsessed</Grad>
              </h2>
            </div>
          </Reveal>
          <div className="ln-test-grid" style={{ display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:16 }}>
            {TESTIMONIALS.map((t,i)=>(
              <Reveal key={i} delay={0.1*i} direction="up">
                <div className="ln-test-card">
                  <div style={{ display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:14 }}>
                    <div style={{ display:'flex',gap:10,alignItems:'center' }}>
                      <div style={{ width:40,height:40,borderRadius:'50%',background:`${T.accent}15`,border:`1px solid ${T.accent}30`,display:'flex',alignItems:'center',justifyContent:'center',fontSize:18,flexShrink:0 }}>{t.avatar}</div>
                      <div>
                        <div style={{ fontSize:13,fontWeight:700 }}>{t.name}</div>
                        <div style={{ fontSize:11,color:T.muted }}>{t.handle}</div>
                      </div>
                    </div>
                    <span style={{ fontSize:11,fontWeight:700,color:T.green,background:`${T.green}12`,border:`1px solid ${T.green}25`,borderRadius:6,padding:'3px 8px',flexShrink:0,marginLeft:8 }}>{t.score}/100</span>
                  </div>
                  <p style={{ fontSize:13,color:T.sub,lineHeight:1.65,margin:'0 0 12px' }}>{t.text}</p>
                  <div style={{ fontSize:11,color:T.muted }}>via {t.platform}</div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════ FINAL CTA ════════════════════════════════════ */}
      <section style={{ padding:'80px 20px 120px',textAlign:'center',position:'relative',overflow:'hidden',borderTop:`1px solid ${T.border}` }}>
        <div style={{ position:'absolute',top:'20%',left:'15%',width:400,height:400,borderRadius:'50%',background:`${T.accent}07`,filter:'blur(80px)',pointerEvents:'none' }}/>
        <div style={{ position:'absolute',bottom:'10%',right:'15%',width:300,height:300,borderRadius:'50%',background:`${T.cyan}07`,filter:'blur(80px)',pointerEvents:'none' }}/>
        <Reveal direction="up">
          <div style={{ position:'relative',zIndex:1,maxWidth:620,margin:'0 auto' }}>
            <div style={{ display:'inline-flex',alignItems:'center',gap:8,padding:'6px 16px',borderRadius:999,background:`${T.green}12`,border:`1px solid ${T.green}30`,fontSize:12,fontWeight:600,color:T.green,marginBottom:28 }}>
              🎉 Free forever plan — no credit card required
            </div>
            <h2 style={{ fontSize:'clamp(30px,5vw,58px)',fontWeight:900,letterSpacing:'-0.03em',margin:'0 0 20px',lineHeight:1.1 }}>
              Ready to go viral?<br/>
              <Grad g={`linear-gradient(135deg,${T.accent},${T.cyan},${T.pink})`} style={{ backgroundSize:'200% 200%',animation:'gradShift 4s ease infinite' }}>
                Start today. It's free.
              </Grad>
            </h2>
            <p style={{ fontSize:'clamp(14px,2vw,16px)',color:T.sub,marginBottom:40 }}>
              Join 12,000+ creators who post smarter and grow faster with InfluenceAI.
            </p>
            <button className="ln-big-cta" onClick={onGetStarted}>
              Create Free Account — No Card Needed
            </button>
            <div style={{ display:'flex',gap:20,justifyContent:'center',marginTop:24,flexWrap:'wrap' }}>
              {['✓ Free forever','✓ 6 platforms','✓ AI captions','✓ Viral score','✓ Hashtag strategy'].map((f,i)=>(
                <span key={i} style={{ fontSize:12,color:T.muted }}>{f}</span>
              ))}
            </div>
          </div>
        </Reveal>
      </section>

      {/* ══════════════ FOOTER ═══════════════════════════════════════ */}
      <footer style={{ borderTop:`1px solid ${T.border}`,padding:'28px 20px',display:'flex',alignItems:'center',justifyContent:'space-between',flexWrap:'wrap',gap:12 }}>
        <div style={{ display:'flex',alignItems:'center',gap:8 }}>
          <div style={{ width:24,height:24,borderRadius:6,background:'linear-gradient(135deg,#fff,#c0c0c0)',display:'flex',alignItems:'center',justifyContent:'center' }}>
            <LogoIcon size={13} dark />
          </div>
          <span style={{ fontSize:13,fontWeight:700 }}>InfluenceAI</span>
        </div>
        <p style={{ fontSize:12,color:T.muted,margin:0 }}>© 2026 InfluenceAI · Built with React, Node.js & Groq AI · Designed for Creators</p>
      </footer>

    </div>
  );
}
