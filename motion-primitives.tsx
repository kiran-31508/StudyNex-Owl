import { useEffect, useMemo, useRef, type ReactNode } from 'react'
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform, type Variants } from 'framer-motion'

export const staggerParent: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07, delayChildren: 0.05 } },
}

export const riseChild: Variants = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] } },
}

export const popChild: Variants = {
  hidden: { opacity: 0, scale: 0.92 },
  show: { opacity: 1, scale: 1, transition: { duration: 0.28, ease: 'easeOut' } },
}

type TiltCardProps = {
  children: ReactNode
  className?: string
  variants?: Variants
  whileHover?: { y?: number }
  max?: number
}

export function TiltCard({ children, className, variants, whileHover, max = 6 }: TiltCardProps) {
  const reduce = useReducedMotion()
  const enabled = useMemo(
    () => !reduce && typeof window !== 'undefined' && !window.matchMedia('(pointer: coarse)').matches,
    [reduce],
  )
  const ref = useRef<HTMLDivElement>(null)
  const rX = useMotionValue(0)
  const rY = useMotionValue(0)
  const rotateX = useSpring(rX, { stiffness: 200, damping: 20 })
  const rotateY = useSpring(rY, { stiffness: 200, damping: 20 })

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!enabled || !ref.current) return
    const rect = ref.current.getBoundingClientRect()
    const px = (e.clientX - rect.left) / rect.width - 0.5
    const py = (e.clientY - rect.top) / rect.height - 0.5
    rY.set(px * max)
    rX.set(-py * max)
  }
  const reset = () => { rX.set(0); rY.set(0) }

  return (
    <motion.div
      ref={ref}
      className={className}
      variants={variants}
      whileHover={whileHover}
      style={{ rotateX, rotateY, transformPerspective: 900, transformStyle: 'preserve-3d', willChange: 'transform' }}
      onPointerMove={enabled ? onMove : undefined}
      onPointerLeave={enabled ? reset : undefined}
    >
      {children}
    </motion.div>
  )
}

export function MagneticButton({ children, className, onClick }: { children: ReactNode; className?: string; onClick?: () => void }) {
  const reduce = useReducedMotion()
  const enabled = useMemo(
    () => !reduce && typeof window !== 'undefined' && !window.matchMedia('(pointer: coarse)').matches,
    [reduce],
  )
  const mvx = useMotionValue(0)
  const mvy = useMotionValue(0)
  const x = useSpring(mvx, { stiffness: 260, damping: 18 })
  const y = useSpring(mvy, { stiffness: 260, damping: 18 })

  return (
    <motion.button
      type="button"
      className={className}
      onClick={onClick}
      style={{ x, y }}
      onPointerMove={enabled ? (e) => {
        const r = e.currentTarget.getBoundingClientRect()
        mvx.set(((e.clientX - r.left) / r.width - 0.5) * 10)
        mvy.set(((e.clientY - r.top) / r.height - 0.5) * 8)
      } : undefined}
      onPointerLeave={enabled ? () => { mvx.set(0); mvy.set(0) } : undefined}
    >
      {children}
    </motion.button>
  )
}

export function AnimatedNumber({ value }: { value: string }) {
  const reduce = useReducedMotion()
  const m = /^([^\d]*)([\d.,]+)(.*)$/.exec(value)
  const target = m ? parseFloat(m[2].replace(/,/g, '')) : null
  const decimals = m && m[2].includes('.') ? 1 : 0
  const mv = useMotionValue(0)
  const spring = useSpring(mv, { stiffness: 70, damping: 22 })
  const text = useTransform(spring, (v) => v.toFixed(decimals))
  useEffect(() => {
    if (!reduce && target != null) { mv.set(0); mv.set(target) }
  }, [reduce, target, mv])

  if (reduce || m == null || target == null || Number.isNaN(target)) return <>{value}</>
  return <>{m[1]}<motion.span>{text}</motion.span>{m[3]}</>
}

export function ProgressRing({ value, children }: { value: number; children?: ReactNode }) {
  const reduce = useReducedMotion()
  const size = 126
  const stroke = 10
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  return (
    <div className="ring-svg" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <defs>
          <linearGradient id="ring-grad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#a2a6e9" />
            <stop offset="100%" stopColor="#78c4c9" />
          </linearGradient>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,.07)" strokeWidth={stroke} />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="url(#ring-grad)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: reduce ? c * (1 - value / 100) : c }}
          animate={{ strokeDashoffset: c * (1 - value / 100) }}
          transition={{ duration: 1.2, ease: 'easeOut', delay: 0.2 }}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>
      <div className="ring-center">{children}</div>
    </div>
  )
}
