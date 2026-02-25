import { useTheme } from '../hooks/useTheme.jsx';
import { useState } from 'react';
import { Card, Button, Input } from '../components/UI.jsx';
import { useAuth } from '../hooks/useAuth.jsx';

function Toggle({ value, onChange, colors }) {
  return (
    <div onClick={() => onChange(!value)} style={{
      width: 40, height: 22, borderRadius: 11,
      background: value ? colors.cyan : colors.surfaceAlt,
      cursor: 'pointer', position: 'relative', transition: 'background 0.18s', flexShrink: 0,
      border: `1px solid ${value ? colors.cyan + '60' : colors.border}`,
    }}>
      <div style={{ width: 16, height: 16, borderRadius: '50%', background: '#fff', position: 'absolute', top: 2, left: value ? 21 : 2, transition: 'left 0.18s', boxShadow: '0 1px 3px rgba(0,0,0,0.3)' }} />
    </div>
  );
}

export default function SettingsPage() {
  const { colors, isDark, toggle } = useTheme();
  const radius = { sm: 6, md: 10, lg: 14, xl: 18, full: 9999 };
  const { user, updateUser } = useAuth();
  const [prefs, setPrefs] = useState(user?.preferences || { notifications: true, emailReports: false, autoAnalyze: true });
  const [name, setName]   = useState(user?.name || '');
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError]  = useState('');

  const saveSettings = async () => {
    if (!name.trim()) { setError('Name cannot be empty'); return; }
    setSaving(true); setError('');
    try {
      await updateUser({ name: name.trim(), preferences: prefs });
      setSaved(true); setTimeout(() => setSaved(false), 2500);
    } catch(e) {
      setError(e.message || 'Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  const SECTIONS = [
    {
      title: 'Profile', icon: '👤',
      items: [
        { label: 'Full Name', sub: 'This name appears on your profile', content: <Input value={name} onChange={e => setName(e.target.value)} style={{ width: 200 }} placeholder="Your name" /> },
        { label: 'Email', sub: 'Your login email address', content: <span style={{ fontSize: 12, color: colors.textMuted }}>{user?.email}</span> },
        { label: 'Plan', sub: 'Your current subscription', content: <span style={{ fontSize: 11, fontWeight: 700, color: colors.cyan, background: colors.cyan + '15', padding: '3px 10px', borderRadius: radius.full, border: `1px solid ${colors.cyan}33`, textTransform: 'capitalize' }}>{user?.plan || 'Free'}</span> },
        { label: 'Member Since', sub: 'Account creation date', content: <span style={{ fontSize: 12, color: colors.textMuted }}>{user?.createdAt ? new Date(user.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : '—'}</span> },
      ],
    },
    {
      title: 'Preferences', icon: '⚙️',
      items: [
        { label: 'Push notifications', sub: 'Get notified when analysis is complete', content: <Toggle value={prefs.notifications} onChange={v => setPrefs(p=>({...p,notifications:v}))} colors={colors} /> },
        { label: 'Auto-analyze on upload', sub: 'Start Gemini AI analysis immediately after upload', content: <Toggle value={prefs.autoAnalyze} onChange={v => setPrefs(p=>({...p,autoAnalyze:v}))} colors={colors} /> },
        { label: 'Email reports', sub: 'Weekly performance summary via email', content: <Toggle value={prefs.emailReports} onChange={v => setPrefs(p=>({...p,emailReports:v}))} colors={colors} /> },
      ],
    },
    {
      title: 'Appearance', icon: '🎨',
      items: [
        { label: 'Theme', sub: 'Toggle between dark and light mode', content: (
          <button onClick={toggle} style={{ background: colors.surfaceAlt, border: `1px solid ${colors.border}`, borderRadius: radius.md, padding: '6px 14px', fontSize: 12, fontWeight: 600, color: colors.textSecondary, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, fontFamily: 'inherit' }}>
            {isDark ? '🌙 Dark' : '☀️ Light'}
          </button>
        )},
      ],
    },
  ];

  return (
    <div className="page-scroll page-pad-lg">
      <div className="animate-fadeInUp" style={{ maxWidth: 560, margin: '0 auto' }}>
        <h2 style={{ fontSize: 16, fontWeight: 700, color: colors.textPrimary, margin: '0 0 20px', letterSpacing: '-0.02em' }}>Settings</h2>

        {error && (
          <div style={{ background: '#f8717115', border: '1px solid #f8717133', borderRadius: radius.md, padding: '10px 14px', fontSize: 13, color: '#f87171', marginBottom: 16, display: 'flex', gap: 8, alignItems: 'center' }}>
            ⚠️ {error}
          </div>
        )}

        {SECTIONS.map((section, si) => (
          <Card key={si} style={{ marginBottom: 14 }}>
            <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.08em', color: colors.textMuted, textTransform: 'uppercase', marginBottom: 14, paddingBottom: 12, borderBottom: `1px solid ${colors.border}`, display: 'flex', alignItems: 'center', gap: 6 }}>
              <span>{section.icon}</span> {section.title}
            </div>
            {section.items.map((item, ii) => (
              <div key={ii} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '11px 0', borderBottom: ii < section.items.length - 1 ? `1px solid ${colors.border}` : 'none' }}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 500, color: colors.textPrimary }}>{item.label}</div>
                  {item.sub && <div style={{ fontSize: 11, color: colors.textMuted, marginTop: 2 }}>{item.sub}</div>}
                </div>
                {item.content}
              </div>
            ))}
          </Card>
        ))}

        <Card style={{ marginBottom: 14, border: '1px solid #f8717120' }}>
          <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.08em', color: '#f87171', textTransform: 'uppercase', marginBottom: 14, paddingBottom: 12, borderBottom: `1px solid ${colors.border}` }}>
            ⚠️ Data
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '11px 0' }}>
            <div>
              <div style={{ fontSize: 13, fontWeight: 500, color: colors.textPrimary }}>Export My Data</div>
              <div style={{ fontSize: 11, color: colors.textMuted, marginTop: 2 }}>Download your account data as JSON</div>
            </div>
            <Button variant="outline" size="sm" onClick={() => {
              const data = { user: { name: user?.name, email: user?.email, plan: user?.plan }, exportedAt: new Date().toISOString() };
              const a = document.createElement('a');
              a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
              a.download = 'influenceai-data.json'; a.click();
            }}>↓ Export</Button>
          </div>
        </Card>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
          <Button variant="primary" onClick={saveSettings} disabled={saving}>
            {saving ? '⚙ Saving...' : saved ? '✓ Saved!' : 'Save Changes'}
          </Button>
        </div>
      </div>
    </div>
  );
}
