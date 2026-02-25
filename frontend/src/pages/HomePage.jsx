import { useTheme } from '../hooks/useTheme.jsx';
import { Button, Card } from '../components/UI.jsx';

function HeroLogo() {
  return (
    <div className="animate-float" style={{
      width: 72, height: 72, borderRadius: 20, margin: '0 auto 24px',
      background: 'linear-gradient(135deg, #fff 0%, #d0d0d0 100%)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      boxShadow: '0 0 50px rgba(255,255,255,0.2), 0 4px 24px rgba(0,0,0,0.5)',
    }}>
      <svg width="38" height="38" viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="12" r="3" fill="#080808"/>
        <path d="M7 12a5 5 0 015-5" stroke="#080808" strokeWidth="1.8" strokeLinecap="round"/>
        <path d="M17 12a5 5 0 01-5 5" stroke="#080808" strokeWidth="1.8" strokeLinecap="round"/>
        <path d="M4 12a8 8 0 018-8" stroke="#080808" strokeWidth="1.8" strokeLinecap="round"/>
        <path d="M20 12a8 8 0 01-8 8" stroke="#080808" strokeWidth="1.8" strokeLinecap="round"/>
        <circle cx="19" cy="5" r="1.5" fill="#080808"/>
      </svg>
    </div>
  );
}

const FEATURES = [
  { icon: '🔍', title: 'Image Analysis',      desc: 'AI detects scenes, objects, mood and viral potential.'     },
  { icon: '✨', title: 'Viral Captions',       desc: '3 AI captions with engagement scores and tone labels.'     },
  { icon: '#️⃣', title: 'Hashtag Strategy',   desc: 'Trending hashtags with post counts and relevance scoring.' },
  { icon: '⏱️', title: 'Posting Times',       desc: 'Optimal windows based on your audience and platform.'      },
  { icon: '📤', title: 'Social Integration',  desc: 'Connect accounts to post or schedule directly.'            },
  { icon: '📊', title: 'Analytics',           desc: 'Track viral scores and performance across all uploads.'     },
];

const ACCENT_COLORS = ['#60A5FA','#A78BFA','#22D3EE','#4ADE80','#FBBF24','#F472B6'];

export default function HomePage({ setPage }) {
  const { colors } = useTheme();

  return (
    <div className="page-scroll page-pad">
      {/* Hero */}
      <div className="animate-fadeInUp" style={{ textAlign:'center', maxWidth:560, margin:'0 auto 40px', padding:'16px 0' }}>
        <HeroLogo />
        <h1 style={{ fontSize:'clamp(26px,5vw,44px)', fontWeight:800, letterSpacing:'-0.04em', color:colors.textPrimary, margin:'0 0 14px', lineHeight:1.08 }}>
          Your Social Media<br />
          <span style={{ background:'linear-gradient(90deg,#60A5FA,#A78BFA,#F472B6)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' }}>
            AI Copilot
          </span>
        </h1>
        <p style={{ color:colors.textMuted, fontSize:'clamp(12px,2vw,14px)', lineHeight:1.7, margin:'0 0 28px', maxWidth:420, marginLeft:'auto', marginRight:'auto' }}>
          Upload any image. Get viral captions, trending hashtags, and optimal posting times — then publish directly to your linked accounts.
        </p>
        <div style={{ display:'flex', gap:10, justifyContent:'center', flexWrap:'wrap' }}>
          <Button variant="primary" size="lg" onClick={() => setPage('upload')}>Upload Image →</Button>
          <Button variant="secondary" size="lg" onClick={() => setPage('social')}>Link Accounts</Button>
        </div>
      </div>

      {/* Features grid */}
      <div className="grid-3 stagger" style={{ maxWidth:760, margin:'0 auto' }}>
        {FEATURES.map((f, i) => {
          const c = ACCENT_COLORS[i];
          return (
            <div key={i} className="animate-fadeInUp card-hover" style={{
              background: colors.surface, border:`1px solid ${colors.border}`,
              borderRadius:14, padding:18, animationDelay:`${i*60}ms`, cursor:'pointer',
              transition:'border-color 0.15s, box-shadow 0.15s, transform 0.2s',
            }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = c+'60'; e.currentTarget.style.boxShadow = `0 0 24px ${c}20`; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = colors.border; e.currentTarget.style.boxShadow = 'none'; }}>
              <div style={{ fontSize:22, marginBottom:10 }}>{f.icon}</div>
              <div style={{ fontSize:13, fontWeight:700, color:colors.textPrimary, marginBottom:6 }}>{f.title}</div>
              <div style={{ fontSize:11, color:colors.textMuted, lineHeight:1.6 }}>{f.desc}</div>
            </div>
          );
        })}
      </div>

      <div style={{ textAlign:'center', marginTop:36, paddingBottom:8 }}>
        <div style={{ fontSize:11, color:colors.textMuted }}>Powered by Groq AI · Cloudinary · MongoDB</div>
      </div>
    </div>
  );
}
