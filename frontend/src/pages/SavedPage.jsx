import { useTheme } from '../hooks/useTheme.jsx';
import { useState, useEffect } from 'react';
import { Card, Button, Badge } from '../components/UI.jsx';

import { imageAPI } from '../services/api.js';

export default function SavedPage({ setPage }) {
  const { colors } = useTheme();
  const radius = { sm: 6, md: 10, lg: 14, xl: 18, full: 9999 };
  const [posts,   setPosts]   = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    imageAPI.getAll(1, 50).then(r => setPosts(r.data.filter(i => i.isSaved))).catch(console.error).finally(() => setLoading(false));
  }, []);

  const unsave = async (id) => {
    await imageAPI.toggleSave(id);
    setPosts(p => p.filter(x => x._id !== id));
  };

  if (loading) return (
    <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div className="animate-spin" style={{ fontSize: 28, color: colors.yellow }}>⚙</div>
    </div>
  );

  return (
    <div className="page-scroll page-pad-lg">
      <div className="animate-fadeInUp">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <div>
            <h2 style={{ fontSize: 18, fontWeight: 800, color: colors.textPrimary, margin: 0, letterSpacing: '-0.02em' }}>Saved Posts</h2>
            <p style={{ fontSize: 11, color: colors.textMuted, margin: '3px 0 0' }}>
              <span style={{ color: colors.yellow, fontWeight: 700 }}>{posts.length}</span> saved
            </p>
          </div>
          <Button variant="secondary" size="sm" onClick={() => setPage('upload')}>＋ New</Button>
        </div>

        {posts.length === 0 ? (
          <Card style={{ textAlign: 'center', padding: 52, background: colors.surfaceAlt }}>
            <div style={{ fontSize: 40, marginBottom: 14 }}>⭐</div>
            <div style={{ fontSize: 14, fontWeight: 600, color: colors.textPrimary, marginBottom: 6 }}>No saved posts yet</div>
            <div style={{ fontSize: 12, color: colors.textMuted, marginBottom: 20 }}>Analyze an image and save it to see it here</div>
            <Button variant="primary" onClick={() => setPage('upload')}>Upload Image →</Button>
          </Card>
        ) : (
          <div className="grid-saved">
            {posts.map((post, i) => {
              const score = post.analysis?.viralScore || 0;
              const scoreColor = score >= 80 ? colors.green : score >= 60 ? colors.cyan : score >= 40 ? colors.yellow : colors.textMuted;
              const tagColors = [colors.cyan, colors.purple, colors.pink];
              return (
                <Card key={post._id} style={{ padding: 0, overflow: 'hidden', background: colors.surfaceAlt, transition:'border-color 0.15s' }}
                  onMouseEnter={e => e.currentTarget.style.borderColor = colors.borderHover}
                  onMouseLeave={e => e.currentTarget.style.borderColor = colors.border}>
                  <div style={{ position: 'relative' }}>
                    <img src={post.url} alt="" style={{ width: '100%', height: 150, objectFit: 'cover', display: 'block' }} />
                    <div style={{ position: 'absolute', top: 8, right: 8, background: scoreColor + 'ee', borderRadius: 6, padding: '3px 8px', fontSize: 12, fontWeight: 800, color: '#080808', fontFamily: "'JetBrains Mono',monospace" }}>
                      {score}/100
                    </div>
                  </div>
                  <div style={{ padding: 14 }}>
                    <div style={{ fontSize: 12, fontWeight: 600, color: colors.textPrimary, marginBottom: 6 }}>{post.savedTitle || post.analysis?.scene || 'Saved Post'}</div>
                    {post.analysis?.captions?.[0] && (
                      <p style={{ fontSize: 11, color: colors.textMuted, lineHeight: 1.5, marginBottom: 10, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                        {post.analysis.captions[0].text}
                      </p>
                    )}
                    <div style={{ display: 'flex', gap: 4, marginBottom: 10, flexWrap: 'wrap' }}>
                      {post.analysis?.hashtags?.slice(0, 3).map((h, hi) => (
                        <span key={h.tag} style={{ fontSize: 9, color: tagColors[hi % 3], fontWeight: 600, background: tagColors[hi % 3] + '15', padding:'2px 6px', borderRadius: 4 }}>{h.tag}</span>
                      ))}
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: 10, color: colors.textMuted }}>{new Date(post.createdAt).toLocaleDateString('en-US',{month:'short',day:'numeric'})}</span>
                      <div style={{ display: 'flex', gap: 5 }}>
                        <Button variant="ghost" size="sm" onClick={() => { const t = post.analysis?.captions?.map(c=>c.text).join('\n\n')+'\n\n'+post.analysis?.hashtags?.map(h=>h.tag).join(' '); navigator.clipboard.writeText(t).catch(()=>{}); }}>Copy</Button>
                        <Button variant="danger" size="sm" onClick={() => unsave(post._id)}>✕</Button>
                      </div>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
