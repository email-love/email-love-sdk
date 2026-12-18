// The rows the settings with a date share: a Timer's, an image's "Change on a date" and a button's calendar event.
import { useEffect, useId, useState } from 'react'
import CommitInput from './CommitInput'

export function Prop({ label, children }) {
  return <div className="cc-prop"><span className="cc-prop-label">{label}</span>{children}</div>
}

// A date or time is saved once it's whole. Half typed (a year of 202) it waits, and it goes back if it's left that way.
export function WhenInput({ type, label, value, real, onCommit }) {
  const [draft, setDraft] = useState(value)
  useEffect(() => { setDraft(value) }, [value])
  return <input type={type} className="eds-timer-when" aria-label={label} value={draft}
    onChange={event => { const next = event.target.value; setDraft(next); if (next !== value && real(next)) onCommit(next) }}
    onBlur={() => { if (draft !== value) setDraft(value) }} />
}

/** Words, or a web address, under their label. */
export function TextSetting({ label, ...input }) {
  const id = useId()
  return <div className="eds-setting"><label htmlFor={id} className="block mb-1 text-small font-medium text-zinc-700">{label}</label>
    <CommitInput id={id} {...input} className="w-full px-3 py-2 border border-zinc-200 rounded text-sm focus:outline-none focus:ring-2 focus:ring-primary bg-white" /></div>
}
export const LinkInput = props => <TextSetting placeholder="https://…" {...props} />
