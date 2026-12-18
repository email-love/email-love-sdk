// What works inside Gmail and Yahoo (shared/answerInEmail.mjs): the switch in a Poll, NPS, Rating, Carousel or Accordion block's settings, the approval
// Google and Yahoo ask for, and what the export dialog says about it.
import { useContext, useEffect, useState } from 'react'
import { Check } from 'lucide-react'
import Dialog from '../../ui/Dialog'
import { notify } from '../../ui/Feedback'
import { copyText } from '../../../utils/clipboard'
import { IN_EMAIL_CLASS, worksInEmail } from '../../../../../core/src/answerInEmail.mjs'
import { answersIn } from '../../../../../core/src/edsAnswers.mjs'
import { EditorTools } from './fields'
import './inEmailAnswers.css'

// One form for both (developers.google.com/workspace/gmail/ampemail/register and senders.yahooinc.com/amp, read 16 Dec 2026).
const FORM = 'https://forms.gle/fDqLE1gh4wMB6BeQ6'
const GOOGLE = 'ampforemail.whitelisting@gmail.com', YAHOO = 'ampverification@yahoo.com'
const KLAVIYO_SUPPORT = 'https://help.klaviyo.com/hc/en-us'
const MESSAGE = 'Hi, please turn on AMP for Email for our account. We’d like our emails to be interactive inside Gmail and Yahoo. Our sending domain is [YOUR DOMAIN]. Thanks!'

/** Whether any of an email's blocks works inside Gmail and Yahoo. componentFor(block): its component, as a saved one keeps its carousel's switch in its template. */
export const hasInEmail = (blocks, componentFor = () => null) => worksInEmail(blocks || []) || (blocks || []).some(block => componentFor(block)?.template?.includes(IN_EMAIL_CLASS))
/** Whether a question is answered there, which needs the platform's contact ID. */
export const answeredInEmail = blocks => answersIn(blocks || []).some(({ content }) => content?.inEmail === true)

const copy = (text, done) => copyText(text).then(() => notify(done, 'success', 'Done'), () => notify('That didn’t copy. Select the text and copy it instead.'))
const Address = ({ value }) => <button type="button" className="eds-in-email-address" title="Copy this address" onClick={() => copy(value, 'Address copied')}>{value}</button>

export function GetApproved({ onClose }) {
  const steps = [
    ['Send Google a real email', <>Export an email with the switch on, then send it from your own platform to <Address value={GOOGLE} /></>],
    ['Send the same email to Yahoo', <>Send it to <Address value={YAHOO} /> Yahoo approves your sending domain, and that covers AOL too.</>],
    ['Fill in the form', 'Google and Yahoo share one form. Use the same from address. Replies can take up to two weeks.'],
  ]
  return <Dialog title="Get approved by Google and Yahoo" description="You do this once for each from address, not for each email." onClose={onClose}
    footer={<><button type="button" className="ui-button ui-button-secondary" onClick={onClose}>Close</button><a className="ui-button ui-button-primary" href={FORM} target="_blank" rel="noopener noreferrer">Open the form</a></>}>
    <ol className="eds-in-email-steps">{steps.map(([title, text], i) => <li key={title}><span aria-hidden="true">{i + 1}</span><div><strong>{title}</strong><p>{text}</p></div></li>)}</ol>
  </Dialog>
}

export function AskKlaviyo({ onClose }) {
  return <Dialog title="Ask Klaviyo to turn on AMP" description="Send this to Klaviyo’s support team. They turn it on for your account." onClose={onClose}
    footer={<><a className="ui-button ui-button-secondary" href={KLAVIYO_SUPPORT} target="_blank" rel="noopener noreferrer">Open Klaviyo support</a><button type="button" className="ui-button ui-button-primary" onClick={() => copy(MESSAGE, 'Message copied')}>Copy message</button></>}>
    <div className="eds-in-email-ask">
      <strong>You’ll need</strong>
      <ul><li>Your own sending domain</li><li>About 100 emails a day for the past few weeks</li><li>Few spam complaints</li><li>SSL on your click tracking domain</li></ul>
      <strong>Your message</strong>
      <p>{MESSAGE}</p>
    </div>
  </Dialog>
}

/** Where this workspace's emails are being answered inside the email: { gmail, yahoo }. Null until it's known. */
export function useWorkingInEmail() {
  const load = useContext(EditorTools).answersWorking
  const [working, setWorking] = useState(null)
  useEffect(() => { let live = true; load?.().then(found => { if (live) setWorking(found || {}) }, () => {}); return () => { live = false } }, [load])
  return working
}

// For each kind of block: the switch, what it does, and what people see until the sender is approved.
const ANSWERS = { label: 'Answer inside Gmail and Yahoo', title: 'People answer without leaving the email. In other mail apps, the page opens.', until: 'People will answer on the web page instead.' }
const MOVES = {
  carousel: { label: 'Swipe inside Gmail and Yahoo', title: 'People can swipe through the images in Gmail and Yahoo too.', until: 'People will see the first image instead.', off: 'Moves in Apple Mail. Gmail and Outlook show the first image.' },
  accordion: { label: 'Tap to open in Gmail and Yahoo', title: 'Rows start closed and open with a tap in Gmail and Yahoo too.', until: 'People will see every row open instead.', off: 'Opens and closes in Apple Mail. Gmail and Outlook show every row open.' },
}

/** kind: 'carousel' or 'accordion'. Without it, a question, whose answers also show where it's working. */
export function InEmailSwitch({ content, set, kind, disabled = false }) {
  const [asking, setAsking] = useState(false)
  const working = useWorkingInEmail(), offered = useContext(EditorTools).features?.inEmail === true
  const { label, title, until, off } = MOVES[kind] || ANSWERS
  const where = kind ? '' : [working?.gmail && 'Gmail', working?.yahoo && 'Yahoo'].filter(Boolean).join(' and ')
  const on = content.inEmail === true
  // The Builder's server makes the version those apps open (builderFeatures.js). Without it, only what the block does everywhere.
  if (!offered) return off ? <p className="eds-answer-note">{off}</p> : null
  return <>
    <label className="cc-prop" title={title}><span className="cc-prop-label">{label}</span><input type="checkbox" role="switch" disabled={disabled} checked={on} onChange={event => set({ inEmail: event.target.checked ? true : undefined })} /></label>
    {on && (where ? <p className="eds-answer-note is-working"><Check size={14} aria-hidden="true" />Working in {where}</p>
      : <p className="eds-answer-note">Not approved yet? {until} <button type="button" className="eds-in-email-link" onClick={() => setAsking(true)}>Get approved</button></p>)}
    {!on && off && <p className="eds-answer-note">{off}</p>}
    {asking && <GetApproved onClose={() => setAsking(false)} />}
  </>
}

/** In the export dialog, before an export with the switch on. editable: an export whose words are edited on the platform, which can't carry it. */
export function InEmailNote({ esp, editable }) {
  const [asking, setAsking] = useState(false)
  if (!['klaviyo', 'customerio'].includes(esp)) return null
  if (editable) return <p className="eds-in-email-note">Choose <strong>HTML code</strong> to include the Gmail and Yahoo version.</p>
  return <p className="eds-in-email-note"><strong>Includes the Gmail and Yahoo version.</strong>{esp === 'klaviyo' && <> Klaviyo’s support team needs to turn on AMP for your account first. <button type="button" className="eds-in-email-link" onClick={() => setAsking(true)}>How to ask them</button></>}
    {asking && <AskKlaviyo onClose={() => setAsking(false)} />}</p>
}

const TAKES_AMP = ['braze', 'iterable', 'sfmc']
/** What an export says about the in-email version, or ''. result: the push's reply. */
export function inEmailOutcome(result, esp, label, noun = 'template') {
  if (result?.inEmail === 'sent') return `Your ${noun} has the normal email and the Gmail and Yahoo version.`
  if (result?.inEmail === 'refused') return `The normal email went without the Gmail and Yahoo version, because ${label} didn’t accept it.${esp === 'klaviyo' ? ' Ask Klaviyo’s support team to turn on AMP for your account, then export again.' : ''}`
  if (!result?.amp) return ''
  return TAKES_AMP.includes(esp) ? `To include the Gmail and Yahoo version, copy the AMP HTML and paste it into the AMP version of your ${label} email.`
    : `If your ${label} account supports AMP emails, copy the AMP HTML into your email there to include the Gmail and Yahoo version.`
}
export const copyAmp = amp => copy(amp, 'AMP HTML copied')
