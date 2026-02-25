import { useRef, useState, useCallback } from 'react';
import { Card, Button } from '../components/UI.jsx';
import { useTheme } from '../hooks/useTheme.jsx';
import { imageAPI, analysisAPI } from '../services/api.js';

const AI_DETECTS = [
  { icon: '🏞', label: 'Objects & Scenes' },
  { icon: '👤', label: 'People & Faces' },
  { icon: '🔤', label: 'Text & Labels' },
  { icon: '🎨', label: 'Colors & Mood' },
  { icon: '⚡', label: 'Viral Potential' },
  { icon: '📍', label: 'Location Cues' },
];

export default function UploadPage({ onUploadComplete, recentUploads = [] }) {
  const { colors } = useTheme();
  const fileRef = useRef();
  const [dragOver,  setDragOver]  = useState(false);
  const [uploading, setUploading] = useState(false);
  const [stage,     setStage]     = useState('');
  const [progress,  setProgress]  = useState(0);
  const [error,     setError]     = useState('');

  const radius = { sm: 6, md: 10, lg: 14, xl: 18, full: 9999 };

  const handleFile = useCallback(async (file) => {
    if (!file || !file.type.startsWith('image/')) { setError('Please upload a valid image (JPG, PNG, WebP)'); return; }
    if (file.size > 10 * 1024 * 1024) { setError('File too large. Max 10 MB'); return; }

    setError(''); setUploading(true); setStage('uploading'); setProgress(10);

    try {
      const uploadRes = await imageAPI.upload(file);
      setProgress(50); setStage('analyzing');

      const analysisRes = await analysisAPI.analyze(uploadRes.image._id);
      setProgress(100);

      setTimeout(() => {
        setUploading(false); setProgress(0); setStage('');
        onUploadComplete(analysisRes.data, analysisRes.data.url, file.name);
      }, 400);
    } catch (err) {
      console.error('Upload error:', err);
      setError(err.message || 'Upload failed. Please try again.');
      setUploading(false); setStage(''); setProgress(0);
    }
  }, [onUploadComplete]);

  const onDrop     = useCallback((e) => { e.preventDefault(); setDragOver(false); handleFile(e.dataTransfer.files[0]); }, [handleFile]);
  const onDragOver = (e) => { e.preventDefault(); if (!uploading) setDragOver(true); };

  const stageColor = stage === 'uploading' ? colors.cyan : colors.purple;
  const stageLabel = stage === 'uploading' ? 'Uploading to server...' : stage === 'analyzing' ? 'Analyzing with Gemini AI...' : '';

  return (
    <div className="page-scroll page-pad">
      <div className="grid-upload animate-fadeInUp" style={{ maxWidth: 860, margin: '0 auto' }}>

        {/* Drop Zone */}
        <div>
          <div
            onDragOver={onDragOver} onDragLeave={() => setDragOver(false)} onDrop={onDrop}
            onClick={() => !uploading && fileRef.current.click()}
            style={{
              background: dragOver ? colors.cyan + '08' : colors.surface,
              border: `2px dashed ${dragOver ? colors.cyan : uploading ? stageColor + '60' : colors.border}`,
              borderRadius: radius.xl, padding: '48px 24px',
              display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16,
              cursor: uploading ? 'not-allowed' : 'pointer', transition: 'all 0.2s',
              marginBottom: 16,
              boxShadow: dragOver ? `0 0 30px ${colors.cyan}18` : uploading ? `0 0 20px ${stageColor}12` : 'none',
            }}
          >
            <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }}
              onChange={e => handleFile(e.target.files[0])} />

            <div
              className={uploading ? 'animate-pulse' : dragOver ? 'animate-bounceIn' : ''}
              style={{
                width: 72, height: 72, borderRadius: radius.lg,
                background: uploading ? stageColor + '18' : dragOver ? colors.cyan + '18' : colors.surfaceAlt,
                border: `1px solid ${dragOver ? colors.cyan + '60' : uploading ? stageColor + '60' : colors.border}`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 30, transition: 'all 0.2s',
                boxShadow: (dragOver || uploading) ? `0 0 20px ${stageColor || colors.cyan}40` : 'none',
              }}>
              {uploading
                ? <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke={stageColor} strokeWidth="1.8" strokeLinecap="round"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>
                : dragOver ? '🎯'
                : <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke={colors.textMuted} strokeWidth="1.8" strokeLinecap="round"><path d="M12 16V4m0 0L8 8m4-4l4 4"/><path d="M3 20h18"/></svg>
              }
            </div>

            {uploading ? (
              <div style={{ width: '100%', maxWidth: 320, textAlign: 'center' }}>
                <div style={{ fontSize: 14, fontWeight: 600, color: stageColor, marginBottom: 10 }}>{stageLabel}</div>
                <div style={{ background: colors.surfaceAlt, borderRadius: radius.full, height: 6, overflow: 'hidden', marginBottom: 8 }}>
                  <div style={{ height: '100%', background: `linear-gradient(90deg, ${stageColor}, ${stageColor}88)`, borderRadius: radius.full, width: `${progress}%`, transition: 'width 0.6s ease', boxShadow: `0 0 10px ${stageColor}66` }} />
                </div>
                <div style={{ fontSize: 11, color: colors.textMuted }}>
                  {stage === 'uploading' ? 'Streaming directly to cloud...' : 'Gemini AI is reading your image...'}
                </div>
              </div>
            ) : (
              <>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: 16, fontWeight: 600, color: colors.textPrimary, marginBottom: 6 }}>
                    {dragOver ? 'Release to upload! 🚀' : 'Drop image here'}
                  </div>
                  <div style={{ fontSize: 13, color: colors.textMuted }}>or click to browse files</div>
                </div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'center' }}>
                  {['JPG', 'PNG', 'WebP', 'HEIC'].map(f => (
                    <span key={f} style={{ fontSize: 10, fontWeight: 600, padding: '3px 8px', borderRadius: 4, background: colors.surfaceAlt, border: `1px solid ${colors.border}`, color: colors.textMuted }}>{f}</span>
                  ))}
                </div>
                <Button variant="secondary" size="sm">Browse Files</Button>
                <span style={{ fontSize: 10, color: colors.textMuted }}>Max 10 MB</span>
              </>
            )}
          </div>

          {error && (
            <div className="animate-fadeInDown" style={{ background: colors.red + '15', border: `1px solid ${colors.red}33`, borderRadius: radius.md, padding: '10px 14px', fontSize: 13, color: colors.red, marginBottom: 14, display: 'flex', gap: 8, alignItems: 'center' }}>
              <span>⚠️</span> {error}
            </div>
          )}

          {/* What AI Detects */}
          <Card>
            <div style={{ fontSize: 12, fontWeight: 700, color: colors.textPrimary, marginBottom: 12 }}>🤖 What AI Detects</div>
            <div className="ai-detects-grid grid-2" style={{ gap: 8 }}>
              {AI_DETECTS.map((item, i) => (
                <div key={i} className="animate-fadeInUp" style={{ animationDelay: `${i * 50}ms`, display: 'flex', alignItems: 'center', gap: 8, padding: '9px 12px', borderRadius: radius.md, background: colors.surfaceAlt, border: `1px solid ${colors.border}`, transition: 'border-color 0.15s' }}
                  onMouseEnter={e => e.currentTarget.style.borderColor = colors.borderHover}
                  onMouseLeave={e => e.currentTarget.style.borderColor = colors.border}>
                  <span style={{ fontSize: 16 }}>{item.icon}</span>
                  <span style={{ fontSize: 11, fontWeight: 500, color: colors.textSecondary }}>{item.label}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Right Panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <Card style={{ border: `1px solid ${colors.blue}25` }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: colors.blue, marginBottom: 12 }}>💡 Upload Tips</div>
            {[
              'Use well-lit, clear images',
              'Higher resolution = better analysis',
              'JPG/PNG recommended for speed',
              'Avoid blurry or dark photos',
              'Landscape orientation preferred',
            ].map((tip, i) => (
              <div key={i} style={{ display: 'flex', gap: 7, marginBottom: 9, fontSize: 11, color: colors.textSecondary, alignItems: 'flex-start' }}>
                <span style={{ color: colors.cyan, flexShrink: 0, fontWeight: 800 }}>›</span>{tip}
              </div>
            ))}
          </Card>

          <Card>
            <div style={{ fontSize: 12, fontWeight: 700, color: colors.textPrimary, marginBottom: 12 }}>📸 Recent Uploads</div>
            {recentUploads.length === 0 ? (
              <div style={{ fontSize: 11, color: colors.textMuted, textAlign: 'center', padding: '16px 0' }}>No uploads yet</div>
            ) : (
              recentUploads.slice(0, 4).map((img, i) => {
                const score = img.analysis?.viralScore || 0;
                const scoreColor = score >= 80 ? colors.green : score >= 60 ? colors.cyan : score >= 40 ? colors.yellow : colors.textMuted;
                return (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 9, marginBottom: 10 }}>
                    <img src={img.url} alt="" style={{ width: 40, height: 40, borderRadius: radius.sm, objectFit: 'cover', flexShrink: 0, border: `1px solid ${colors.border}` }} />
                    <div style={{ flex: 1, overflow: 'hidden' }}>
                      <div style={{ fontSize: 11, fontWeight: 500, color: colors.textSecondary, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{img.originalName || 'image'}</div>
                      <div style={{ fontSize: 9, color: colors.textMuted }}>{new Date(img.createdAt).toLocaleDateString()}</div>
                    </div>
                    {img.analysis?.viralScore && (
                      <span style={{ fontSize: 12, fontWeight: 700, color: scoreColor }}>{img.analysis.viralScore}</span>
                    )}
                  </div>
                );
              })
            )}
          </Card>

          <Card style={{ border: `1px solid ${colors.purple}20` }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: colors.purple, marginBottom: 12 }}>✨ How it works</div>
            {[
              { step: '1', label: 'Upload image',          color: colors.cyan   },
              { step: '2', label: 'AI analyzes it',        color: colors.purple },
              { step: '3', label: 'Get captions + hashtags', color: colors.green },
              { step: '4', label: 'Post to socials',       color: colors.yellow },
            ].map((s, i) => (
              <div key={i} style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: i < 3 ? 10 : 0 }}>
                <div style={{ width: 22, height: 22, borderRadius: '50%', background: s.color + '22', border: `1px solid ${s.color}44`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 800, color: s.color, flexShrink: 0 }}>{s.step}</div>
                <span style={{ fontSize: 11, color: colors.textSecondary }}>{s.label}</span>
              </div>
            ))}
          </Card>
        </div>
      </div>
    </div>
  );
}
