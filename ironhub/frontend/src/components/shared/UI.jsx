// ── StatCard ──────────────────────────────────────────────────
export function StatCard({ label, value, delta, accentColor = 'var(--accent)' }) {
  return (
    <div style={{
      background: 'var(--surface)', border: '1px solid var(--border)',
      borderRadius: 'var(--radius)', padding: '20px 22px',
      position: 'relative', overflow: 'hidden',
    }}>
      <div style={{ position:'absolute', top:0, left:0, right:0, height:2, background: accentColor }} />
      <div style={{ fontSize:10, letterSpacing:2, textTransform:'uppercase', color:'var(--text2)', fontFamily:'var(--font-mono)', marginBottom:8 }}>{label}</div>
      <div style={{ fontFamily:'var(--font-display)', fontSize:40, letterSpacing:2, lineHeight:1 }}>{value}</div>
      {delta && <div style={{ fontSize:11, color:'var(--accent3)', marginTop:4 }}>{delta}</div>}
    </div>
  );
}

// ── Badge ─────────────────────────────────────────────────────
const BADGE_STYLES = {
  active:   { bg:'rgba(92,240,212,0.12)',  color:'var(--accent3)' },
  expired:  { bg:'rgba(255,92,92,0.12)',   color:'var(--accent2)' },
  suspended:{ bg:'rgba(255,92,92,0.12)',   color:'var(--accent2)' },
  pending:  { bg:'rgba(232,255,71,0.12)',  color:'var(--accent)'  },
  paid:     { bg:'rgba(92,240,212,0.12)',  color:'var(--accent3)' },
  overdue:  { bg:'rgba(255,92,92,0.12)',   color:'var(--accent2)' },
  elite:    { bg:'rgba(232,255,71,0.08)',  color:'var(--accent)',  border:'1px solid rgba(232,255,71,0.2)' },
  pro:      { bg:'rgba(92,240,212,0.08)', color:'var(--accent3)', border:'1px solid rgba(92,240,212,0.2)' },
  basic:    { bg:'rgba(128,128,160,0.08)',color:'var(--text2)',   border:'1px solid var(--border)' },
  admin:    { bg:'rgba(232,255,71,0.08)', color:'var(--accent)',  border:'1px solid rgba(232,255,71,0.2)' },
  trainer:  { bg:'rgba(92,240,212,0.08)',color:'var(--accent3)', border:'1px solid rgba(92,240,212,0.2)' },
  member:   { bg:'rgba(128,128,160,0.08)',color:'var(--text2)',  border:'1px solid var(--border)' },
};

export function Badge({ variant = 'basic', children }) {
  const st = BADGE_STYLES[variant?.toLowerCase()] || BADGE_STYLES.basic;
  return (
    <span style={{
      display:'inline-block', fontSize:10, fontFamily:'var(--font-mono)',
      padding:'3px 9px', borderRadius:20, fontWeight:700, letterSpacing:0.5,
      background: st.bg, color: st.color, border: st.border || 'none',
    }}>
      {children}
    </span>
  );
}

// ── ProgressBar ───────────────────────────────────────────────
export function ProgressBar({ value = 0, showLabel = true, height = 6 }) {
  return (
    <div style={{ display:'flex', alignItems:'center', gap:8 }}>
      <div style={{ flex:1, background:'var(--surface2)', borderRadius:4, height, overflow:'hidden' }}>
        <div style={{
          height:'100%', borderRadius:4, width:`${Math.min(100, value)}%`,
          background:'linear-gradient(90deg, var(--accent3), var(--accent))',
          transition:'width 0.6s ease',
        }} />
      </div>
      {showLabel && (
        <span style={{ fontSize:11, fontFamily:'var(--font-mono)', color:'var(--text2)', width:30 }}>
          {value}%
        </span>
      )}
    </div>
  );
}

// ── Card wrapper ──────────────────────────────────────────────
export function Card({ children, style = {} }) {
  return (
    <div style={{
      background:'var(--surface)', border:'1px solid var(--border)',
      borderRadius:'var(--radius)', padding:24, ...style,
    }}>
      {children}
    </div>
  );
}

export function CardTitle({ children, action }) {
  return (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:18 }}>
      <div style={{ display:'flex', alignItems:'center', gap:10 }}>
        <span style={{ width:6, height:6, borderRadius:'50%', background:'var(--accent)', display:'inline-block' }} />
        <span style={{ fontFamily:'var(--font-display)', fontSize:20, letterSpacing:2 }}>{children}</span>
      </div>
      {action}
    </div>
  );
}

// ── Avatar ────────────────────────────────────────────────────
export function Avatar({ name = '', size = 32 }) {
  const ini = name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0,2);
  return (
    <div style={{
      width:size, height:size, borderRadius:'50%',
      background:'linear-gradient(135deg,var(--accent3),var(--accent))',
      display:'flex', alignItems:'center', justifyContent:'center',
      fontFamily:'var(--font-display)', fontSize:size * 0.4, color:'var(--bg)', flexShrink:0,
    }}>
      {ini}
    </div>
  );
}

// ── Spinner ───────────────────────────────────────────────────
export function Spinner() {
  return (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'center', padding:48 }}>
      <div style={{
        width:32, height:32, border:'3px solid var(--border)',
        borderTop:'3px solid var(--accent)', borderRadius:'50%',
        animation:'spin 0.8s linear infinite',
      }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

// ── Btn ───────────────────────────────────────────────────────
export function Btn({ children, onClick, variant = 'primary', size = 'md', disabled = false, style = {} }) {
  const base = {
    display:'inline-flex', alignItems:'center', gap:8, border:'none',
    cursor: disabled ? 'not-allowed' : 'pointer', fontFamily:'var(--font-body)',
    fontWeight:700, borderRadius:8, transition:'opacity 0.15s', opacity: disabled ? 0.5 : 1,
    fontSize: size === 'sm' ? 11 : 13,
    padding:  size === 'sm' ? '5px 12px' : '9px 18px',
  };
  const variants = {
    primary:  { background:'var(--accent)',   color:'var(--bg)' },
    danger:   { background:'var(--accent2)',  color:'#fff' },
    ghost:    { background:'rgba(232,255,71,0.08)', color:'var(--accent)', border:'1px solid rgba(232,255,71,0.2)' },
  };
  return (
    <button onClick={onClick} disabled={disabled} style={{ ...base, ...variants[variant], ...style }}>
      {children}
    </button>
  );
}
