import { useEffect, useRef, useState } from 'react'

// URLs and code need to remain editable while the user is halfway through typing.
// Commit on blur (or Enter), so validation never eats an incomplete value.
// A field can also be removed without a blur (the selection clears, and React reports none for a field it takes away).
// What was typed is committed then, once, with the field's own last onCommit: to the block it was typed for.
export default function CommitInput({ value = '', onCommit, multiline = false, ...props }) {
  const [draft, setDraft] = useState(value)
  const waiting = useRef(false) // typed since the last commit
  useEffect(() => { setDraft(value); waiting.current = false }, [value])
  const commit = () => {
    waiting.current = false
    if (draft === value) return
    const normalized = onCommit(draft)
    if (typeof normalized === 'string') setDraft(normalized)
  }
  const last = useRef(commit)
  last.current = commit
  useEffect(() => () => { if (waiting.current) last.current() }, [])
  const shared = { ...props, value: draft, onChange: event => { waiting.current = true; setDraft(event.target.value) }, onBlur: commit,
    onKeyDown: event => { if (!multiline && event.key === 'Enter') { event.preventDefault(); commit() } } }
  return multiline ? <textarea {...shared} /> : <input type="text" {...shared} />
}
