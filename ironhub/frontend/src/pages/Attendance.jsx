import { useState, useEffect } from 'react';
import Sidebar from '../components/shared/Sidebar';
import { Card, CardTitle, Badge, Spinner } from '../components/shared/UI';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { attendanceApi } from '../api/endpoints';
import { fmtDate } from '../utils/formatters';
import { BarChart, Bar, XAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

export default function Attendance() {
  const { user }  = useAuth();
  const toast     = useToast();
  const [member,   setMember]   = useState(null);
  const [history,  setHistory]  = useState([]);
  const [stats,    setStats]    = useState(null);
  const [loading,  setLoading]  = useState(true);
  const [checkingIn, setCheckingIn] = useState(false);
  const [activeSession, setActiveSession] = useState(null);

  // Load member profile first, then attendance
  useEffect(() => {
    import('../api/endpoints').then(({ membersApi }) => {
      membersApi.getMe().then(async (res) => {
        const m = res.data.data;
        setMember(m);
        const [hRes, sRes] = await Promise.all([
          attendanceApi.getHistory(m.id, { from: new Date(Date.now() - 30*86400000).toISOString().split('T')[0] }),
          attendanceApi.getStats(m.id),
        ]);
        setHistory(hRes.data.data || []);
        setStats(sRes.data.data);

        // Check if already checked in today
        const today = hRes.data.data?.find(a => {
          const d = new Date(a.check_in);
          return d.toDateString() === new Date().toDateString() && !a.check_out;
        });
        if (today) setActiveSession(today);
      }).catch(console.error).finally(() => setLoading(false));
    });
  }, []);

  const handleCheckIn = async () => {
    if (!member) return;
    setCheckingIn(true);
    try {
      const res = await attendanceApi.checkIn(member.id);
      setActiveSession(res.data.data);
      setHistory(h => [res.data.data, ...h]);
      toast.success('Checked in successfully! Have a great workout 💪');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Check-in failed');
    } finally { setCheckingIn(false); }
  };

  const handleCheckOut = async () => {
    if (!activeSession) return;
    setCheckingIn(true);
    try {
      const res = await attendanceApi.checkOut(activeSession.id);
      setActiveSession(null);
      setHistory(h => h.map(a => a.id === res.data.data.id ? res.data.data : a));
      const duration = Math.round((new Date() - new Date(activeSession.check_in)) / 60000);
      toast.success(`Checked out! Great session — ${duration} minutes 🔥`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Check-out failed');
    } finally { setCheckingIn(false); }
  };

  const chartData = (stats?.monthly || []).map(r => ({
    month: new Date(r.month).toLocaleDateString('en-US', { month: 'short' }),
    sessions: r.sessions,
  }));

  const sessionDuration = (checkIn, checkOut) => {
    if (!checkOut) return 'In progress';
    const mins = Math.round((new Date(checkOut) - new Date(checkIn)) / 60000);
    return mins >= 60 ? `${Math.floor(mins/60)}h ${mins%60}m` : `${mins}m`;
  };

  if (loading) return <div style={{ marginLeft: 220 }}><Spinner /></div>;

  const isCheckedIn = !!activeSession;

  return (
    <div style={{ display: 'flex' }}>
      <Sidebar />
      <main style={{ marginLeft: 220, flex: 1, padding: 32 }}>
        <div style={{ marginBottom: 32 }}>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 48, letterSpacing: 3, lineHeight: 1 }}>
            ATTENDANCE <span style={{ color: 'var(--accent)' }}>TRACKER</span>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
          {/* Check-in card */}
          <Card style={{ textAlign: 'center', padding: 40 }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>
              {isCheckedIn ? '🏋️' : '🚪'}
            </div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 28, letterSpacing: 2, marginBottom: 8 }}>
              {isCheckedIn ? 'YOU\'RE IN' : 'READY TO TRAIN?'}
            </div>
            {isCheckedIn ? (
              <>
                <div style={{ fontSize: 13, color: 'var(--text2)', marginBottom: 6 }}>
                  Session started at {new Date(activeSession.check_in).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                </div>
                <div style={{ fontSize: 11, fontFamily: 'var(--font-mono)', color: 'var(--accent3)', marginBottom: 28 }}>
                  {sessionDuration(activeSession.check_in, null)}
                </div>
                <button
                  onClick={handleCheckOut}
                  disabled={checkingIn}
                  style={{
                    padding: '14px 40px', background: 'var(--accent2)', color: '#fff',
                    border: 'none', borderRadius: 10, fontFamily: 'var(--font-display)',
                    fontSize: 20, letterSpacing: 2, cursor: checkingIn ? 'wait' : 'pointer',
                    opacity: checkingIn ? 0.7 : 1, transition: 'opacity 0.15s',
                  }}
                >
                  {checkingIn ? 'PROCESSING...' : 'CHECK OUT →'}
                </button>
              </>
            ) : (
              <>
                <div style={{ fontSize: 13, color: 'var(--text2)', marginBottom: 28 }}>
                  {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                </div>
                <button
                  onClick={handleCheckIn}
                  disabled={checkingIn}
                  style={{
                    padding: '14px 40px', background: 'var(--accent)', color: 'var(--bg)',
                    border: 'none', borderRadius: 10, fontFamily: 'var(--font-display)',
                    fontSize: 20, letterSpacing: 2, cursor: checkingIn ? 'wait' : 'pointer',
                    opacity: checkingIn ? 0.7 : 1, transition: 'opacity 0.15s',
                  }}
                >
                  {checkingIn ? 'PROCESSING...' : 'CHECK IN →'}
                </button>
              </>
            )}
          </Card>

          {/* Stats */}
          <div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
              {[
                ['This Month', stats?.thisMonth ?? 0, 'var(--accent)'],
                ['Streak',     `${Math.min(history.filter((_, i) => i < 7).length, 7)}d`, 'var(--accent3)'],
              ].map(([label, val, color]) => (
                <div key={label} style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '18px 20px', position: 'relative', overflow: 'hidden' }}>
                  <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2, background: color }} />
                  <div style={{ fontSize: 10, letterSpacing: 2, color: 'var(--text2)', fontFamily: 'var(--font-mono)', marginBottom: 6 }}>{label}</div>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: 36, letterSpacing: 2, lineHeight: 1, color }}>{val}</div>
                </div>
              ))}
            </div>

            <Card>
              <CardTitle>MONTHLY SESSIONS</CardTitle>
              {chartData.length > 0 ? (
                <ResponsiveContainer width="100%" height={100}>
                  <BarChart data={chartData} barSize={18}>
                    <XAxis dataKey="month" tick={{ fill: 'var(--text2)', fontSize: 10, fontFamily: 'var(--font-mono)' }} axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={{ background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 8, fontFamily: 'var(--font-mono)', fontSize: 11 }}
                      cursor={{ fill: 'rgba(255,255,255,0.03)' }}
                    />
                    <Bar dataKey="sessions" radius={[4, 4, 0, 0]}>
                      {chartData.map((_, i) => (
                        <Cell key={i} fill={i === chartData.length - 1 ? 'var(--accent)' : 'var(--accent3)'} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div style={{ fontSize: 12, color: 'var(--text2)' }}>No session data yet.</div>
              )}
            </Card>
          </div>
        </div>

        {/* Session history */}
        <Card>
          <CardTitle>RECENT SESSIONS — LAST 30 DAYS</CardTitle>
          {history.length === 0 ? (
            <p style={{ fontSize: 13, color: 'var(--text2)' }}>No sessions recorded yet. Check in for your first session!</p>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr>
                  {['Date', 'Check In', 'Check Out', 'Duration', 'Status'].map(h => (
                    <th key={h} style={{ fontSize: 10, letterSpacing: 2, color: 'var(--text2)', textTransform: 'uppercase', fontFamily: 'var(--font-mono)', padding: '0 0 12px', borderBottom: '1px solid var(--border)', textAlign: 'left', fontWeight: 400 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {history.slice(0, 20).map(a => (
                  <tr key={a.id}>
                    <td style={{ padding: '11px 0', borderBottom: '1px solid rgba(37,37,47,0.4)', fontSize: 13, fontWeight: 500 }}>
                      {new Date(a.check_in).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                    </td>
                    <td style={{ padding: '11px 8px 11px 0', borderBottom: '1px solid rgba(37,37,47,0.4)', fontSize: 12, fontFamily: 'var(--font-mono)', color: 'var(--text2)' }}>
                      {new Date(a.check_in).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                    </td>
                    <td style={{ padding: '11px 8px 11px 0', borderBottom: '1px solid rgba(37,37,47,0.4)', fontSize: 12, fontFamily: 'var(--font-mono)', color: 'var(--text2)' }}>
                      {a.check_out ? new Date(a.check_out).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) : '—'}
                    </td>
                    <td style={{ padding: '11px 8px 11px 0', borderBottom: '1px solid rgba(37,37,47,0.4)', fontSize: 12, fontFamily: 'var(--font-mono)' }}>
                      {sessionDuration(a.check_in, a.check_out)}
                    </td>
                    <td style={{ padding: '11px 0', borderBottom: '1px solid rgba(37,37,47,0.4)' }}>
                      <Badge variant={a.check_out ? 'active' : 'pending'}>
                        {a.check_out ? 'Complete' : 'Active'}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Card>
      </main>
    </div>
  );
}
