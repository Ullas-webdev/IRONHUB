import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { initials } from '../../utils/formatters';
import NotificationBell from './NotificationBell';

const NAV = {
  member: [
    { to: '/member',     icon: '🏃', label: 'Dashboard' },
    { to: '/attendance', icon: '📅', label: 'Attendance' },
    { to: '/plans',      icon: '💳', label: 'My Plan' },
    { to: '/profile',    icon: '👤', label: 'Profile' },
  ],
  admin: [
    { to: '/admin',     icon: '⚙️',  label: 'Overview' },
    { to: '/analytics', icon: '📊', label: 'Analytics' },
    { to: '/plans',     icon: '💳', label: 'Plans' },
    { to: '/profile',   icon: '👤', label: 'Profile' },
  ],
  trainer: [
    { to: '/trainer', icon: '💪', label: 'My Clients' },
    { to: '/plans',   icon: '💳', label: 'Plans' },
    { to: '/profile', icon: '👤', label: 'Profile' },
  ],
};

const s = {
  sidebar:   { width:220, minHeight:'100vh', background:'var(--surface)', borderRight:'1px solid var(--border)', display:'flex', flexDirection:'column', padding:'28px 0', position:'fixed', top:0, left:0, zIndex:100 },
  logo:      { padding:'0 24px 24px', borderBottom:'1px solid var(--border)', marginBottom:20 },
  logoText:  { fontFamily:'var(--font-display)', fontSize:28, letterSpacing:2, color:'var(--accent)', lineHeight:1 },
  logoSub:   { fontSize:10, color:'var(--text2)', letterSpacing:3, textTransform:'uppercase', fontFamily:'var(--font-mono)' },
  section:   { padding:'0 12px', marginBottom:8 },
  secLabel:  { fontSize:9, letterSpacing:3, color:'var(--text2)', textTransform:'uppercase', fontFamily:'var(--font-mono)', padding:'0 12px', marginBottom:6, display:'block' },
  navBtn:    { display:'flex', alignItems:'center', gap:10, width:'100%', padding:'10px 12px', border:'none', background:'none', color:'var(--text2)', cursor:'pointer', borderRadius:8, fontFamily:'var(--font-body)', fontSize:13, fontWeight:500, textDecoration:'none', transition:'all 0.15s' },
  footer:    { marginTop:'auto', padding:'16px 24px', borderTop:'1px solid var(--border)' },
  avatar:    { width:36, height:36, borderRadius:'50%', background:'linear-gradient(135deg,var(--accent),var(--accent3))', display:'flex', alignItems:'center', justifyContent:'center', fontFamily:'var(--font-display)', fontSize:15, color:'var(--bg)', marginBottom:8 },
  roleBadge: { fontSize:10, fontFamily:'var(--font-mono)', color:'var(--accent3)', background:'rgba(92,240,212,0.1)', padding:'3px 10px', borderRadius:20, display:'inline-block' },
};

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate         = useNavigate();
  const links            = NAV[user?.role] || [];
  const name             = user?.profile
    ? `${user.profile.first_name} ${user.profile.last_name}`
    : user?.email || '';

  return (
    <aside style={s.sidebar}>
      <div style={s.logo}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
          <div>
            <div style={s.logoText}>IRONHUB</div>
            <div style={s.logoSub}>Smart Gym OS</div>
          </div>
          <div style={{ marginTop:2 }}>
            <NotificationBell />
          </div>
        </div>
      </div>

      <div style={s.section}>
        <span style={s.secLabel}>NAVIGATION</span>
        {links.map((l) => (
          <NavLink
            key={l.to} to={l.to} end
            style={({ isActive }) => ({
              ...s.navBtn,
              background: isActive ? 'rgba(232,255,71,0.12)' : 'none',
              color:       isActive ? 'var(--accent)'         : 'var(--text2)',
            })}
          >
            <span style={{ fontSize:15, width:20, textAlign:'center' }}>{l.icon}</span>
            {l.label}
          </NavLink>
        ))}
      </div>

      <div style={s.footer}>
        <div style={s.avatar}>{initials(name)}</div>
        <div style={{ fontSize:12, fontWeight:600, marginBottom:4, whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>{name || 'User'}</div>
        <span style={s.roleBadge}>{user?.role?.toUpperCase()}</span>
        <br />
        <button
          onClick={() => { logout(); navigate('/login'); }}
          style={{ marginTop:12, fontSize:11, color:'var(--accent2)', background:'none', border:'none', cursor:'pointer', fontFamily:'var(--font-mono)', padding:0 }}
        >
          ↩ LOGOUT
        </button>
      </div>
    </aside>
  );
}
