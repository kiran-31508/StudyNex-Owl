import { Suspense, lazy } from 'react'
import { usePerfTier } from '../lib/perf'
import Owl, { type OwlState } from './Owl'

const Scene = lazy(() => import('./Scene'))

export default function SceneLazy({ state = 'idle', login, prop, accent }: { state?: OwlState; login?: boolean; prop?: string; accent?: string }) {
  const tier = usePerfTier()
  const flat = <div className="scene-wrap"><Owl state={state} /></div>
  if (tier === 'low') return flat
  return <Suspense fallback={flat}><Scene detailed={tier === 'high'} state={state} login={login} prop={prop} accent={accent} /></Suspense>
}
