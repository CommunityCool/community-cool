// Swipe down to close any bottom sheet (owner, Dec 2026): the standard iPhone gesture.
// One handler for every sheet, installed once in App. Drag the gray handle or the top of a sheet downward:
// the sheet follows your finger, closes past about 1/3 of its height or on a quick flick, and snaps back
// otherwise. A drag that starts in scrollable content only closes the sheet when that content is already at
// its top (otherwise it just scrolls). Closing works like tapping outside: it "taps" the dim area around the
// sheet, so each sheet's own close rules still apply. Sheets with no dim area (the Map's place card) get a
// "sheetclose" event instead. Nothing else about the sheets changes.

const SHEETS = '.sheet, .place-sheet'
const TOP_ZONE = 44 // px from the top of the sheet (the handle area) that always drags
const FLICK = 0.6 // px per ms downward at release

type Drag = {
  sheet: HTMLElement
  fromTop: boolean
  scroller: HTMLElement | null
  y0: number
  dy: number
  dragging: boolean
  lastY: number
  lastT: number
  v: number
}

// The nearest element between the touch and the sheet (sheet included) that can scroll vertically.
function scrollerOf(target: HTMLElement, sheet: HTMLElement): HTMLElement | null {
  for (let el: HTMLElement | null = target; el; el = el.parentElement) {
    const oy = getComputedStyle(el).overflowY
    if ((oy === 'auto' || oy === 'scroll') && el.scrollHeight > el.clientHeight + 1) return el
    if (el === sheet) break
  }
  return null
}

function settle(sheet: HTMLElement, close: boolean) {
  const h = sheet.offsetHeight
  sheet.style.transition = close ? 'transform 0.18s ease-in' : 'transform 0.2s ease-out'
  sheet.style.transform = close ? `translateY(${h}px)` : 'translateY(0px)'
  window.setTimeout(() => {
    if (close) {
      const overlay = sheet.closest<HTMLElement>('.overlay')
      if (overlay) overlay.click() // same as tapping outside the sheet
      else sheet.dispatchEvent(new CustomEvent('sheetclose', { bubbles: true }))
    }
    // still here (e.g. a sheet that can't be closed right now): put it back
    window.setTimeout(() => {
      if (!sheet.isConnected) return
      if (close) {
        sheet.style.transition = 'transform 0.2s ease-out'
        sheet.style.transform = 'translateY(0px)'
      }
      window.setTimeout(() => { sheet.style.transition = ''; sheet.style.transform = '' }, 220)
    }, close ? 60 : 200)
  }, close ? 180 : 0)
}

export function installSheetDrag(doc: Document = document) {
  let d: Drag | null = null

  const start = (target: EventTarget | null, y: number, mouse: boolean) => {
    const t = target as HTMLElement | null
    const sheet = t?.closest<HTMLElement>(SHEETS)
    if (!t || !sheet || t.closest('input, textarea, select, .leaflet-container')) return
    const fromTop = !!t.closest('.grabber') || y - sheet.getBoundingClientRect().top < TOP_ZONE
    if (mouse && !fromTop) return // with a mouse, only the handle area drags (so text can still be selected)
    d = { sheet, fromTop, scroller: scrollerOf(t, sheet), y0: y, dy: 0, dragging: false, lastY: y, lastT: performance.now(), v: 0 }
  }

  const move = (y: number, ev: Event) => {
    if (!d) return
    const dy = y - d.y0
    if (!d.dragging) {
      if (dy === 0) return
      // upward, or the content can still scroll up: leave it to normal scrolling
      if (dy < 0 || (!d.fromTop && d.scroller && d.scroller.scrollTop > 0)) { d = null; return }
      d.dragging = true
      d.sheet.style.transition = 'none'
    }
    if (ev.cancelable) ev.preventDefault()
    const now = performance.now()
    if (now > d.lastT) d.v = (y - d.lastY) / (now - d.lastT)
    d.lastY = y
    d.lastT = now
    d.dy = Math.max(0, dy)
    d.sheet.style.transform = `translateY(${d.dy}px)`
  }

  const end = () => {
    if (!d) return
    const { sheet, dragging, dy, v } = d
    d = null
    if (!dragging) return
    settle(sheet, dy > sheet.offsetHeight / 3 || (v > FLICK && dy > 16))
  }

  const ts = (e: TouchEvent) => start(e.target, e.touches[0].clientY, false)
  const tm = (e: TouchEvent) => move(e.touches[0].clientY, e)
  const md = (e: MouseEvent) => e.button === 0 && start(e.target, e.clientY, true)
  const mm = (e: MouseEvent) => d && move(e.clientY, e)
  doc.addEventListener('touchstart', ts, { passive: true })
  doc.addEventListener('touchmove', tm, { passive: false })
  doc.addEventListener('touchend', end)
  doc.addEventListener('touchcancel', end)
  doc.addEventListener('mousedown', md)
  doc.addEventListener('mousemove', mm)
  doc.addEventListener('mouseup', end)
  return () => {
    doc.removeEventListener('touchstart', ts)
    doc.removeEventListener('touchmove', tm)
    doc.removeEventListener('touchend', end)
    doc.removeEventListener('touchcancel', end)
    doc.removeEventListener('mousedown', md)
    doc.removeEventListener('mousemove', mm)
    doc.removeEventListener('mouseup', end)
  }
}
