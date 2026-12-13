import { useEffect, useState } from 'react'

export type PerfTier = 'high' | 'medium' | 'low'

let cached: PerfTier | null = null

function detect(): PerfTier {
  if (cached) return cached
  if (typeof window === 'undefined') return (cached = 'medium')
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } }
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const cores = navigator.hardwareConcurrency || 4
  const memory = nav.deviceMemory || 4
  if (nav.connection?.saveData || reduced || cores <= 2 || memory <= 2) cached = 'low'
  else if (window.matchMedia('(pointer: coarse)').matches) cached = 'medium'
  else cached = cores >= 8 && memory >= 8 ? 'high' : 'medium'
  return cached
}

export function usePerfTier(): PerfTier {
  const [tier, setTier] = useState<PerfTier>(detect)
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = () => { cached = null; setTier(detect()) }
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])
  return tier
}
