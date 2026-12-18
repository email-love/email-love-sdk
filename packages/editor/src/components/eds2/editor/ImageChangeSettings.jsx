import { useContext, useEffect, useRef, useState } from 'react'
import { Image as ImageIcon, Sparkles, Upload } from 'lucide-react'
import { TIMER_ZONES } from '../../../../../core/src/edsTimer.mjs'
import { createImageChange, imageChangeAt, normalizeImageChange } from '../../../../../core/src/edsImageChange.mjs'
import { EditorTools } from './fields'
import { LinkInput, Prop, WhenInput } from './settingInputs'

/** A picture's own size in pixels, "1200 × 1148", once it has loaded; '' until then, and where it can't. */
function usePictureSize(src) {
  const [size, setSize] = useState('')
  useEffect(() => {
    setSize('')
    if (!src || typeof Image !== 'function') return undefined
    const picture = new Image()
    picture.onload = () => setSize(picture.naturalWidth > 1 ? `${picture.naturalWidth} × ${picture.naturalHeight}` : '')
    picture.src = src
    return () => { picture.onload = null }
  }, [src])
  return size
}

/**
 * "Change on a date" for a row's image (shared/edsImageChange.mjs). change: what's saved, or none while it's off.
 * onChange(change, or null to switch it off). src: the image now, whose size the new one is asked for at.
 */
export default function ImageChangeSettings({ change, src, onChange }) {
  const tools = useContext(EditorTools)
  const content = change ? normalizeImageChange(change).value : null
  const size = usePictureSize(content && !content.src ? src : '')
  // An upload takes a while: its picture goes to the settings as they are when it arrives, and nowhere once it's switched off.
  const now = useRef(null)
  now.current = { content, onChange }
  const set = patch => { if (now.current.content) now.current.onChange({ ...now.current.content, ...patch }) }
  const choose = image => { if (image?.src) set({ src: image.src }) }
  return <section className="cc-sec eds-image-change">
    <label className="cc-prop"><span className="eds-image-change-title">Change on a date</span>
      <input type="checkbox" role="switch" checked={!!content} onChange={event => onChange(event.target.checked ? createImageChange({ assetBase: typeof window === 'undefined' ? '' : window.location.origin }) : null)} /></label>
    {content && <>
      <Prop label="Date"><WhenInput type="date" label="Date it changes" value={content.date} real={date => imageChangeAt({ ...content, date, time: '00:00' }) !== null} onCommit={date => set({ date })} /></Prop>
      <Prop label="Time"><WhenInput type="time" label="Time it changes" value={content.time} real={time => imageChangeAt({ ...content, date: '2030-01-01', time }) !== null} onCommit={time => set({ time })} /></Prop>
      <Prop label="Time zone"><select aria-label="Time zone" value={content.zone} onChange={event => set({ zone: event.target.value })}>
        {TIMER_ZONES.map(({ zone, label }) => <option key={zone} value={zone}>{label}</option>)}</select></Prop>
      <div className="eds-image-field">
        <span className="eds-image-field-label">New image</span>
        <div className="eds-image-field-preview">{content.src ? <img src={content.src} alt="" /> : <span>No image yet{size && ` · ${size}`}</span>}</div>
        {(tools.pickImage || tools.uploadFile) && <div className="eds-image-field-actions">
          {tools.pickImage && <button type="button" onClick={() => tools.pickImage('library', choose)}><ImageIcon size={13} aria-hidden="true" /> Library</button>}
          {tools.uploadFile && <label><Upload size={13} aria-hidden="true" /> Upload
            <input type="file" accept="image/png,image/jpeg,image/gif,image/webp" className="sr-only" onChange={async event => {
              const file = event.target.files?.[0]
              event.target.value = ''
              if (file) choose(await tools.uploadFile(file))
            }} /></label>}
          {tools.pickImage && !tools.hideMise && <button type="button" onClick={() => tools.pickImage('mise', choose)}><Sparkles size={13} aria-hidden="true" /> Mise{tools.miseAvailable ? '' : <span className="sr-only"> (not connected)</span>}</button>}
        </div>}
      </div>
      <LinkInput label="New image link" value={content.href} onCommit={href => set({ href })} />
    </>}
  </section>
}
