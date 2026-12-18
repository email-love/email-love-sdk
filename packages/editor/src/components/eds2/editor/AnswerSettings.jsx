// The Poll, NPS and Rating blocks' settings (shared/edsAnswers.mjs), and a preview of the page their answers open.
import { useContext, useEffect, useState } from 'react'
import { ArrowRight, GripVertical, Plus, Trash2, X } from 'lucide-react'
import { ANSWER_CORNERS, ANSWER_MAX, POLL_ANSWERS, POLL_LAYOUTS, RATING_SHAPES, RATING_SIZE, RESULTS_MESSAGE, SAVE_AS, SAVE_AS_MAX, THANKS_MESSAGE, answerQuestion, pollChoices, shares } from '../../../../../core/src/edsAnswers.mjs'
import { answerStep, answerSteps } from '../../../../../core/src/answerInEmail.mjs'
import { answerPage } from '../../../../../core/src/answerPage.mjs'
import { eventLook } from '../../../../../core/src/edsCalendar.mjs'
import { frameColorScheme } from '../../../../../core/src/edsFrameColorScheme.mjs'
import { normalizeContent } from '../../../../../core/src/edsContent.mjs'
import { LinkInput, Prop, TextSetting } from './settingInputs'
import { InEmailSwitch, useWorkingInEmail } from './InEmailAnswers'
import CommitInput from './CommitInput'
import { EditorTools } from './fields'
import { ColorInput } from '../ColorPicker'
import { SpacingField } from '../../ui/SpacingInput'

const newId = () => globalThis.crypto?.randomUUID?.() || Math.random().toString(36).slice(2)

/** The look an answer has: its fill, text, outline and corners. A fixed template keeps it. */
function AnswerLook({ content, set, structural, palette, tokens, children }) {
  const color = (label, key, name, placeholder = '') => <Prop label={label}><ColorInput label={name} value={content[key]} placeholder={placeholder} palette={palette} disabled={!structural} onChange={value => set({ [key]: value })} /></Prop>
  return <section className="cc-sec"><h3>Style</h3>
    {children}
    {color('Fill', 'fill', 'Fill color')}
    {color('Text', 'text', 'Text color', tokens?.color?.text || '#1a1a1a')}
    {color('Outline', 'outline', 'Outline color')}
    <Prop label="Corners"><SpacingField label="Corners" value={content.radius} min={ANSWER_CORNERS.min} max={ANSWER_CORNERS.max} suffix="px" required disabled={!structural} onCommit={radius => set({ radius })} /></Prop>
  </section>
}

const SAMPLE = [42, 27, 19, 12, 8, 5]
/** What the email itself shows after an answer, inside Gmail or Yahoo, in the brand's look. */
function inEmailHtml(question, look, content, { step, score, mine, counts }) {
  const state = { step, choice: score ?? mine ?? 0, ...(counts ? { percent: shares(counts) } : {}) }
  return `<!doctype html><html><head><style>${answerSteps({ results: step === 'results' })}body{margin:0;padding:32px 24px;background:${look.page};color:${look.ink};font-family:${[look.font && `'${look.font}'`, look.fallback || 'Arial, sans-serif'].filter(Boolean).join(',').replace(/[<>{};]/g, '')}}</style></head><body>${answerStep(question, { ...look, star: content.color }, state)}</body></html>`
}

/** What people see once they answer, in a phone-sized frame: the page, and the email itself when it's answered inside Gmail and Yahoo. Nothing is counted. */
function PagePreview({ kind, content, tokens, onClose }) {
  const question = answerQuestion(kind, content)
  const steps = kind !== 'poll'
    ? [[question.askWhy ? 'Follow-up' : 'Thank you', { step: question.askWhy ? 'why' : 'thanks', score: kind === 'nps' ? 9 : question.shape === 'thumbs' ? 1 : 4 }], ...(question.askWhy ? [['Thank you', { step: 'thanks' }]] : [])]
    : [[question.after === 'thanks' ? 'Thank you' : 'Results', question.after === 'thanks' ? { step: 'thanks' } : { step: 'results', counts: question.answers.map((_, i) => SAMPLE[i] ?? 4), mine: 0 }]]
  const [shown, setShown] = useState(0)
  const inside = question.inEmail === true, [gmail, setGmail] = useState(inside), working = useWorkingInEmail()
  useEffect(() => { const close = event => { if (event.key === 'Escape') onClose() }; window.addEventListener('keydown', close); return () => window.removeEventListener('keydown', close) }, [onClose])
  const look = eventLook(tokens || {}), step = steps[Math.min(shown, steps.length - 1)][1]
  const html = inside && gmail ? inEmailHtml(question, look, content, step) : answerPage(question, look, step, { preview: true, to: { go: '#', why: '#', score: () => '#' } })
  const stepButtons = steps.length > 1 && <div className="eds-show-on" role="group" aria-label="Which step">{steps.map(([label], i) =>
    <button key={label} type="button" aria-pressed={shown === i} onClick={() => setShown(i)}>{label}</button>)}</div>
  return <div className="eds-answer-preview" onClick={event => { if (event.target === event.currentTarget) onClose() }} role="dialog" aria-modal="true" aria-label="After they answer">
    <div className="eds-answer-preview-card">
      <div className="eds-answer-preview-head">
        <strong>After they answer</strong>
        {inside && <div className="eds-show-on" role="group" aria-label="Where they answer">{[['Gmail', true], ['Page', false]].map(([label, on]) =>
          <button key={label} type="button" aria-pressed={gmail === on} onClick={() => setGmail(on)}>{label}</button>)}</div>}
        {!inside && stepButtons}
        <button type="button" className="eds-tool-icon" aria-label="Close the preview" onClick={onClose}><X size={16} /></button>
      </div>
      {inside && gmail && !working?.gmail && <div className="eds-answer-preview-strip">People see this once you’re approved.</div>}
      {inside && stepButtons && <div className="eds-answer-preview-steps">{stepButtons}</div>}
      <iframe title="Answer page preview" srcDoc={frameColorScheme(html, 'light')} sandbox="" width="375" height="640" />
    </div>
  </div>
}

function PreviewLink({ onOpen, inEmail }) {
  return <button type="button" className="eds-answer-link" onClick={onOpen}>{inEmail ? 'Preview the answer' : 'Preview the page'}<ArrowRight size={14} aria-hidden="true" /></button>
}

/** What a connection needs before answers can be sent to it. */
const FIXES = {
  reconnect: ['Reconnect Klaviyo', ' so Builder can send answers to it.'],
  track_key: ['Add your Track API key', ' to the Customer.io connection so Builder can send answers to it.'],
}

/** Whether answers also go to the person's profile in Klaviyo or Customer.io, and what they're saved as there. Shown once one is connected. */
function SendAnswers({ kind, content, set }) {
  const load = useContext(EditorTools).answerPlatforms
  const [platforms, setPlatforms] = useState([])
  useEffect(() => { let live = true; load?.().then(found => { if (live) setPlatforms(found || []) }, () => {}); return () => { live = false } }, [load])
  const on = content.send === true
  if (!platforms.length && !on) return null
  const fix = platforms.find(platform => !platform.ready)
  return <>
    <label className="cc-prop" title="Saves each answer on the person’s profile, where it can start a flow"><span className="cc-prop-label">Send answers to {platforms.length === 1 ? platforms[0].name : 'your platform'}</span><input type="checkbox" role="switch" checked={on} onChange={event => set(event.target.checked ? { who: true, send: true, saveAs: content.saveAs || SAVE_AS[kind] } : { send: undefined, saveAs: undefined })} /></label>
    {on && <>
      <TextSetting label="Save as" value={content.saveAs || SAVE_AS[kind]} maxLength={SAVE_AS_MAX} placeholder={SAVE_AS[kind]} onCommit={saveAs => set({ saveAs: saveAs.trim() || SAVE_AS[kind] })} />
      {fix && <p className="eds-answer-note"><a href={fix.id === 'klaviyo' ? '/integrations/klaviyo' : '/integrations'} target="_blank" rel="noreferrer">{FIXES[fix.fix][0]}</a>{FIXES[fix.fix][1]}</p>}
    </>}
  </>
}

/** What comes after the answer: the page's message, an optional button, and whether to save who answered (services/answers/contact.js). */
function AfterAnswer({ kind, content, set, onPreview, children }) {
  return <section className="cc-sec"><h3>After they answer</h3>
    {children}
    <TextSetting label="Button label" value={content.buttonLabel} maxLength={ANSWER_MAX.button} placeholder="No button" onCommit={buttonLabel => set({ buttonLabel })} />
    <LinkInput label="Button link" value={content.buttonLink} onCommit={buttonLink => set({ buttonLink })} />
    <InEmailSwitch content={content} set={set} />
    <label className="cc-prop" title="Adds each person’s contact ID from your email platform to the CSV in Reports › Answers"><span className="cc-prop-label">Save who answered</span><input type="checkbox" role="switch" checked={content.who === true} onChange={event => set(event.target.checked ? { who: true } : { who: false, send: undefined, saveAs: undefined })} /></label>
    <SendAnswers kind={kind} content={content} set={set} />
    <PreviewLink onOpen={onPreview} inEmail={content.inEmail === true} />
  </section>
}

export function PollSettings({ content: saved, onChange, structural, palette = [], tokens }) {
  const content = normalizeContent('poll', saved).value
  const [preview, setPreview] = useState(false)
  const set = patch => onChange({ ...content, ...patch })
  const answers = content.answers
  const [dragging, setDragging] = useState(null)
  const setAnswer = (index, text) => set({ answers: answers.map((answer, i) => i === index ? { ...answer, text } : answer) })
  const move = (from, to) => { if (from === to) return; const next = [...answers]; next.splice(to, 0, next.splice(from, 1)[0]); set({ answers: next }) }
  const after = content.after
  // The message the page shows changes with it, unless it's been written over.
  const chooseAfter = value => set({ after: value, message: [RESULTS_MESSAGE, THANKS_MESSAGE, ''].includes(content.message) ? (value === 'thanks' ? THANKS_MESSAGE : RESULTS_MESSAGE) : content.message })
  return <>
    <section className="cc-sec"><h3>Poll</h3>
      <TextSetting label="Question" value={content.question} maxLength={ANSWER_MAX.question} onCommit={question => set({ question })} />
      <div className="eds-setting"><div className="block mb-1 text-small font-medium text-zinc-700">Answers</div>
        <div className="eds-answer-list">{answers.map((answer, index) =>
          <div key={answer.id} className={`eds-answer-row${dragging === index ? ' is-dragging' : ''}`} draggable={structural && answers.length > 1}
            onDragStart={event => { setDragging(index); event.dataTransfer.effectAllowed = 'move' }} onDragEnd={() => setDragging(null)}
            onDragOver={event => { if (dragging !== null) event.preventDefault() }} onDrop={event => { event.preventDefault(); if (dragging !== null) move(dragging, index); setDragging(null) }}>
            <span className="eds-answer-grip" aria-hidden="true"><GripVertical size={14} /></span>
            <CommitInput aria-label={`Answer ${index + 1}`} value={answer.text} maxLength={ANSWER_MAX.answer} onCommit={text => setAnswer(index, text)}
              className="w-full px-3 py-2 border border-zinc-200 rounded text-sm focus:outline-none focus:ring-2 focus:ring-primary bg-white"
              onKeyDown={event => { if (event.altKey && ['ArrowUp', 'ArrowDown'].includes(event.key)) { event.preventDefault(); const to = index + (event.key === 'ArrowUp' ? -1 : 1); if (to >= 0 && to < answers.length) move(index, to) } }} />
            <button type="button" className="eds-tool-icon" aria-label={`Remove answer ${index + 1}`} disabled={!structural || answers.length <= POLL_ANSWERS.min}
              onClick={() => set({ answers: answers.filter((_, i) => i !== index) })}><Trash2 size={14} /></button>
          </div>)}</div>
        {structural && answers.length < POLL_ANSWERS.max && <button type="button" className="eds-answer-link" onClick={() => set({ answers: [...answers, { id: newId(), text: `Answer ${answers.length + 1}` }] })}>
          <Plus size={14} aria-hidden="true" />Add an answer</button>}
      </div>
    </section>
    <AfterAnswer kind="poll" content={content} set={set} onPreview={() => setPreview(true)}>
      <div className="eds-show-on" role="group" aria-label="What the page shows">{[['results', 'Results'], ['thanks', 'Thanks only']].map(([value, label]) =>
        <button key={value} type="button" aria-pressed={after === value} onClick={() => chooseAfter(value)}>{label}</button>)}</div>
      <TextSetting label="Message" value={content.message} maxLength={ANSWER_MAX.message} placeholder={after === 'thanks' ? THANKS_MESSAGE : RESULTS_MESSAGE} onCommit={message => set({ message })} />
    </AfterAnswer>
    <AnswerLook content={content} set={set} structural={structural} palette={palette} tokens={tokens}>
      <Prop label="Layout"><select aria-label="Answer layout" value={content.layout} disabled={!structural} onChange={event => set({ layout: event.target.value })}>
        {Object.entries(POLL_LAYOUTS).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></Prop>
    </AnswerLook>
    {preview && pollChoices(content).length >= POLL_ANSWERS.min && content.question && <PagePreview kind="poll" content={content} tokens={tokens} onClose={() => setPreview(false)} />}
  </>
}

/** What an NPS question and a rating ask and say on their page. */
function AskWhy({ content, set }) {
  return <>
    <label className="cc-prop"><span className="cc-prop-label">Ask why</span><input type="checkbox" role="switch" checked={content.askWhy} onChange={event => set({ askWhy: event.target.checked })} /></label>
    {content.askWhy && <TextSetting label="Follow-up question" value={content.followUp} maxLength={ANSWER_MAX.message} onCommit={followUp => set({ followUp })} />}
    <TextSetting label="Thank-you message" value={content.thanks} maxLength={ANSWER_MAX.message} placeholder={THANKS_MESSAGE} onCommit={thanks => set({ thanks })} />
  </>
}

export function RatingSettings({ content: saved, onChange, structural, palette = [], tokens }) {
  const content = normalizeContent('rating', saved).value
  const [preview, setPreview] = useState(false)
  const set = patch => onChange({ ...content, ...patch })
  return <>
    <section className="cc-sec"><h3>Rating</h3>
      <TextSetting label="Question" value={content.question} maxLength={ANSWER_MAX.question} onCommit={question => set({ question })} />
      <div className="eds-show-on" role="group" aria-label="Rate with">{Object.entries(RATING_SHAPES).map(([value, label]) =>
        <button key={value} type="button" aria-pressed={content.shape === value} disabled={!structural} onClick={() => set({ shape: value })}>{label}</button>)}</div>
    </section>
    <AfterAnswer kind="rating" content={content} set={set} onPreview={() => setPreview(true)}><AskWhy content={content} set={set} /></AfterAnswer>
    <section className="cc-sec"><h3>Style</h3>
      {content.shape === 'stars' && <Prop label="Color"><ColorInput label="Star color" value={content.color} palette={palette} disabled={!structural} onChange={color => set({ color })} /></Prop>}
      <Prop label="Size"><SpacingField label="Size" value={content.size} min={RATING_SIZE.min} max={RATING_SIZE.max} suffix="px" required disabled={!structural} onCommit={size => set({ size })} /></Prop>
    </section>
    {preview && content.question && <PagePreview kind="rating" content={content} tokens={tokens} onClose={() => setPreview(false)} />}
  </>
}

export function NpsSettings({ content: saved, onChange, structural, palette = [], tokens }) {
  const content = normalizeContent('nps', saved).value
  const [preview, setPreview] = useState(false)
  const set = patch => onChange({ ...content, ...patch })
  return <>
    <section className="cc-sec"><h3>NPS</h3>
      <TextSetting label="Question" value={content.question} maxLength={ANSWER_MAX.question} onCommit={question => set({ question })} />
      <TextSetting label="Label for 0" value={content.low} maxLength={ANSWER_MAX.label} placeholder="None" onCommit={low => set({ low })} />
      <TextSetting label="Label for 10" value={content.high} maxLength={ANSWER_MAX.label} placeholder="None" onCommit={high => set({ high })} />
    </section>
    <AfterAnswer kind="nps" content={content} set={set} onPreview={() => setPreview(true)}>
      <AskWhy content={content} set={set} />
    </AfterAnswer>
    <AnswerLook content={content} set={set} structural={structural} palette={palette} tokens={tokens} />
    {preview && content.question && <PagePreview kind="nps" content={content} tokens={tokens} onClose={() => setPreview(false)} />}
  </>
}
