/**
 * Answering inside Gmail and Yahoo: what a poll, an NPS question or a rating (edsAnswers.mjs) shows in the email itself, in the
 * AMP version those apps open, when its "Answer inside Gmail and Yahoo" switch is on. Everyone else gets the normal email, where a
 * tap opens the page (answerPage.mjs).
 *
 *   ask       the block as the email draws it, its links as buttons (backend/services/emailExport/ampEmail.js), each a form of its own:
 *             AMP tells which button was pressed by which has the focus, and Safari gives a pressed button none
 *   results   a poll's: each answer's share, theirs marked, then the button
 *   why       an NPS question's or a rating's: what they gave, and the follow-up question
 *   thanks    the message, then the button
 *
 * The AMP version can't run a script. Each step is in the email from the start, and what the server replies (backend/routes/
 * answers.js) says which one shows: { step, choice, percent, voter }, kept as the state q{number}. The editor's preview draws one step, filled in.
 *
 * Colors come from the text around the block, because a row can have any background; the button is the brand's main one.
 */
import { ANSWER_KINDS, THANKS_MESSAGE, RESULTS_MESSAGE, ratingWords } from './edsAnswers.mjs'

/** What a carousel or an accordion with its Gmail and Yahoo switch on has in the HTML, so the AMP version makes it move (ampEmail.js). A saved component keeps it. */
export const IN_EMAIL_CLASS = 'eds-in-email'
const IN_EMAIL_KINDS = [...ANSWER_KINDS, 'carousel', 'accordion']
/** Whether anything in some blocks works inside Gmail and Yahoo, nested sections included: a question answered there, a carousel or an accordion. */
export function worksInEmail(value) {
  if (!value || typeof value !== 'object') return false
  if (IN_EMAIL_KINDS.includes(value.kind) && value.content && typeof value.content === 'object') return value.content.inEmail === true
  return Object.values(value).some(worksInEmail)
}

const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
export const NOT_SAVED = 'That didn’t save. Please tap your answer again.'
export const NOT_SENT = 'That didn’t save. Please try again.'
const PLAIN = { fill: '#1a1a1a', label: '#ffffff', radius: 4, weight: 700 }

/** The CSS of the steps, once for an email. results: whether one shows results, whose bars need a rule for each width. */
export const answerSteps = ({ results = true } = {}) => [
  '.ea-hide{display:none}',
  '.ea-error{display:none;margin-top:12px;padding:10px 12px;border-radius:4px;background-color:#fdecea;color:#8f1d14;font-size:15px;line-height:21px;text-align:center}',
  'form.amp-form-submit-error .ea-error,.ea-error.ea-failed{display:block}', 'form.amp-form-submitting{opacity:.5}',
  '.ea-q{font-size:20px;line-height:28px;font-weight:700;text-align:center}',
  '.ea-p{padding-top:8px;font-size:16px;line-height:24px;text-align:center}',
  '.ea-given{font-size:16px;line-height:24px;text-align:center}',
  '.ea-label{display:block;padding:14px 0;font-size:18px;line-height:26px;font-weight:700;text-align:center}',
  '.ea-words{display:block;box-sizing:border-box;width:100%;height:116px;margin:0;padding:12px 14px;border:1px solid #8a8a94;border-radius:6px;background-color:#ffffff;color:#1a1a1a;font-family:inherit;font-size:16px;line-height:24px;resize:none}',
  '.ea-go{padding-top:16px;text-align:center}',
  '.ea-star{display:inline-block;padding:0 4px;font-family:Arial,sans-serif;font-size:34px;line-height:40px}', '.ea-faint{color:#d4d4d8}',
  ...(results ? [
    '.ea-row{padding-top:18px;text-align:left}', '.ea-first{padding-top:20px}',
    '.ea-line{width:100%;border-collapse:collapse}', '.ea-line td{padding:0 0 6px;font-size:16px;line-height:22px;text-align:left}', '.ea-line td.ea-share{padding-left:12px;text-align:right;white-space:nowrap}',
    '.ea-mine .ea-line td{font-weight:700}',
    '.ea-track{position:relative;height:12px}', '.ea-rail{position:absolute;top:0;left:0;width:100%;height:12px;border-radius:4px;background-color:currentColor;opacity:.12}',
    '.ea-fill{position:relative;height:12px;border-radius:4px;background-color:currentColor;opacity:.45}', '.ea-mine .ea-fill{opacity:1}',
    '.ea-yours{display:none;padding-top:4px;font-size:14px;line-height:20px}', '.ea-mine .ea-yours{display:block}',
    ...Array.from({ length: 101 }, (_, n) => `.ea-w${n}{width:${n}%}`),
  ] : []),
].join('')

const buttonStyle = look => { const { fill, label, radius, weight } = { ...PLAIN, ...look }
  return `display:inline-block;box-sizing:border-box;margin:0;padding:13px 28px;border:1px solid ${label};border-radius:${radius}px;background-color:${fill};color:${label};font-family:inherit;font-size:16px;line-height:22px;font-weight:${weight};text-align:center;text-decoration:none;` }
const goOn = (question, look, href) => question.buttonLabel && href ? `<div class="ea-go"><a href="${escape(href)}" target="_blank" style="${buttonStyle(look)}">${escape(question.buttonLabel)}</a></div>` : ''

/** How each changing part is written. q: the state's name. In a preview there's none, and the parts are filled in. */
const bound = q => ({
  text: (expression, sample = '') => `<span [text]="${q}.${expression}">${sample}</span>`,
  when: (test, on, off) => ` class="${off}" [class]="${q}.${test}?'${on}':'${off}'"`,
  bar: i => ` class="ea-fill ea-w0" [class]="'ea-fill ea-w'+${q}.percent[${i}]"`,
})
const filled = ({ choice = 0, percent = [] }) => ({
  text: expression => { const at = /^percent\[(\d+)\]/.exec(expression); return String(at ? `${percent[at[1]] ?? 0}%` : expression === 'choice' ? choice : '') },
  when: (test, on, off) => { const [, sign, n] = /^choice(==|>=)(\d+)$/.exec(test); return ` class="${(sign === '==' ? choice === Number(n) : choice >= Number(n)) ? on : off}"` },
  bar: i => ` class="ea-fill ea-w${percent[i] ?? 0}"`,
})

const resultsStep = (question, look, part, go) => `<div class="ea-q">${escape(question.question)}</div><div class="ea-p">${escape(question.message || RESULTS_MESSAGE)}</div>`
  + question.answers.map((answer, i) => `<div${part.when(`choice==${i}`, 'ea-mine', 'ea-other')}><div class="ea-row${i ? '' : ' ea-first'}"><table role="presentation" class="ea-line" cellpadding="0" cellspacing="0" border="0"><tr><td>${escape(answer)}</td><td class="ea-share">${part.text(`percent[${i}]+'%'`, '0%')}</td></tr></table>`
    + `<div class="ea-track"><div class="ea-rail"></div><div${part.bar(i)}></div></div><div class="ea-yours">Your answer</div></div></div>`).join('') + goOn(question, look, go)
const thanksStep = (question, look, go) => `<div class="ea-q">${escape((question.kind === 'poll' ? question.message : question.thanks) || THANKS_MESSAGE)}</div>${goOn(question, look, go)}`
const whyStep = (question, look, part, { open, close, id }) => {
  const thumbs = question.shape === 'thumbs', given = question.kind === 'nps' ? `<div class="ea-given">Your score: <strong>${part.text('choice')}</strong></div>`
    : `<div class="ea-given">${(thumbs ? [1, 0] : [0, 1, 2, 3, 4]).map(n => thumbs
      ? `<span${part.when(`choice==${n}`, 'ea-star', 'ea-hide')} title="${ratingWords('thumbs', n)}">${n ? '&#128077;' : '&#128078;'}</span>`
      : `<span class="ea-star" style="color:${/^#[0-9a-f]{6}$/i.test(look?.star || '') ? look.star : '#f5a623'};"><span${part.when(`choice>=${n}`, 'ea-on', 'ea-faint')}>&#9733;&#65038;</span></span>`).join('')}</div>`
  return `${open}${given}<label class="ea-label" for="${id}">${escape(question.followUp || (question.kind === 'rating' ? 'What’s the main reason for your rating?' : 'What’s the main reason for your score?'))}</label>`
    + `<textarea class="ea-words" id="${id}" name="reason" rows="4" maxlength="1000" required></textarea><div class="ea-go"><button type="submit" style="${buttonStyle(look)}">Send</button></div><div class="ea-error" role="alert">${NOT_SENT}</div>${close}`
}
const asksWhy = question => question.kind !== 'poll' && question.askWhy
const showsResults = question => question.kind === 'poll' && question.after === 'results'

/** One answer, as a form: button is the button's HTML, display how the link it stands for was shown. */
export const answerForm = ({ id, base, contact, choice, display = 'block', button }) =>
  `<form method="post" action-xhr="${escape(`${base}/amp`)}" style="display:${display === 'inline-block' ? display : 'block'};margin:0;" on="submit:AMP.setState({q${id}x:0});submit-success:AMP.setState({q${id}:event.response});submit-error:AMP.setState({q${id}x:1})">`
  + `<input type="hidden" name="choice" value="${Number(choice)}"><input type="hidden" name="c" value="${escape(contact)}">${button}</form>`

/**
 * A question's block in the AMP version. ask: the block's HTML with its answers as buttons (answerForm). base: where its answers go,
 * {host}/answer/{signature}/{id}. contact: who the email goes to, as the platform writes it. copy: which one this is, where an email has the question twice.
 */
export function answerInAmp({ question, look, id, base, contact, ask, copy = 0 }) {
  const q = `q${id}`, part = bound(q), who = `<input type="hidden" name="c" value="${escape(contact)}">`
  const form = path => `<form method="post" action-xhr="${escape(`${base}/${path}`)}" on="submit-success:AMP.setState({${q}:event.response})">${who}`
  const shows = (step, html) => `<div class="ea-hide" [class]="${q}.step=='${step}'?'ea-step':'ea-hide'" aria-live="polite">${html}</div>`
  // The button goes by way of the server, which counts it, then opens its page.
  const go = question.buttonLink ? `${base}/go?c=${contact}` : ''
  return `<div class="ea-step" [class]="${q}.step?'ea-hide':'ea-step'">${ask}<div class="ea-error" [class]="${q}x?'ea-error ea-failed':'ea-error'" role="alert">${NOT_SAVED}</div></div>`
    + (showsResults(question) ? shows('results', resultsStep(question, look, part, go)) : '')
    + (asksWhy(question) ? shows('why', whyStep(question, look, part, { open: `${form('amp/why')}<input type="hidden" name="v" value="" [value]="${q}.voter">`, close: '</form>', id: `why-${id}${copy ? `-${copy}` : ''}` })) : '')
    + (showsResults(question) ? '' : shows('thanks', thanksStep(question, look, go)))
}
/** The state shown after an answer: { step, choice, percent }. percent: a poll's shares (edsAnswers.mjs shares). */
export const stepAfter = (question, choice, percent) => showsResults(question) ? { step: 'results', choice, percent } : asksWhy(question) ? { step: 'why', choice } : { step: 'thanks', choice }

/** One step as HTML with nothing to send, for the editor's preview. state: as stepAfter gives. */
export function answerStep(question, look, state) {
  const part = filled(state), go = question.buttonLink ? question.buttonLink : ''
  return state.step === 'results' ? resultsStep(question, look, part, go) : state.step === 'why' ? whyStep(question, look, part, { open: '<div>', close: '</div>', id: 'why' }).replace('type="submit"', 'type="button"') : thanksStep(question, look, go)
}
