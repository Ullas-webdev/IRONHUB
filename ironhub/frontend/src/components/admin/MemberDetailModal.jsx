import { useState, useEffect } from 'react';
import { Badge, Avatar, ProgressBar, Spinner } from './UI';
import { membersApi, workoutsApi, attendanceApi, paymentsApi } from '../../api/endpoints';
import { fmtDate, fmtCurrency } from '../../utils/formatters';
import { AreaChart, Area, XAxis, Tooltip, ResponsiveContainer } from 'recharts';

export default function MemberDetailModal({ memberId, onClose }) {
  const [member,   setMember]   = useState(null);
  const [workouts, setWorkouts] = useState([]);
  const [payments, setPayments] = useState([]);
  const [progress, setProgress] = useState([]);
  const [attStats, setAttStats] = useState(null);
  const [tab,      setTab]      = useState('overview');
  const [loading,  setLoading]  = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const mRes = await membersApi.getOne(memberId);
        const m = mRes.data.data;
        setMember(m);
        const [wRes, pRes, prRes, aRes] = await Promise.all([
          workoutsApi.getMemberPlans(memberId),
          paymentsApi.getMember(memberId),
          workoutsApi.getProgress(memberId),
          attendanceApi.getStats(memberId),
        ]);
        setWorkouts(wRes.data.data || []);
        setPayments(pRes.data.data || []);
        setProgress(prRes.data.data || []);
        setAttStats(aRes.data.data);
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    };
    load();
  }, [memberId]);

  // Trap ESC key
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [onClose]);

  const weightData = [...progress].reverse().slice(-12).map(p => ({
    date: new Date(p.logged_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    weight: p.weight_kg,
    fat: p.body_fat_pct,
  }));

  const chartStyle = {
    contentStyle: { background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 8, fontFamily: 'var(--font-mono)', fontSize: 10 },
    cursor: { fill: 'rgba(255,255,255,0.03)' },
  };

  return (
    <div
      style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 999, padding: 24 }}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', width: '100%', maxWidth: 720, maxHeight: '90vh', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
        {loading ? (
          <div style={{ padding: 48 }}><Spinner /></div>
        ) : !member ? (
          <div style={{ padding: 32, color: 'var(--accent2)' }}>Member not found.</div>
        ) : (
          <>
            {/* Header */}
            <div style={{ padding: '24px 28px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 16 }}>
              <Avatar name={`${member.first_name} ${member.last_name}`} size={52} />
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: 26, letterSpacing: 2 }}>
                  {member.first_name} {member.last_name}
                </div>
                <div style={{ fontSize: 12, color: 'var(--text2)', display: 'flex', gap: 16, marginTop: 4 }}>
                  <span>{member.email}</span>
                  {member.phone && <span>{member.phone}</span>}
                </div>
              </div>
              <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                <Badge variant={member.plan_name?.toLowerCase()}>{member.plan_name || 'No Plan'}</Badge>
                <Badge variant={member.membership_status}>{member.membership_status || 'None'}</Badge>
                <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'var(--text2)', cursor: 'pointer', fontSize: 20, lineHeight: 1 }}>✕</button>
              </div>
            </div>

            {/* Tabs */}
            <div style={{ padding: '0 28px', borderBottom: '1px solid var(--border)', display: 'flex', gap: 0 }}>
              {[['overview','Overview'],['workouts','Workouts'],['payments','Payments'],['progress','Progress']].map(([k, label]) => (
                <button key={k} onClick={() => setTab(k)} style={{
                  padding: '12px 18px', border: 'none', background: 'none', cursor: 'pointer',
                  fontFamily: 'var(--font-body)', fontSize: 13, fontWeight: 500,
                  color: tab === k ? 'var(--accent)' : 'var(--text2)',
                  borderBottom: tab === k ? '2px solid var(--accent)' : '2px solid transparent',
                  transition: 'all 0.15s',
                }}>
                  {label}
                </button>
              ))}
            </div>

            {/* Body */}
            <div style={{ flex: 1, overflowY: 'auto', padding: 28 }}>

              {/* ── Overview ── */}
              {tab === 'overview' && (
                <div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 12, marginBottom: 20 }}>
                    {[
                      ['Sessions This Month', attStats?.thisMonth ?? 0, 'var(--accent)'],
                      ['Total Sessions', (attStats?.monthly || []).reduce((s,m) => s + m.sessions, 0), 'var(--accent3)'],
                      ['Days Until Expiry', member.end_date ? Math.max(0, Math.ceil((new Date(member.end_date) - new Date()) / 86400000)) : '—', 'var(--accent2)'],
                    ].map(([label, val, color]) => (
                      <div key={label} style={{ background: 'var(--surface2)', borderRadius: 10, padding: '14px 16px', border: '1px solid var(--border)', position: 'relative', overflow: 'hidden' }}>
                        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2, background: color }} />
                        <div style={{ fontSize: 9, letterSpacing: 2, color: 'var(--text2)', fontFamily: 'var(--font-mono)', marginBottom: 6 }}>{label}</div>
                        <div style={{ fontFamily: 'var(--font-display)', fontSize: 30, letterSpacing: 2, color }}>{val}</div>
                      </div>
                    ))}
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                    <div style={{ background: 'var(--surface2)', borderRadius: 10, padding: 16, border: '1px solid var(--border)' }}>
                      <div style={{ fontSize: 10, letterSpacing: 2, color: 'var(--text2)', fontFamily: 'var(--font-mono)', marginBottom: 12 }}>MEMBER DETAILS</div>
                      {[
                        ['Trainer',   member.trainer_name || '—'],
                        ['Plan',      member.plan_name    || '—'],
                        ['Start',     fmtDate(member.start_date)],
                        ['Expires',   fmtDate(member.end_date)],
                        ['Phone',     member.phone        || '—'],
                        ['Address',   member.address      || '—'],
                      ].map(([k, v]) => (
                        <div key={k} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, padding: '6px 0', borderBottom: '1px solid rgba(37,37,47,0.4)' }}>
                          <span style={{ color: 'var(--text2)' }}>{k}</span>
                          <span style={{ fontWeight: 500, maxWidth: '60%', textAlign: 'right', wordBreak: 'break-word' }}>{v}</span>
                        </div>
                      ))}
                    </div>

                    <div style={{ background: 'var(--surface2)', borderRadius: 10, padding: 16, border: '1px solid var(--border)' }}>
                      <div style={{ fontSize: 10, letterSpacing: 2, color: 'var(--text2)', fontFamily: 'var(--font-mono)', marginBottom: 10 }}>MONTHLY ATTENDANCE</div>
                      <ResponsiveContainer width="100%" height={120}>
                        <AreaChart data={(attStats?.monthly || []).map(r => ({ month: new Date(r.month).toLocaleDateString('en-US',{month:'short'}), sessions: r.sessions }))}>
                          <defs>
                            <linearGradient id="aGrad" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%"  stopColor="#5cf0d4" stopOpacity={0.3} />
                              <stop offset="95%" stopColor="#5cf0d4" stopOpacity={0} />
                            </linearGradient>
                          </defs>
                          <XAxis dataKey="month" tick={{ fill:'var(--text2)', fontSize:9, fontFamily:'var(--font-mono)' }} axisLine={false} tickLine={false} />
                          <Tooltip {...chartStyle} />
                          <Area type="monotone" dataKey="sessions" stroke="var(--accent3)" strokeWidth={2} fill="url(#aGrad)" dot={false} />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>
              )}

              {/* ── Workouts ── */}
              {tab === 'workouts' && (
                <div>
                  {workouts.length === 0 ? (
                    <p style={{ color: 'var(--text2)', fontSize: 13 }}>No workout plans assigned.</p>
                  ) : workouts.map(plan => (
                    <div key={plan.id} style={{ marginBottom: 16, background: 'var(--surface2)', borderRadius: 10, padding: 16, border: `1px solid ${plan.is_active ? 'rgba(232,255,71,0.25)' : 'var(--border)'}` }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                        <div>
                          <span style={{ fontWeight: 600, fontSize: 14 }}>{plan.name}</span>
                          <span style={{ fontSize: 11, color: 'var(--text2)', marginLeft: 10 }}>{plan.goal} · {plan.difficulty} · {plan.weeks}wk</span>
                        </div>
                        <Badge variant={plan.is_active ? 'active' : 'expired'}>{plan.is_active ? 'Active' : 'Inactive'}</Badge>
                      </div>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        {(plan.days || []).map(d => (
                          <span key={d.id} style={{ fontSize: 10, fontFamily: 'var(--font-mono)', padding: '2px 8px', borderRadius: 4, background: 'rgba(92,240,212,0.08)', color: 'var(--accent3)', border: '1px solid rgba(92,240,212,0.15)' }}>
                            {d.day_of_week} — {d.focus}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* ── Payments ── */}
              {tab === 'payments' && (
                <div>
                  {payments.length === 0 ? (
                    <p style={{ color: 'var(--text2)', fontSize: 13 }}>No payment history.</p>
                  ) : (
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                      <thead>
                        <tr>
                          {['Plan','Amount','Due','Status','Paid At'].map(h => (
                            <th key={h} style={{ fontSize: 9, letterSpacing: 2, color: 'var(--text2)', textTransform: 'uppercase', fontFamily: 'var(--font-mono)', padding: '0 0 10px', borderBottom: '1px solid var(--border)', textAlign: 'left', fontWeight: 400 }}>{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {payments.map(p => (
                          <tr key={p.id}>
                            <td style={{ padding: '10px 0', borderBottom: '1px solid rgba(37,37,47,0.4)', fontSize: 12 }}>{p.plan_name}</td>
                            <td style={{ padding: '10px 8px 10px 0', borderBottom: '1px solid rgba(37,37,47,0.4)', fontFamily: 'var(--font-mono)', fontSize: 12 }}>{fmtCurrency(p.amount)}</td>
                            <td style={{ padding: '10px 8px 10px 0', borderBottom: '1px solid rgba(37,37,47,0.4)', fontSize: 11, color: 'var(--text2)' }}>{fmtDate(p.due_date)}</td>
                            <td style={{ padding: '10px 8px 10px 0', borderBottom: '1px solid rgba(37,37,47,0.4)' }}><Badge variant={p.status}>{p.status}</Badge></td>
                            <td style={{ padding: '10px 0', borderBottom: '1px solid rgba(37,37,47,0.4)', fontSize: 11, color: 'var(--text2)' }}>{p.paid_at ? fmtDate(p.paid_at) : '—'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              )}

              {/* ── Progress ── */}
              {tab === 'progress' && (
                <div>
                  {weightData.length > 0 ? (
                    <>
                      <div style={{ marginBottom: 20 }}>
                        <div style={{ fontSize: 10, letterSpacing: 2, color: 'var(--text2)', fontFamily: 'var(--font-mono)', marginBottom: 10 }}>WEIGHT (KG) — LAST 12 LOGS</div>
                        <ResponsiveContainer width="100%" height={160}>
                          <AreaChart data={weightData}>
                            <defs>
                              <linearGradient id="wGrad" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%"  stopColor="#e8ff47" stopOpacity={0.2} />
                                <stop offset="95%" stopColor="#e8ff47" stopOpacity={0} />
                              </linearGradient>
                            </defs>
                            <XAxis dataKey="date" tick={{ fill:'var(--text2)', fontSize:9, fontFamily:'var(--font-mono)' }} axisLine={false} tickLine={false} />
                            <Tooltip {...chartStyle} formatter={v => [`${v} kg`, 'Weight']} />
                            <Area type="monotone" dataKey="weight" stroke="var(--accent)" strokeWidth={2} fill="url(#wGrad)" dot={{ fill:'var(--accent)', r:3 }} />
                          </AreaChart>
                        </ResponsiveContainer>
                      </div>
                      <div>
                        <div style={{ fontSize: 10, letterSpacing: 2, color: 'var(--text2)', fontFamily: 'var(--font-mono)', marginBottom: 10 }}>BODY FAT (%)</div>
                        <ResponsiveContainer width="100%" height={120}>
                          <AreaChart data={weightData}>
                            <defs>
                              <linearGradient id="fGrad" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%"  stopColor="#5cf0d4" stopOpacity={0.2} />
                                <stop offset="95%" stopColor="#5cf0d4" stopOpacity={0} />
                              </linearGradient>
                            </defs>
                            <XAxis dataKey="date" tick={{ fill:'var(--text2)', fontSize:9, fontFamily:'var(--font-mono)' }} axisLine={false} tickLine={false} />
                            <Tooltip {...chartStyle} formatter={v => [`${v}%`, 'Body Fat']} />
                            <Area type="monotone" dataKey="fat" stroke="var(--accent3)" strokeWidth={2} fill="url(#fGrad)" dot={false} />
                          </AreaChart>
                        </ResponsiveContainer>
                      </div>
                    </>
                  ) : (
                    <p style={{ color: 'var(--text2)', fontSize: 13 }}>No progress data logged yet.</p>
                  )}
                </div>
              )}

            </div>
          </>
        )}
      </div>
    </div>
  );
}
