import { useState, useEffect } from 'react';
import Sidebar from '../components/shared/Sidebar';
import { Card, CardTitle, StatCard, Badge, ProgressBar, Avatar, Spinner, Btn } from '../components/shared/UI';
import api from '../api/axios';
import { fmtDate, fmtCurrency } from '../utils/formatters';

// ── Members Tab ───────────────────────────────────────────────
function MembersTab({ members, onRefresh }) {
  const [showModal, setShowModal] = useState(false);
  const [selected,  setSelected]  = useState(null);
  const [plans,     setPlans]     = useState([]);
  const [trainers,  setTrainers]  = useState([]);
  const [renewForm, setRenewForm] = useState({ planId:'', trainerId:'' });

  useEffect(() => {
    api.get('/members').then(r => {}).catch(() => {});
    // fetch plans / trainers for renewal modal
    Promise.all([
      api.get('/trainers'),
    ]).then(([tRes]) => {
      setTrainers(tRes.data.data || []);
    }).catch(() => {});
  }, []);

  const handleRenew = async (member) => {
    setSelected(member);
    setShowModal(true);
  };

  const submitRenewal = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/members/${selected.id}/renew`, renewForm);
      setShowModal(false);
      onRefresh();
    } catch (err) { alert(err.response?.data?.message || 'Error'); }
  };

  return (
    <Card>
      <CardTitle action={<Btn>＋ Add Member</Btn>}>MEMBERS</CardTitle>
      <div style={{ overflowX:'auto' }}>
        <table style={{ width:'100%', borderCollapse:'collapse' }}>
          <thead>
            <tr>
              {['Member','Plan','Status','Trainer','Sessions','Progress','Actions'].map(h => (
                <th key={h} style={{ fontSize:10, letterSpacing:2, color:'var(--text2)', textTransform:'uppercase', fontFamily:'var(--font-mono)', padding:'0 0 12px', borderBottom:'1px solid var(--border)', textAlign:'left', fontWeight:400 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {members.map(m => (
              <tr key={m.id}>
                <td style={{ padding:'13px 0', borderBottom:'1px solid rgba(37,37,47,0.5)' }}>
                  <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                    <Avatar name={`${m.first_name} ${m.last_name}`} size={30} />
                    <div>
                      <div style={{ fontSize:13, fontWeight:500 }}>{m.first_name} {m.last_name}</div>
                      <div style={{ fontSize:10, color:'var(--text2)', fontFamily:'var(--font-mono)' }}>{m.email}</div>
                    </div>
                  </div>
                </td>
                <td style={{ padding:'13px 8px 13px 0', borderBottom:'1px solid rgba(37,37,47,0.5)' }}>
                  <Badge variant={m.plan_name?.toLowerCase()}>{m.plan_name || 'None'}</Badge>
                </td>
                <td style={{ padding:'13px 8px 13px 0', borderBottom:'1px solid rgba(37,37,47,0.5)' }}>
                  <Badge variant={m.membership_status?.toLowerCase()}>{m.membership_status || 'None'}</Badge>
                </td>
                <td style={{ padding:'13px 8px 13px 0', borderBottom:'1px solid rgba(37,37,47,0.5)', fontSize:12, color:'var(--text2)' }}>
                  {m.trainer_name || '—'}
                </td>
                <td style={{ padding:'13px 8px 13px 0', borderBottom:'1px solid rgba(37,37,47,0.5)', fontFamily:'var(--font-mono)', fontSize:12 }}>
                  {m.sessions_this_month}
                </td>
                <td style={{ padding:'13px 8px 13px 0', borderBottom:'1px solid rgba(37,37,47,0.5)', width:120 }}>
                  <ProgressBar value={0} showLabel={false} />
                </td>
                <td style={{ padding:'13px 0', borderBottom:'1px solid rgba(37,37,47,0.5)' }}>
                  <div style={{ display:'flex', gap:8 }}>
                    <Btn size="sm" variant="ghost" onClick={() => handleRenew(m)}>Renew</Btn>
                    <Btn size="sm" variant="danger">Remove</Btn>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Renew Modal */}
      {showModal && (
        <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.7)', display:'flex', alignItems:'center', justifyContent:'center', zIndex:999 }}>
          <div style={{ background:'var(--surface)', border:'1px solid var(--border)', borderRadius:'var(--radius)', padding:32, width:400 }}>
            <h3 style={{ fontFamily:'var(--font-display)', fontSize:22, letterSpacing:2, marginBottom:20 }}>RENEW MEMBERSHIP</h3>
            <p style={{ fontSize:13, color:'var(--text2)', marginBottom:20 }}>Renewing for: <strong>{selected?.first_name} {selected?.last_name}</strong></p>
            <form onSubmit={submitRenewal}>
              <div style={{ marginBottom:16 }}>
                <label style={{ fontSize:10, letterSpacing:2, color:'var(--text2)', fontFamily:'var(--font-mono)', display:'block', marginBottom:6 }}>TRAINER</label>
                <select
                  value={renewForm.trainerId}
                  onChange={e => setRenewForm(f => ({ ...f, trainerId: e.target.value }))}
                  style={{ width:'100%', padding:'11px 14px', background:'var(--surface2)', border:'1px solid var(--border)', borderRadius:8, color:'var(--text)', fontFamily:'var(--font-body)', fontSize:13 }}
                >
                  <option value="">No trainer</option>
                  {trainers.map(t => (
                    <option key={t.id} value={t.id}>{t.first_name} {t.last_name} — {t.specialty}</option>
                  ))}
                </select>
              </div>
              <div style={{ display:'flex', gap:12, justifyContent:'flex-end', marginTop:24 }}>
                <Btn variant="ghost" onClick={() => setShowModal(false)}>Cancel</Btn>
                <Btn type="submit">Confirm Renewal</Btn>
              </div>
            </form>
          </div>
        </div>
      )}
    </Card>
  );
}

// ── Trainers Tab ──────────────────────────────────────────────
function TrainersTab({ trainers }) {
  return (
    <div>
      <div style={{ display:'flex', justifyContent:'flex-end', marginBottom:16 }}>
        <Btn>＋ Add Trainer</Btn>
      </div>
      <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:16 }}>
        {trainers.map(t => (
          <div key={t.id} style={{ background:'var(--surface2)', border:'1px solid var(--border)', borderRadius:'var(--radius)', padding:20, transition:'border-color 0.2s', cursor:'pointer' }}
            onMouseEnter={e => e.currentTarget.style.borderColor='var(--accent)'}
            onMouseLeave={e => e.currentTarget.style.borderColor='var(--border)'}
          >
            <Avatar name={`${t.first_name} ${t.last_name}`} size={44} />
            <div style={{ fontWeight:600, fontSize:14, marginTop:12, marginBottom:2 }}>{t.first_name} {t.last_name}</div>
            <div style={{ fontSize:11, color:'var(--text2)', marginBottom:12 }}>{t.specialty}</div>
            {[['Clients', t.client_count], ['Rating', `★ ${t.rating || '—'}`]].map(([k,v]) => (
              <div key={k} style={{ display:'flex', justifyContent:'space-between', fontSize:11, color:'var(--text2)', marginBottom:5 }}>
                <span>{k}</span><span style={{ color:'var(--text)', fontWeight:500 }}>{v}</span>
              </div>
            ))}
            <div style={{ display:'flex', gap:5, marginTop:12, flexWrap:'wrap' }}>
              {(t.schedule_days || []).map(d => (
                <span key={d} style={{ fontSize:9, fontFamily:'var(--font-mono)', padding:'3px 7px', borderRadius:4, background:'rgba(232,255,71,0.08)', color:'var(--accent)', border:'1px solid rgba(232,255,71,0.15)' }}>{d}</span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Payments Tab ──────────────────────────────────────────────
function PaymentsTab({ payments, summary, onRefresh }) {
  const handlePay = async (id) => {
    try {
      await api.put(`/payments/${id}/pay`, { method: 'card' });
      onRefresh();
    } catch (err) { alert(err.response?.data?.message || 'Error'); }
  };

  const handleRemind = async (id) => {
    try {
      await api.post(`/payments/remind/${id}`);
      alert('Reminder sent!');
    } catch {}
  };

  return (
    <Card>
      <CardTitle>
        <span>PAYMENT TRACKING</span>
      </CardTitle>
      {summary && (
        <div style={{ display:'flex', gap:20, marginBottom:20, padding:'12px 16px', background:'var(--surface2)', borderRadius:8, flexWrap:'wrap' }}>
          {[
            ['Collected', fmtCurrency(summary.collected || 0), 'var(--accent3)'],
            ['Pending',   fmtCurrency(summary.pending   || 0), 'var(--accent)'],
            ['Overdue',   fmtCurrency(summary.overdue   || 0), 'var(--accent2)'],
          ].map(([k,v,c]) => (
            <div key={k}>
              <span style={{ fontSize:10, color:'var(--text2)', fontFamily:'var(--font-mono)' }}>{k}: </span>
              <span style={{ fontSize:13, color:c, fontWeight:600, fontFamily:'var(--font-mono)' }}>{v}</span>
            </div>
          ))}
        </div>
      )}
      <table style={{ width:'100%', borderCollapse:'collapse' }}>
        <thead>
          <tr>
            {['Member','Plan','Amount','Due Date','Status','Action'].map(h => (
              <th key={h} style={{ fontSize:10, letterSpacing:2, color:'var(--text2)', textTransform:'uppercase', fontFamily:'var(--font-mono)', padding:'0 0 12px', borderBottom:'1px solid var(--border)', textAlign:'left', fontWeight:400 }}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {payments.map(p => (
            <tr key={p.id}>
              <td style={{ padding:'12px 0', borderBottom:'1px solid rgba(37,37,47,0.5)', fontWeight:500, fontSize:13 }}>{p.first_name} {p.last_name}</td>
              <td style={{ padding:'12px 8px 12px 0', borderBottom:'1px solid rgba(37,37,47,0.5)' }}><Badge variant={p.plan_name?.toLowerCase()}>{p.plan_name}</Badge></td>
              <td style={{ padding:'12px 8px 12px 0', borderBottom:'1px solid rgba(37,37,47,0.5)', fontFamily:'var(--font-mono)', fontSize:13 }}>{fmtCurrency(p.amount)}</td>
              <td style={{ padding:'12px 8px 12px 0', borderBottom:'1px solid rgba(37,37,47,0.5)', fontSize:12, color:'var(--text2)' }}>{fmtDate(p.due_date)}</td>
              <td style={{ padding:'12px 8px 12px 0', borderBottom:'1px solid rgba(37,37,47,0.5)' }}><Badge variant={p.status}>{p.status}</Badge></td>
              <td style={{ padding:'12px 0', borderBottom:'1px solid rgba(37,37,47,0.5)' }}>
                {p.status === 'pending' && <Btn size="sm" variant="ghost" onClick={() => handlePay(p.id)}>Mark Paid</Btn>}
                {p.status === 'overdue' && <Btn size="sm" variant="danger" onClick={() => handleRemind(p.id)}>Send Reminder</Btn>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
}

// ── Main Page ─────────────────────────────────────────────────
export default function AdminDashboard() {
  const [tab,      setTab]      = useState('members');
  const [members,  setMembers]  = useState([]);
  const [trainers, setTrainers] = useState([]);
  const [payments, setPayments] = useState([]);
  const [summary,  setSummary]  = useState(null);
  const [loading,  setLoading]  = useState(true);

  const fetchAll = async () => {
    try {
      const [mRes, tRes, pRes, sRes] = await Promise.all([
        api.get('/members'),
        api.get('/trainers'),
        api.get('/payments'),
        api.get('/payments/summary'),
      ]);
      setMembers(mRes.data.data  || []);
      setTrainers(tRes.data.data || []);
      setPayments(pRes.data.data || []);
      setSummary(sRes.data.data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchAll(); }, []);

  const activeCount  = members.filter(m => m.membership_status === 'active').length;
  const expiredCount = members.filter(m => m.membership_status === 'expired').length;

  if (loading) return <div style={{ marginLeft:220 }}><Spinner /></div>;

  return (
    <div style={{ display:'flex' }}>
      <Sidebar />
      <main style={{ marginLeft:220, flex:1, padding:32 }}>
        {/* Header */}
        <div style={{ display:'flex', alignItems:'flex-end', justifyContent:'space-between', marginBottom:32 }}>
          <div>
            <div style={{ fontFamily:'var(--font-display)', fontSize:48, letterSpacing:3, lineHeight:1 }}>
              ADMIN <span style={{ color:'var(--accent)' }}>PANEL</span>
            </div>
          </div>
          <div style={{ fontSize:12, color:'var(--text2)', fontFamily:'var(--font-mono)' }}>
            {new Date().toLocaleDateString('en-US', { weekday:'short', month:'long', day:'numeric', year:'numeric' }).toUpperCase()}
          </div>
        </div>

        {/* Stats */}
        <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:16, marginBottom:28 }}>
          <StatCard label="Total Members"  value={members.length}  delta={`${activeCount} active`} accentColor="var(--accent)" />
          <StatCard label="Active Plans"   value={activeCount}     delta={`${expiredCount} expired`} accentColor="var(--accent3)" />
          <StatCard label="Revenue (Month)" value={summary ? `$${(+summary.collected/1000).toFixed(1)}K` : '—'} delta="this month" accentColor="var(--accent)" />
          <StatCard label="Trainers"       value={trainers.length} delta="on staff" accentColor="var(--accent2)" />
        </div>

        {/* Tabs */}
        <div style={{ display:'flex', gap:8, marginBottom:28 }}>
          {[['members','👥 Members'],['trainers','💪 Trainers'],['payments','💳 Payments']].map(([k,label]) => (
            <button key={k} onClick={() => setTab(k)} style={{
              padding:'8px 20px', borderRadius:8, border:'1px solid var(--border)',
              background: tab===k ? 'var(--accent)' : 'none',
              color:      tab===k ? 'var(--bg)'     : 'var(--text2)',
              cursor:'pointer', fontFamily:'var(--font-body)', fontSize:13, fontWeight: tab===k ? 700 : 500,
              transition:'all 0.15s',
            }}>
              {label}
            </button>
          ))}
        </div>

        {tab === 'members'  && <MembersTab  members={members}   onRefresh={fetchAll} />}
        {tab === 'trainers' && <TrainersTab trainers={trainers} />}
        {tab === 'payments' && <PaymentsTab payments={payments} summary={summary} onRefresh={fetchAll} />}
      </main>
    </div>
  );
}
