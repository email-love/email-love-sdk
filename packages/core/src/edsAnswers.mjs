/**
 * Poll, NPS and Rating blocks: a question in the email whose answers are links. Tapping one opens a page in the brand's look
 * (backend/routes/answers.js) that counts the answer there, not when the link is opened, because mail scanners open
 * every link in an email. The page then shows the results or a thank-you, and for NPS and a rating asks why.
 *
 *   {host}/answer/p/{payload}/{choice}             in a draft: the question as it's set, and the answer tapped. Its page
 *                                                  says it's a preview and shows nothing written in it.
 *   {host}/answer/{signature}/{id}/{choice}        an exported email's. The question is kept when the email is exported
 *                                                  (backend/services/answers/store.js), so every answer's link stays short.
 *
 * This file is the question itself, its links and how it's drawn in the email, for the settings, the checks, the render
 * and the page alike (answerPage.mjs).
 */
import { hasMergeTag, packed, timerHost, unpacked, webAddress } from './edsTimer.mjs'

export const ANSWER_KINDS = ['poll', 'nps', 'rating']
/** What each kind is called in a sentence, and with its article. */
export const ANSWER_NAMES = { poll: 'poll', nps: 'NPS question', rating: 'rating' }
export const answerArticle = kind => `${kind === 'nps' ? 'an' : 'a'} ${ANSWER_NAMES[kind]}`
/** The most characters each part can have. */
export const ANSWER_MAX = { question: 150, answer: 60, message: 150, label: 30, button: 40, link: 1000 }
/**
 * Sending answers on (services/answers/sends.js): what an answer is saved as on someone's profile in their email platform.
 * saveAs names the answer; what they wrote and the date are named after it: "NPS score" → "NPS reason" and "NPS date".
 */
export const SAVE_AS = { poll: 'Poll answer', nps: 'NPS score', rating: 'Rating' }
export const SAVE_AS_MAX = 50
// A platform's own fields: an answer saved as one of these would overwrite who someone is or what they agreed to.
const OWN_FIELDS = new Set(['id', 'email', 'email_address', 'phone', 'phone_number', 'external_id', 'anonymous_id', 'user_id', 'cio_id', 'created_at', 'updated_at', 'unsubscribed', 'unsubscribe', 'subscribed', 'consent',
  'first_name', 'last_name', 'name', 'full_name', 'title', 'organization', 'company', 'image', 'locale', 'language', 'timezone', 'city', 'region', 'country', 'zip', 'address', 'address1', 'address2', 'latitude', 'longitude', 'location', 'properties'])
/** A name as Customer.io attributes are written: "NPS score" → nps_score. */
export const snakeName = name => String(name).toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '')
/** Whether an answer can be saved under a name: letters, numbers, spaces, hyphens and underscores, and not a platform's own field. */
export const saveAsFits = name => typeof name === 'string' && name.length <= SAVE_AS_MAX && /^[A-Za-z0-9][A-Za-z0-9 _-]*$/.test(name)
  && ![name, ...Object.values(sentNames(name))].some(each => OWN_FIELDS.has(snakeName(each)) || /^cio_/.test(snakeName(each)))
/** What's saved for an answer: { value, reason, date }, each a name. */
export function sentNames(saveAs) {
  const base = saveAs.replace(/[ _-]+(score|answer)$/i, '') || saveAs
  return { value: saveAs, reason: `${base} reason`, date: `${base} date` }
}
export const POLL_ANSWERS = { min: 2, max: 6 }
export const POLL_AFTER = { results: 'Results', thanks: 'Thanks only' }
export const POLL_LAYOUTS = { stack: 'One per line', two: 'Two per line' }
export const ANSWER_CORNERS = { min: 0, max: 24 }
export const RESULTS_MESSAGE = 'Thanks! Here’s what everyone picked.'
export const THANKS_MESSAGE = 'Thanks for answering.'
/** How an answer looks: a fixed template keeps these. The question, its answers and what the page says are content. */
export const POLL_LOOK = ['layout', 'fill', 'text', 'outline', 'radius']
export const NPS_LOOK = ['fill', 'text', 'outline', 'radius']
export const RATING_LOOK = ['shape', 'color', 'size']
/** What a rating is given in, and how many answers it has: 1 to 5 stars, or a thumb down (0) or up (1). */
export const RATING_SHAPES = { stars: 'Stars', thumbs: 'Thumbs' }
export const RATING_SIZE = { min: 20, max: 48 }
export const ratingSize = shape => shape === 'thumbs' ? 2 : 5
/** A rating's answer in words: "4 out of 5 stars", "Thumbs up". */
export const ratingWords = (shape, choice) => shape === 'thumbs' ? (choice === 1 ? 'Thumbs up' : 'Thumbs down') : `${choice + 1} out of 5 stars`
/** NPS scores, 0 to 10. */
export const NPS_SCORES = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]

const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
const hex = value => { const v = String(value ?? '').trim().toLowerCase(); const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/.exec(v); return m ? `#${m[1].length === 3 ? [...m[1]].map(c => c + c).join('') : m[1]}` : null }
/** Text as it can be kept: one line, no control characters, at most max letters. */
export function answerWords(value, max) {
  const text = typeof value === 'string' ? value.replace(/[\u0000-\u001f\u007f]+/g, ' ').replace(/\s+/g, ' ').trim() : ''
  return [...text].slice(0, max).join('').trim()
}
const newId = () => globalThis.crypto?.randomUUID?.() || Math.random().toString(36).slice(2)

// ── The block ────────────────────────────────────────────────────────────────

const LOOK = { fill: '#ffffff', text: '', outline: '#d4d4d8', radius: 4 }
/** A new poll: a question and three answers to write over. */
export const createPoll = ({ assetBase = '', idFactory = newId } = {}) => ({
  question: 'What should we do next?', answers: ['Answer 1', 'Answer 2', 'Answer 3'].map(text => ({ id: idFactory(), text })),
  after: 'results', message: RESULTS_MESSAGE, buttonLabel: '', buttonLink: '', layout: 'stack', ...LOOK, host: timerHost(assetBase),
})
/** A new NPS question, the usual one. */
export const createNps = ({ assetBase = '' } = {}) => ({
  question: 'How likely are you to recommend us to a friend?', low: 'Not likely', high: 'Very likely',
  askWhy: true, followUp: 'What’s the main reason for your score?', thanks: 'Thanks for telling us.', buttonLabel: '', buttonLink: '', ...LOOK, host: timerHost(assetBase),
})
const RATING = { shape: 'stars', color: '#f5a623', size: 36 }
/** A new rating: five stars. */
export const createRating = ({ assetBase = '' } = {}) => ({
  question: 'How did we do?', askWhy: true, followUp: 'What’s the main reason for your rating?', thanks: 'Thanks for telling us.', buttonLabel: '', buttonLink: '', ...RATING, host: timerHost(assetBase),
})

/**
 * A poll's, an NPS question's or a rating's content checked and completed. tools: normalizeContent's own url(value, label) and
 * error(message). who: whether an answer keeps the contact ID of who sent it. send: whether it also goes to that contact's profile in their email platform, saved as saveAs. inEmail: whether it's answered inside Gmail and Yahoo (answerInEmail.mjs). Words being typed may be empty: they are saved so, and the export asks for them (answerProblem).
 */
export function normalizeAnswers(kind, raw, { url, error }) {
  const text = (value, max) => answerWords(value, max)
  const pick = (value, options, label, fallback) => { if (value === undefined) return fallback; if (options.includes(value)) return value; error(`${label} is invalid.`); return fallback }
  const tint = (value, label, fallback) => { if (value === undefined || value === '') return value === '' && fallback === '' ? '' : fallback; const found = hex(value); if (found) return found; error(`${label} must be a hex color.`); return fallback }
  const corners = value => { if (value === undefined) return LOOK.radius; if (Number.isInteger(value) && value >= ANSWER_CORNERS.min && value <= ANSWER_CORNERS.max) return value; error(`Corners must be ${ANSWER_CORNERS.min} to ${ANSWER_CORNERS.max}.`); return LOOK.radius }
  const look = { fill: tint(raw.fill, 'Answer fill', LOOK.fill), text: tint(raw.text, 'Answer text', ''), outline: tint(raw.outline, 'Answer outline', LOOK.outline), radius: corners(raw.radius) }
  const button = { buttonLabel: text(raw.buttonLabel, ANSWER_MAX.button), buttonLink: url(raw.buttonLink, 'Button link'), ...(raw.who === true || raw.send === true ? { who: true } : {}), ...(raw.send === true ? { send: true, saveAs: text(raw.saveAs, SAVE_AS_MAX) } : {}), ...(raw.inEmail === true ? { inEmail: true } : {}) }
  if (kind === 'nps') return {
    question: text(raw.question, ANSWER_MAX.question), low: text(raw.low, ANSWER_MAX.label), high: text(raw.high, ANSWER_MAX.label),
    askWhy: raw.askWhy === undefined ? true : raw.askWhy === true, followUp: text(raw.followUp, ANSWER_MAX.message), thanks: text(raw.thanks, ANSWER_MAX.message),
    ...button, ...look, host: timerHost(raw.host),
  }
  if (kind === 'rating') {
    const size = Number.isInteger(raw.size) && raw.size >= RATING_SIZE.min && raw.size <= RATING_SIZE.max ? raw.size : RATING.size
    if (raw.size !== undefined && raw.size !== size) error(`Size must be ${RATING_SIZE.min} to ${RATING_SIZE.max}.`)
    return {
      question: text(raw.question, ANSWER_MAX.question), askWhy: raw.askWhy === undefined ? true : raw.askWhy === true, followUp: text(raw.followUp, ANSWER_MAX.message), thanks: text(raw.thanks, ANSWER_MAX.message),
      ...button, shape: pick(raw.shape, Object.keys(RATING_SHAPES), 'Rating', RATING.shape), color: tint(raw.color, 'Star color', RATING.color), size, host: timerHost(raw.host),
    }
  }
  if (raw.answers !== undefined && (!Array.isArray(raw.answers) || raw.answers.length > POLL_ANSWERS.max)) error(`A poll can have at most ${POLL_ANSWERS.max} answers.`)
  const answers = (Array.isArray(raw.answers) ? raw.answers.slice(0, POLL_ANSWERS.max) : []).map(answer => ({
    id: typeof answer?.id === 'string' && /^[A-Za-z0-9_-]{1,64}$/.test(answer.id) ? answer.id : newId(), text: text(answer?.text, ANSWER_MAX.answer),
  }))
  return {
    question: text(raw.question, ANSWER_MAX.question), answers, after: pick(raw.after, Object.keys(POLL_AFTER), 'What the page shows', 'results'),
    message: text(raw.message, ANSWER_MAX.message), ...button, layout: pick(raw.layout, Object.keys(POLL_LAYOUTS), 'Answer layout', 'stack'), ...look, host: timerHost(raw.host),
  }
}

/** Every poll's, NPS question's and rating's content in some blocks or their values, nested sections included: [{ kind, content }]. */
export function answersIn(value, out = []) {
  if (!value || typeof value !== 'object') return out
  if (ANSWER_KINDS.includes(value.kind) && value.content && typeof value.content === 'object') out.push({ kind: value.kind, content: value.content })
  else for (const child of Object.values(value)) answersIn(child, out)
  return out
}
/** A poll's answers that have words: the ones the email shows. */
export const pollChoices = c => (c.answers || []).filter(answer => answer.text)

/** What a poll, an NPS question or a rating still needs before the email can be exported, or null. */
export function answerProblem(kind, c) {
  const name = ANSWER_NAMES[kind]
  if (!c.question) return `Add the ${name}’s question before exporting.`
  if (kind === 'poll' && pollChoices(c).length < POLL_ANSWERS.min) return 'Give the poll at least two answers before exporting.'
  if (!!c.buttonLabel !== !!c.buttonLink) return `Give the button on the ${name}’s page both a label and a link, or neither.`
  if (c.send === true && !saveAsFits(c.saveAs || SAVE_AS[kind])) return `Choose another name for “Save as” on the ${name}. Use letters and numbers, and not a name your email platform already uses, like Email.`
  const words = kind !== 'poll' ? [c.question, c.low, c.high, c.followUp, c.thanks, c.buttonLabel, c.buttonLink] : [c.question, ...pollChoices(c).map(answer => answer.text), c.message, c.buttonLabel, c.buttonLink]
  return words.some(hasMergeTag) ? `${kind === 'nps' ? 'An' : 'A'} ${name} can’t have merge tags. Its page can’t fill them in.` : null
}

// ── Its links ────────────────────────────────────────────────────────────────

/**
 * What a question's page needs, as kept: { kind, question, answers, after, message, low, high, askWhy, followUp, thanks,
 * buttonLabel, buttonLink, who, send, saveAs, inEmail }, with a rating's shape. The same for every answer's link: the answer tapped is the link's last part.
 */
export function answerQuestion(kind, c) {
  const button = c.buttonLabel && webAddress(c.buttonLink) ? { buttonLabel: c.buttonLabel, buttonLink: c.buttonLink } : { buttonLabel: '', buttonLink: '' }
  if (c.who === true || c.send === true) button.who = true
  if (c.send === true) Object.assign(button, { send: true, saveAs: c.saveAs || SAVE_AS[kind] })
  if (c.inEmail === true) button.inEmail = true
  if (kind === 'rating') return { kind, question: c.question, shape: c.shape === 'thumbs' ? 'thumbs' : 'stars', askWhy: c.askWhy !== false, followUp: c.followUp, thanks: c.thanks, ...button }
  return kind === 'nps'
    ? { kind, question: c.question, low: c.low, high: c.high, askWhy: c.askWhy !== false, followUp: c.followUp, thanks: c.thanks, ...button }
    : { kind, question: c.question, answers: pollChoices(c).map(answer => answer.text), after: c.after === 'thanks' ? 'thanks' : 'results', message: c.message, ...button }
}
const short = q => ({ ...shortWords(q), ...(q.who ? { w: 1 } : {}), ...(q.send ? { e: q.saveAs } : {}), ...(q.inEmail ? { i: 1 } : {}) })
const shortWords = q => q.kind === 'rating'
  ? { k: 'r', q: q.question, ...(q.shape === 'thumbs' ? { s: 't' } : {}), ...(q.askWhy ? {} : { y: 0 }), f: q.followUp, t: q.thanks, bl: q.buttonLabel, bh: q.buttonLink }
  : q.kind === 'nps' ? { k: 'n', q: q.question, l: q.low, h: q.high, ...(q.askWhy ? {} : { y: 0 }), f: q.followUp, t: q.thanks, bl: q.buttonLabel, bh: q.buttonLink }
  : { k: 'p', q: q.question, a: q.answers, ...(q.after === 'thanks' ? { r: 't' } : {}), m: q.message, bl: q.buttonLabel, bh: q.buttonLink }
/** A question's payload: one address-safe word. */
export const answerPayload = question => `1.${packed(JSON.stringify(Object.fromEntries(Object.entries(short(question)).filter(([, value]) => value !== '' && value !== undefined))))}`
/** A question as checked: what answerQuestion gives, or null for anything that isn't one. */
export function readAnswerQuestion(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw) || !ANSWER_KINDS.includes(raw.kind)) return null
  const said = (value, max) => answerWords(value, max)
  const link = typeof raw.buttonLink === 'string' && raw.buttonLink.length <= ANSWER_MAX.link && webAddress(raw.buttonLink) ? raw.buttonLink : ''
  const label = said(raw.buttonLabel, ANSWER_MAX.button), button = label && link ? { buttonLabel: label, buttonLink: link } : { buttonLabel: '', buttonLink: '' }
  const question = said(raw.question, ANSWER_MAX.question)
  if (!question) return null
  if (raw.who === true) button.who = true
  if (raw.send === true && raw.who === true && saveAsFits(raw.saveAs)) Object.assign(button, { send: true, saveAs: raw.saveAs })
  if (raw.inEmail === true) button.inEmail = true
  if (raw.kind === 'rating') return { kind: 'rating', question, shape: raw.shape === 'thumbs' ? 'thumbs' : 'stars', askWhy: raw.askWhy !== false,
    followUp: said(raw.followUp, ANSWER_MAX.message), thanks: said(raw.thanks, ANSWER_MAX.message), ...button }
  if (raw.kind === 'nps') return { kind: 'nps', question, low: said(raw.low, ANSWER_MAX.label), high: said(raw.high, ANSWER_MAX.label), askWhy: raw.askWhy !== false,
    followUp: said(raw.followUp, ANSWER_MAX.message), thanks: said(raw.thanks, ANSWER_MAX.message), ...button }
  const answers = Array.isArray(raw.answers) ? raw.answers.slice(0, POLL_ANSWERS.max).map(answer => said(answer, ANSWER_MAX.answer)).filter(Boolean) : []
  return answers.length >= POLL_ANSWERS.min ? { kind: 'poll', question, answers, after: raw.after === 'thanks' ? 'thanks' : 'results', message: said(raw.message, ANSWER_MAX.message), ...button } : null
}
/** What a payload holds, checked (readAnswerQuestion), or null for anything answerPayload didn't write. */
export function readAnswerPayload(payload) {
  const m = /^1\.([A-Za-z0-9_-]{2,4000})$/.exec(String(payload ?? ''))
  let raw
  try { raw = JSON.parse(unpacked(m[1])) } catch { return null }
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null
  const read = words => readAnswerQuestion(words && { ...words, buttonLabel: raw.bl, buttonLink: raw.bh, who: raw.w === 1, inEmail: raw.i === 1, ...(raw.e ? { send: true, saveAs: raw.e } : {}) })
  return read(raw.k === 'r'
    ? { kind: 'rating', question: raw.q, shape: raw.s === 't' ? 'thumbs' : 'stars', askWhy: raw.y !== 0, followUp: raw.f, thanks: raw.t }
    : raw.k === 'n'
    ? { kind: 'nps', question: raw.q, low: raw.l, high: raw.h, askWhy: raw.y !== 0, followUp: raw.f, thanks: raw.t }
    : raw.k === 'p' ? { kind: 'poll', question: raw.q, answers: raw.a, after: raw.r === 't' ? 'thanks' : 'results', message: raw.m } : null)
}
/** How many answers a question has. */
export const answerCount = question => question.kind === 'nps' ? NPS_SCORES.length : question.kind === 'rating' ? ratingSize(question.shape) : question.answers.length
/** Whether an answer is one of this question's: a poll's answer by its place, an NPS score 0 to 10, a rating's stars less one. */
export const answerFits = (question, choice) => Number.isInteger(choice) && choice >= 0 && choice < answerCount(question)
/** What makes two questions the same one, so their answers count together: the kind, the question, a poll's answers and a rating's shape. */
export const answerIdentity = question => JSON.stringify([question.kind, question.question.toLowerCase(), ...(question.kind === 'poll' ? question.answers.map(answer => answer.toLowerCase()) : question.kind === 'rating' ? [question.shape] : [])])
/** A draft's link for one answer. */
export const answerAddress = (host, question, choice) => `${timerHost(host)}/answer/p/${answerPayload(question)}/${choice}`
/** The draft links in an email's HTML or MJML: host, payload and choice of each. */
export const DRAFT_ANSWER = /(https?:\/\/[^/"'<>\s]+)\/answer\/p\/(1\.[A-Za-z0-9_-]+)\/(\d{1,2})(?=["'?&#\s)<]|$)/g

// ── In the email ─────────────────────────────────────────────────────────────

const answerLook = (c, tokens) => ({ fill: hex(c.fill) || LOOK.fill, ink: hex(c.text) || hex(tokens.color?.text) || '#1a1a1a', line: hex(c.outline) || LOOK.outline, radius: Number.isInteger(c.radius) ? c.radius : LOOK.radius })
const questionHTML = text => `<div class="eds-ask-q" style="font-size:20px;line-height:28px;font-weight:700;text-align:center;">${escape(text)}</div>`

/** A poll as email HTML: the question, and each answer a button-like link. content: normalized. */
export function renderPoll(c, { tokens = {}, placeholder = () => '' } = {}) {
  const choices = pollChoices(c)
  if (!c.question || choices.length < POLL_ANSWERS.min) return placeholder(c.question ? 'Give the poll at least two answers' : 'Add the poll’s question')
  const look = answerLook(c, tokens), question = answerQuestion('poll', c)
  const cell = (answer, index) => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;border-collapse:separate;"><tr>`
    + `<td align="center" bgcolor="${look.fill}" style="border:1px solid ${look.line};border-radius:${look.radius}px;background-color:${look.fill};">`
    + `<a href="${escape(answerAddress(c.host, question, index))}" target="_blank" style="color:${look.ink};display:block;padding:12px 16px;font-size:16px;line-height:22px;font-weight:600;text-align:center;text-decoration:none;">${escape(answer.text)}</a>`
    + '</td></tr></table>'
  const rows = []
  if (c.layout === 'two') for (let i = 0; i < choices.length; i += 2) rows.push(choices[i + 1]
    ? `<tr><td width="50%" valign="top" style="width:50%;padding:4px 4px 4px 0;">${cell(choices[i], i)}</td><td width="50%" valign="top" style="width:50%;padding:4px 0 4px 4px;">${cell(choices[i + 1], i + 1)}</td></tr>`
    : `<tr><td colspan="2" align="center" style="padding:4px 0;"><table role="presentation" width="50%" cellpadding="0" cellspacing="0" border="0" style="width:50%;"><tr><td>${cell(choices[i], i)}</td></tr></table></td></tr>`)
  else choices.forEach((answer, i) => rows.push(`<tr><td style="padding:4px 0;">${cell(answer, i)}</td></tr>`))
  return `<div class="eds-poll">${questionHTML(c.question)}<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;margin-top:12px;">${rows.join('')}</table></div>`
}

/** How wide each score is: as wide as it can be, up to 44px, with all 11 on one line where width allows. */
export const npsCell = width => Number.isFinite(width) && width > 0 ? Math.max(28, Math.min(44, Math.floor(width / 11) - 4)) : 44
/**
 * An NPS question as email HTML: the question, then 0 to 10 in a line, each a link, with the words for 0 and 10 under
 * them. On a phone the scores break after 5. Outlook for Windows gets the line as a table of its own.
 */
export function renderNps(c, { tokens = {}, width, placeholder = () => '' } = {}) {
  if (!c.question) return placeholder('Add the NPS question')
  const look = answerLook(c, tokens), question = answerQuestion('nps', c), size = npsCell(width), row = 11 * (size + 4)
  const href = score => escape(answerAddress(c.host, question, score))
  // The text color comes first: the email's template reads a link's first color as its own. Its links lose their
  // margins too, so each score is spaced by the box around it.
  const box = `color:${look.ink};border:1px solid ${look.line};border-radius:${look.radius}px;background-color:${look.fill};font-size:16px;line-height:20px;font-weight:700;text-align:center;text-decoration:none;`
  const score = n => `<span style="display:inline-block;padding:0 2px 4px;"><a href="${href(n)}" target="_blank" style="${box}display:block;box-sizing:border-box;width:${size}px;padding:11px 0;">${n}</a></span>`
  const group = scores => `<span style="display:inline-block;white-space:nowrap;">${scores.map(score).join('')}</span>`
  const outlook = `<table role="presentation" align="center" cellpadding="0" cellspacing="4" border="0"><tr>${NPS_SCORES.map(n => `<td width="${size}" align="center" bgcolor="${look.fill}" style="border:1px solid ${look.line};"><a href="${href(n)}" target="_blank" style="display:block;padding:11px 0;color:${look.ink};font-size:16px;line-height:20px;font-weight:700;text-decoration:none;">${n}</a></td>`).join('')}</tr></table>`
  const words = c.low || c.high ? `<table role="presentation" align="center" width="${row}" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:${row}px;margin:0 auto;"><tr><td align="left" style="padding:4px 2px 0;font-size:14px;line-height:20px;text-align:left;">${escape(c.low)}</td><td align="right" style="padding:4px 2px 0;font-size:14px;line-height:20px;text-align:right;">${escape(c.high)}</td></tr></table>` : ''
  return `<div class="eds-nps">${questionHTML(c.question)}<div style="padding-top:12px;text-align:center;font-size:0;line-height:0;">`
    + `<!--[if mso]>${outlook}<![endif]--><!--[if !mso]><!-->${group(NPS_SCORES.slice(0, 6))}${group(NPS_SCORES.slice(6))}<!--<![endif]--></div>${words}</div>`
}

/**
 * A rating as email HTML: the question, then five stars or two thumbs in a line, each a link. They're letters, not
 * pictures, so they show with images off. U+FE0E keeps a star a letter in its own color where a phone would draw an emoji.
 */
export function renderRating(c, { tokens = {}, width, placeholder = () => '' } = {}) {
  // A star keeps its own color in dark mode, where links take the brand's (eds-star, housemjml.js).
  if (!c.question) return placeholder('Add the rating’s question')
  const question = answerQuestion('rating', c), thumbs = question.shape === 'thumbs', choices = thumbs ? [1, 0] : [0, 1, 2, 3, 4]
  const pad = thumbs ? 14 : 6, room = Number.isFinite(width) && width > 0 ? Math.floor(width / choices.length) - pad * 2 : Infinity
  const size = Math.max(16, Math.min(c.size || RATING.size, room)), color = thumbs ? hex(tokens.color?.text) || '#1a1a1a' : hex(c.color) || RATING.color
  const cell = choice => `<td${thumbs ? '' : ' class="eds-star"'} align="center" style="padding:0;"><a href="${escape(answerAddress(c.host, question, choice))}" target="_blank" title="${ratingWords(question.shape, choice)}" aria-label="${ratingWords(question.shape, choice)}"`
    + ` style="color:${color};display:block;padding:6px ${pad}px;font-family:Arial,'Segoe UI Symbol',sans-serif;font-size:${size}px;line-height:${Math.round(size * 1.15)}px;font-weight:400;text-decoration:none;">${thumbs ? (choice ? '&#128077;' : '&#128078;') : '&#9733;&#65038;'}</a></td>`
  return `<div class="eds-rating">${questionHTML(c.question)}<table role="presentation" align="center" cellpadding="0" cellspacing="0" border="0" style="margin:6px auto 0;"><tr>${choices.map(cell).join('')}</tr></table></div>`
}

export function renderAnswers(kind, content, options) { return kind === 'rating' ? renderRating(content, options) : kind === 'nps' ? renderNps(content, options) : renderPoll(content, options) }

// ── Its results ──────────────────────────────────────────────────────────────

/** Whole percentages that add up to 100 (the largest remainders get the spare points), or all 0 with nothing counted. */
export function shares(counts) {
  const total = counts.reduce((sum, n) => sum + n, 0)
  if (!total) return counts.map(() => 0)
  const exact = counts.map(n => n * 100 / total), out = exact.map(Math.floor)
  let spare = 100 - out.reduce((sum, n) => sum + n, 0)
  for (const i of exact.map((n, i) => [n - Math.floor(n), i]).sort((a, b) => b[0] - a[0]).map(([, i]) => i)) { if (!spare) break; if (counts[i]) { out[i]++; spare-- } }
  return out
}
/** An NPS from the count of each score 0 to 10: { score, promoters, passives, detractors, total }, score null with none. */
export function npsOf(counts) {
  const total = counts.reduce((sum, n) => sum + n, 0), sum = (from, to) => counts.slice(from, to + 1).reduce((a, n) => a + n, 0)
  const promoters = sum(9, 10), passives = sum(7, 8), detractors = sum(0, 6)
  return { score: total ? Math.round((promoters - detractors) * 100 / total) : null, promoters, passives, detractors, total }
}
/** A rating from the count of each answer: { average, up, total }: the average out of 5 to one decimal, or the share of thumbs up. */
export function ratingOf(counts) {
  const total = counts.reduce((sum, n) => sum + n, 0)
  if (!total) return { average: null, up: null, total }
  return counts.length === 2 ? { average: null, up: Math.round(counts[1] * 100 / total), total }
    : { average: Math.round(counts.reduce((sum, n, i) => sum + n * (i + 1), 0) * 10 / total) / 10, up: null, total }
}
