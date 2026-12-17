import { useEffect, useRef } from 'react'

// A full page that isn't in the address (e.g. Points history) still becomes one step in the browser history,
// so the phone's own back swipe (from the left edge) closes it, the same as tapping ←.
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
    if (dropping !== undefined) { clearTimeout(dropping); dropping = undefined } // reuse the step
    else history.pushState({ ccPage: true }, '')
    const onPop = () => { closing.current = true; latest.current() }
    window.addEventListener('popstate', onPop)
    return () => {
      window.removeEventListener('popstate', onPop)
      if (!closing.current && history.state?.ccPage) dropping = setTimeout(() => { dropping = undefined; history.back() }, 0)
    }
  }, [])
  return () => history.back()
}
