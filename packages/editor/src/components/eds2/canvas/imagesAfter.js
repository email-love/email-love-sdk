import { imageChangesIn } from '../../../../../core/src/edsImageChange.mjs'

/**
 * The canvas's "After" view of the images that change on a date: each as it is from that date on. Display only, as the
 * timers' Ended view is (timersEnded.js): a stylesheet in the frame's own document, so the email's elements, its HTML and
 * its saved document never change.
 */

const STYLE = 'data-eds-images-after'
const IMG_MARK = /#eds-img-(\d+)/
const quoted = value => `"${String(value).replace(/["\\\u0000-\u001f]/g, c => `\\${c.charCodeAt(0).toString(16)} `)}"`

/** What the After view shows: [{ block, path, src }], the images with a new one chosen. */
export const imagesAfterIn = blocks => imageChangesIn(blocks).filter(({ change }) => change.src).map(({ block, path, change }) => ({ block: String(block), path, src: change.src }))

/** The rules that show each of these pictures as it is after its date. fieldMap: what a frame's #eds-img-<n> marks stand for. */
export function imagesAfterCSS(images, after, fieldMap) {
  const rules = images.map(img => {
    // The live editor's pictures say which field they are; a preview frame's are marked in their address (imagesBlocked.js).
    const { edsBlock: block, edsPath: path } = img.dataset || {}, src = img.getAttribute('src') || ''
    const place = block && path ? { block, path } : fieldMap?.[Number(IMG_MARK.exec(src)?.[1])]
    const found = place && after.find(item => item.block === String(place.block) && item.path === place.path)
    return found ? `img${block && path ? `[data-eds-block=${quoted(block)}][data-eds-path=${quoted(path)}]` : `[src=${quoted(src)}]`} { content: url(${quoted(found.src)}) !important; }` : ''
  })
  return [...new Set(rules.filter(Boolean))].join('\n')
}

/** Show a frame's images as they are after their dates, and those drawn again later. fieldMap(): the frame's, as it is now. Returns stop(). */
export function showImagesAfter(doc, after, fieldMap = () => null) {
  if (!doc?.documentElement || !doc.body) return () => {}
  const style = doc.createElement('style')
  style.setAttribute(STYLE, '')
  const paint = () => {
    const css = imagesAfterCSS([...doc.querySelectorAll('img')], after, fieldMap())
    if (style.textContent !== css) style.textContent = css
    if (!style.parentNode) (doc.head || doc.documentElement).appendChild(style)
  }
  const changes = typeof MutationObserver === 'function' ? new MutationObserver(paint) : null
  changes?.observe(doc.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['src', 'data-eds-path', 'data-eds-block'] })
  paint()
  return () => { changes?.disconnect(); style.remove() }
}
