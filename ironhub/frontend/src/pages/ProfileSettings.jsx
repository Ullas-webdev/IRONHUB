import { useState, useEffect } from 'react';
import Sidebar from '../components/shared/Sidebar';
import { Card, CardTitle, Btn, Spinner } from '../components/shared/UI';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { membersApi, trainersApi } from '../api/endpoints';
import api from '../api/axios';

export default function ProfileSettings() {
  const { user }  = useAuth();
  const toast     = useToast();
  const [profile, setProfile]   = useState(null);
  const [loading, setLoading]   = useState(true);
  const [saving,  setSaving]    = useState(false);
  const [form,    setForm]      = useState({});
  const [pwForm,  setPwForm]    = useState({ current: '', next: '', confirm: '' });
  const [pwSaving, setPwSaving] = useState(false);

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = user.role === 'trainer'
          ? await trainersApi.getMe()
          : await membersApi.getMe();
        const p = res.data.data;
        setProfile(p);
        setForm({
          firstName: p.first_name || '',
          lastName:  p.last_name  || '',
          phone:     p.phone      || '',
          address:   p.address    || '',
          specialty: p.specialty  || '',
          bio:       p.bio        || '',
          emergencyContact: p.emergency_contact || '',
        });
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    };
    fetch();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (user.role === 'trainer') {
        await trainersApi.update(profile.id, form);
      } else {
        await membersApi.update(profile.id, form);
      }
      toast.success('Profile updated successfully');
    } catch {
      toast.error('Failed to update profile');
    } finally { setSaving(false); }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (pwForm.next !== pwForm.confirm) {
      toast.error('New passwords do not match');
      return;
    }
    if (pwForm.next.length < 8) {
      toast.error('Password must be at least 8 characters');
      return;
    }
    setPwSaving(true);
    try {
      await api.put('/auth/password', { currentPassword: pwForm.current, newPassword: pwForm.next });
      toast.success('Password changed successfully');
      setPwForm({ current: '', next: '', confirm: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to change password');
    } finally { setPwSaving(false); }
  };

  const inp = {
    width: '100%', padding: '11px 14px', background: 'var(--surface2)',
    border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text)',
    fontFamily: 'var(--font-body)', fontSize: 13, outline: 'none',
    transition: 'border-color 0.2s',
  };
  const label = {
    fontSize: 10, letterSpacing: 2, color: 'var(--text2)',
    fontFamily: 'var(--font-mono)', display: 'block', marginBottom: 5,
  };

  if (loading) return <div style={{ marginLeft: 220 }}><Spinner /></div>;

  return (
    <div style={{ display: 'flex' }}>
      <Sidebar />
      <main style={{ marginLeft: 220, flex: 1, padding: 32, maxWidth: 900 }}>
        {/* Header */}
        <div style={{ marginBottom: 32 }}>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 48, letterSpacing: 3, lineHeight: 1 }}>
            PROFILE <span style={{ color: 'var(--accent)' }}>SETTINGS</span>
          </div>
        </div>

        {/* Profile avatar banner */}
        <div style={{ background: 'linear-gradient(135deg,rgba(232,255,71,0.05),rgba(92,240,212,0.05))', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: 24, marginBottom: 24, display: 'flex', alignItems: 'center', gap: 20 }}>
          <div style={{ width: 72, height: 72, borderRadius: '50%', background: 'linear-gradient(135deg,var(--accent3),var(--accent))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-display)', fontSize: 28, color: 'var(--bg)', flexShrink: 0 }}>
            {form.firstName?.[0]}{form.lastName?.[0]}
          </div>
          <div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 28, letterSpacing: 2 }}>
              {form.firstName} {form.lastName}
            </div>
            <div style={{ fontSize: 12, color: 'var(--text2)', marginTop: 2 }}>{user?.email}</div>
            <div style={{ fontSize: 10, fontFamily: 'var(--font-mono)', color: 'var(--accent3)', marginTop: 4, textTransform: 'uppercase', letterSpacing: 2 }}>{user?.role}</div>
          </div>
        </div>

        {/* Profile form */}
        <Card style={{ marginBottom: 20 }}>
          <CardTitle>PERSONAL INFORMATION</CardTitle>
          <form onSubmit={handleSave}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
              {[['FIRST NAME','firstName'],['LAST NAME','lastName']].map(([l,k]) => (
                <div key={k}>
                  <label style={label}>{l}</label>
                  <input value={form[k] || ''} onChange={e => setForm(f => ({...f,[k]:e.target.value}))}
                    style={inp} onFocus={e => e.target.style.borderColor='var(--accent)'}
                    onBlur={e => e.target.style.borderColor='var(--border)'} />
                </div>
              ))}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
              <div>
                <label style={label}>PHONE</label>
                <input value={form.phone || ''} onChange={e => setForm(f => ({...f, phone: e.target.value}))}
                  style={inp} placeholder="+1 555 000 0000"
                  onFocus={e => e.target.style.borderColor='var(--accent)'}
                  onBlur={e => e.target.style.borderColor='var(--border)'} />
              </div>
              {user.role === 'member' && (
                <div>
                  <label style={label}>EMERGENCY CONTACT</label>
                  <input value={form.emergencyContact || ''} onChange={e => setForm(f => ({...f, emergencyContact: e.target.value}))}
                    style={inp} placeholder="Name + phone"
                    onFocus={e => e.target.style.borderColor='var(--accent)'}
                    onBlur={e => e.target.style.borderColor='var(--border)'} />
                </div>
              )}
              {user.role === 'trainer' && (
                <div>
                  <label style={label}>SPECIALTY</label>
                  <input value={form.specialty || ''} onChange={e => setForm(f => ({...f, specialty: e.target.value}))}
                    style={inp} placeholder="e.g. Strength & HIIT"
                    onFocus={e => e.target.style.borderColor='var(--accent)'}
                    onBlur={e => e.target.style.borderColor='var(--border)'} />
                </div>
              )}
            </div>

            {user.role === 'member' && (
              <div style={{ marginBottom: 16 }}>
                <label style={label}>ADDRESS</label>
                <input value={form.address || ''} onChange={e => setForm(f => ({...f, address: e.target.value}))}
                  style={inp} placeholder="123 Main St, City, State"
                  onFocus={e => e.target.style.borderColor='var(--accent)'}
                  onBlur={e => e.target.style.borderColor='var(--border)'} />
              </div>
            )}

            {user.role === 'trainer' && (
              <div style={{ marginBottom: 16 }}>
                <label style={label}>BIO</label>
                <textarea rows={3} value={form.bio || ''} onChange={e => setForm(f => ({...f, bio: e.target.value}))}
                  style={{ ...inp, resize: 'vertical' }} placeholder="Tell members about yourself..."
                  onFocus={e => e.target.style.borderColor='var(--accent)'}
                  onBlur={e => e.target.style.borderColor='var(--border)'} />
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <Btn type="submit" disabled={saving}>{saving ? 'Saving...' : 'Save Changes'}</Btn>
            </div>
          </form>
        </Card>

        {/* Change Password */}
        <Card>
          <CardTitle>CHANGE PASSWORD</CardTitle>
          <form onSubmit={handlePasswordChange}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16, marginBottom: 20 }}>
              {[['CURRENT PASSWORD','current'],['NEW PASSWORD','next'],['CONFIRM NEW','confirm']].map(([l,k]) => (
                <div key={k}>
                  <label style={label}>{l}</label>
                  <input type="password" value={pwForm[k]} onChange={e => setPwForm(f => ({...f,[k]:e.target.value}))}
                    style={inp} placeholder="••••••••"
                    onFocus={e => e.target.style.borderColor='var(--accent)'}
                    onBlur={e => e.target.style.borderColor='var(--border)'} />
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <Btn type="submit" disabled={pwSaving}>{pwSaving ? 'Changing...' : 'Change Password'}</Btn>
            </div>
          </form>
        </Card>
      </main>
    </div>
  );
}
