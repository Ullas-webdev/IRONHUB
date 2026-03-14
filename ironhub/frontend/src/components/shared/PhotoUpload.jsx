import { useState, useRef } from 'react';
import api from '../../api/axios';
import { useToast } from '../../context/ToastContext';

export default function PhotoUpload({ currentUrl, name = '' }) {
  const toast    = useToast();
  const fileRef  = useRef(null);
  const [url,     setUrl]     = useState(currentUrl || null);
  const [loading, setLoading] = useState(false);

  const initials = name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

  const handleChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('photo', file);
    setLoading(true);

    try {
      const res = await api.post('/upload/photo', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setUrl(res.data.data.photoUrl);
      toast.success('Profile photo updated');
    } catch {
      toast.error('Upload failed. Max size is 3MB (JPG/PNG/WebP)');
    } finally {
      setLoading(false);
      e.target.value = '';
    }
  };

  const handleRemove = async () => {
    if (!url) return;
    setLoading(true);
    try {
      await api.delete('/upload/photo');
      setUrl(null);
      toast.success('Photo removed');
    } catch {
      toast.error('Failed to remove photo');
    } finally { setLoading(false); }
  };

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginBottom: 24 }}>
      {/* Avatar */}
      <div style={{ position: 'relative', flexShrink: 0 }}>
        {url ? (
          <img
            src={url}
            alt="Profile"
            style={{ width: 80, height: 80, borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--border)' }}
          />
        ) : (
          <div style={{
            width: 80, height: 80, borderRadius: '50%',
            background: 'linear-gradient(135deg, var(--accent3), var(--accent))',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontFamily: 'var(--font-display)', fontSize: 28, color: 'var(--bg)',
          }}>
            {initials || '?'}
          </div>
        )}

        {/* Overlay on hover */}
        <button
          onClick={() => fileRef.current?.click()}
          disabled={loading}
          style={{
            position: 'absolute', inset: 0, borderRadius: '50%',
            background: 'rgba(0,0,0,0.55)', border: 'none', cursor: loading ? 'wait' : 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 18, opacity: 0, transition: 'opacity 0.15s',
          }}
          onMouseEnter={e => e.currentTarget.style.opacity = '1'}
          onMouseLeave={e => e.currentTarget.style.opacity = '0'}
        >
          {loading ? '⏳' : '📷'}
        </button>
      </div>

      <input
        ref={fileRef} type="file"
        accept=".jpg,.jpeg,.png,.webp"
        onChange={handleChange}
        style={{ display: 'none' }}
      />

      <div>
        <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 8 }}>Profile Photo</div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button
            onClick={() => fileRef.current?.click()}
            disabled={loading}
            style={{
              fontSize: 11, padding: '6px 14px', borderRadius: 6,
              background: 'rgba(232,255,71,0.08)', color: 'var(--accent)',
              border: '1px solid rgba(232,255,71,0.2)', cursor: 'pointer',
              fontFamily: 'var(--font-mono)',
            }}
          >
            {url ? 'Change Photo' : 'Upload Photo'}
          </button>
          {url && (
            <button
              onClick={handleRemove}
              disabled={loading}
              style={{
                fontSize: 11, padding: '6px 14px', borderRadius: 6,
                background: 'rgba(255,92,92,0.08)', color: 'var(--accent2)',
                border: '1px solid rgba(255,92,92,0.2)', cursor: 'pointer',
                fontFamily: 'var(--font-mono)',
              }}
            >
              Remove
            </button>
          )}
        </div>
        <div style={{ fontSize: 10, color: 'var(--text2)', marginTop: 6, fontFamily: 'var(--font-mono)' }}>
          JPG, PNG, WebP · Max 3MB
        </div>
      </div>
    </div>
  );
}
