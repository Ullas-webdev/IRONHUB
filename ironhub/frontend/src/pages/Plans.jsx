import { useState, useEffect } from 'react';
import Sidebar from '../components/shared/Sidebar';
import { Card, CardTitle, Btn, Spinner } from '../components/shared/UI';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { plansApi } from '../api/endpoints';

const FEATURE_ICONS = {
  gym_access: '🏋️',
  locker:     '🔐',
  trainer:    '💪',
  nutrition:  '🥗',
  classes:    '🧘',
  sauna:      '🔥',
  pool:       '🏊',
  parking:    '🅿️',
};

export default function Plans() {
  const { user }      = useAuth();
  const toast         = useToast();
  const [plans,    setPlans]    = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editPlan, setEditPlan] = useState(null);
  const [form,     setForm]     = useState({
    name: '', price: '', durationDays: 30, sessionsPerMonth: 10,
    features: { gym_access: true, locker: false, trainer: false, nutrition: false },
  });

  const fetchPlans = () => {
    plansApi.getAll()
      .then(r => setPlans(r.data.data || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchPlans(); }, []);

  const openEdit = (plan) => {
    setEditPlan(plan);
    setForm({
      name: plan.name, price: plan.price,
      durationDays: plan.duration_days,
      sessionsPerMonth: plan.sessions_per_month,
      features: plan.features || {},
    });
    setShowForm(true);
  };

  const openCreate = () => {
    setEditPlan(null);
    setForm({ name: '', price: '', durationDays: 30, sessionsPerMonth: 10,
      features: { gym_access: true, locker: false, trainer: false, nutrition: false } });
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editPlan) {
        await plansApi.update(editPlan.id, form);
        toast.success('Plan updated');
      } else {
        await plansApi.create(form);
        toast.success('Plan created');
      }
      setShowForm(false);
      fetchPlans();
    } catch { toast.error('Failed to save plan'); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this plan? Existing memberships will not be affected.')) return;
    try {
      await plansApi.remove(id);
      toast.success('Plan deleted');
      fetchPlans();
    } catch { toast.error('Failed to delete plan'); }
  };

  const inp = {
    width: '100%', padding: '11px 14px', background: 'var(--surface2)',
    border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text)',
    fontFamily: 'var(--font-body)', fontSize: 13, outline: 'none',
  };
  const lbl = { fontSize: 10, letterSpacing: 2, color: 'var(--text2)', fontFamily: 'var(--font-mono)', display: 'block', marginBottom: 5 };

  if (loading) return <div style={{ marginLeft: 220 }}><Spinner /></div>;

  return (
    <div style={{ display: 'flex' }}>
      <Sidebar />
      <main style={{ marginLeft: 220, flex: 1, padding: 32 }}>
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 32 }}>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 48, letterSpacing: 3, lineHeight: 1 }}>
            MEMBERSHIP <span style={{ color: 'var(--accent)' }}>PLANS</span>
          </div>
          {user?.role === 'admin' && (
            <Btn onClick={openCreate}>＋ New Plan</Btn>
          )}
        </div>

        {/* Plans grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 20, marginBottom: 32 }}>
          {plans.map((plan, i) => {
            const isPopular = plan.name === 'Pro' || (i === Math.floor(plans.length / 2));
            return (
              <div key={plan.id} style={{
                background: isPopular ? 'linear-gradient(135deg,rgba(232,255,71,0.08),rgba(92,240,212,0.05))' : 'var(--surface)',
                border: `1px solid ${isPopular ? 'rgba(232,255,71,0.35)' : 'var(--border)'}`,
                borderRadius: 'var(--radius)', padding: 28, position: 'relative',
                transition: 'transform 0.2s',
              }}
                onMouseEnter={e => e.currentTarget.style.transform='translateY(-4px)'}
                onMouseLeave={e => e.currentTarget.style.transform='translateY(0)'}
              >
                {isPopular && (
                  <div style={{ position: 'absolute', top: -1, right: 20, background: 'var(--accent)', color: 'var(--bg)', fontSize: 9, fontFamily: 'var(--font-mono)', fontWeight: 700, padding: '3px 10px', borderRadius: '0 0 8px 8px', letterSpacing: 2 }}>
                    POPULAR
                  </div>
                )}
                <div style={{ fontSize: 11, letterSpacing: 3, color: 'var(--text2)', fontFamily: 'var(--font-mono)', textTransform: 'uppercase', marginBottom: 8 }}>{plan.name}</div>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 4, marginBottom: 4 }}>
                  <span style={{ fontFamily: 'var(--font-display)', fontSize: 52, letterSpacing: 2, color: 'var(--accent)', lineHeight: 1 }}>${plan.price}</span>
                  <span style={{ fontSize: 12, color: 'var(--text2)' }}>/month</span>
                </div>
                <div style={{ fontSize: 11, color: 'var(--text2)', fontFamily: 'var(--font-mono)', marginBottom: 20 }}>
                  {plan.sessions_per_month} sessions · {plan.duration_days}-day cycle
                </div>

                {/* Features */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 24 }}>
                  {Object.entries(plan.features || {}).map(([key, val]) => (
                    <div key={key} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
                      <span style={{ opacity: val ? 1 : 0.3 }}>{FEATURE_ICONS[key] || '•'}</span>
                      <span style={{ color: val ? 'var(--text)' : 'var(--text2)', textDecoration: val ? 'none' : 'line-through' }}>
                        {key.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}
                      </span>
                      {val && <span style={{ marginLeft: 'auto', color: 'var(--accent3)', fontSize: 12 }}>✓</span>}
                    </div>
                  ))}
                </div>

                {user?.role === 'admin' ? (
                  <div style={{ display: 'flex', gap: 8 }}>
                    <Btn variant="ghost" onClick={() => openEdit(plan)} style={{ flex: 1, justifyContent: 'center' }}>Edit</Btn>
                    <Btn variant="danger" onClick={() => handleDelete(plan.id)} style={{ flex: 1, justifyContent: 'center' }}>Delete</Btn>
                  </div>
                ) : (
                  <div style={{ width: '100%', padding: '11px', background: isPopular ? 'var(--accent)' : 'rgba(232,255,71,0.08)', color: isPopular ? 'var(--bg)' : 'var(--accent)', border: isPopular ? 'none' : '1px solid rgba(232,255,71,0.2)', borderRadius: 8, textAlign: 'center', fontFamily: 'var(--font-display)', fontSize: 16, letterSpacing: 2, cursor: 'default' }}>
                    CONTACT DESK
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Admin Plan Form Modal */}
        {showForm && (
          <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 999, padding: 24 }}>
            <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: 32, width: '100%', maxWidth: 500 }}>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 24, letterSpacing: 2, marginBottom: 24 }}>
                {editPlan ? 'EDIT PLAN' : 'CREATE PLAN'}
              </h3>
              <form onSubmit={handleSubmit}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 14 }}>
                  <div>
                    <label style={lbl}>PLAN NAME</label>
                    <input required value={form.name} onChange={e => setForm(f => ({...f, name: e.target.value}))} style={inp} placeholder="Elite" />
                  </div>
                  <div>
                    <label style={lbl}>PRICE ($/month)</label>
                    <input required type="number" min="0" value={form.price} onChange={e => setForm(f => ({...f, price: e.target.value}))} style={inp} placeholder="120" />
                  </div>
                  <div>
                    <label style={lbl}>DURATION (days)</label>
                    <input required type="number" min="1" value={form.durationDays} onChange={e => setForm(f => ({...f, durationDays: +e.target.value}))} style={inp} />
                  </div>
                  <div>
                    <label style={lbl}>SESSIONS/MONTH</label>
                    <input required type="number" min="1" value={form.sessionsPerMonth} onChange={e => setForm(f => ({...f, sessionsPerMonth: +e.target.value}))} style={inp} />
                  </div>
                </div>

                <div style={{ marginBottom: 20 }}>
                  <label style={lbl}>FEATURES</label>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                    {Object.keys(FEATURE_ICONS).map(key => (
                      <label key={key} style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 13, padding: '8px 10px', background: 'var(--surface2)', borderRadius: 6, border: '1px solid var(--border)' }}>
                        <input type="checkbox" checked={!!form.features[key]}
                          onChange={e => setForm(f => ({ ...f, features: { ...f.features, [key]: e.target.checked } }))}
                          style={{ width: 14, height: 14, accentColor: 'var(--accent)' }} />
                        <span>{FEATURE_ICONS[key]} {key.replace(/_/g,' ').replace(/\b\w/g,c=>c.toUpperCase())}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
                  <Btn variant="ghost" onClick={() => setShowForm(false)}>Cancel</Btn>
                  <Btn type="submit">{editPlan ? 'Save Changes' : 'Create Plan'}</Btn>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
