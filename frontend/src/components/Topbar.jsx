import { useTheme } from '../hooks/useTheme.jsx';

const LABELS = {
  home: 'InfluenceAI', upload: 'Upload Image', results: 'AI Results',
  dashboard: 'Analytics', social: 'Social Accounts', saved: 'Saved Posts', settings: 'Settings', tools: 'AI Growth Tools',
};

const PAGE_COLORS = {
  home: null, upload: '#22D3EE', results: '#4ADE80',
  dashboard: '#60A5FA', social: '#A78BFA', saved: '#FBBF24', settings: null, tools: '#FB923C',
};

function AILogoSmall() {
  return (
    <div style={{
      width: 22, height: 22, borderRadius: 6,
      background: 'linear-gradient(135deg, #fff 0%, #d0d0d0 100%)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      boxShadow: '0 1px 4px rgba(255,255,255,0.15)',
      flexShrink: 0,
    }}>
      <svg width="13" height="13" viewBox="0 0 18 18" fill="none">
        <circle cx="9" cy="9" r="2.2" fill="#080808"/>
        <path d="M5.5 9a3.5 3.5 0 013.5-3.5" stroke="#080808" strokeWidth="1.4" strokeLinecap="round"/>
        <path d="M12.5 9a3.5 3.5 0 01-3.5 3.5" stroke="#080808" strokeWidth="1.4" strokeLinecap="round"/>
        <circle cx="14.5" cy="3.5" r="1.2" fill="#080808"/>
      </svg>
    </div>
  );
}

// Sun icon
function SunIcon({ size = 16, color }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round">
      <circle cx="12" cy="12" r="5"/>
      <line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/>
      <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
      <line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/>
      <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
    </svg>
  );
}

// Moon icon
function MoonIcon({ size = 16, color }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round">
      <path d="M21 12.79A9 9 0 1111.21 3a7 7 0 009.79 9.79z"/>
    </svg>
  );
}

export default function Topbar({ page, sidebarOpen, setSidebarOpen, setPage, isMobile }) {
  const { isDark, toggle, colors } = useTheme();
  const pageColor = PAGE_COLORS[page];
  const radius = { sm: 6, md: 10 };

  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 10, padding: '0 14px',
      background: colors.surface, borderBottom: `1px solid ${colors.border}`,
      height: 52, flexShrink: 0, transition: 'background 0.2s',
    }}>
      <button onClick={() => setSidebarOpen(!sidebarOpen)} style={{
        background: 'none', border: 'none', color: colors.textMuted,
        cursor: 'pointer', fontSize: 16, padding: '6px 8px',
        borderRadius: radius.sm, lineHeight: 1, transition: 'color 0.15s, background 0.15s',
      }}
      onMouseEnter={e => { e.currentTarget.style.color = colors.textPrimary; e.currentTarget.style.background = colors.surfaceAlt; }}
      onMouseLeave={e => { e.currentTarget.style.color = colors.textMuted; e.currentTarget.style.background = 'none'; }}>
        ☰
      </button>

      {!sidebarOpen && <AILogoSmall />}

      <span className="animate-fadeIn" style={{ fontSize: 13, fontWeight: 600, color: pageColor || colors.textPrimary, letterSpacing: '-0.01em' }}>
        {LABELS[page] || 'InfluenceAI'}
      </span>

      {page === 'results' && (
        <span className="animate-pulse" style={{ fontSize: 10, fontWeight: 600, padding: '2px 7px', borderRadius: 3, background: '#4ADE8018', color: '#4ADE80', border: '1px solid #4ADE8033' }}>● LIVE</span>
      )}

      <div style={{ marginLeft: 'auto', display: 'flex', gap: 8, alignItems: 'center' }}>
        {/* Theme toggle */}
        <button
          onClick={toggle}
          title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          style={{
            background: colors.surfaceAlt, border: `1px solid ${colors.border}`,
            borderRadius: radius.md, padding: '6px 8px',
            cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 5,
            fontSize: 11, fontWeight: 600, color: colors.textSecondary,
            transition: 'all 0.15s',
          }}
          onMouseEnter={e => { e.currentTarget.style.borderColor = colors.borderHover; e.currentTarget.style.color = colors.textPrimary; }}
          onMouseLeave={e => { e.currentTarget.style.borderColor = colors.border; e.currentTarget.style.color = colors.textSecondary; }}
        >
          <div className="animate-bounceIn" key={isDark ? 'moon' : 'sun'}>
            {isDark ? <MoonIcon size={14} color={colors.textSecondary} /> : <SunIcon size={14} color={colors.yellow} />}
          </div>
          <span style={{ display: isMobile ? 'none' : 'inline' }}>{isDark ? 'Dark' : 'Light'}</span>
        </button>

        {page === 'home' && (
          <button
            className="btn-upload-desktop"
            onClick={() => setPage('upload')}
            style={{
              background: colors.accent, border: 'none', borderRadius: radius.md,
              padding: '7px 14px', fontSize: 12, fontWeight: 600,
              color: isDark ? '#080808' : '#FFFFFF',
              cursor: 'pointer', transition: 'opacity 0.15s, transform 0.15s',
            }}
            onMouseEnter={e => { e.currentTarget.style.transform = 'scale(1.03)'; e.currentTarget.style.opacity = '0.9'; }}
            onMouseLeave={e => { e.currentTarget.style.transform = 'scale(1)'; e.currentTarget.style.opacity = '1'; }}
          >＋ Upload</button>
        )}
        {page === 'dashboard' && (
          <span style={{ fontSize: 10, color: colors.textMuted, fontFamily: "'JetBrains Mono', monospace" }}>
            {new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
          </span>
        )}
      </div>
    </div>
  );
}
