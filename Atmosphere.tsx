import { useEffect, useRef } from 'react'
import { usePerfTier } from '../lib/perf'

export default function Atmosphere() {
  const ref = useRef<HTMLDivElement>(null)
  const tier = usePerfTier()

  useEffect(() => {
    if (tier === 'low' || !ref.current) return
    const el = ref.current
    let raf = 0
    let tx = 0.5, ty = 0.5, cx = 0.5, cy = 0.5
    const onMove = (e: PointerEvent) => {
      tx = e.clientX / window.innerWidth
      ty = e.clientY / window.innerHeight
    }
    const loop = () => {
      cx += (tx - cx) * 0.04
      cy += (ty - cy) * 0.04
      el.style.setProperty('--px', cx.toFixed(4))
      el.style.setProperty('--py', cy.toFixed(4))
      raf = requestAnimationFrame(loop)
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    raf = requestAnimationFrame(loop)
    return () => { window.removeEventListener('pointermove', onMove); cancelAnimationFrame(raf) }
  }, [tier])

  return (
    <div ref={ref} className={`atmosphere tier-${tier}`} aria-hidden>
      <div className="atmo-layer atmo-one" />
      <div className="atmo-layer atmo-two" />
      {tier !== 'low' && <div className="atmo-grain" />}
    </div>
  )
}
