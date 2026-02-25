import { useTheme } from '../hooks/useTheme.jsx';
import { useAuth }  from '../hooks/useAuth.jsx';

function AILogo({ size = 28 }) {
  return (
    <div style={{ width:size, height:size, borderRadius:8, flexShrink:0, background:'linear-gradient(135deg,#fff 0%,#d0d0d0 100%)', display:'flex', alignItems:'center', justifyContent:'center', boxShadow:'0 2px 8px rgba(255,255,255,0.2)' }}>
      <svg width={size*.62} height={size*.62} viewBox="0 0 18 18" fill="none">
        <circle cx="9" cy="9" r="2.2" fill="#080808"/>
        <path d="M5.5 9a3.5 3.5 0 013.5-3.5" stroke="#080808" strokeWidth="1.4" strokeLinecap="round"/>
        <path d="M12.5 9a3.5 3.5 0 01-3.5 3.5" stroke="#080808" strokeWidth="1.4" strokeLinecap="round"/>
        <path d="M3 9a6 6 0 016-6" stroke="#080808" strokeWidth="1.4" strokeLinecap="round"/>
        <path d="M15 9a6 6 0 01-6 6" stroke="#080808" strokeWidth="1.4" strokeLinecap="round"/>
        <circle cx="14.5" cy="3.5" r="1.2" fill="#080808"/>
      </svg>
    </div>
  );
}

function Avatar({ name, size = 30 }) {
  const initials = name?.split(' ').map(n=>n[0]).join('').toUpperCase().slice(0,2) || 'U';
  return (
    <div style={{ width:size, height:size, borderRadius:'50%', flexShrink:0, background:'linear-gradient(135deg,#22D3EE22,#A78BFA22)', border:'1px solid #22D3EE33', display:'flex', alignItems:'center', justifyContent:'center', fontSize:size*.38, fontWeight:700, color:'#22D3EE' }}>{initials}</div>
  );
}

const NAV = [
  { id:'home',      label:'Home',            emoji:'🏠' },
  { id:'upload',    label:'Upload',          emoji:'📤' },
  { id:'results',   label:'AI Results',      emoji:'✨', requiresResult:true },
  { id:'tools',     label:'AI Tools',        emoji:'🛠️', badge:'NEW' },
  { id:'dashboard', label:'Dashboard',       emoji:'📊' },
  { id:'social',    label:'Social Accounts', emoji:'🔗' },
  { id:'saved',     label:'Saved',           emoji:'🔖' },
  { id:'settings',  label:'Settings',        emoji:'⚙️' },
];

const r = { md:10 };

export default function Sidebar({ open, isMobile, page, setPage, hasResult, onNewChat, recentImages=[] }) {
  const { user, logout } = useAuth();
  const { colors, isDark } = useTheme();

  return (
    <div
      className={`sidebar ${isMobile ? (open?'open':'') : (open?'':'collapsed')}`}
      style={{ background:colors.surface, borderRight:`1px solid ${colors.border}` }}
    >
      <div style={{ width:isMobile?260:220, display:'flex', flexDirection:'column', height:'100%' }}>

        {/* Logo */}
        <div style={{ padding:'20px 18px 16px', borderBottom:`1px solid ${colors.border}`, display:'flex', alignItems:'center', gap:10 }}>
          <div className="animate-float"><AILogo size={30} /></div>
          <div>
            <div style={{ fontSize:14, fontWeight:700, color:colors.textPrimary, letterSpacing:'-0.02em' }}>InfluenceAI</div>
            <div style={{ fontSize:10, color:colors.textMuted }}>Social Media Copilot</div>
          </div>
        </div>

        {/* New Chat */}
        <div style={{ padding:'12px 12px 6px' }}>
          <button onClick={onNewChat} style={{ width:'100%', padding:'9px 14px', background:isDark?colors.accent:'#0D0D0D', border:'none', borderRadius:r.md, fontSize:12, fontWeight:600, color:isDark?'#080808':'#FFFFFF', cursor:'pointer', display:'flex', alignItems:'center', gap:6, justifyContent:'center', letterSpacing:'-0.01em', transition:'opacity .15s,transform .15s' }}
            onMouseEnter={e=>{e.currentTarget.style.transform='scale(1.02)';e.currentTarget.style.opacity='.9'}}
            onMouseLeave={e=>{e.currentTarget.style.transform='scale(1)';e.currentTarget.style.opacity='1'}}>
            ＋ New Chat
          </button>
        </div>

        {/* Nav */}
        <div style={{ padding:'6px 0', flex:1, overflow:'auto' }}>
          <div style={{ fontSize:9, fontWeight:700, letterSpacing:'0.1em', color:colors.textFaint, padding:'8px 18px 4px', textTransform:'uppercase' }}>Menu</div>
          <div className="stagger">
            {NAV.map(item => {
              const active   = page === item.id;
              const disabled = item.requiresResult && !hasResult;
              const c        = active ? colors.cyan : disabled ? colors.textFaint : colors.textSecondary;
              return (
                <div key={item.id} className="animate-fadeInLeft"
                  onClick={() => !disabled && setPage(item.id)}
                  style={{ display:'flex', alignItems:'center', gap:10, padding:'8px 16px', margin:'1px 8px', borderRadius:r.md, background:active?colors.cyan+'12':'transparent', color:c, border:`1px solid ${active?colors.cyan+'30':'transparent'}`, cursor:disabled?'not-allowed':'pointer', fontSize:12, fontWeight:active?600:400, transition:'all .15s' }}
                  onMouseEnter={e=>{ if(!disabled&&!active) e.currentTarget.style.background=colors.surfaceAlt }}
                  onMouseLeave={e=>{ if(!active) e.currentTarget.style.background='transparent' }}>
                  <span style={{ width:18, flexShrink:0, fontSize:14 }}>{item.emoji}</span>
                  <span style={{ flex:1 }}>{item.label}</span>
                  {item.badge && !active && (
                    <span style={{ fontSize:8, background:colors.cyan+'20', color:colors.cyan, padding:'1px 5px', borderRadius:3, fontWeight:700 }}>{item.badge}</span>
                  )}
                  {item.id==='social' && !active && (
                    <span style={{ fontSize:9, background:colors.blue+'22', color:colors.blue, padding:'1px 5px', borderRadius:3, fontWeight:700 }}>
                      {user?.socialAccounts?.filter(a=>a.connected).length||0}
                    </span>
                  )}
                  {active && <span style={{ width:5, height:5, borderRadius:'50%', background:colors.cyan, flexShrink:0 }} />}
                </div>
              );
            })}
          </div>

          {/* Recent */}
          {recentImages.length > 0 && (
            <>
              <div style={{ fontSize:9, fontWeight:700, letterSpacing:'0.1em', color:colors.textFaint, padding:'12px 18px 4px', textTransform:'uppercase' }}>Recent</div>
              {recentImages.slice(0,3).map((img,i) => (
                <div key={i} style={{ padding:'6px 16px', display:'flex', alignItems:'center', gap:8, cursor:'pointer', margin:'1px 8px', borderRadius:r.md, transition:'background .12s' }}
                  onMouseEnter={e=>e.currentTarget.style.background=colors.surfaceAlt}
                  onMouseLeave={e=>e.currentTarget.style.background='transparent'}>
                  <img src={img.url} alt="" style={{ width:24, height:24, borderRadius:4, objectFit:'cover', flexShrink:0, border:`1px solid ${colors.border}` }} />
                  <div style={{ overflow:'hidden' }}>
                    <div style={{ fontSize:11, color:colors.textSecondary, whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>{img.originalName||'image'}</div>
                    <div style={{ fontSize:9, color:img.status==='completed'?colors.green:colors.textMuted }}>{img.status==='completed'?`Score ${img.analysis?.viralScore}`:img.status}</div>
                  </div>
                </div>
              ))}
            </>
          )}
        </div>

        {/* User */}
        <div style={{ padding:'12px 14px', borderTop:`1px solid ${colors.border}`, display:'flex', alignItems:'center', gap:10 }}>
          <Avatar name={user?.name||'U'} size={30} />
          <div style={{ flex:1, overflow:'hidden' }}>
            <div style={{ fontSize:12, fontWeight:600, color:colors.textPrimary, whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>{user?.name}</div>
            <div style={{ fontSize:10, color:colors.textMuted, whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>{user?.email}</div>
          </div>
          <div title="Logout" onClick={logout} style={{ fontSize:14, cursor:'pointer', color:colors.textMuted, transition:'color .15s' }}
            onMouseEnter={e=>e.currentTarget.style.color=colors.red}
            onMouseLeave={e=>e.currentTarget.style.color=colors.textMuted}>⏻</div>
        </div>
      </div>
    </div>
  );
}
