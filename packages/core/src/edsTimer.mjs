/**
 * The Timer block: a countdown to one date, the same for everyone who gets the email.
 *
 * An email can't run code, so the numbers are an animated picture drawn on this Builder's server each time the email is
 * opened (backend/routes/timers.js). Everything the picture needs is in its address: when it ends, how it looks and what
 * happens after. Nothing is stored for it, so a sent email keeps counting whatever happens to the draft it came from.
 *
 *   {host}/timer/p/{payload}.gif        a preview: draws the numbers, never sends anyone to another address
 *   {host}/timer/{signature}/{payload}.gif   an exported email's, signed as it leaves (backend/services/timers/address.js)
 *   {host}/timer/go/{signature}/{payload}    a link that goes to one address before the end and another after it
 *
 * The end date is also written under the numbers as ordinary text, on by default: Apple Mail loads pictures before the
 * email is opened and Outlook for Windows shows only a picture's first frame, so the numbers alone can be out of date.
 *
 * This file is the block's content, its address and its sizes, for the canvas, the server's render and the drawing alike.
 */

import { contrast } from './contrastGuard.js'

/** The time zones offered, by IANA name. short: how the zone is written after the time in the email. */
export const TIMER_ZONES = [
  { zone: 'Pacific/Honolulu', label: 'Hawaii', short: 'HT' },
  { zone: 'America/Anchorage', label: 'Alaska', short: 'AKT' },
  { zone: 'America/Los_Angeles', label: 'Pacific', short: 'PT' },
  { zone: 'America/Denver', label: 'Mountain', short: 'MT' },
  { zone: 'America/Chicago', label: 'Central', short: 'CT' },
  { zone: 'America/New_York', label: 'Eastern', short: 'ET' },
  { zone: 'America/Sao_Paulo', label: 'São Paulo', short: 'São Paulo time' },
  { zone: 'UTC', label: 'UTC', short: 'UTC' },
  { zone: 'Europe/London', label: 'London', short: 'London time' },
  { zone: 'Europe/Paris', label: 'Paris', short: 'Paris time' },
  { zone: 'Europe/Athens', label: 'Athens', short: 'Athens time' },
  { zone: 'Asia/Dubai', label: 'Dubai', short: 'Dubai time' },
  { zone: 'Asia/Kolkata', label: 'India', short: 'India time' },
  { zone: 'Asia/Singapore', label: 'Singapore', short: 'Singapore time' },
  { zone: 'Asia/Tokyo', label: 'Tokyo', short: 'Tokyo time' },
  { zone: 'Australia/Sydney', label: 'Sydney', short: 'Sydney time' },
  { zone: 'Pacific/Auckland', label: 'Auckland', short: 'Auckland time' },
]
export const DEFAULT_ZONE = 'America/Los_Angeles'
const zoneOf = zone => TIMER_ZONES.find(item => item.zone === zone)

/** The four styles, with the colors each starts with. box: the color of its boxes or their outline. */
export const TIMER_STYLES = {
  boxes: { label: 'Boxes', colors: { numberColor: '#ffffff', labelColor: '#ffffff', boxColor: '#1a1a1a' } },
  outline: { label: 'Outline', colors: { numberColor: '#1a1a1a', labelColor: '#52525b', boxColor: '#1a1a1a' } },
  plain: { label: 'Plain', colors: { numberColor: '#1a1a1a', labelColor: '#52525b' } },
  line: { label: 'One line', colors: { numberColor: '#1a1a1a', labelColor: '#1a1a1a' } },
}
export const timerHasBoxes = style => style === 'boxes' || style === 'outline'
export const TIMER_UNITS = { dhms: 'Days to seconds', hms: 'Hours to seconds', dhm: 'Days to minutes', d: 'Days only' }
export const TIMER_AFTER = { image: 'Show an image', zero: 'Stay at zero', hide: 'Hide the timer' }
export const TIMER_SIZE = { min: 16, max: 56 }
export const TIMER_CORNERS = { min: 0, max: 40 }
const ALIGN = ['left', 'center', 'right']
const TIMER_HOST = 'https://app.emaillove.com'

const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
const two = n => String(n).padStart(2, '0')
const hex = value => { const v = String(value ?? '').trim().toLowerCase(); const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/.exec(v); return m ? `#${m[1].length === 3 ? [...m[1]].map(c => c + c).join('') : m[1]}` : null }

// ── When it ends ─────────────────────────────────────────────────────────────

const DATE = /^(\d{4})-(\d{2})-(\d{2})$/, TIME = /^([01]\d|2[0-3]):([0-5]\d)$/
/** A real calendar date as [year, month, day], or null (February 30th, half a date). */
export function dateParts(date) {
  const m = DATE.exec(String(date ?? ''))
  if (!m) return null
  const [y, mo, d] = m.slice(1).map(Number), at = new Date(Date.UTC(y, mo - 1, d))
  return y >= 2000 && y <= 2099 && at.getUTCMonth() === mo - 1 && at.getUTCDate() === d ? [y, mo, d] : null
}
const formats = new Map()
/** How far a zone's clock is ahead of UTC at an instant, in milliseconds. */
export function zoneOffset(zone, at) {
  let format = formats.get(zone)
  if (!format) formats.set(zone, format = new Intl.DateTimeFormat('en-US', { timeZone: zone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' }))
  const p = Object.fromEntries(format.formatToParts(at).map(part => [part.type, Number(part.value)]))
  return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - at
}
/** The instant a timer ends, in milliseconds, or null without a real date and time. Daylight saving is the zone's on that day. */
export function timerEnd({ date, time, zone } = {}) {
  const day = dateParts(date), clock = TIME.exec(String(time ?? ''))
  if (!day || !clock) return null
  const wall = Date.UTC(day[0], day[1] - 1, day[2], Number(clock[1]), Number(clock[2])), name = zoneOf(zone)?.zone || DEFAULT_ZONE
  const first = wall - zoneOffset(name, wall)
  return wall - zoneOffset(name, first)
}
export const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
/** "Ends Sunday, December 13 at 11:59 PM PT" */
export function timerDeadline({ date, time, zone } = {}) {
  const day = dateParts(date), clock = TIME.exec(String(time ?? ''))
  if (!day || !clock) return ''
  const hour = Number(clock[1])
  return `Ends ${DAYS[new Date(Date.UTC(day[0], day[1] - 1, day[2])).getUTCDay()]}, ${MONTHS[day[1] - 1]} ${day[2]} at ${((hour + 11) % 12) + 1}:${clock[2]} ${hour < 12 ? 'AM' : 'PM'} ${(zoneOf(zone) || zoneOf(DEFAULT_ZONE)).short}`
}

// ── The block's content ──────────────────────────────────────────────────────

/** Where this Builder serves its pictures: an origin and nothing else, or Email Love's app. */
export const timerHost = value => /^https?:\/\/[a-z0-9.-]+(?::\d{1,5})?$/i.test(String(value ?? '').trim().replace(/\/$/, '')) ? String(value).trim().replace(/\/$/, '') : TIMER_HOST
export const ownZone = () => { try { const own = Intl.DateTimeFormat().resolvedOptions().timeZone; return zoneOf(own) ? own : DEFAULT_ZONE } catch { return DEFAULT_ZONE } }

/** A new timer: three days from now at 11:59 PM, in boxes. */
export function createTimer({ assetBase = '', now = Date.now(), zone = ownZone() } = {}) {
  const day = new Date(now + zoneOffset(zone, now) + 3 * 86400000)
  return {
    date: `${day.getUTCFullYear()}-${two(day.getUTCMonth() + 1)}-${two(day.getUTCDate())}`, time: '23:59', zone,
    after: 'zero', image: '', imageHref: '',
    style: 'boxes', units: 'dhms', ...TIMER_STYLES.boxes.colors, size: 56, radius: 0, align: 'center', showDate: true, href: '', host: timerHost(assetBase),
  }
}
/** A timer's settings that are how it looks: a fixed template keeps them. The date, what happens after and the links are content. */
export const TIMER_LOOK = ['style', 'units', 'numberColor', 'labelColor', 'boxColor', 'size', 'radius', 'align', 'showDate']
/** Another style: each color still on the old style's own takes the new style's, and one that was chosen stays. */
export function timerStyled(content, style) {
  const from = TIMER_STYLES[content.style]?.colors || {}, to = TIMER_STYLES[style].colors
  return { ...content, style, ...Object.fromEntries(Object.entries(to).filter(([key]) => !content[key] || !from[key] || content[key] === from[key])) }
}

/**
 * A timer's content checked and completed. tools: normalizeContent's own url(value, label, isImage) and error(message).
 * A date being typed may be empty: it is saved so, and the export asks for it (layoutPolicy.js).
 */
export function normalizeTimer(raw, { url, error }) {
  const pick = (value, options, label, fallback) => { if (value === undefined) return fallback; if (options.includes(value)) return value; error(`${label} is invalid.`); return fallback }
  const whole = (value, { min, max }, label, fallback) => { if (value === undefined) return fallback; if (Number.isInteger(value) && value >= min && value <= max) return value; error(`${label} must be ${min} to ${max}.`); return fallback }
  const tint = (value, label, fallback) => { if (value === undefined) return fallback; const found = hex(value); if (found) return found; error(`${label} must be a hex color.`); return fallback }
  const style = pick(raw.style, Object.keys(TIMER_STYLES), 'Timer style', 'boxes'), starts = { ...TIMER_STYLES.boxes.colors, ...TIMER_STYLES[style].colors }
  if (raw.date && !dateParts(raw.date)) error('The timer’s end date is not a real date.')
  if (raw.time && !TIME.test(raw.time)) error('The timer’s end time is not a real time.')
  return {
    date: dateParts(raw.date) ? raw.date : '', time: TIME.test(raw.time ?? '') ? raw.time : '', zone: pick(raw.zone, TIMER_ZONES.map(item => item.zone), 'Timer time zone', DEFAULT_ZONE),
    after: pick(raw.after, Object.keys(TIMER_AFTER), 'What happens when the timer ends', 'zero'),
    image: url(raw.image, 'Image after the timer', true), imageHref: url(raw.imageHref, 'Image link after the timer'),
    style, units: pick(raw.units, Object.keys(TIMER_UNITS), 'Timer units', 'dhms'),
    numberColor: tint(raw.numberColor, 'Timer numbers', starts.numberColor), labelColor: tint(raw.labelColor, 'Timer labels', starts.labelColor), boxColor: tint(raw.boxColor, 'Timer boxes', starts.boxColor),
    size: whole(raw.size, TIMER_SIZE, 'Timer size', 56), radius: whole(raw.radius, TIMER_CORNERS, 'Timer corners', 0), align: pick(raw.align, ALIGN, 'Timer alignment', 'center'),
    showDate: raw.showDate === undefined ? true : raw.showDate === true, href: url(raw.href, 'Timer link'), host: timerHost(raw.host),
  }
}

/** Every timer's content in some blocks or their values, nested sections included. */
export function timersIn(value, out = []) {
  if (!value || typeof value !== 'object') return out
  if (value.kind === 'timer' && value.content && typeof value.content === 'object') out.push(value.content)
  else for (const child of Object.values(value)) timersIn(child, out)
  return out
}

// ── How big it is ────────────────────────────────────────────────────────────

// Inter's own numbers and letters, as shares of the type size: a number's place (every digit the same, so nothing moves
// as it counts), and the one-line labels' widths. The outlines are the server's (backend/services/timers/glyphs.js).
export const DIGIT = 0.66
const SHORT = { d: 0.63, h: 0.613, m: 0.898, s: 0.549 }

/** Where everything in a timer sits, in email pixels: { width, height, cells, … }. Drawn at twice this on the server. */
export function timerLayout({ style, units, size }) {
  const keys = [...units], n = keys.length
  if (timerHasBoxes(style)) {
    const width = Math.round(size * 2.36), height = Math.round(size * 1.95), gap = 8
    return { width: n * width + (n - 1) * gap, height, keys, number: size, label: Math.max(11, Math.round(size * 0.32)), labelGap: Math.round(size * 0.16), cells: keys.map((key, i) => ({ key, x: i * (width + gap), width })) }
  }
  const label = Math.max(11, Math.round(size * 0.32)), labelGap = Math.round(size * 0.16)
  if (style === 'plain') {
    const width = Math.round(size * 1.5), gap = Math.round(size * 0.5)
    return { width: n * width + (n - 1) * gap, height: size + labelGap + Math.ceil(label * 1.2), keys, number: size, label, labelGap, gap, cells: keys.map((key, i) => ({ key, x: i * (width + gap), width })) }
  }
  const number = Math.round(size * 0.64), short = Math.max(11, Math.round(size * 0.46)), gap = Math.round(size * 0.3)
  let x = 0
  const cells = keys.map(key => { const digits = Math.ceil(number * DIGIT * 2), cell = { key, x, width: digits, labelX: x + digits + 2 }; x += digits + 2 + Math.ceil(short * SHORT[key]) + gap; return cell })
  return { width: x - gap, height: number, keys, number, label: short, cells }
}

/** How wide a timer can be. width: its column's room less a block's usual 16px each side; style: its own padding (text_style). */
export const timerRoom = (width, style = {}) => Number.isFinite(width) ? width + 32 - (style.paddingLeft ?? 16) - (style.paddingRight ?? 16) : width

// ── Its address ──────────────────────────────────────────────────────────────

const STYLE_CODE = { boxes: 'b', outline: 'o', plain: 'p', line: 'l' }, AFTER_CODE = { zero: 'z', hide: 'h', image: 'i' }
const decode = (codes, letter) => Object.keys(codes).find(key => codes[key] === letter)
const utf8 = new TextEncoder(), text = new TextDecoder('utf-8', { fatal: true })
const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'
export function packed(value) {
  const bytes = utf8.encode(value); let out = ''
  for (let i = 0; i < bytes.length; i += 3) { const n = (bytes[i] << 16) | ((bytes[i + 1] || 0) << 8) | (bytes[i + 2] || 0); for (let k = 0; k <= Math.min(3, bytes.length - i); k++) out += ALPHABET[(n >> (18 - k * 6)) & 63] }
  return out
}
export function unpacked(value) {
  const bytes = []; let n = 0, bits = 0
  for (const letter of value) { const at = ALPHABET.indexOf(letter); if (at < 0) return null; n = ((n << 6) | at) & 0xffffff; bits += 6; if (bits >= 8) { bits -= 8; bytes.push((n >> bits) & 255) } }
  try { return text.decode(new Uint8Array(bytes)) } catch { return null }
}
const plain = color => color ? color.slice(1) : 'x'

/**
 * What a timer's picture is drawn from, as one address-safe word. picture: { end, after, image, style, units, numberColor,
 * labelColor, boxColor, size, radius, ground }. ground: the color behind it, or null where that's a picture.
 */
export const timerPayload = p => ['1', Math.round(p.end / 1000).toString(36), STYLE_CODE[p.style], p.units, plain(p.numberColor), plain(p.labelColor), plain(p.boxColor), p.size, p.radius, plain(p.ground), AFTER_CODE[p.after], ...(p.after === 'image' ? [packed(p.image)] : [])].join('.')
const PAYLOAD = /^1\.([0-9a-z]{1,8})\.([bopl])\.(dhms|hms|dhm|d)\.([0-9a-f]{6})\.([0-9a-f]{6})\.([0-9a-f]{6})\.(\d{2})\.(\d{1,2})\.([0-9a-f]{6}|x)\.(?:([zh])|(i)\.([A-Za-z0-9_-]{1,2800}))$/
/** A web address (http or https) as it is, or null for anything else. */
export const webAddress = value => { try { const u = new URL(value); return /^https?:$/.test(u.protocol) && !u.username && !u.password && !/[\s\u0000-\u001f\u007f]/.test(value) ? value : null } catch { return null } }
/** The picture a payload describes, or null for anything timerPayload didn't write. */
export function readTimerPayload(payload) {
  const m = PAYLOAD.exec(String(payload ?? ''))
  if (!m) return null
  const size = Number(m[7]), radius = Number(m[8]), image = m[12] ? webAddress(unpacked(m[12])) : ''
  if (size < TIMER_SIZE.min || size > TIMER_SIZE.max || radius > TIMER_CORNERS.max || (m[12] && !image)) return null
  return { end: parseInt(m[1], 36) * 1000, style: decode(STYLE_CODE, m[2]), units: m[3], numberColor: `#${m[4]}`, labelColor: `#${m[5]}`, boxColor: `#${m[6]}`, size, radius, ground: m[9] === 'x' ? null : `#${m[9]}`, after: decode(AFTER_CODE, m[10] || m[11]), image: image || '' }
}
/** A link that changes when the timer ends: before, and after. */
export const timerLinkPayload = ({ end, before, after }) => ['1', Math.round(end / 1000).toString(36), packed(before || ''), packed(after || '')].join('.')
export function readTimerLink(payload) {
  const m = /^1\.([0-9a-z]{1,8})\.([A-Za-z0-9_-]{0,2800})\.([A-Za-z0-9_-]{0,2800})$/.exec(String(payload ?? ''))
  if (!m) return null
  const [before, after] = [m[2], m[3]].map(part => part ? webAddress(unpacked(part)) : '')
  return before === null || after === null || !(before || after) ? null : { end: parseInt(m[1], 36) * 1000, before, after }
}

/** A preview's timer address in a page: its host and payload. */
const ADDRESS = /^(https?:\/\/[^/"'\s]+)\/timer\/(?:p|[A-Za-z0-9_-]{22})\/([A-Za-z0-9._-]+)\.gif$/
export function readTimerAddress(src) {
  const m = ADDRESS.exec(String(src ?? '')), picture = m && readTimerPayload(m[2])
  return picture ? { host: m[1], picture } : null
}
export const timerAddress = (host, picture) => `${host}/timer/p/${timerPayload(picture)}.gif`
/** What a timer's picture becomes when it ends, for the canvas's Ended view: { src }, or { hidden: true }. */
export function endedTimer(src) {
  const found = readTimerAddress(src)
  if (!found) return null
  const { after, image } = found.picture
  return after === 'hide' ? { hidden: true } : { src: after === 'image' ? image : timerAddress(found.host, { ...found.picture, end: 0 }) }
}

// ── In the email ─────────────────────────────────────────────────────────────

/** The classes a timer's parts carry, for its dark mode and the canvas's Ended view. */
export const TIMER = { img: 'eds-tm', light: 'eds-tml', dark: 'eds-tmd', date: 'eds-tmt' }
const MERGE = /\{\{|\{%|\*\||%%|\[\[/
export const hasMergeTag = value => MERGE.test(String(value ?? ''))
/** Whether the link changes when the timer ends: only an image shown then, with a link of its own. */
export const timerChangesLink = c => c.after === 'image' && !!c.imageHref && c.imageHref !== c.href
// Links kept in the timer's own address, where a mail platform can't fill in a merge tag.
const linksTagged = c => timerChangesLink(c) && [c.href, c.imageHref].some(link => MERGE.test(link || ''))
/** What a timer still needs before the email can be exported, or null. */
export function timerProblem(c) {
  if (timerEnd(c || {}) === null) return 'Set the timer’s end date and time before exporting.'
  if (c.after === 'image' && !String(c.image || '').trim()) return 'Choose the image to show when the timer ends, or pick something else to happen, before exporting.'
  if (c.after === 'image' && MERGE.test(c.image)) return 'The image shown when the timer ends can’t have a merge tag in its address.'
  return linksTagged(c) ? 'A timer whose link changes when it ends can’t have merge tags in its links.' : null
}

/**
 * The block as email HTML. content: normalized. width: the room it has on a desktop, when known: a timer wider than its
 * column is shown at the column's width. On a phone it shrinks with the screen.
 */
export function renderTimer(content, { tokens = {}, mode = 'preview', width, placeholder = () => '' } = {}) {
  const c = content, end = timerEnd(c)
  if (end === null) return placeholder('Set the timer’s end date')
  const layout = timerLayout(c), shown = Number.isFinite(width) && width > 0 ? Math.min(layout.width, Math.floor(width)) : layout.width
  const picture = { ...c, end, after: c.after === 'image' && (!webAddress(c.image) || MERGE.test(c.image)) ? 'zero' : c.after, ground: '#ffffff' }
  const deadline = timerDeadline(c), alt = c.showDate ? 'Countdown timer' : `Countdown timer. ${deadline}`
  // Outlook for Windows takes the height from the tag, or stretches the picture to its own (twice this), and cuts it to a
  // line of text where the lines around it have a set height.
  const height = Math.round(layout.height * shown / layout.width)
  const img = `<img class="${TIMER.img}" src="${escape(timerAddress(c.host, picture))}" alt="${escape(alt)}" width="${shown}" height="${height}" style="display:inline-block;width:100%;max-width:${shown}px;height:auto;border:0;vertical-align:top;">`
  const link = mode === 'export' && timerChangesLink(c) && !linksTagged(c) ? `${c.host}/timer/go/p/${timerLinkPayload({ end, before: c.href, after: c.imageHref })}` : c.href
  const color = hex(tokens.color?.text) || '#222222'
  // The time goes to a second line whole, so a phone never leaves its zone there alone. It still wraps in a column narrower than it.
  const when = escape(deadline).replace(/ (at .*)$/, ' <span style="display:inline-block;">$1</span>')
  return `<div class="${TIMER.light}" align="${c.align}" style="text-align:${c.align};line-height:normal;">${link ? `<a href="${escape(link)}">${img}</a>` : img}</div>`
    + (c.showDate ? `<div class="${TIMER.date}" style="padding-top:12px;text-align:${c.align};font-size:15px;line-height:22px;font-weight:600;color:${color};">${when}</div>` : '')
}

const BLOCK = new RegExp(`<div class="${TIMER.light}"[\\s\\S]*?</div>`, 'g')
const SOURCE = new RegExp(`(<img class="${TIMER.img}"[^>]*? src=")([^"]*)`)
const DEADLINE = new RegExp(`(<div class="${TIMER.date}"[^>]*?;color:)(#[0-9a-fA-F]{6})`, 'g')
/** A timer's block drawn again: change(picture) → the picture to show instead. */
export const redrawTimer = (block, change) => { const found = readTimerAddress(SOURCE.exec(block)?.[2]); return found ? block.replace(SOURCE, `$1${timerAddress(found.host, change(found.picture))}`) : block }
/**
 * The timers in some HTML on the background behind them, light mode's: its numbers are drawn on that color, and the end
 * date takes a color that reads on it. ground: null where it's a picture. each(block, own): what to put for a timer.
 */
export function groundTimers(html, ground, each = (block, own) => own) {
  const behind = hex(ground), out = String(html).replace(BLOCK, block => each(block, redrawTimer(block, picture => ({ ...picture, ground: behind }))))
  // The design system's text color, or white or near-black where that doesn't read.
  return behind ? out.replace(DEADLINE, (all, before, color) => contrast(color, behind) >= 4.5 ? all : `${before}${contrast('#ffffff', behind) > contrast('#1a1a1a', behind) ? '#ffffff' : '#1a1a1a'}`) : out
}
