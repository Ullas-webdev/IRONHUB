import { useState, useEffect } from 'react';
import Sidebar from '../components/shared/Sidebar';
import { Card, CardTitle, StatCard, Badge, Avatar, Spinner } from '../components/shared/UI';
import { statsApi } from '../api/endpoints';
import { fmtCurrency, fmtDate, daysUntil } from '../utils/formatters';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, Legend,
} from 'recharts';

const COLORS = ['#e8ff47', '#5cf0d4', '#ff5c5c', '#a78bfa'];

const TooltipStyle = {
  contentStyle: {
    background: 'var(--surface2)', border: '1px solid var(--border)',
    borderRadius: 8, fontFamily: 'var(--font-mono)', fontSize: 11,
  },
  cursor: { fill: 'rgba(255,255,255,0.03)' },
};

export default function Analytics() {
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    statsApi.getOverview()
      .then(r => setData(r.data.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div style={{ marginLeft: 220 }}><Spinner /></div>;
  if (!data)   return <div style={{ marginLeft: 220, padding: 32, color: 'var(--accent2)' }}>Failed to load analytics.</div>;

  const { members, revenue, todayAttendance, expiringMemberships, monthlyRevenue } = data;

  // Pie data for membership status
  const pieData = [
    { name: 'Active',    value: members.active    || 0 },
    { name: 'Expired',   value: members.expired   || 0 },
    { name: 'Suspended', value: members.suspended || 0 },
  ].filter(d => d.value > 0);

  return (
    <div style={{ display: 'flex' }}>
      <Sidebar />
      <main style={{ marginLeft: 220, flex: 1, padding: 32 }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 32 }}>
          <div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 48, letterSpacing: 3, lineHeight: 1 }}>
              ANALYTICS <span style={{ color: 'var(--accent)' }}>OVERVIEW</span>
            </div>
            <div style={{ fontSize: 12, color: 'var(--text2)', fontFamily: 'var(--font-mono)', marginTop: 6 }}>
              Live data · Last updated {new Date().toLocaleTimeString()}
            </div>
          </div>
        </div>

        {/* KPI Row */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16, marginBottom: 28 }}>
          <StatCard label="Total Members"   value={members.total}    delta={`${members.active} active`}    accentColor="var(--accent)" />
          <StatCard label="Today's Check-ins" value={todayAttendance} delta="live"                         accentColor="var(--accent3)" />
          <StatCard label="Revenue Collected" value={fmtCurrency(revenue.collected || 0)} delta="this month" accentColor="var(--accent)" />
          <StatCard label="Outstanding"     value={fmtCurrency((+revenue.pending || 0) + (+revenue.overdue || 0))}
                    delta={`${fmtCurrency(revenue.overdue || 0)} overdue`} accentColor="var(--accent2)" />
        </div>

        {/* Charts Row */}
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 20, marginBottom: 20 }}>
          {/* Monthly Revenue Area Chart */}
          <Card>
            <CardTitle>MONTHLY REVENUE</CardTitle>
            {monthlyRevenue?.length > 0 ? (
              <ResponsiveContainer width="100%" height={200}>
                <AreaChart data={monthlyRevenue}>
                  <defs>
                    <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%"  stopColor="#e8ff47" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="#e8ff47" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="month" tick={{ fill: 'var(--text2)', fontSize: 10, fontFamily: 'var(--font-mono)' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: 'var(--text2)', fontSize: 10, fontFamily: 'var(--font-mono)' }} axisLine={false} tickLine={false} tickFormatter={v => `$${v}`} />
                  <Tooltip {...TooltipStyle} formatter={v => [fmtCurrency(v), 'Revenue']} />
                  <Area type="monotone" dataKey="revenue" stroke="#e8ff47" strokeWidth={2} fill="url(#revGrad)" dot={{ fill: '#e8ff47', r: 3 }} />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div style={{ height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text2)', fontSize: 13 }}>
                No revenue data yet
              </div>
            )}
          </Card>

          {/* Membership Breakdown Pie */}
          <Card>
            <CardTitle>MEMBERSHIP STATUS</CardTitle>
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={80} paddingAngle={4} dataKey="value">
                    {pieData.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip {...TooltipStyle} />
                  <Legend
                    iconType="circle" iconSize={8}
                    formatter={(v) => <span style={{ fontSize: 11, color: 'var(--text2)', fontFamily: 'var(--font-mono)' }}>{v}</span>}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div style={{ height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text2)', fontSize: 13 }}>
                No membership data yet
              </div>
            )}
          </Card>
        </div>

        {/* Revenue breakdown bar */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
          <Card>
            <CardTitle>REVENUE BREAKDOWN</CardTitle>
            <ResponsiveContainer width="100%" height={160}>
              <BarChart data={[
                { label: 'Collected', value: +(revenue.collected || 0) },
                { label: 'Pending',   value: +(revenue.pending   || 0) },
                { label: 'Overdue',   value: +(revenue.overdue   || 0) },
              ]} barSize={40}>
                <XAxis dataKey="label" tick={{ fill: 'var(--text2)', fontSize: 10, fontFamily: 'var(--font-mono)' }} axisLine={false} tickLine={false} />
                <Tooltip {...TooltipStyle} formatter={v => [fmtCurrency(v)]} />
                <Bar dataKey="value" radius={[6,6,0,0]}>
                  <Cell fill="var(--accent3)" />
                  <Cell fill="var(--accent)" />
                  <Cell fill="var(--accent2)" />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </Card>

          {/* Expiring soon */}
          <Card>
            <CardTitle>EXPIRING THIS WEEK</CardTitle>
            {!expiringMemberships?.length ? (
              <div style={{ fontSize: 13, color: 'var(--text2)', padding: '20px 0' }}>
                ✅ No memberships expiring in the next 7 days
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {expiringMemberships.map((m, i) => {
                  const days = daysUntil(m.end_date);
                  return (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 14px', background: 'var(--surface2)', borderRadius: 8, border: `1px solid ${days <= 2 ? 'rgba(255,92,92,0.3)' : 'var(--border)'}` }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <Avatar name={`${m.first_name} ${m.last_name}`} size={30} />
                        <div>
                          <div style={{ fontSize: 13, fontWeight: 500 }}>{m.first_name} {m.last_name}</div>
                          <div style={{ fontSize: 10, color: 'var(--text2)', fontFamily: 'var(--font-mono)' }}>{m.plan_name} · expires {fmtDate(m.end_date)}</div>
                        </div>
                      </div>
                      <div style={{ fontSize: 11, fontFamily: 'var(--font-mono)', color: days <= 2 ? 'var(--accent2)' : 'var(--accent)', fontWeight: 700 }}>
                        {days === 0 ? 'TODAY' : `${days}d left`}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        </div>
      </main>
    </div>
  );
}
