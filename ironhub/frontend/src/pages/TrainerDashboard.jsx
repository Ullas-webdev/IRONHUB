import { useState, useEffect } from 'react';
import Sidebar from '../components/shared/Sidebar';
import { Card, CardTitle, Badge, ProgressBar, Avatar, Spinner, Btn } from '../components/shared/UI';
import api from '../api/axios';
import { fmtDate } from '../utils/formatters';

export default function TrainerDashboard() {
  const [trainer,  setTrainer]  = useState(null);
  const [clients,  setClients]  = useState([]);
  const [selected, setSelected] = useState(null);
  const [workouts, setWorkouts] = useState([]);
  const [showPlan, setShowPlan] = useState(false);
  const [loading,  setLoading]  = useState(true);
  const [planForm, setPlanForm] = useState({
    name:'', goal:'', difficulty:'intermediate', weeks:4,
    days: [
      { dayOfWeek:'Mon', focus:'', exercises:[{ name:'', sets:3, reps:'10', restSeconds:60 }] },
    ]
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const tRes = await api.get('/trainers/me');
        const t    = tRes.data.data;
        setTrainer(t);

        const tDetailRes = await api.get(`/trainers/${t.id}`);
        setClients(tDetailRes.data.data.clients || []);
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    };
    fetchData();
  }, []);

  const selectClient = async (client) => {
    setSelected(client);
    try {
      const wRes = await api.get(`/workouts/member/${client.id}`);
      setWorkouts(wRes.data.data || []);
    } catch {}
  };

  const addDay = () => setPlanForm(f => ({
    ...f,
    days: [...f.days, { dayOfWeek:'', focus:'', exercises:[{ name:'', sets:3, reps:'10', restSeconds:60 }] }]
  }));

  const addExercise = (dayIdx) => setPlanForm(f => {
    const days = [...f.days];
    days[dayIdx] = { ...days[dayIdx], exercises: [...days[dayIdx].exercises, { name:'', sets:3, reps:'10', restSeconds:60 }] };
    return { ...f, days };
  });

  const submitPlan = async (e) => {
    e.preventDefault();
    try {
      await api.post('/workouts', { ...planForm, memberId: selected.id });
      setShowPlan(false);
      selectClient(selected);
    } catch (err) { alert(err.response?.data?.message || 'Error'); }
  };

  if (loading) return <div style={{ marginLeft:220 }}><Spinner /></div>;

  const DAYS = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];

  return (
    <div style={{ display:'flex' }}>
      <Sidebar />
      <main style={{ marginLeft:220, flex:1, padding:32 }}>
        {/* Header */}
        <div style={{ display:'flex', alignItems:'flex-end', justifyContent:'space-between', marginBottom:32 }}>
          <div>
            <div style={{ fontFamily:'var(--font-display)', fontSize:48, letterSpacing:3, lineHeight:1 }}>
              TRAINER <span style={{ color:'var(--accent)' }}>VIEW</span>
            </div>
          </div>
        </div>

        {/* Trainer Profile Banner */}
        {trainer && (
          <div style={{ background:'linear-gradient(135deg,rgba(92,240,212,0.06),rgba(232,255,71,0.04))', border:'1px solid rgba(92,240,212,0.2)', borderRadius:'var(--radius)', padding:24, marginBottom:24, display:'flex', gap:24, alignItems:'center' }}>
            <Avatar name={`${trainer.first_name} ${trainer.last_name}`} size={56} />
            <div style={{ display:'flex', gap:32 }}>
              <div>
                <div style={{ fontFamily:'var(--font-display)', fontSize:28, letterSpacing:2 }}>{trainer.first_name} {trainer.last_name}</div>
                <div style={{ fontSize:12, color:'var(--text2)', marginTop:2 }}>{trainer.specialty}</div>
              </div>
              {[['Active Clients', clients.length], ['Rating', `★ ${trainer.rating || '—'}`]].map(([k,v]) => (
                <div key={k}>
                  <div style={{ fontSize:10, color:'var(--text2)', fontFamily:'var(--font-mono)', letterSpacing:2, marginBottom:4 }}>{k}</div>
                  <div style={{ fontSize:20, fontFamily:'var(--font-display)', letterSpacing:1, color:'var(--accent)' }}>{v}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div style={{ display:'grid', gridTemplateColumns:'1fr 1.5fr', gap:20 }}>
          {/* Client List */}
          <Card>
            <CardTitle>MY CLIENTS</CardTitle>
            {clients.length === 0 ? (
              <p style={{ fontSize:13, color:'var(--text2)' }}>No clients assigned yet.</p>
            ) : (
              clients.map(c => (
                <div key={c.id}
                  onClick={() => selectClient(c)}
                  style={{
                    display:'flex', alignItems:'center', justifyContent:'space-between',
                    padding:'12px 14px', marginBottom:8, borderRadius:8,
                    background: selected?.id === c.id ? 'rgba(232,255,71,0.08)' : 'var(--surface2)',
                    border: `1px solid ${selected?.id === c.id ? 'rgba(232,255,71,0.3)' : 'var(--border)'}`,
                    cursor:'pointer', transition:'all 0.15s',
                  }}
                >
                  <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                    <Avatar name={`${c.first_name} ${c.last_name}`} size={32} />
                    <div>
                      <div style={{ fontSize:13, fontWeight:500 }}>{c.first_name} {c.last_name}</div>
                    </div>
                  </div>
                  <Badge variant={c.status}>{c.status}</Badge>
                </div>
              ))
            )}
          </Card>

          {/* Client Detail */}
          <div>
            {selected ? (
              <>
                <Card style={{ marginBottom:20 }}>
                  <CardTitle action={<Btn onClick={() => setShowPlan(true)}>＋ Assign Plan</Btn>}>
                    WORKOUT PLANS — {selected.first_name}
                  </CardTitle>
                  {workouts.length === 0 ? (
                    <p style={{ fontSize:13, color:'var(--text2)' }}>No plans assigned yet.</p>
                  ) : (
                    workouts.map(plan => (
                      <div key={plan.id} style={{ marginBottom:16, padding:14, background:'var(--surface2)', borderRadius:8, border:'1px solid var(--border)' }}>
                        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:8 }}>
                          <div style={{ fontWeight:600, fontSize:14 }}>{plan.name}</div>
                          <Badge variant={plan.is_active ? 'active' : 'expired'}>{plan.is_active ? 'Active' : 'Inactive'}</Badge>
                        </div>
                        <div style={{ fontSize:12, color:'var(--text2)' }}>Goal: {plan.goal} · {plan.difficulty} · {plan.weeks} weeks</div>
                        <div style={{ marginTop:8 }}>
                          {(plan.days || []).map(d => (
                            <span key={d.id} style={{ fontSize:10, fontFamily:'var(--font-mono)', padding:'2px 7px', borderRadius:4, background:'rgba(92,240,212,0.08)', color:'var(--accent3)', border:'1px solid rgba(92,240,212,0.15)', marginRight:6 }}>
                              {d.day_of_week}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))
                  )}
                </Card>

                {/* Today's Schedule placeholder */}
                <Card>
                  <CardTitle>LOG PROGRESS</CardTitle>
                  <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
                    {[['Weight (kg)', 'weight'], ['Body Fat %', 'bodyFat']].map(([label, key]) => (
                      <div key={key}>
                        <div style={{ fontSize:10, letterSpacing:2, color:'var(--text2)', fontFamily:'var(--font-mono)', marginBottom:6 }}>{label}</div>
                        <input
                          type="number" step="0.1"
                          style={{ width:'100%', padding:'10px 14px', background:'var(--surface2)', border:'1px solid var(--border)', borderRadius:8, color:'var(--text)', fontFamily:'var(--font-body)', fontSize:13 }}
                        />
                      </div>
                    ))}
                  </div>
                  <Btn style={{ marginTop:14 }}>Save Progress</Btn>
                </Card>
              </>
            ) : (
              <Card>
                <div style={{ textAlign:'center', padding:'40px 0', color:'var(--text2)' }}>
                  <div style={{ fontSize:32, marginBottom:12 }}>👈</div>
                  <div style={{ fontSize:13 }}>Select a client to view their plans and progress</div>
                </div>
              </Card>
            )}
          </div>
        </div>

        {/* Assign Plan Modal */}
        {showPlan && (
          <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.8)', display:'flex', alignItems:'center', justifyContent:'center', zIndex:999, padding:24 }}>
            <div style={{ background:'var(--surface)', border:'1px solid var(--border)', borderRadius:'var(--radius)', padding:32, width:'100%', maxWidth:600, maxHeight:'85vh', overflowY:'auto' }}>
              <h3 style={{ fontFamily:'var(--font-display)', fontSize:24, letterSpacing:2, marginBottom:20 }}>ASSIGN WORKOUT PLAN</h3>
              <form onSubmit={submitPlan}>
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12, marginBottom:16 }}>
                  {[['Plan Name','name','text'],['Goal','goal','text']].map(([label,key,type]) => (
                    <div key={key}>
                      <label style={{ fontSize:10, letterSpacing:2, color:'var(--text2)', fontFamily:'var(--font-mono)', display:'block', marginBottom:5 }}>{label}</label>
                      <input required type={type} value={planForm[key]} onChange={e => setPlanForm(f => ({...f,[key]:e.target.value}))}
                        style={{ width:'100%', padding:'10px 14px', background:'var(--surface2)', border:'1px solid var(--border)', borderRadius:8, color:'var(--text)', fontFamily:'var(--font-body)', fontSize:13 }} />
                    </div>
                  ))}
                </div>
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12, marginBottom:20 }}>
                  <div>
                    <label style={{ fontSize:10, letterSpacing:2, color:'var(--text2)', fontFamily:'var(--font-mono)', display:'block', marginBottom:5 }}>DIFFICULTY</label>
                    <select value={planForm.difficulty} onChange={e => setPlanForm(f => ({...f, difficulty:e.target.value}))}
                      style={{ width:'100%', padding:'10px 14px', background:'var(--surface2)', border:'1px solid var(--border)', borderRadius:8, color:'var(--text)', fontFamily:'var(--font-body)', fontSize:13 }}>
                      <option value="beginner">Beginner</option>
                      <option value="intermediate">Intermediate</option>
                      <option value="advanced">Advanced</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ fontSize:10, letterSpacing:2, color:'var(--text2)', fontFamily:'var(--font-mono)', display:'block', marginBottom:5 }}>WEEKS</label>
                    <input type="number" min={1} max={52} value={planForm.weeks} onChange={e => setPlanForm(f => ({...f, weeks:+e.target.value}))}
                      style={{ width:'100%', padding:'10px 14px', background:'var(--surface2)', border:'1px solid var(--border)', borderRadius:8, color:'var(--text)', fontFamily:'var(--font-body)', fontSize:13 }} />
                  </div>
                </div>

                {planForm.days.map((day, di) => (
                  <div key={di} style={{ marginBottom:16, padding:14, background:'var(--surface2)', borderRadius:8, border:'1px solid var(--border)' }}>
                    <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10, marginBottom:10 }}>
                      <div>
                        <label style={{ fontSize:9, letterSpacing:2, color:'var(--text2)', fontFamily:'var(--font-mono)', display:'block', marginBottom:5 }}>DAY</label>
                        <select value={day.dayOfWeek} onChange={e => { const d=[...planForm.days]; d[di]={...d[di],dayOfWeek:e.target.value}; setPlanForm(f=>({...f,days:d})); }}
                          style={{ width:'100%', padding:'8px 10px', background:'var(--bg)', border:'1px solid var(--border)', borderRadius:6, color:'var(--text)', fontFamily:'var(--font-body)', fontSize:12 }}>
                          {DAYS.map(d => <option key={d} value={d}>{d}</option>)}
                        </select>
                      </div>
                      <div>
                        <label style={{ fontSize:9, letterSpacing:2, color:'var(--text2)', fontFamily:'var(--font-mono)', display:'block', marginBottom:5 }}>FOCUS</label>
                        <input value={day.focus} placeholder="e.g. Chest & Triceps" onChange={e => { const d=[...planForm.days]; d[di]={...d[di],focus:e.target.value}; setPlanForm(f=>({...f,days:d})); }}
                          style={{ width:'100%', padding:'8px 10px', background:'var(--bg)', border:'1px solid var(--border)', borderRadius:6, color:'var(--text)', fontFamily:'var(--font-body)', fontSize:12 }} />
                      </div>
                    </div>
                    {day.exercises.map((ex, ei) => (
                      <div key={ei} style={{ display:'grid', gridTemplateColumns:'2fr 1fr 1fr', gap:8, marginBottom:6 }}>
                        <input placeholder="Exercise name" value={ex.name} onChange={e => { const d=[...planForm.days]; d[di].exercises[ei]={...d[di].exercises[ei],name:e.target.value}; setPlanForm(f=>({...f,days:d})); }}
                          style={{ padding:'7px 10px', background:'var(--bg)', border:'1px solid var(--border)', borderRadius:6, color:'var(--text)', fontFamily:'var(--font-body)', fontSize:12 }} />
                        <input placeholder="Sets" type="number" value={ex.sets} onChange={e => { const d=[...planForm.days]; d[di].exercises[ei]={...d[di].exercises[ei],sets:+e.target.value}; setPlanForm(f=>({...f,days:d})); }}
                          style={{ padding:'7px 10px', background:'var(--bg)', border:'1px solid var(--border)', borderRadius:6, color:'var(--text)', fontFamily:'var(--font-body)', fontSize:12 }} />
                        <input placeholder="Reps" value={ex.reps} onChange={e => { const d=[...planForm.days]; d[di].exercises[ei]={...d[di].exercises[ei],reps:e.target.value}; setPlanForm(f=>({...f,days:d})); }}
                          style={{ padding:'7px 10px', background:'var(--bg)', border:'1px solid var(--border)', borderRadius:6, color:'var(--text)', fontFamily:'var(--font-body)', fontSize:12 }} />
                      </div>
                    ))}
                    <button type="button" onClick={() => addExercise(di)} style={{ fontSize:11, color:'var(--accent3)', background:'none', border:'none', cursor:'pointer', fontFamily:'var(--font-mono)', padding:'4px 0' }}>+ Add Exercise</button>
                  </div>
                ))}

                <button type="button" onClick={addDay} style={{ width:'100%', padding:'10px', background:'rgba(92,240,212,0.08)', border:'1px dashed rgba(92,240,212,0.3)', borderRadius:8, color:'var(--accent3)', cursor:'pointer', fontFamily:'var(--font-mono)', fontSize:12, marginBottom:20 }}>
                  + Add Training Day
                </button>

                <div style={{ display:'flex', gap:12, justifyContent:'flex-end' }}>
                  <Btn variant="ghost" onClick={() => setShowPlan(false)}>Cancel</Btn>
                  <Btn type="submit">Save Plan</Btn>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
