import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const { register, loading, error } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ firstName:'', lastName:'', email:'', password:'', phone:'', role:'member' });

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const user = await register(form);
      navigate(user.role === 'admin' ? '/admin' : user.role === 'trainer' ? '/trainer' : '/member');
    } catch {}
  };

  const inp = {
    width:'100%', padding:'11px 14px', background:'var(--surface2)',
    border:'1px solid var(--border)', borderRadius:8, color:'var(--text)',
    fontFamily:'var(--font-body)', fontSize:13, outline:'none',
  };
  const label = { fontSize:10, letterSpacing:2, color:'var(--text2)', fontFamily:'var(--font-mono)', display:'block', marginBottom:5 };
  const field = { marginBottom:14 };

  return (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'var(--bg)', padding:24 }}>
      <div style={{ width:'100%', maxWidth:440 }}>
        <div style={{ textAlign:'center', marginBottom:32 }}>
          <div style={{ fontFamily:'var(--font-display)', fontSize:44, letterSpacing:4, color:'var(--accent)' }}>IRONHUB</div>
          <div style={{ fontSize:11, color:'var(--text2)', letterSpacing:3, fontFamily:'var(--font-mono)' }}>CREATE YOUR ACCOUNT</div>
        </div>

        <div style={{ background:'var(--surface)', border:'1px solid var(--border)', borderRadius:'var(--radius)', padding:32 }}>
          <h2 style={{ fontFamily:'var(--font-display)', fontSize:26, letterSpacing:2, marginBottom:22 }}>REGISTER</h2>

          {error && (
            <div style={{ background:'rgba(255,92,92,0.1)', border:'1px solid rgba(255,92,92,0.3)', borderRadius:8, padding:'10px 14px', marginBottom:16, fontSize:13, color:'var(--accent2)' }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12, marginBottom:14 }}>
              <div>
                <label style={label}>FIRST NAME</label>
                <input required value={form.firstName} onChange={set('firstName')} style={inp} placeholder="Alex" />
              </div>
              <div>
                <label style={label}>LAST NAME</label>
                <input required value={form.lastName} onChange={set('lastName')} style={inp} placeholder="Rivera" />
              </div>
            </div>

            <div style={field}>
              <label style={label}>EMAIL</label>
              <input type="email" required value={form.email} onChange={set('email')} style={inp} placeholder="alex@example.com" />
            </div>

            <div style={field}>
              <label style={label}>PHONE</label>
              <input type="tel" value={form.phone} onChange={set('phone')} style={inp} placeholder="+1 555 000 0000" />
            </div>

            <div style={field}>
              <label style={label}>PASSWORD</label>
              <input type="password" required value={form.password} onChange={set('password')} style={inp} placeholder="Min 8 characters" minLength={8} />
            </div>

            <div style={field}>
              <label style={label}>ROLE</label>
              <select value={form.role} onChange={set('role')} style={{ ...inp, cursor:'pointer' }}>
                <option value="member">Member</option>
                <option value="trainer">Trainer</option>
              </select>
            </div>

            <button
              type="submit" disabled={loading}
              style={{ width:'100%', padding:13, background:'var(--accent)', color:'var(--bg)', border:'none', borderRadius:8, fontFamily:'var(--font-display)', fontSize:18, letterSpacing:2, cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.7 : 1 }}
            >
              {loading ? 'CREATING...' : 'CREATE ACCOUNT →'}
            </button>
          </form>

          <p style={{ textAlign:'center', marginTop:18, fontSize:13, color:'var(--text2)' }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color:'var(--accent)', textDecoration:'none', fontWeight:600 }}>Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
