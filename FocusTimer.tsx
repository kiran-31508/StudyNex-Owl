import { useEffect, useState } from 'react'

const KEY = 'studynex-focus-end'

export default function FocusTimer() {
  const [end, setEnd] = useState(() => Number(localStorage.getItem(KEY)) || 0)
  const [now, setNow] = useState(Date.now())
  const [mins, setMins] = useState(25)
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 500)
    return () => window.clearInterval(id)
  }, [])
  const left = end ? Math.max(0, Math.ceil((end - now) / 1000)) : mins * 60
  const start = (value: number) => { localStorage.setItem(KEY, String(value)); setNow(Date.now()); setEnd(value) }
  return <section className="panel focus-timer">
    <div><h2>Focus timer</h2><p>{end && !left ? 'Session complete. Take a short break.' : 'Pick a length and start studying.'}</p></div>
    <strong>{String(Math.floor(left / 60)).padStart(2, '0')}:{String(left % 60).padStart(2, '0')}</strong>
    <div className="timer-actions">
      {!end && [15, 25, 50].map(m => <button key={m} className={m === mins ? 'on' : ''} onClick={() => setMins(m)}>{m} min</button>)}
      <button className="btn-primary" onClick={() => start(end ? 0 : Date.now() + mins * 60000)}>{end ? 'Reset' : 'Start'}</button>
    </div>
  </section>
}
