/**
 * A button that opens a calendar event: the page it goes to offers the event for Google, Apple, Outlook and Yahoo
 * calendars, and as a file (backend/routes/events.js).
 *
 * The event is kept in the button's link and nowhere else, so any button can have one and nothing is stored for it: a sent
 * email's event stays as it was whatever happens to the draft it came from.
 *
 *   {host}/event/p/{payload}             in a draft: what was filled in, finished or not. Opens nothing.
 *   {host}/event/{signature}/{payload}   an exported email's, with the brand's logo, colors and font for its page, signed
 *                                        as it leaves (backend/services/timers/address.js)
 *
 * This file is the event itself, its address and its words, for the settings, the checks, the render and the page alike.
 */
import { DAYS, DEFAULT_ZONE, MONTHS, TIMER_ZONES, dateParts, hasMergeTag, ownZone, packed, timerEnd, timerHost, unpacked, webAddress } from './edsTimer.mjs'
import { contrast } from './contrastGuard.js'
import { readableButton } from './edsButtonStyles.mjs'

/** The most characters each part can have. */
export const EVENT_MAX = { name: 100, place: 200, notes: 400 }
// And the most bytes, as Outlook for Windows opens links up to about 2,000 characters: a letter in Japanese takes four of them.
const BYTES = { name: 240, place: 300, notes: 600 }
const TIME = /^(?:[01]\d|2[0-3]):[0-5]\d$/
const HOUR = 3600000
const two = n => String(n).padStart(2, '0')
const hex = value => /^#[0-9a-f]{6}$/i.test(value ?? '') ? value.toLowerCase() : null
const utf8 = new TextEncoder()
function words(value, max, { bytes = Infinity, lines = false } = {}) {
  const text = typeof value === 'string' ? value.replace(/\r\n?/g, '\n').replace(lines ? /[\u0000-\u0009\u000b-\u001f\u007f]/g : /[\u0000-\u001f\u007f]+/g, ' ').trim() : ''
  let out = '', count = 0, size = 0
  // As JSON writes them: a quote or a new line takes two.
  for (const letter of text) { size += utf8.encode(JSON.stringify(letter)).length - 2; if (++count > max || size > bytes) break; out += letter }
  return out.trim()
}
const part = (raw, key, lines) => words(raw?.[key], EVENT_MAX[key], { bytes: BYTES[key], lines })

/** A new event, with nothing filled in. */
export const createEvent = ({ zone = ownZone() } = {}) => ({ name: '', date: '', allDay: false, start: '', end: '', zone, place: '', notes: '' })
/** An event as it can be kept: what isn't a real date or time is empty. */
export const normalizeEvent = raw => ({
  name: part(raw, 'name'), date: dateParts(raw?.date) ? raw.date : '', allDay: raw?.allDay === true,
  start: TIME.test(raw?.start ?? '') ? raw.start : '', end: TIME.test(raw?.end ?? '') ? raw.end : '',
  zone: TIMER_ZONES.some(item => item.zone === raw?.zone) ? raw.zone : DEFAULT_ZONE,
  place: part(raw, 'place'), notes: part(raw, 'notes', true),
})

// ── When it is ───────────────────────────────────────────────────────────────

/** The day after a date, as a date. */
export function dayAfter(date) {
  const [y, m, d] = dateParts(date), next = new Date(Date.UTC(y, m - 1, d + 1))
  return `${next.getUTCFullYear()}-${two(next.getUTCMonth() + 1)}-${two(next.getUTCDate())}`
}
/**
 * The instants an event starts and ends, in milliseconds, or null until its date and times make sense. One that ends at
 * an earlier time than it starts runs past midnight, up to 12 hours; any longer is taken for a mistake.
 */
export function eventTimes({ date, allDay, start, end, zone } = {}) {
  if (!dateParts(date)) return null
  const at = (day, time) => timerEnd({ date: day, time, zone })
  if (allDay) return { start: at(date, '00:00'), end: at(dayAfter(date), '00:00') }
  const from = at(date, start), to = at(date, end)
  if (from === null || to === null) return null
  if (to > from) return { start: from, end: to }
  const next = at(dayAfter(date), end)
  return next !== null && next - from <= 12 * HOUR ? { start: from, end: next } : null
}
const minutes = time => Number(time.slice(0, 2)) * 60 + Number(time.slice(3))
/** When an event ends once it starts at another time: as long after as before, or an hour where it had no length yet. */
export function endAfter(event, start) {
  const length = event.start && event.end && eventTimes({ ...event, allDay: false, date: event.date || '2030-01-01' }) ? (minutes(event.end) - minutes(event.start) + 1440) % 1440 : 60
  const end = (minutes(start) + length) % 1440
  return `${two(Math.floor(end / 60))}:${two(end % 60)}`
}

/** "Thursday, December 3", and its year where that isn't this one. */
export function eventDay(date, now = Date.now()) {
  const [y, m, d] = dateParts(date)
  return `${DAYS[new Date(Date.UTC(y, m - 1, d)).getUTCDay()]}, ${MONTHS[m - 1]} ${d}${y === new Date(now).getUTCFullYear() ? '' : `, ${y}`}`
}
const clock = time => { const hour = Number(time.slice(0, 2)); return [`${((hour + 11) % 12) + 1}:${time.slice(3)}`, hour < 12 ? 'AM' : 'PM'] }
/** "7:00 to 8:00 PM ET" */
export function eventHours({ start, end, zone }) {
  const [from, half] = clock(start), [to, last] = clock(end)
  return `${from}${half === last ? '' : ` ${half}`} to ${to} ${last} ${TIMER_ZONES.find(item => item.zone === zone)?.short || ''}`.trim()
}

/** What an event still needs before the email can be exported, or null. */
export function eventProblem(event) {
  if (!event.name) return 'Add the calendar event’s name before exporting.'
  if (!event.date) return 'Add the calendar event’s date before exporting.'
  if (!event.allDay && !(event.start && event.end)) return 'Add the calendar event’s start and end times before exporting.'
  if (!eventTimes(event)) return 'The calendar event ends before it starts. Check its times before exporting.'
  return [event.name, event.place, event.notes].some(hasMergeTag) ? 'A calendar event can’t have merge tags in its details.' : null
}

// ── Its address ──────────────────────────────────────────────────────────────

// Each part by a letter, and only what's filled in, so the link stays short.
const EVENT = { n: 'name', d: 'date', s: 'start', e: 'end', z: 'zone', p: 'place', t: 'notes' }
const LOOK = { l: 'logo', a: 'alt', w: 'width', g: 'page', i: 'ink', f: 'fill', c: 'label', r: 'radius', y: 'font', k: 'fallback', b: 'weight' }
const short = (names, from) => Object.fromEntries(Object.entries(names).filter(([, name]) => from[name] !== '' && from[name] !== null && from[name] !== undefined).map(([key, name]) => [key, from[name]]))
const long = (names, from) => Object.fromEntries(Object.entries(names).filter(([key]) => Object.hasOwn(from, key)).map(([key, name]) => [name, from[key]]))

/** web: the web page the button went to, kept in a draft so it can go back to it. look: the brand's, for the page. */
const eventPayload = (event, { web = '', look = null } = {}) => `1.${packed(JSON.stringify({ ...short(EVENT, event), ...(event.allDay ? { o: 1 } : {}), ...(web ? { w: web } : {}), ...(look ? { b: short(LOOK, look) } : {}) }))}`
/** What a payload holds, checked: { event, web, look }, or null for anything eventPayload didn't write. */
export function readEventPayload(payload) {
  const m = /^1\.([A-Za-z0-9_-]{2,6000})$/.exec(String(payload ?? ''))
  let raw
  try { raw = JSON.parse(unpacked(m[1])) } catch { return null }
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null
  return { event: normalizeEvent({ ...long(EVENT, raw), allDay: raw.o === 1 }), web: typeof raw.w === 'string' ? raw.w : '', look: raw.b && typeof raw.b === 'object' ? cleanLook(long(LOOK, raw.b)) : null }
}
export const eventAddress = (host, event, more) => `${timerHost(host)}/event/p/${eventPayload(normalizeEvent(event), more)}`
const ADDRESS = /^(https?:\/\/[^/"'<>\s]+)\/event\/(?:p|[A-Za-z0-9_-]{22})\/(1\.[A-Za-z0-9_-]+)$/
/** The event a button's link opens: { host, event, web, look }, or null for any other link. */
export function readEventAddress(link) {
  if (typeof link !== 'string' || !link.includes('/event/')) return null
  const m = ADDRESS.exec(link.trim()), found = m && readEventPayload(m[2])
  return found ? { host: m[1], ...found } : null
}

// ── Its page ─────────────────────────────────────────────────────────────────

const FAMILY = /^[\p{L}\p{N}][\p{L}\p{N} _-]{0,60}$/u
const whole = (value, min, max, otherwise) => Number.isFinite(value) ? Math.min(max, Math.max(min, Math.round(value))) : otherwise
export function cleanLook(look) {
  const page = hex(look.page) || '#ffffff', fill = hex(look.fill) || '#1a1a1a'
  return {
    logo: typeof look.logo === 'string' && look.logo.length <= 600 && webAddress(look.logo) || '', alt: words(look.alt, 80), width: whole(look.width, 40, 240, 168),
    page, ink: hex(look.ink) || '#1a1a1a', fill, label: hex(look.label) || '#ffffff', radius: whole(look.radius, 0, 100, 4),
    font: FAMILY.test(look.font ?? '') ? look.font : '', fallback: FAMILY.test(look.fallback ?? '') ? look.fallback : '', weight: whole(look.weight, 100, 900, 400),
  }
}
/** How a brand's event pages look: its logo, its module background, its text color and font, and its main button. */
export function eventLook(tokens = {}) {
  const color = tokens.color || {}, button = tokens.button || {}, body = tokens.font?.body || {}, page = hex(color.surface) || '#ffffff'
  const fits = readableButton({ color: { button_bg: hex(color.button_bg) || '#1a1a1a', button_text: hex(color.button_text) || '#ffffff' } }, page)
  const logo = tokens.logo || {}, text = hex(color.text) || '#1a1a1a'
  return cleanLook({
    logo: logo.src, alt: logo.alt || tokens.brand_name, width: Number(logo.width), page, ink: contrast(text, page) >= 4.5 ? text : contrast('#ffffff', page) >= 4.5 ? '#ffffff' : '#1a1a1a',
    fill: fits?.bg || color.button_bg, label: fits?.text || color.button_text, radius: Number(button.radius), font: body.family, fallback: body.fallback, weight: Number(button.weight),
  })
}
const IN_EMAIL = /(https?:\/\/[^/"'<>\s]+)\/event\/p\/(1\.[A-Za-z0-9_-]+)/g
/** An email's MJML with the brand's look added to its events' addresses, and what only the draft needs taken out. */
export function withEventLook(mjml, tokens) {
  if (!mjml.includes('/event/p/')) return mjml
  let look
  return mjml.replace(IN_EMAIL, (address, host, payload) => {
    const found = readEventPayload(payload)
    return found ? eventAddress(host, found.event, { look: look ||= eventLook(tokens) }) : address
  })
}
/** Whether a brand's button stands out from its page without a line round it. */
export const eventButtonShows = look => contrast(look.fill, look.page) >= 1.3
