import { TIMER, endedTimer } from '../../../../../core/src/edsTimer.mjs'

/**
 * The canvas's "Ended" view of an email's timers: each as it is once its date has passed, on zero, as its image, or gone.
 * Display only, as the images blocked preview is (imagesBlocked.js): a stylesheet in the frame's own document, so the
 * email's elements, its HTML and its saved document never change.
 */

const STYLE = 'data-eds-timers-ended'
const quoted = value => `"${String(value).replace(/["\\\u0000-\u001f]/g, c => `\\${c.charCodeAt(0).toString(16)} `)}"`

/** The rules that show the timers with these addresses as they are when they end. */
export const endedTimerCSS = sources => [...new Set(sources)].map(src => {
  const ended = endedTimer(src)
  return ended ? `img.${TIMER.img}[src=${quoted(src)}] { ${ended.hidden ? 'display: none' : `content: url(${quoted(ended.src)})`} !important; }` : ''
}).filter(Boolean).join('\n')

const stood = new WeakSet()
/** Whether this frame's timers have been shown as ended since this was last asked: their own pictures stood still meanwhile. */
export const timersStoodStill = doc => stood.delete(doc)

/** Show a frame's timers as ended, and those added or changed later. Returns stop(). */
export function showTimersEnded(doc) {
  if (!doc?.documentElement || !doc.body) return () => {}
  stood.add(doc)
  const style = doc.createElement('style')
  style.setAttribute(STYLE, '')
  const paint = () => {
    const css = endedTimerCSS([...doc.querySelectorAll(`img.${TIMER.img}`)].map(img => img.getAttribute('src') || ''))
    if (style.textContent !== css) style.textContent = css
    if (!style.parentNode) (doc.head || doc.documentElement).appendChild(style)
  }
  const changes = typeof MutationObserver === 'function' ? new MutationObserver(paint) : null
  changes?.observe(doc.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['src'] })
  paint()
  return () => { changes?.disconnect(); style.remove() }
}
