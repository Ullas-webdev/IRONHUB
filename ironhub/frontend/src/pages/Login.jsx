import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login, loading, error } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const user = await login(form.email, form.password);
      if (user.role === 'admin')   navigate('/admin');
      else if (user.role === 'trainer') navigate('/trainer');
      else navigate('/member');
    } catch {}
  };

  const inp = {
    width:'100%', padding:'12px 16px', background:'var(--surface2)',
    border:'1px solid var(--border)', borderRadius:8, color:'var(--text)',
    fontFamily:'var(--font-body)', fontSize:14, outline:'none',
    transition:'border-color 0.2s',
  };

  return (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'var(--bg)', padding:24 }}>
      {/* Background accent */}
      <div style={{ position:'fixed', top:'-20%', right:'-10%', width:500, height:500, borderRadius:'50%', background:'radial-gradient(circle, rgba(232,255,71,0.04) 0%, transparent 70%)', pointerEvents:'none' }} />

      <div style={{ width:'100%', maxWidth:400 }}>
        {/* Logo */}
        <div style={{ textAlign:'center', marginBottom:40 }}>
          <div style={{ fontFamily:'var(--font-display)', fontSize:52, letterSpacing:4, color:'var(--accent)', lineHeight:1 }}>IRONHUB</div>
          <div style={{ fontSize:11, color:'var(--text2)', letterSpacing:3, fontFamily:'var(--font-mono)', marginTop:4 }}>SMART GYM MANAGEMENT</div>
        </div>

        <div style={{ background:'var(--surface)', border:'1px solid var(--border)', borderRadius:'var(--radius)', padding:32 }}>
          <h2 style={{ fontFamily:'var(--font-display)', fontSize:28, letterSpacing:2, marginBottom:24 }}>SIGN IN</h2>

          {error && (
            <div style={{ background:'rgba(255,92,92,0.1)', border:'1px solid rgba(255,92,92,0.3)', borderRadius:8, padding:'10px 14px', marginBottom:20, fontSize:13, color:'var(--accent2)' }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom:16 }}>
              <label style={{ fontSize:11, letterSpacing:2, color:'var(--text2)', fontFamily:'var(--font-mono)', display:'block', marginBottom:6 }}>EMAIL</label>
              <input
                type="email" required value={form.email}
                onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                placeholder="you@ironhub.com"
                style={inp}
                onFocus={e => e.target.style.borderColor='var(--accent)'}
                onBlur={e  => e.target.style.borderColor='var(--border)'}
              />
            </div>

            <div style={{ marginBottom:24 }}>
              <label style={{ fontSize:11, letterSpacing:2, color:'var(--text2)', fontFamily:'var(--font-mono)', display:'block', marginBottom:6 }}>PASSWORD</label>
              <input
                type="password" required value={form.password}
                onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                placeholder="••••••••"
                style={inp}
                onFocus={e => e.target.style.borderColor='var(--accent)'}
                onBlur={e  => e.target.style.borderColor='var(--border)'}
              />
            </div>

            <button
              type="submit" disabled={loading}
              style={{ width:'100%', padding:'13px', background:'var(--accent)', color:'var(--bg)', border:'none', borderRadius:8, fontFamily:'var(--font-display)', fontSize:20, letterSpacing:2, cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.7 : 1 }}
            >
              {loading ? 'SIGNING IN...' : 'SIGN IN →'}
            </button>
          </form>

          <p style={{ textAlign:'center', marginTop:20, fontSize:13, color:'var(--text2)' }}>
            New member?{' '}
            <Link to="/register" style={{ color:'var(--accent)', textDecoration:'none', fontWeight:600 }}>Register here</Link>
          </p>
        </div>

        {/* Demo credentials */}
        <div style={{ marginTop:20, background:'var(--surface2)', border:'1px solid var(--border)', borderRadius:'var(--radius)', padding:16 }}>
          <div style={{ fontSize:10, letterSpacing:2, color:'var(--text2)', fontFamily:'var(--font-mono)', marginBottom:10 }}>DEMO CREDENTIALS</div>
          {[
            ['Admin',   'admin@ironhub.com',   'Admin123!'],
            ['Trainer', 'trainer@ironhub.com', 'Train123!'],
            ['Member',  'member@ironhub.com',  'Member123!'],
          ].map(([role, email, pass]) => (
            <div key={role} style={{ display:'flex', justifyContent:'space-between', fontSize:11, fontFamily:'var(--font-mono)', padding:'4px 0', borderBottom:'1px solid rgba(37,37,47,0.4)' }}>
              <span style={{ color:'var(--accent)' }}>{role}</span>
              <span style={{ color:'var(--text2)' }}>{email}</span>
              <button
                onClick={() => setForm({ email, password: pass })}
                style={{ color:'var(--accent3)', background:'none', border:'none', cursor:'pointer', fontSize:10, fontFamily:'var(--font-mono)' }}
              >
                USE →
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
