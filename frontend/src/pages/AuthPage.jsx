import { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth.jsx';
import { useTheme } from '../hooks/useTheme.jsx';
import { Button, Input, Card } from '../components/UI.jsx';
import LandingPage from './LandingPage.jsx';

export default function AuthPage() {
  const { login, register } = useAuth();
  const { colors } = useTheme();
  const radius = { sm: 6, md: 10, lg: 14, xl: 18, full: 9999 };
  const [showAuth, setShowAuth] = useState(false);
  const [mode,    setMode]    = useState('login');

  // Browser back button returns to landing page
  useEffect(() => {
    if (showAuth) {
      window.history.pushState({ auth: true }, '');
      const handlePop = () => setShowAuth(false);
      window.addEventListener('popstate', handlePop);
      return () => window.removeEventListener('popstate', handlePop);
    }
  }, [showAuth]);
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState('');
  const [form,    setForm]    = useState({ name:'', email:'', password:'' });
  const set = (k,v) => setForm(f => ({...f,[k]:v}));

  const submit = async () => {
    setError(''); setLoading(true);
    try {
      if (mode==='login') await login(form.email, form.password);
      else {
        if (!form.name.trim()) { setError('Name is required'); setLoading(false); return; }
        await register(form.name, form.email, form.password);
      }
    } catch(e) { setError(e.message); }
    finally { setLoading(false); }
  };

  if (!showAuth) return <LandingPage onGetStarted={() => setShowAuth(true)} />;

  return (
    <div style={{ height:'100vh', width:'100vw', background: colors.bg, display:'flex', alignItems:'center', justifyContent:'center', fontFamily:"'Inter',system-ui,sans-serif" }}>
      {/* Background decorative blobs */}
      <div style={{ position:'fixed', top:'15%', left:'10%', width:300, height:300, borderRadius:'50%', background: colors.purple + '08', filter:'blur(80px)', pointerEvents:'none' }} />
      <div style={{ position:'fixed', bottom:'15%', right:'10%', width:250, height:250, borderRadius:'50%', background: colors.cyan + '08', filter:'blur(80px)', pointerEvents:'none' }} />

      {/* Back to landing */}
      <button
        onClick={() => setShowAuth(false)}
        style={{
          position: 'fixed', top: 20, left: 20,
          display: 'flex', alignItems: 'center', gap: 8,
          padding: '8px 14px', borderRadius: 10,
          background: 'rgba(255,255,255,0.05)',
          border: '1px solid rgba(255,255,255,0.1)',
          color: colors.textSecondary, cursor: 'pointer',
          fontSize: 13, fontWeight: 600, fontFamily: 'inherit',
          transition: 'all 0.2s', zIndex: 10,
        }}
        onMouseEnter={e => { e.currentTarget.style.background='rgba(255,255,255,0.1)'; e.currentTarget.style.color=colors.textPrimary; }}
        onMouseLeave={e => { e.currentTarget.style.background='rgba(255,255,255,0.05)'; e.currentTarget.style.color=colors.textSecondary; }}
      >
        ← Back
      </button>

      <div className="animate-fadeInUp" style={{ width:'100%', maxWidth:380, padding:20, position:'relative', zIndex:1 }}>
        {/* Logo — click to go back to landing */}
        <div style={{ textAlign:'center', marginBottom:32, cursor:'pointer' }} onClick={() => setShowAuth(false)}>
          <div style={{
            width:56, height:56, borderRadius:14, margin:'0 auto 14px',
            background: 'linear-gradient(135deg, #fff 0%, #d0d0d0 100%)',
            display:'flex', alignItems:'center', justifyContent:'center',
            boxShadow:'0 0 30px rgba(255,255,255,0.12), 0 4px 20px rgba(0,0,0,0.4)',
          }}>
            <svg width="30" height="30" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="3" fill="#080808"/>
              <path d="M7 12a5 5 0 015-5" stroke="#080808" strokeWidth="1.8" strokeLinecap="round"/>
              <path d="M17 12a5 5 0 01-5 5" stroke="#080808" strokeWidth="1.8" strokeLinecap="round"/>
              <path d="M4 12a8 8 0 018-8" stroke="#080808" strokeWidth="1.8" strokeLinecap="round"/>
              <path d="M20 12a8 8 0 01-8 8" stroke="#080808" strokeWidth="1.8" strokeLinecap="round"/>
              <circle cx="19" cy="5" r="1.5" fill="#080808"/>
            </svg>
          </div>
          <h1 style={{ fontSize:24, fontWeight:800, color: colors.textPrimary, letterSpacing:'-0.03em', margin:0 }}>InfluenceAI</h1>
          <p style={{ fontSize:12, color: colors.textMuted, margin:'5px 0 0' }}>
            {mode==='login' ? 'Sign in to your account' : 'Create your free account'}
          </p>
        </div>

        <Card style={{ boxShadow:'0 8px 40px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.05)' }}>
          {error && (
            <div style={{ background: colors.red+'15', border:`1px solid ${colors.red}33`, borderRadius: radius.md, padding:'9px 12px', marginBottom:16, fontSize:12, color: colors.red }}>
              ⚠ {error}
            </div>
          )}

          {mode==='register' && (
            <div style={{ marginBottom:12 }}>
              <label style={{ fontSize:11, fontWeight:600, color: colors.textSecondary, display:'block', marginBottom:5 }}>Full Name</label>
              <Input placeholder="John Doe" value={form.name} onChange={e=>set('name',e.target.value)} onKeyDown={e=>e.key==='Enter'&&submit()} />
            </div>
          )}
          <div style={{ marginBottom:12 }}>
            <label style={{ fontSize:11, fontWeight:600, color: colors.textSecondary, display:'block', marginBottom:5 }}>Email</label>
            <Input type="email" placeholder="you@example.com" value={form.email} onChange={e=>set('email',e.target.value)} onKeyDown={e=>e.key==='Enter'&&submit()} />
          </div>
          <div style={{ marginBottom:20 }}>
            <label style={{ fontSize:11, fontWeight:600, color: colors.textSecondary, display:'block', marginBottom:5 }}>Password</label>
            <Input type="password" placeholder={mode==='register'?'Min. 6 characters':'••••••••'} value={form.password} onChange={e=>set('password',e.target.value)} onKeyDown={e=>e.key==='Enter'&&submit()} />
          </div>
          <Button variant="primary" fullWidth size="lg" onClick={submit} disabled={loading}>
            {loading ? <span className="animate-spin">⚙</span> : mode==='login' ? 'Sign In →' : 'Create Account →'}
          </Button>
        </Card>

        <p style={{ textAlign:'center', marginTop:16, fontSize:12, color: colors.textMuted }}>
          {mode==='login' ? "Don't have an account? " : 'Already have an account? '}
          <span onClick={() => { setMode(mode==='login'?'register':'login'); setError(''); }} style={{ color: colors.cyan, cursor:'pointer', fontWeight:600 }}>
            {mode==='login' ? 'Sign Up' : 'Sign In'}
          </span>
        </p>

        {/* Social proof */}
        <div style={{ textAlign:'center', marginTop:24, display:'flex', gap:16, justifyContent:'center', alignItems:'center' }}>
          {[
            { color: '#E1306C', icon: '📸' },
            { color: '#000',    icon: '𝕏' },
            { color: '#1877F2', icon: 'f' },
            { color: '#0A66C2', icon: 'in' },
            { color: '#69C9D0', icon: '♪' },
          ].map((p, i) => (
            <div key={i} style={{ width:24, height:24, borderRadius:6, background: p.color + '18', border:`1px solid ${p.color}30`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:9, color: p.color, fontWeight:800 }}>
              {p.icon}
            </div>
          ))}
          <span style={{ fontSize:10, color: colors.textMuted }}>5 platforms supported</span>
        </div>
      </div>
    </div>
  );
}
