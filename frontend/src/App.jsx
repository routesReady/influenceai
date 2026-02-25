import { useState, useCallback, useEffect } from 'react';
import { AuthProvider, useAuth }   from './hooks/useAuth.jsx';
import { ThemeProvider, useTheme } from './hooks/useTheme.jsx';
import Sidebar       from './components/Sidebar.jsx';
import Topbar        from './components/Topbar.jsx';
import AuthPage      from './pages/AuthPage.jsx';
import HomePage      from './pages/HomePage.jsx';
import UploadPage    from './pages/UploadPage.jsx';
import ResultsPage   from './pages/ResultsPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import SocialPage    from './pages/SocialPage.jsx';
import SavedPage     from './pages/SavedPage.jsx';
import SettingsPage  from './pages/SettingsPage.jsx';
import ToolsPage     from './pages/ToolsPage.jsx';
import { imageAPI }  from './services/api.js';

const MOBILE_NAV = [
  { id:'home',      label:'Home',    emoji:'🏠' },
  { id:'upload',    label:'Upload',  emoji:'📤' },
  { id:'results',   label:'Results', emoji:'✨', needsResult:true },
  { id:'tools',     label:'Tools',   emoji:'🛠️' },
  { id:'dashboard', label:'Stats',   emoji:'📊' },
];

function MobileNav({ page, setPage, hasResult }) {
  return (
    <nav className="mobile-nav">
      {MOBILE_NAV.map(item => {
        const off    = item.needsResult && !hasResult;
        const active = page === item.id;
        return (
          <button key={item.id} className={`mob-btn${active?' active':''}`}
            onClick={() => !off && setPage(item.id)} style={{ opacity:off?.3:1 }}>
            <span style={{ fontSize:20 }}>{item.emoji}</span>
            <span>{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}

function AppInner() {
  const { user, loading } = useAuth();
  const { colors }        = useTheme();
  const [page,     setPage]     = useState('home');
  const [sidebar,  setSidebar]  = useState(false);
  const [result,   setResult]   = useState(null);
  const [recent,   setRecent]   = useState([]);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 900);

  useEffect(() => {
    const check = () => {
      const m = window.innerWidth <= 900;
      setIsMobile(m);
      if (!m) setSidebar(true);
    };
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  useEffect(() => {
    if (user) imageAPI.getAll(1,10).then(r => setRecent(r.data)).catch(()=>{});
  }, [user]);

  const onUploaded = useCallback((imageData, imageUrl, imageName) => {
    setResult({ imageData, imageUrl, imageName });
    setRecent(p => [imageData, ...p.filter(i => i._id !== imageData._id)]);
    setPage('results');
  }, []);

  const onNewChat = useCallback(() => { setPage('home'); setResult(null); }, []);

  if (loading) return (
    <div style={{ height:'100vh', width:'100vw', background:colors.bg, display:'flex', alignItems:'center', justifyContent:'center', flexDirection:'column', gap:16 }}>
      <div className="animate-float" style={{ fontSize:40 }}>✨</div>
      <div style={{ fontSize:12, color:colors.textMuted, fontFamily:"'JetBrains Mono',monospace" }}>Loading InfluenceAI...</div>
    </div>
  );

  if (!user) return <AuthPage />;

  const renderPage = () => {
    switch(page) {
      case 'home':      return <HomePage setPage={setPage} />;
      case 'upload':    return <UploadPage onUploadComplete={onUploaded} recentUploads={recent} />;
      case 'results':   return <ResultsPage imageData={result?.imageData} imageUrl={result?.imageUrl} imageName={result?.imageName} onNewAnalysis={() => setPage('upload')} />;
      case 'dashboard': return <DashboardPage />;
      case 'social':    return <SocialPage />;
      case 'saved':     return <SavedPage setPage={setPage} />;
      case 'settings':  return <SettingsPage />;
      case 'tools':     return <ToolsPage />;
      default:          return <HomePage setPage={setPage} />;
    }
  };

  return (
    <div className="app-shell" style={{ background:colors.bg, color:colors.textPrimary }}>
      {isMobile && sidebar && (
        <div className="sidebar-overlay" onClick={() => setSidebar(false)} />
      )}

      <Sidebar
        open={sidebar} isMobile={isMobile} page={page}
        setPage={p => { setPage(p); if(isMobile) setSidebar(false); }}
        hasResult={!!result} onNewChat={onNewChat} recentImages={recent}
      />

      <div className="main-area">
        <Topbar page={page} sidebarOpen={sidebar} setSidebarOpen={setSidebar} setPage={setPage} isMobile={isMobile} />
        <div className="page-wrap" key={page}>
          <div className="animate-fadeInUp" style={{ flex:1, overflow:'hidden', display:'flex', flexDirection:'column' }}>
            {renderPage()}
          </div>
        </div>
      </div>

      <MobileNav page={page} setPage={setPage} hasResult={!!result} />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider><AuthProvider><AppInner /></AuthProvider></ThemeProvider>
  );
}
