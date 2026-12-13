import { useEffect, useRef } from 'react'
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion'

export type OwlState = 'idle' | 'thinking' | 'success' | 'hiding'

const centre = { transformBox: 'fill-box', transformOrigin: 'center' } as const

export default function Owl({ state = 'idle' }: { state?: OwlState }) {
  const reduce = useReducedMotion()
  const ref = useRef<SVGSVGElement>(null)
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const eyeX = useSpring(x, { stiffness: 90, damping: 20 })
  const eyeY = useSpring(y, { stiffness: 90, damping: 20 })

  useEffect(() => {
    if (reduce || state !== 'idle') {
      x.set(0)
      y.set(state === 'thinking' ? -5 : 0)
      return
    }
    const move = (e: PointerEvent) => {
      const r = ref.current?.getBoundingClientRect()
      if (!r) return
      const clamp = (v: number) => Math.max(-1, Math.min(1, v))
      x.set(clamp((e.clientX - r.left - r.width / 2) / 300) * 6)
      y.set(clamp((e.clientY - r.top - r.height / 2) / 300) * 5)
    }
    window.addEventListener('pointermove', move, { passive: true })
    return () => window.removeEventListener('pointermove', move)
  }, [state, reduce, x, y])

  return (
    <motion.svg
      ref={ref} viewBox="0 0 200 220" width="100%" height="100%" aria-hidden
      initial={reduce ? false : { opacity: 0, x: 40, y: -20 }}
      animate={{ opacity: 1, x: 0, y: 0 }}
      transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
    >
      <ellipse cx="100" cy="204" rx="56" ry="7" fill="#9298e8" opacity=".18" />
      {state === 'success' && <motion.circle cx="100" cy="112" r="90" fill="#83cbd0"
        initial={{ opacity: 0 }} animate={{ opacity: [0, 0.22, 0] }} transition={{ duration: 1.4 }} />}
      <motion.g animate={reduce ? undefined : { y: [0, -6, 0] }} transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}>
        <motion.g animate={state === 'success' && !reduce ? { y: [0, 8, 0] } : { y: 0 }} transition={{ duration: 0.7 }}>
          <path d="M48 62 L52 24 L84 46 Q100 42 116 46 L148 24 L152 62 Q168 90 164 130 Q156 192 100 194 Q44 192 36 130 Q32 90 48 62Z" fill="#6f75c4" />
          <ellipse cx="100" cy="150" rx="40" ry="40" fill="#b9bdf0" />
          <path d="M84 140l8 6 8-6 8 6 8-6M90 158l10 7 10-7" fill="none" stroke="#8a90d8" strokeWidth="3" strokeLinecap="round" />
          {[72, 128].map(cx => <g key={cx}>
            <circle cx={cx} cy="90" r="28" fill="#e9ecf5" />
            <motion.g style={centre} animate={reduce ? undefined : { scaleY: [1, 1, 0.08, 1] }}
              transition={{ duration: 5, times: [0, 0.94, 0.97, 1], repeat: Infinity }}>
              <motion.g style={{ x: eyeX, y: eyeY }}>
                <circle cx={cx} cy="90" r="11" fill="#11182a" />
                <circle cx={cx + 4} cy="86" r="3" fill="#fff" />
              </motion.g>
            </motion.g>
            <circle cx={cx} cy="90" r="28" fill="none" stroke="#83cbd0" strokeWidth="2.5" />
          </g>)}
          <path d="M100 103 L91 111 L100 124 L109 111Z" fill="#e8b475" />
          {[1, -1].map(side => <g key={side} transform={side === 1 ? undefined : 'translate(200 0) scale(-1 1)'}>
            <motion.path d="M40 112 Q24 150 58 176 Q70 142 40 112Z" fill="#555ba6"
              style={{ transformBox: 'fill-box', transformOrigin: '30% 10%' }}
              initial={false}
              animate={state === 'hiding' ? { rotate: -125, x: 14, y: -8 } : { rotate: 0, x: 0, y: 0 }}
              transition={{ duration: reduce ? 0 : 0.5, ease: 'easeInOut' }} />
          </g>)}
          <path d="M80 192v8M88 193v8M112 193v8M120 192v8" stroke="#e8b475" strokeWidth="5" strokeLinecap="round" />
        </motion.g>
      </motion.g>
    </motion.svg>
  )
}
