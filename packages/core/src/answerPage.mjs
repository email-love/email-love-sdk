/**
 * The page a poll's, an NPS question's or a rating's answer opens (edsAnswers.mjs), in the brand's logo, colors, font and button
 * (edsCalendar.mjs eventLook). The server sends it (backend/routes/answers.js), and the editor shows it as a preview.
 *
 *   count     the answer tapped, being counted: a form the page's one script sends at once, or a button without it
 *   results   a poll's: each answer's share, theirs marked, then the button
 *   thanks    a poll's without results, and an NPS question's or a rating's once it's answered: the message, then the button
 *   why       an NPS question's or a rating's: their score, a way to change it, and the follow-up question
 *
 * Nothing in it is trusted: every value is escaped, colors and sizes are checked where they're read (eventLook).
 */
import { fontStack, googleFont, googleFontHref } from './edsFonts.mjs'
import { eventButtonShows } from './edsCalendar.mjs'
import { NPS_SCORES, RESULTS_MESSAGE, THANKS_MESSAGE, ratingWords, shares } from './edsAnswers.mjs'

const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
const PLAIN = { page: '#ffffff', ink: '#1a1a1a', fill: '#1a1a1a', label: '#ffffff', radius: 4, font: '', fallback: '', weight: 400, logo: '', alt: '', width: 168 }
const channels = color => [1, 3, 5].map(i => parseInt(color.slice(i, i + 2), 16))
/** a over b, share of a: 0 to 1. */
const mix = (a, b, share) => `#${channels(a).map((n, i) => Math.round(n * share + channels(b)[i] * (1 - share)).toString(16).padStart(2, '0')).join('')}`

/** What the page may do. nonce: its script's, new for each visit. */
export const answerPagePolicy = nonce => `default-src 'none'; img-src https: http: data:; style-src 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; script-src 'nonce-${nonce}'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'`

// Runs in the visitor's browser: who they are on this device (a random word, kept here), so answering again changes
// their answer rather than adding one, then sends the answer.
const COUNT = `(function () {
  var form = document.getElementById('count'), who = ''
  try { who = localStorage.getItem('emaillove-answer') || '' } catch (e) {}
  if (!/^[A-Za-z0-9_-]{22}$/.test(who)) {
    var bytes = new Uint8Array(16); crypto.getRandomValues(bytes)
    who = btoa(String.fromCharCode.apply(null, bytes)).replace(/\\+/g, '-').replace(/\\//g, '_').slice(0, 22)
    try { localStorage.setItem('emaillove-answer', who) } catch (e) {}
  }
  form.elements.voter.value = who
  form.submit()
})()`

function shell({ title, look, body, nonce, script }) {
  const { page, ink, fill, label, radius, font, fallback, weight } = look
  const stack = font ? fontStack(font, fallback) || `'${font}', ${fallback ? `'${fallback}', ` : ''}Arial, sans-serif` : 'Arial, sans-serif'
  const web = googleFont(font) ? `<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="${escape(googleFontHref(font, [400, weight, 700]))}">` : ''
  const outlined = eventButtonShows(look) ? '' : ` border: 1px solid ${label};`
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<meta name="color-scheme" content="light">
<title>${escape(title)}</title>
<link rel="icon" href="data:,">
${web}
<style>
body { margin: 0; background: ${page}; color: ${ink}; font: 17px/26px ${stack}; text-align: center; -webkit-text-size-adjust: 100%; }
main { box-sizing: border-box; max-width: 480px; margin: 0 auto; padding: 48px 24px; overflow-wrap: break-word; }
.logo { display: block; max-width: 100%; max-height: 120px; height: auto; margin: 0 auto 44px; object-fit: contain; }
.brand { margin: 0 0 44px; font-weight: 700; }
.note { margin: -24px 0 32px; padding: 8px 12px; border-radius: 8px; background: ${mix(ink, page, 0.08)}; font-size: 14px; line-height: 20px; }
h1 { margin: 0; font-size: 26px; line-height: 32px; font-weight: 700; text-wrap: balance; }
p { margin: 10px 0 0; text-wrap: balance; }
.results { display: flex; flex-direction: column; gap: 18px; margin-top: 28px; text-align: left; }
.line { display: flex; justify-content: space-between; gap: 12px; padding-bottom: 6px; font-size: 17px; line-height: 22px; }
.mine .line { font-weight: 700; }
.track { height: 12px; border-radius: 4px; background: ${mix(ink, page, 0.08)}; }
.bar { height: 12px; border-radius: 4px; background: ${mix(fill, page, 0.45)}; }
.mine .bar { background: ${fill}; }
.yours { padding-top: 4px; font-size: 14px; line-height: 20px; }
.score { margin: 0 0 28px; font-size: 15px; line-height: 22px; }
details { margin: 0 0 28px; }
summary { display: inline; cursor: pointer; }
summary u { margin-left: 6px; text-underline-offset: 3px; }
summary::-webkit-details-marker { display: none; }
.scores { display: flex; flex-wrap: wrap; justify-content: center; gap: 6px; margin-top: 14px; }
.scores a { box-sizing: border-box; width: 44px; padding: 10px 0; border: 1px solid ${mix(ink, page, 0.3)}; border-radius: ${radius}px; color: inherit; font-weight: 700; text-decoration: none; }
.scores a[aria-current] { background: ${fill}; border-color: ${fill}; color: ${label}; }
.stars { display: flex; justify-content: center; gap: 2px; margin: 4px 0 28px; }
.rated { margin: 0; font-size: 15px; line-height: 22px; }
.stars a { box-sizing: border-box; min-width: 44px; padding: 4px; color: ${mix(ink, page, 0.3)}; font-size: 34px; line-height: 40px; text-decoration: none; }
.stars a.on { color: ${fill}; }
.thumbs a { padding: 4px 12px; opacity: .45; }
.thumbs a.on { opacity: 1; }
label { display: block; font-size: 22px; line-height: 30px; font-weight: 700; text-wrap: balance; }
textarea { box-sizing: border-box; display: block; width: 100%; min-height: 128px; margin-top: 16px; padding: 12px 14px; border: 1px solid ${mix(ink, page, 0.3)}; border-radius: 8px; background: #ffffff; color: #1a1a1a; font: inherit; resize: vertical; }
.go, button { display: block; box-sizing: border-box; width: 100%; margin-top: 32px; padding: 13px 16px; border: 0; border-radius: ${radius}px; background: ${fill}; color: ${label}; font: inherit; font-weight: ${weight}; text-decoration: none; cursor: pointer;${outlined} }
textarea + button { margin-top: 16px; }
a:focus-visible, button:focus-visible, textarea:focus-visible, summary:focus-visible { outline: 3px solid ${ink}; outline-offset: 2px; }
</style>
</head>
<body>
<main>
${body}
</main>
${script && nonce ? `<script nonce="${nonce}">${script}</script>\n` : ''}</body>
</html>
`
}

const top = look => look.logo ? `<img class="logo" src="${escape(look.logo)}" alt="${escape(look.alt)}" width="${look.width}">` : look.alt ? `<p class="brand">${escape(look.alt)}</p>` : ''
const button = (question, href) => question.buttonLabel && href ? `<a class="go" href="${escape(href)}" rel="noreferrer">${escape(question.buttonLabel)}</a>` : ''

/**
 * One step of the page. contact: the contact ID the email's link carried, sent with the answer. question: as kept (edsAnswers.mjs readAnswerQuestion). look: eventLook's, or null for a plain one.
 * step: { step: 'count', choice } | { step: 'results', counts, mine } | { step: 'thanks' } | { step: 'why', score }.
 * to: the page's addresses: { count, why, go, score(n) }; voter: who's answering, for the forms. preview: in the editor,
 * where nothing is sent.
 */
export function answerPage(question, look, step, { to = {}, voter = '', contact = '', nonce = '', preview = false } = {}) {
  const shown = look || PLAIN, head = `${top(shown)}${preview ? '<p class="note">Preview. Nothing here is counted.</p>' : ''}`
  const page = (body, script) => shell({ title: question.question, look: shown, body: `${head}\n${body}`, nonce, script })
  const hidden = voter ? `<input type="hidden" name="voter" value="${escape(voter)}">` : ''
  if (step.step === 'count') {
    const picked = question.kind === 'nps' ? `Your score: ${step.choice}` : question.kind === 'rating' ? ratingWords(question.shape, step.choice) : question.answers[step.choice]
    return page(`<h1>${escape(question.question)}</h1>\n<p>${escape(picked)}</p>
<form id="count" method="post" action="${escape(to.count || '')}"><input type="hidden" name="voter" value="">${contact ? `<input type="hidden" name="contact" value="${escape(contact)}">` : ''}
<noscript><button type="submit">Send my answer</button></noscript></form>`, preview ? '' : COUNT)
  }
  if (step.step === 'results') {
    const percent = shares(step.counts)
    const rows = question.answers.map((answer, i) => `<div${i === step.mine ? ' class="mine"' : ''}><div class="line"><span>${escape(answer)}</span><span>${percent[i]}%</span></div>`
      + `<div class="track"><div class="bar" style="width:${percent[i]}%"></div></div>${i === step.mine ? '<div class="yours">Your answer</div>' : ''}</div>`).join('\n')
    return page(`<h1>${escape(question.question)}</h1>\n<p>${escape(question.message || RESULTS_MESSAGE)}</p>\n<div class="results">\n${rows}\n</div>\n${button(question, to.go)}`)
  }
  if (step.step === 'why') {
    const rating = question.kind === 'rating', thumbs = question.shape === 'thumbs'
    const marks = !rating ? '' : `<nav class="stars${thumbs ? ' thumbs' : ''}" aria-label="Your rating">${(thumbs ? [1, 0] : [0, 1, 2, 3, 4]).map(n =>
      `<a href="${escape(to.score?.(n) || '#')}" aria-label="${ratingWords(question.shape, n)}"${n === step.score ? ' aria-current="true"' : ''}${(thumbs ? n === step.score : n <= step.score) ? ' class="on"' : ''}>${thumbs ? (n ? '&#128077;' : '&#128078;') : '&#9733;&#65038;'}</a>`).join('')}</nav>`
    const scores = NPS_SCORES.map(n => `<a href="${escape(to.score?.(n) || '#')}"${n === step.score ? ' aria-current="true"' : ''}>${n}</a>`).join('')
    const given = rating ? `<p class="rated">Your rating</p>${marks}` : `<details><summary>Your score: ${step.score}<u>Change</u></summary><nav class="scores" aria-label="Scores">${scores}</nav></details>`
    return page(`${given}
<form method="post" action="${escape(to.why || '')}">${hidden}<label for="why">${escape(question.followUp || (rating ? 'What’s the main reason for your rating?' : 'What’s the main reason for your score?'))}</label>
<textarea id="why" name="reason" maxlength="1000"></textarea>
<button type="${preview ? 'button' : 'submit'}">Send</button></form>`)
  }
  const said = question.kind === 'poll' ? question.message : question.thanks
  return page(`<h1>${escape(said || THANKS_MESSAGE)}</h1>\n${button(question, to.go)}`)
}

/** What an address that isn't a sent email's shows: nothing that's written in it. */
export const noAnswerPage = preview => shell({ title: 'Your answer', look: PLAIN, body: preview
  ? '<h1>This is a preview</h1>\n<p>The page opens from the email once it’s sent. Send yourself a test to see it.</p>'
  : '<h1>This link isn’t right</h1>\n<p>Open it from the email again.</p>' })
