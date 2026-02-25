import { useTheme } from '../hooks/useTheme.jsx';

// Helper to get colors from theme or fallback to module colors
function useColors() {
  try {
    const { colors } = useTheme();
    return colors;
  } catch {
    // Fallback if not in ThemeProvider
    return {
      surface: '#111111', surfaceAlt: '#1A1A1A', border: '#2A2A2A',
      borderHover: '#3A3A3A', textPrimary: '#F5F5F5', textSecondary: '#A0A0A0',
      textMuted: '#606060', accent: '#FFFFFF', green: '#4ADE80', blue: '#60A5FA',
      purple: '#A78BFA', cyan: '#22D3EE', yellow: '#FBBF24', red: '#F87171',
    };
  }
}

const radius = { sm: 6, md: 10, lg: 14, xl: 18, full: 9999 };

export function Button({ children, variant = 'primary', size = 'md', onClick, disabled, style = {}, fullWidth }) {
  const colors = useColors();
  const pad = size === 'sm' ? '6px 12px' : size === 'lg' ? '13px 22px' : '9px 16px';
  const fs  = size === 'sm' ? 12 : size === 'lg' ? 14 : 13;
  const base = {
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6,
    padding: pad, borderRadius: radius.md, fontSize: fs, fontWeight: 600,
    cursor: disabled ? 'not-allowed' : 'pointer', border: 'none',
    transition: 'all 0.15s ease', opacity: disabled ? 0.4 : 1,
    width: fullWidth ? '100%' : undefined, fontFamily: 'inherit', letterSpacing: '-0.01em',
    ...style,
  };
  const variants = {
    primary:  { background: colors.accent, color: colors.bg || '#080808' },
    secondary:{ background: colors.surfaceAlt, color: colors.textPrimary, border: `1px solid ${colors.border}` },
    outline:  { background: 'transparent', color: colors.textSecondary, border: `1px solid ${colors.border}` },
    ghost:    { background: 'transparent', color: colors.textMuted, border: 'none' },
    danger:   { background: 'transparent', color: colors.red, border: `1px solid ${colors.red}33` },
    success:  { background: colors.green + '18', color: colors.green, border: `1px solid ${colors.green}44` },
    purple:   { background: colors.purple + '18', color: colors.purple, border: `1px solid ${colors.purple}44` },
  };
  return (
    <button style={{ ...base, ...variants[variant] }} onClick={onClick} disabled={disabled}
      onMouseEnter={e => { if (!disabled) { e.currentTarget.style.transform = 'scale(1.02)'; e.currentTarget.style.opacity = '0.9'; }}}
      onMouseLeave={e => { if (!disabled) { e.currentTarget.style.transform = 'scale(1)'; e.currentTarget.style.opacity = '1'; }}}>
      {children}
    </button>
  );
}

export function Card({ children, style = {}, onClick, padding = 18, glow, animate }) {
  const colors = useColors();
  const glowMap = {
    green:  '0 0 16px rgba(74,222,128,0.15)',
    blue:   '0 0 16px rgba(96,165,250,0.15)',
    purple: '0 0 16px rgba(167,139,250,0.15)',
  };
  const glowShadow = glow ? glowMap[glow] || '' : '';
  return (
    <div
      onClick={onClick}
      className={animate ? `animate-${animate} card-hover` : (onClick ? 'card-hover' : '')}
      style={{
        background: colors.surface, border: `1px solid ${colors.border}`,
        borderRadius: radius.lg, padding,
        boxShadow: `${colors.shadowMd || '0 2px 12px rgba(0,0,0,0.7)'}${glowShadow ? ', ' + glowShadow : ''}`,
        cursor: onClick ? 'pointer' : undefined,
        transition: 'border-color 0.15s, box-shadow 0.15s, transform 0.2s',
        ...style,
      }}
      onMouseEnter={e => onClick && (e.currentTarget.style.borderColor = colors.borderHover)}
      onMouseLeave={e => onClick && (e.currentTarget.style.borderColor = colors.border)}>
      {children}
    </div>
  );
}

export function Input({ value, onChange, onKeyDown, placeholder, type = 'text', style = {} }) {
  const colors = useColors();
  return (
    <input type={type} value={value} onChange={onChange} onKeyDown={onKeyDown} placeholder={placeholder}
      style={{
        background: colors.surfaceAlt, border: `1px solid ${colors.border}`,
        borderRadius: radius.md, padding: '10px 14px', color: colors.textPrimary,
        fontSize: 13, outline: 'none', width: '100%', fontFamily: 'inherit',
        transition: 'border-color 0.15s, box-shadow 0.15s', ...style,
      }}
      onFocus={e => { e.currentTarget.style.borderColor = colors.cyan || '#22D3EE'; e.currentTarget.style.boxShadow = `0 0 0 2px ${colors.cyan || '#22D3EE'}22`; }}
      onBlur={e => { e.currentTarget.style.borderColor = colors.border; e.currentTarget.style.boxShadow = 'none'; }} />
  );
}

export function Badge({ children, color }) {
  const colors = useColors();
  const c = color || colors.textMuted;
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 3,
      background: c + '18', color: c, border: `1px solid ${c}33`,
      borderRadius: radius.full, fontSize: 10, fontWeight: 600,
      padding: '2px 8px', letterSpacing: '0.02em', whiteSpace: 'nowrap',
    }}>{children}</span>
  );
}

export function ProgressBar({ value, max = 100, color, height = 4 }) {
  const colors = useColors();
  const pct = Math.min((value / max) * 100, 100);
  const c   = color || colors.accentDim;
  return (
    <div style={{ background: colors.surfaceAlt, borderRadius: radius.full, height, overflow: 'hidden' }}>
      <div style={{ height: '100%', width: `${pct}%`, borderRadius: radius.full, background: c, transition: 'width 1.2s cubic-bezier(0.16,1,0.3,1)', boxShadow: `0 0 8px ${c}66` }} />
    </div>
  );
}

export function Divider({ style = {} }) {
  const colors = useColors();
  return <div style={{ height: 1, background: colors.border, ...style }} />;
}

export function Avatar({ name = 'U', size = 32 }) {
  const init = name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
  const hue  = name.charCodeAt(0) * 47 % 360;
  return (
    <div style={{
      width: size, height: size, borderRadius: '50%',
      background: `hsl(${hue}, 60%, 25%)`,
      border: `1px solid hsl(${hue}, 60%, 35%)`,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: size * 0.38, fontWeight: 700, color: `hsl(${hue}, 80%, 80%)`, flexShrink: 0,
      fontFamily: "'JetBrains Mono', monospace",
    }}>{init}</div>
  );
}

export function Skeleton({ width = '100%', height = 14, style = {} }) {
  return <div className="skeleton" style={{ width, height, borderRadius: radius.sm, ...style }} />;
}

export function StatCard({ icon, label, value, change, color, gradient }) {
  const colors = useColors();
  const c = color || colors.textMuted;
  return (
    <Card style={{ position: 'relative', overflow: 'hidden' }} animate="fadeInUp">
      <div style={{
        position: 'absolute', right: -10, top: -10,
        width: 60, height: 60, borderRadius: '50%',
        background: c + '18', filter: 'blur(20px)', pointerEvents: 'none',
      }} />
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
        <div style={{
          width: 34, height: 34, borderRadius: radius.md,
          background: c + '18', border: `1px solid ${c}33`,
          display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16,
        }}>{icon}</div>
        {change && <Badge color={change.startsWith('+') ? colors.green : change === 'Active' ? colors.blue : colors.yellow}>{change}</Badge>}
      </div>
      <div style={{ fontSize: 26, fontWeight: 800, color: colors.textPrimary, letterSpacing: '-0.03em', lineHeight: 1 }}>{value}</div>
      <div style={{ fontSize: 11, color: c, marginTop: 6, fontWeight: 500 }}>{label}</div>
    </Card>
  );
}

export function Select({ value, onChange, options, style = {} }) {
  const colors = useColors();
  return (
    <select value={value} onChange={onChange} style={{
      background: colors.surfaceAlt, border: `1px solid ${colors.border}`,
      borderRadius: radius.md, padding: '7px 12px', color: colors.textPrimary,
      fontSize: 13, outline: 'none', cursor: 'pointer', fontFamily: 'inherit', ...style,
    }}>
      {options.map(o => <option key={o} value={o}>{o}</option>)}
    </select>
  );
}
