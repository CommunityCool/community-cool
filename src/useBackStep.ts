import { useEffect, useRef } from 'react'

// Back swipe (owner, Dec 2026; fixed Dec 18 2026): every full page with a ← (event page, Discover, Points history,
// the sponsor's All time graph, the host's edit page) is exactly ONE step in the browser history, so the phone's own
// swipe from the left edge closes it, the same as tapping ←. The ← always steps back (never adds a step), and a page
// closed another way removes its step, so from Home a right swipe has nothing left to go back to.
// Each step is numbered (history.state.ccDepth): when the phone goes back, every page above the new depth closes.
export const depthNow = (): number => (typeof history !== 'undefined' && history.state?.ccDepth) || 0
export function pushStep(extra: Record<string, unknown> = {}, url?: string) {
  const d = depthNow() + 1
  history.pushState({ ...extra, ccDepth: d }, '', url)
  return d
}

// Returns the function the ← button should call.
// The history step is dropped a moment after the page closes another way, so a quick unmount + mount
// (React's development double-run) keeps the same step instead of closing the page it just opened.
let dropping: ReturnType<typeof setTimeout> | undefined
export function useBackStep(onClose: () => void) {
  const closing = useRef(false)
  const latest = useRef(onClose)
  latest.current = onClose
  useEffect(() => {
    closing.current = false
    let mine: number
    if (dropping !== undefined) { clearTimeout(dropping); dropping = undefined; mine = depthNow() } // reuse the step
    else mine = pushStep()
    const onPop = () => { if (depthNow() < mine && !closing.current) { closing.current = true; latest.current() } }
    window.addEventListener('popstate', onPop)
    return () => {
      window.removeEventListener('popstate', onPop)
      if (!closing.current && depthNow() === mine) dropping = setTimeout(() => { dropping = undefined; history.back() }, 0)
    }
  }, [])
  return () => { if (depthNow() > 0) history.back(); else latest.current() }
}
