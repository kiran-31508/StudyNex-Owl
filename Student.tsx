import { useEffect, useState, type ReactNode } from 'react'

export function useStored<T>(key: string, initial: T) {
  const [v, set] = useState<T>(() => { try { return JSON.parse(localStorage.getItem(key) ?? '') as T } catch { return initial } })
  useEffect(() => { localStorage.setItem(key, JSON.stringify(v)) }, [key, v])
  return [v, set] as const
}
export type Due = { id: number; title: string; subject: string; date: string; done: boolean }
export type Cls = { id: number; subject: string; day: string; time: string; attended: number; total: number }
type Note = { id: number; title: string; body: string }
type Grade = { id: number; subject: string; point: string; credits: string }
type Set_<T> = (f: (v: T[]) => T[]) => void

const Card = ({ title, children }: { title: string; children: ReactNode }) => <section className="panel tool"><h2>{title}</h2>{children}</section>
const daysLeft = (d: string) => Math.round((new Date(d + 'T00:00').getTime() - new Date().setHours(0, 0, 0, 0)) / 86400000)
const label = (n: number) => n < 0 ? `${-n} days overdue` : n === 0 ? 'Due today' : `${n} days left`
export const today = () => new Date().toLocaleDateString('en-US', { weekday: 'long' })
export const pct = (c: Cls) => c.total ? Math.round(c.attended / c.total * 100) : 0

export function Deadlines({ items, set, onDone, short }: { items: Due[]; set: Set_<Due>; onDone?: () => void; short?: boolean }) {
  const [f, setF] = useState({ title: '', subject: '', date: '' })
  const sorted = [...items].sort((a, b) => Number(a.done) - Number(b.done) || a.date.localeCompare(b.date))
  const list = short ? sorted.filter(i => !i.done).slice(0, 4) : sorted
  return <Card title={short ? 'Due soonest' : 'Deadlines'}>
    {!short && <form onSubmit={e => { e.preventDefault(); set(v => [...v, { ...f, id: Date.now(), done: false }]); setF({ title: '', subject: '', date: '' }) }}>
      <input required placeholder="Assignment" value={f.title} onChange={e => setF({ ...f, title: e.target.value })} />
      <input placeholder="Subject" value={f.subject} onChange={e => setF({ ...f, subject: e.target.value })} />
      <input required type="date" value={f.date} onChange={e => setF({ ...f, date: e.target.value })} />
      <button className="btn-primary">Add</button>
    </form>}
    {!list.length && <p>No deadlines yet. Add one in Assignments.</p>}
    {list.map(i => <div className="row" key={i.id}>
      <input type="checkbox" checked={i.done} onChange={() => { set(v => v.map(x => x.id === i.id ? { ...x, done: !x.done } : x)); if (!i.done) onDone?.() }} />
      <span><b>{i.title}</b> {i.subject}</span>
      <em className={daysLeft(i.date) < 2 && !i.done ? 'late' : ''}>{i.done ? 'Done' : label(daysLeft(i.date))}</em>
      {!short && <button onClick={() => set(v => v.filter(x => x.id !== i.id))}>Delete</button>}
    </div>)}
  </Card>
}

export function Timetable({ items, set }: { items: Cls[]; set: Set_<Cls> }) {
  const [f, setF] = useState({ subject: '', day: 'Monday', time: '09:00' })
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
  const mark = (id: number, came: number) => set(v => v.map(c => c.id === id ? { ...c, attended: c.attended + came, total: c.total + 1 } : c))
  return <Card title="Timetable and attendance">
    <form onSubmit={e => { e.preventDefault(); set(v => [...v, { ...f, id: Date.now(), attended: 0, total: 0 }]); setF({ ...f, subject: '' }) }}>
      <input required placeholder="Subject" value={f.subject} onChange={e => setF({ ...f, subject: e.target.value })} />
      <select value={f.day} onChange={e => setF({ ...f, day: e.target.value })}>{days.map(d => <option key={d}>{d}</option>)}</select>
      <input type="time" value={f.time} onChange={e => setF({ ...f, time: e.target.value })} />
      <button className="btn-primary">Add class</button>
    </form>
    {[...items].sort((a, b) => days.indexOf(a.day) - days.indexOf(b.day) || a.time.localeCompare(b.time)).map(c => <div className="row" key={c.id}>
      <span><b>{c.subject}</b> {c.day} {c.time}</span>
      <em className={c.total && pct(c) < 75 ? 'late' : ''}>{pct(c)}% ({c.attended}/{c.total}). {pct(c) >= 75 ? `Can miss ${Math.floor(c.attended / 0.75 - c.total)}` : `Attend next ${3 * c.total - 4 * c.attended}`}</em>
      <button onClick={() => mark(c.id, 1)}>Present</button><button onClick={() => mark(c.id, 0)}>Absent</button>
      <button onClick={() => set(v => v.filter(x => x.id !== c.id))}>Delete</button>
    </div>)}
  </Card>
}

export function Notes() {
  const [notes, set] = useStored<Note[]>('sn-notes', [])
  const [q, setQ] = useState('')
  const edit = (id: number, p: Partial<Note>) => set(v => v.map(n => n.id === id ? { ...n, ...p } : n))
  return <Card title="Notes">
    <form onSubmit={e => e.preventDefault()}><input placeholder="Search notes" value={q} onChange={e => setQ(e.target.value)} />
      <button className="btn-primary" onClick={() => { setQ(''); set(v => [{ id: Date.now(), title: '', body: '' }, ...v]) }}>New note</button></form>
    {notes.filter(n => (n.title + n.body).toLowerCase().includes(q.toLowerCase())).map(n => <div className="note" key={n.id}>
      <input placeholder="Title" value={n.title} onChange={e => edit(n.id, { title: e.target.value })} />
      <textarea placeholder="Write here" value={n.body} onChange={e => edit(n.id, { body: e.target.value })} />
      <button onClick={() => set(v => v.filter(x => x.id !== n.id))}>Delete</button>
    </div>)}
  </Card>
}

export function Gpa() {
  const [rows, set] = useStored<Grade[]>('sn-gpa', [{ id: 1, subject: '', point: '', credits: '' }])
  const valid = rows.filter(r => r.point !== '' && Number(r.credits) > 0)
  const credits = valid.reduce((s, r) => s + Number(r.credits), 0)
  const gpa = credits ? valid.reduce((s, r) => s + Number(r.point) * Number(r.credits), 0) / credits : 0
  return <Card title={`GPA: ${gpa.toFixed(2)}`}>
    {rows.map(r => <div className="row" key={r.id}>{(['subject', 'point', 'credits'] as const).map(k =>
      <input key={k} type={k === 'subject' ? 'text' : 'number'} min="0" step="any" placeholder={k === 'point' ? 'Grade point' : k} value={r[k]} onChange={e => set(v => v.map(x => x.id === r.id ? { ...x, [k]: e.target.value } : x))} />)}
      <button onClick={() => set(v => v.filter(x => x.id !== r.id))}>Delete</button></div>)}
    <button className="btn-primary" onClick={() => set(v => [...v, { id: Date.now(), subject: '', point: '', credits: '' }])}>Add subject</button>
  </Card>
}

export function Progress({ classes, dues }: { classes: Cls[]; dues: Due[] }) {
  return <Card title="Your progress"><p>{dues.filter(d => d.done).length} of {dues.length} assignments done</p>
    {classes.map(c => <div key={c.id}>{c.subject}: {pct(c)}%<div className="bar"><i style={{ width: `${pct(c)}%` }} /></div></div>)}
    {!classes.length && <p>Add classes to see attendance here.</p>}
  </Card>
}
