import { useState, type FormEvent, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, CheckCircle2, ChevronRight, GraduationCap, Menu, X, LogOut, LogIn, BookOpen, FileText, CalendarDays, ClipboardList, BarChart3, BookMarked, LayoutDashboard, Settings, Target } from 'lucide-react'
import Atmosphere from './components/Atmosphere'
import SceneLazy from './components/SceneLazy'
import Owl from './components/Owl'
import FocusTimer from './components/FocusTimer'
import { TiltCard } from './components/motion-primitives'
import { Deadlines, Gpa, Notes, Progress, Timetable, today, useStored, type Cls, type Due } from './components/Student'
import { supabase } from './lib/supabase'

const pages = [
  ['Overview', LayoutDashboard, '#38bdf8', 'books'], ['Courses', BookOpen, '#2dd4bf', 'books'], ['Notes', FileText, '#fbbf24', 'quill'],
  ['Assignments', ClipboardList, '#4ade80', 'tick'], ['Timetable', CalendarDays, '#fb7185', 'calendar'], ['Flashcards', BookMarked, '#f472b6', 'card'],
  ['GPA', Target, '#c4b5fd', 'chart'], ['Progress', BarChart3, '#22d3ee', 'chart'], ['Settings', Settings, '#a5b4cf', 'gear'],
] as const
type Page = typeof pages[number][0]

export default function App() {
  const [page, setPage] = useState<Page>('Overview')
  const [user, setUser] = useState<string | null>(null)
  const [authOpen, setAuthOpen] = useState(false)
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login')
  const [mobileNav, setMobileNav] = useState(false)
  const [toast, setToast] = useState('')
  const [flash, setFlash] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [authEmail, setAuthEmail] = useState('')
  const [authPassword, setAuthPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [cheer, setCheer] = useState(false)
  const [dues, setDues] = useStored<Due[]>('sn-dues', [])
  const [classes, setClasses] = useStored<Cls[]>('sn-classes', [])
  const guest = !user
  const [, , accent, prop] = pages.find(p => p[0] === page)!
  const notify = (msg: string) => { setToast(msg); window.setTimeout(() => setToast(''), 2600) }
  const celebrate = () => { setCheer(true); window.setTimeout(() => setCheer(false), 1500) }
  const authenticate = async (e: FormEvent) => {
    e.preventDefault(); setBusy(true)
    try {
      if (!supabase) { notify('Add your Supabase keys to enable real authentication.'); setBusy(false); return }
      const result = authMode === 'signup'
        ? await supabase.auth.signUp({ email: authEmail, password: authPassword })
        : await supabase.auth.signInWithPassword({ email: authEmail, password: authPassword })
      if (result.error) throw result.error
      setUser(authEmail); setAuthOpen(false); notify(authMode === 'signup' ? 'Account created. Welcome to STUDYNEX!' : 'Welcome back!')
    } catch (err) { notify(err instanceof Error ? err.message : 'Authentication failed') }
    setBusy(false)
  }
  const signOut = async () => { await supabase?.auth.signOut(); setUser(null); notify('Signed out') }
  const todays = classes.filter(c => c.day === today())

  return <div className="app-shell" style={{ ['--accent' as string]: accent }}>
    <Atmosphere />
    {mobileNav && <div className="mobile-backdrop" onClick={() => setMobileNav(false)} />}
    <aside className={`sidebar ${mobileNav ? 'mobile-open' : ''}`}>
      <div className="brand-row"><div className="brand-mark"><GraduationCap size={21}/></div><div className="brand-name">STUDYNEX</div><button className="icon-btn mobile-close" onClick={() => setMobileNav(false)}><X size={18}/></button></div>
      <nav className="nav-list"><div className="nav-group">{pages.map(([name, Icon]) => <button key={name} className={`nav-item ${page === name ? 'active' : ''}`} onClick={() => { setPage(name); setMobileNav(false) }}>
        <Icon size={17}/><span>{name}</span>{page === name && <motion.span layoutId="nav-owl" className="nav-owl"><Owl/></motion.span>}</button>)}</div></nav>
      <button className="nav-item" onClick={() => user ? signOut() : setAuthOpen(true)}>{user ? <LogOut size={17}/> : <LogIn size={17}/>}{user ? 'Sign out' : 'Sign in'}</button>
    </aside>
    <main className="main-area">
      <header className="topbar"><div className="topbar-left"><button className="icon-btn menu-toggle" onClick={() => setMobileNav(true)}><Menu size={20}/></button><div className="breadcrumb">Workspace <ChevronRight size={14}/> <strong>{page}</strong></div></div></header>
      <div className="content-area"><motion.div key={page} initial={{ opacity: 0, rotateX: -8, y: 24 }} animate={{ opacity: 1, rotateX: 0, y: 0 }} transition={{ duration: 0.45 }} style={{ transformPerspective: 1200 }}>
        <section className="hero"><div><h1>{page === 'Overview' ? 'Ready to study?' : page}</h1><p>{new Date().toDateString()}</p></div>
          <div className="hero-owl"><SceneLazy state={cheer ? 'success' : 'idle'} prop={prop} accent={accent}/></div></section>
        {page === 'Overview' && <><FocusTimer/><Deadlines items={dues} set={setDues} onDone={celebrate} short/>
          <section className="panel tool"><h2>Today’s classes</h2>{todays.length ? todays.map(c => <p key={c.id}>{c.time} {c.subject}</p>) : <p>No classes added for today.</p>}</section></>}
        {page === 'Courses' && <Courses onOpen={() => notify('Course detail preview opened')}/>}
        {page === 'Notes' && <Notes/>}
        {page === 'Assignments' && <Deadlines items={dues} set={setDues} onDone={celebrate}/>}
        {page === 'Timetable' && <Timetable items={classes} set={setClasses}/>}
        {page === 'Flashcards' && <Flashcards index={flash} setIndex={setFlash} flipped={flipped} setFlipped={setFlipped}/>}
        {page === 'GPA' && <Gpa/>}
        {page === 'Progress' && <Progress classes={classes} dues={dues}/>}
        {page === 'Settings' && <SettingsPage user={user} guest={guest} onAuth={() => setAuthOpen(true)} onSignOut={signOut}/>}
      </motion.div></div>
    </main>
    <AnimatePresence>{authOpen && <AuthModal mode={authMode} setMode={setAuthMode} close={() => setAuthOpen(false)} email={authEmail} setEmail={setAuthEmail} password={authPassword} setPassword={setAuthPassword} submit={authenticate} busy={busy}/>}</AnimatePresence>
    {toast && <div className="toast"><CheckCircle2 size={17}/>{toast}</div>}
  </div>
}

function PageTitle({ eyebrow, title, desc, action }: { eyebrow: string; title: string; desc: string; action?: ReactNode }) {
  return <div className="page-title-row"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{desc}</p></div>{action}</div>
}
function Courses({ onOpen }: { onOpen: () => void }) { const courses = [{title:'Data Structures', code:'CS201', progress:68, lessons:'8 of 12 lessons', color:'lavender', initials:'DS'}, {title:'Computer Organization', code:'CS204', progress:42, lessons:'5 of 12 lessons', color:'mint', initials:'CO'}, {title:'Database Management', code:'CS206', progress:81, lessons:'10 of 12 lessons', color:'peach', initials:'DB'}, {title:'Discrete Mathematics', code:'MA202', progress:29, lessons:'3 of 12 lessons', color:'blue', initials:'DM'}]; return <><PageTitle eyebrow="YOUR LEARNING LIBRARY" title="Courses" desc="Keep your learning organised, one chapter at a time." action={<button className="btn-primary" onClick={onOpen}><Plus size={16}/> Add course</button>}/><motion.div className="course-grid" variants={staggerParent} initial="hidden" animate="show">{courses.map((c,i)=><TiltCard className="course-card panel" key={c.code} variants={riseChild} whileHover={{ y: -6 }}><div className={`course-art ${c.color}`}><div className="course-art-shape">{c.initials}</div><span>{c.code}</span></div><div className="course-card-body"><div className="course-card-meta"><span>COURSE {String(i+1).padStart(2,'0')}</span><span className="course-status">In progress</span></div><h3>{c.title}</h3><p>{c.lessons}</p><div className="course-progress-line"><motion.i initial={{ width: 0 }} animate={{ width: `${c.progress}%` }} transition={{ duration: 1, ease: 'easeOut', delay: 0.3 }}/></div><div className="course-card-bottom"><strong>{c.progress}% completed</strong><motion.button className="circle-arrow" whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} onClick={onOpen}><ArrowRight size={15}/></motion.button></div></div></TiltCard>)}</motion.div></> }
function Flashcards({ index, setIndex, flipped, setFlipped }: { index:number;setIndex:(v:number)=>void;flipped:boolean;setFlipped:(v:boolean)=>void }) { const cards=[['What is a binary tree?','A tree data structure where each node has at most two children.'],['What is the root node?','The topmost node of a tree. It has no parent.'],['What is a leaf node?','A node that has no children.']]; const next=()=>{setIndex((index+1)%cards.length);setFlipped(false)}; const prev=()=>{setIndex((index+cards.length-1)%cards.length);setFlipped(false)}; return <><PageTitle eyebrow="ACTIVE RECALL" title="Flashcards" desc="Practice remembering, not just rereading."/><div className="flashcard-stage"><div className="flashcard-count">CARD {index+1} OF {cards.length}</div><div className="flashcard-stack"><div className="stack-card stack-behind"/><div className="stack-card stack-middle"/></div><motion.button className="flashcard" onClick={()=>setFlipped(!flipped)} drag="x" dragConstraints={{ left: 0, right: 0 }} dragElastic={0.55} onDragEnd={(e, info) => { if (info.offset.x < -60) next(); else if (info.offset.x > 60) prev() }} animate={{ rotateY: flipped ? 180 : 0, x: 0 }} transition={{ duration: 0.5 }} whileDrag={{ cursor: 'grabbing' }}><div className="flashcard-face front"><span>{flipped?'ANSWER':'QUESTION'}</span><strong>{cards[index][flipped?1:0]}</strong><small>Tap to {flipped?'see question':'reveal answer'} · swipe to change card</small></div><div className="flashcard-face back"><span>ANSWER</span><strong>{cards[index][1]}</strong><small>Tap to flip back</small></div></motion.button><div className="flash-progress">{cards.map((_, i) => <button key={i} className={i === index ? 'on' : ''} aria-label={`Go to card ${i + 1}`} onClick={() => { setIndex(i); setFlipped(false) }}/>)}</div><div className="flash-controls"><button className="btn-secondary" onClick={prev}>Previous</button><button className="btn-primary" onClick={next}>Next card <ArrowRight size={15}/></button></div><div className="flash-hint">A small daily review beats a last-minute cram session.</div></div></> }
function SettingsPage({ user, guest, onAuth, onSignOut }: {user:string|null;guest:boolean;onAuth:()=>void;onSignOut:()=>void}) { return <><PageTitle eyebrow="MAKE IT YOURS" title="Settings" desc="Manage your account and make STUDYNEX feel like your space."/><motion.div className="panel settings-card" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}><div className="settings-profile"><motion.div className="large-avatar" whileHover={{ scale: 1.06, rotate: 3 }}>{user?user[0].toUpperCase():'G'}</motion.div><div><strong>{user||'Guest student'}</strong><span>{guest?'Guest preview account':'STUDYNEX free account'}</span></div><button className="btn-secondary" onClick={guest?onAuth:onSignOut}>{guest?'Sign in':'Sign out'}</button></div><div className="settings-option"><div><strong>Appearance</strong><span>Dark theme · Calm contrast</span></div><span className="setting-value">Dark <ChevronDown size={14}/></span></div><div className="settings-option"><div><strong>Notifications</strong><span>Study reminders and important updates</span></div><span className="toggle on"><motion.i layout transition={{ type: 'spring', stiffness: 500, damping: 30 }}/></span></div><div className="settings-option"><div><strong>Privacy</strong><span>Your notes and study activity belong to you.</span></div><ChevronRight size={17}/></div></motion.div></> }
function AuthModal({ mode,setMode,close,email,setEmail,password,setPassword,submit,busy }: {mode:'login'|'signup';setMode:(v:'login'|'signup')=>void;close:()=>void;email:string;setEmail:(v:string)=>void;password:string;setPassword:(v:string)=>void;submit:(e:FormEvent)=>void;busy:boolean}) { const [secret,setSecret]=useState(false); return <motion.div className="modal-backdrop" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} ><div className="auth-stage"><div className="auth-owl"><SceneLazy login state={busy?'thinking':secret?'hiding':'idle'}/></div><motion.div className="auth-modal" initial={{opacity:0,rotateY:-22,x:40}} animate={{opacity:1,rotateY:0,x:0}} exit={{opacity:0,y:14,scale:.98}} transition={{ type: 'spring', stiffness: 320, damping: 28 }}><button className="modal-close icon-btn" onClick={close}><X size={18}/></button><motion.div className="auth-brand" initial={{ y: -8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.1 }}><div className="brand-mark"><GraduationCap size={20}/></div><span>STUDYNEX</span></motion.div><div className="auth-eyebrow">YOUR STUDY SPACE</div><h2>{mode==='signup'?'Make room to grow.':'Welcome back.'}</h2><p>{mode==='signup'?'Create an account to keep your learning in one place.':'Sign in to pick up where you left off.'}</p><form onSubmit={submit}><label>Email address</label><input type="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com"/><label>Password</label><input type="password" onFocus={()=>setSecret(true)} onBlur={()=>setSecret(false)} minLength={6} required value={password} onChange={e=>setPassword(e.target.value)} placeholder="At least 6 characters"/><button className="btn-primary auth-submit" disabled={busy}>{busy?'Please wait...':mode==='signup'?'Create free account':'Sign in'} <ArrowRight size={16}/></button></form><div className="auth-switch">{mode==='signup'?'Already have an account?':'New to STUDYNEX?'} <button onClick={()=>setMode(mode==='signup'?'login':'signup')}>{mode==='signup'?'Sign in':'Create an account'}</button></div><div className="auth-foot">Your account is private. Your progress stays yours.</div></motion.div></div></motion.div> }
