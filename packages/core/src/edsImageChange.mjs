/**
 * "Change on a date": a row's Image that becomes another image at a date and time, the same for everyone, and can link
 * somewhere else from then on.
 *
 * It's kept on the picture: image.change = { date, time, zone, src, href, host }, and there is none while the switch is off.
 * src: the new image. href: its link, or '' to keep the image's own. The picture and its link are all that change: the alt
 * text is written into the email, so one covers both pictures.
 *
 * An email can't change once it's sent, so an exported one asks this Builder for the picture each time it's opened
 * (backend/routes/timers.js), as a Timer block's does (edsTimer.mjs). Both addresses and the date are in the one the email
 * carries, signed as it leaves, so nothing is stored and a sent email keeps working whatever happens to its draft:
 *
 *   {host}/timer/i/{signature}/{payload}    the first picture until the date, and the new one from then on
 *   {host}/timer/go/{signature}/{payload}   its link, only where that changes too (the Timer's own)
 *
 * Until then (`p` in place of the signature) neither goes anywhere, so the editor and previews keep the plain picture.
 */

import { isSafeContentURL } from './edsContent.mjs'
import { TIMER_ZONES, createTimer, hasMergeTag, readTimerLink, timerEnd, timerHost, timerLinkPayload, webAddress } from './edsTimer.mjs'

const KEYS = ['date', 'time', 'zone', 'src', 'href', 'host']
const object = value => !!value && typeof value === 'object' && !Array.isArray(value)

/** Switched on: three days from now at 11:59 PM, as a new timer is, with its new image still to choose. */
export function createImageChange(options) {
  const { date, time, zone, host } = createTimer(options)
  return { date, time, zone, src: '', href: '', host }
}

/** A change checked and completed: { value, errors }. An image or a date still to choose is fine: the export asks for it. */
export function normalizeImageChange(raw) {
  const errors = []
  if (!object(raw)) return { value: null, errors: ['An image’s change on a date must be an object.'] }
  if (Object.keys(raw).some(key => !KEYS.includes(key))) errors.push('An image’s change on a date has a setting that isn’t supported.')
  const address = (value, label, image) => {
    const text = typeof value === 'string' ? value.trim() : ''
    if (value !== undefined && typeof value !== 'string') errors.push(`${label} must be an address.`)
    if (!text || (text.length <= 2048 && isSafeContentURL(text, image))) return text
    errors.push(`${label} must be a web address.`)
    return ''
  }
  // Read by the timer's own rules, so a date that isn't real or a time zone it doesn't know is refused here too.
  const dated = raw.date ? timerEnd({ date: raw.date, time: '00:00' }) !== null : false, timed = raw.time ? timerEnd({ date: '2030-01-01', time: raw.time }) !== null : false
  if (raw.date && !dated) errors.push('The date the image changes is not a real date.')
  if (raw.time && !timed) errors.push('The time the image changes is not a real time.')
  const zoned = raw.zone === undefined || TIMER_ZONES.some(({ zone }) => zone === raw.zone)
  if (!zoned) errors.push('The time zone the image changes in is invalid.')
  return {
    value: { date: dated ? raw.date : '', time: timed ? raw.time : '', zone: (zoned && raw.zone) || 'America/Los_Angeles',
      src: address(raw.src, 'The new image', true), href: address(raw.href, 'The new image link', false), host: timerHost(raw.host) },
    errors,
  }
}

/** The instant an image changes, in milliseconds, or null without a real date and time. */
export const imageChangeAt = change => timerEnd(change || {})
/** Whether its link changes with it. link: the image's own. */
export const imageLinkChanges = (change, link) => !!change?.href?.trim() && change.href.trim() !== String(link || '').trim()

/** What an image that changes on a date still needs before the email can be exported, or null. item: the row's image. */
export function imageChangeProblem(item) {
  const change = item?.image?.change
  if (!change) return null
  const { value, errors } = normalizeImageChange(change)
  if (errors.length) return errors[0]
  if (imageChangeAt(value) === null) return 'Set the date and time this image changes before exporting.'
  if (!value.src) return 'Choose the new image, or switch off “Change on a date”, before exporting.'
  if (hasMergeTag(item.image.src) || hasMergeTag(value.src)) return 'An image that changes on a date can’t have a merge tag in its address.'
  if (String(item.image.src || '').trim() && !(webAddress(item.image.src.trim()) && webAddress(value.src))) return 'An image that changes on a date needs both pictures at a web address.'
  if (imageLinkChanges(value, item.url) && [item.url, value.href].some(link => hasMergeTag(link) || (link?.trim() && !webAddress(link.trim())))) return 'An image whose link changes on a date needs web addresses with no merge tags for both links.'
  return null
}

/**
 * The images that change on a date in some blocks (their fields, or the values a check reads): [{ block, path, image, url,
 * change }]. A row's own images only: the ones inside a nested section don't change.
 */
export function imageChangesIn(blocks) {
  const out = []
  for (const block of blocks || []) {
    for (const [key, items] of Object.entries(block?.values || block?.fields || {})) {
      if (!/^column_[1-6]$/.test(key) || !Array.isArray(items)) continue
      items.forEach((item, index) => {
        if (item?.kind === 'image' && object(item.image?.change)) out.push({ block: block.id, path: `${key}[${index}].image`, image: item.image, url: item.url || '', change: item.image.change })
      })
    }
  }
  return out
}

// ── In an exported email ─────────────────────────────────────────────────────

/** Both pictures and the date, as one address-safe word; a link's payload, which needs both. */
export const imageChangePayload = ({ at, before, after }) => timerLinkPayload({ end: at, before, after })
export function readImageChange(payload) {
  const found = readTimerLink(payload)
  return found?.before && found.after ? { at: found.end, before: found.before, after: found.after } : null
}
const ADDRESS = /^https?:\/\/[^/"'\s]+\/timer\/i\/(?:p|[A-Za-z0-9_-]{22})\/([A-Za-z0-9._-]+)$/
/** The change behind an exported picture's address: { at, before, after }, or null for any other address. */
export const readImageChangeAddress = src => readImageChange(ADDRESS.exec(String(src ?? ''))?.[1])

const ENTITIES = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'" }
const read = (attributes, name) => (new RegExp(`\\s${name}="([^"]*)"`).exec(attributes)?.[1] || '').replace(/&(?:amp|lt|gt|quot|#39);/g, entity => ENTITIES[entity]).trim()
const write = (attributes, name, value) => attributes.replace(new RegExp(`\\s${name}="[^"]*"`, 'g'), '') + ` ${name}="${value}"`

/**
 * An export's row MJML with each image that changes on a date asking this Builder for its picture, and for its link where
 * that changes too. The picture's own address is the one already drawn. One that isn't ready stays as it is (the export
 * has already asked for what's missing).
 */
export function applyImageChanges(mjml, columns, values) {
  if (!columns) return mjml
  const changes = new Map()
  columns.forEach((column, columnIndex) => (values[column.key] || []).forEach((item, index) => {
    if (item?.kind === 'image' && item.image?.change && !imageChangeProblem(item)) changes.set(`eds-layout-item-${columnIndex + 1}-${index}`, normalizeImageChange(item.image.change).value)
  }))
  if (!changes.size) return mjml
  return mjml.replace(/<mj-image\b([^>]*?)(\s*\/?)>/g, (full, attributes, end) => {
    const change = read(attributes, 'css-class').split(/\s+/).map(name => changes.get(name)).find(Boolean)
    const before = change && read(attributes, 'src'), link = change && read(attributes, 'href')
    if (!change || !webAddress(before)) return full
    const at = imageChangeAt(change)
    let next = write(attributes, 'src', `${change.host}/timer/i/p/${imageChangePayload({ at, before, after: change.src })}`)
    if (imageLinkChanges(change, link)) next = write(next, 'href', `${change.host}/timer/go/p/${timerLinkPayload({ end: at, before: link, after: change.href })}`)
    return `<mj-image${next}${end}>`
  })
}
