import { TIMER, readTimerAddress } from '../../../../../core/src/edsTimer.mjs'
import { timersStoodStill } from './timersEnded.js'

/**
 * Keeps the canvas's timers counting. A timer's picture counts for a minute and stops, which is all an inbox shows; on a
 * canvas left open it would look stuck, each timer at a second of its own. Here every timer is asked for again as each
 * minute starts, so all of them, in every frame, show the same time. Display only: the email's HTML never changes.
 *
 * They're also asked for again when an edit draws one again, when the tab is back, and after the Ended view: a browser
 * given an address it has already loaded plays that picture from its start, behind by however long ago that was. A new
 * picture loads out of sight and takes its place once it's here, so a timer never blinks while one comes, or if none does.
 */

const MINUTE = 60000
const plain = src => String(src || '').replace(/\?at=[\d.]+$/, '')
let frames = 0

/** Keep a frame's timers counting, and those added or drawn again later. Returns stop(), which puts their addresses back. */
export function keepTimersCounting(doc, { now = Date.now, later = setTimeout, cancel = clearTimeout } = {}) {
  if (!doc?.documentElement || !doc.body) return () => {}
  const address = img => img.getAttribute('src'), second = () => Math.floor(now() / 1000)
  const timers = () => [...doc.querySelectorAll(`img.${TIMER.img}`)].filter(img => readTimerAddress(plain(address(img))))
  const set = (img, src) => { if (address(img) !== src) img.setAttribute('src', src) }
  // Each frame's addresses are its own: a browser shares what it has loaded between frames, and keeps one for each address.
  const frame = ++frames
  // The timers still showing what they loaded with, at the right time; when each address was last asked for; and the
  // picture that came, kept as long as its timer is here.
  const loaded = new WeakMap(timers().map(img => [img, address(img)])), asked = new Map(timers().map(img => [address(img), 0])), here = new Map()
  let waiting = null, stopped = false
  const show = img => { const came = here.get(plain(address(img))); if (came) { loaded.delete(img); set(img, address(came.picture)) } }
  const ask = () => {
    if (doc.hidden) return
    const at = second(), sources = new Set(timers().map(img => plain(address(img))))
    for (const src of here.keys()) if (!sources.has(src)) here.delete(src)
    for (const src of sources) {
      if (asked.get(src) === at) continue
      asked.set(src, at)
      const picture = doc.createElement('img')
      picture.addEventListener('load', () => {
        if (stopped || here.get(src)?.at > at) return
        here.set(src, { at, picture })
        // Every timer with this picture, as showing it in one plays it from its start in all.
        timers().filter(img => plain(address(img)) === src).forEach(show)
      })
      picture.setAttribute('src', `${src}?at=${at}.${frame}`)
    }
  }
  const drawnAgain = () => {
    let again = false
    for (const img of timers()) {
      const src = address(img)
      if (src !== plain(src) || loaded.get(img) === src) continue
      // One this frame has never shown, its color just changed, is loading now and needs no asking.
      if (!asked.has(src)) { asked.set(src, second()); loaded.set(img, src); continue }
      show(img) // the last picture, until the new one is here
      again = true
    }
    if (again) ask()
  }
  const wait = () => { waiting = later(() => { ask(); wait() }, MINUTE - now() % MINUTE) }
  const changes = typeof MutationObserver === 'function' ? new MutationObserver(drawnAgain) : null
  changes?.observe(doc.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['src'] })
  doc.addEventListener('visibilitychange', ask)
  wait()
  if (timersStoodStill(doc)) ask()
  return () => {
    stopped = true
    cancel(waiting)
    changes?.disconnect()
    doc.removeEventListener('visibilitychange', ask)
    for (const img of timers()) set(img, plain(address(img)))
  }
}
