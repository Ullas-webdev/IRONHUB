import { useState, useEffect } from 'react';
import Sidebar from '../components/shared/Sidebar';
import { Card, CardTitle, Badge, ProgressBar, Spinner, Btn } from '../components/shared/UI';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { fmtDate, daysUntil } from '../utils/formatters';
import { BarChart, Bar, XAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

export default function MemberDashboard() {
  const { user } = useAuth();
  const [member,   setMember]   = useState(null);
  const [workouts, setWorkouts] = useState([]);
  const [attStats, setAttStats] = useState(null);
  const [loading,  setLoading]  = useState(true);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [mRes] = await Promise.all([api.get('/members/me')]);
        const m = mRes.data.data;
        setMember(m);
        const [wRes, aRes] = await Promise.all([
          api.get(`/workouts/member/${m.id}`),
          api.get(`/attendance/stats/${m.id}`),
        ]);
        setWorkouts(wRes.data.data || []);
        setAttStats(aRes.data.data);
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    };
    fetchAll();
  }, []);

  if (loading) return <div style={{ marginLeft:220 }}><Spinner /></div>;

  const activePlan   = workouts.find(w => w.is_active);
  const daysLeft     = member?.end_date ? daysUntil(member.end_date) : null;
  const chartData    = (attStats?.monthly || []).map(r => ({
    month: new Date(r.month).toLocaleDateString('en-US', { month:'short' }),
    sessions: r.sessions,
  }));

  return (
    <div style={{ display:'flex' }}>
      <Sidebar />
      <main style={{ marginLeft:220, flex:1, padding:32 }}>
        {/* Header */}
        <div style={{ display:'flex', alignItems:'flex-end', justifyContent:'space-between', marginBottom:32 }}>
          <div>
            <div style={{ fontSize:11, letterSpacing:2, color:'var(--accent)', fontFamily:'var(--font-mono)', marginBottom:4 }}>WELCOME BACK</div>
            <div style={{ fontFamily:'var(--font-display)', fontSize:48, letterSpacing:3, lineHeight:1 }}>
              {member?.first_name?.toUpperCase()} <span style={{ color:'var(--accent)' }}>{member?.last_name?.toUpperCase()}</span>
            </div>
          </div>
          <div style={{ textAlign:'right', fontSize:12, color:'var(--text2)', fontFamily:'var(--font-mono)' }}>
            {new Date().toLocaleDateString('en-US', { weekday:'short', month:'long', day:'numeric', year:'numeric' }).toUpperCase()}
          </div>
        </div>

        {/* Welcome banner */}
        <div style={{ background:'linear-gradient(135deg,rgba(232,255,71,0.06),rgba(92,240,212,0.06))', border:'1px solid rgba(232,255,71,0.2)', borderRadius:'var(--radius)', padding:24, marginBottom:24, display:'flex', justifyContent:'space-between', alignItems:'center' }}>
          <div style={{ display:'flex', gap:32 }}>
            <div>
              <div style={{ fontSize:10, color:'var(--accent)', fontFamily:'var(--font-mono)', marginBottom:4, letterSpacing:2 }}>PLAN</div>
              <Badge variant={member?.plan_name?.toLowerCase()}>{member?.plan_name || 'N/A'}</Badge>
            </div>
            <div>
              <div style={{ fontSize:10, color:'var(--text2)', fontFamily:'var(--font-mono)', marginBottom:4, letterSpacing:2 }}>TRAINER</div>
              <div style={{ fontSize:14, fontWeight:600 }}>{member?.trainer_name || '—'}</div>
            </div>
            <div>
              <div style={{ fontSize:10, color:'var(--text2)', fontFamily:'var(--font-mono)', marginBottom:4, letterSpacing:2 }}>EXPIRES</div>
              <div style={{ fontSize:14, fontWeight:600 }}>{fmtDate(member?.end_date)}</div>
            </div>
            <div>
              <div style={{ fontSize:10, color:'var(--text2)', fontFamily:'var(--font-mono)', marginBottom:4, letterSpacing:2 }}>SESSIONS THIS MONTH</div>
              <div style={{ fontSize:14, fontWeight:600 }}>{attStats?.thisMonth ?? 0}</div>
            </div>
          </div>
          {daysLeft !== null && daysLeft <= 7 && (
            <div style={{ background:'rgba(255,92,92,0.1)', border:'1px solid rgba(255,92,92,0.3)', borderRadius:8, padding:'8px 14px', fontSize:12, color:'var(--accent2)' }}>
              ⚠️ {daysLeft} days left — renew soon
            </div>
          )}
        </div>

        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:20 }}>
          {/* Workout Plan */}
          <Card>
            <CardTitle>WORKOUT PLAN</CardTitle>
            {activePlan ? (
              <>
                <div style={{ marginBottom:16 }}>
                  <div style={{ fontWeight:600, marginBottom:2 }}>{activePlan.name}</div>
                  <div style={{ fontSize:12, color:'var(--text2)' }}>Goal: {activePlan.goal} · {activePlan.difficulty}</div>
                </div>
                {(activePlan.days || []).map(day => (
                  <div key={day.id} style={{ display:'flex', gap:14, marginBottom:12, alignItems:'flex-start' }}>
                    <span style={{ fontFamily:'var(--font-display)', fontSize:16, letterSpacing:1, color:'var(--accent)', width:36, flexShrink:0 }}>{day.day_of_week}</span>
                    <div style={{ flex:1 }}>
                      <div style={{ fontSize:11, color:'var(--accent3)', marginBottom:3 }}>{day.focus}</div>
                      {(day.exercises || []).map(ex => (
                        <div key={ex.id} style={{ fontSize:12, color:'var(--text2)', padding:'3px 0', borderBottom:'1px solid rgba(37,37,47,0.4)' }}>
                          <span style={{ display:'inline-block', width:6, height:6, borderRadius:'50%', border:'1px solid var(--border)', marginRight:8, verticalAlign:'middle' }} />
                          {ex.name} — {ex.sets}×{ex.reps}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </>
            ) : (
              <div style={{ fontSize:13, color:'var(--text2)', padding:'20px 0' }}>No active workout plan assigned yet.</div>
            )}
          </Card>

          <div>
            {/* Attendance Chart */}
            <Card style={{ marginBottom:20 }}>
              <CardTitle>ATTENDANCE — LAST 6 MONTHS</CardTitle>
              {chartData.length > 0 ? (
                <ResponsiveContainer width="100%" height={100}>
                  <BarChart data={chartData} barSize={20}>
                    <XAxis dataKey="month" tick={{ fill:'var(--text2)', fontSize:10, fontFamily:'var(--font-mono)' }} axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={{ background:'var(--surface2)', border:'1px solid var(--border)', borderRadius:8, fontFamily:'var(--font-mono)', fontSize:11 }}
                      cursor={{ fill:'rgba(255,255,255,0.03)' }}
                    />
                    <Bar dataKey="sessions" radius={[4,4,0,0]}>
                      {chartData.map((_, i) => (
                        <Cell key={i} fill={i === chartData.length-1 ? 'var(--accent)' : 'var(--accent3)'} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div style={{ fontSize:13, color:'var(--text2)' }}>No attendance data yet.</div>
              )}
            </Card>

            {/* Membership card */}
            <Card>
              <CardTitle>MEMBERSHIP STATUS</CardTitle>
              {[
                ['Plan',        member?.plan_name || '—'],
                ['Status',      <Badge variant={member?.membership_status}>{member?.membership_status}</Badge>],
                ['Valid Until', fmtDate(member?.end_date)],
                ['Days Remaining', daysLeft !== null ? `${daysLeft} days` : '—'],
              ].map(([k, v]) => (
                <div key={k} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', fontSize:13, padding:'8px 0', borderBottom:'1px solid rgba(37,37,47,0.4)' }}>
                  <span style={{ color:'var(--text2)' }}>{k}</span>
                  <span style={{ fontWeight:500 }}>{v}</span>
                </div>
              ))}
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
