import { useContext } from 'react'
import { AlignCenter, AlignLeft, AlignRight, Image as ImageIcon, Sparkles, Upload } from 'lucide-react'
import { TIMER_AFTER, TIMER_CORNERS, TIMER_SIZE, TIMER_STYLES, TIMER_UNITS, TIMER_ZONES, timerEnd, timerHasBoxes, timerStyled } from '../../../../../core/src/edsTimer.mjs'
import { normalizeContent } from '../../../../../core/src/edsContent.mjs'
import { EditorTools } from './fields'
import { LinkInput, Prop, WhenInput } from './settingInputs'
import { ColorInput } from '../ColorPicker'
import { SpacingField } from '../../ui/SpacingInput'

const SAMPLES = { boxes: ['09', '41'], outline: ['09', '41'], plain: ['09:41'], line: ['9h 41m'] }

/** The Timer block's settings (shared/edsTimer.mjs). structural: whether its look can change; a fixed template keeps it. */
export default function TimerSettings({ content: saved, onChange, structural, palette = [] }) {
  const tools = useContext(EditorTools)
  const content = normalizeContent('timer', saved).value // a setting never saved shows what the email draws it with
  const set = patch => onChange({ ...content, ...patch })
  const showImage = image => { if (image?.src) set({ image: image.src }) }
  const boxes = timerHasBoxes(content.style)
  const color = (label, key, name) => <Prop label={label}><ColorInput label={name} value={content[key]} palette={palette} disabled={!structural} onChange={value => set({ [key]: value })} /></Prop>
  return <>
    <section className="cc-sec"><h3>Ends</h3>
      <Prop label="Date"><WhenInput type="date" label="End date" value={content.date} real={date => timerEnd({ ...content, date, time: '00:00' }) !== null} onCommit={date => set({ date })} /></Prop>
      <Prop label="Time"><WhenInput type="time" label="End time" value={content.time} real={time => timerEnd({ ...content, date: '2030-01-01', time }) !== null} onCommit={time => set({ time })} /></Prop>
      <Prop label="Time zone"><select aria-label="Time zone" value={content.zone} onChange={event => set({ zone: event.target.value })}>
        {TIMER_ZONES.map(({ zone, label }) => <option key={zone} value={zone}>{label}</option>)}</select></Prop>
    </section>
    <section className="cc-sec"><h3>When it ends</h3>
      <Prop label="Then"><select aria-label="When the timer ends" value={content.after} onChange={event => set({ after: event.target.value })}>
        {Object.entries(TIMER_AFTER).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></Prop>
      {content.after === 'image' && <>
        <div className="eds-image-field">
          <div className="eds-image-field-preview">{content.image ? <img src={content.image} alt="" /> : <span>No image yet</span>}</div>
          {(tools.pickImage || tools.uploadFile) && <div className="eds-image-field-actions">
            {tools.pickImage && <button type="button" onClick={() => tools.pickImage('library', showImage)}><ImageIcon size={13} aria-hidden="true" /> Library</button>}
            {tools.uploadFile && <label><Upload size={13} aria-hidden="true" /> Upload
              <input type="file" accept="image/png,image/jpeg,image/gif,image/webp" className="sr-only" onChange={async event => {
                const file = event.target.files?.[0]
                event.target.value = ''
                if (file) showImage(await tools.uploadFile(file))
              }} /></label>}
            {tools.pickImage && !tools.hideMise && <button type="button" onClick={() => tools.pickImage('mise', showImage)}><Sparkles size={13} aria-hidden="true" /> Mise{tools.miseAvailable ? '' : <span className="sr-only"> (not connected)</span>}</button>}
          </div>}
        </div>
        <LinkInput label="Image link" value={content.imageHref} onCommit={imageHref => set({ imageHref })} />
      </>}
    </section>
    <section className="cc-sec"><h3>Style</h3>
      <div className="eds-social-styles" role="radiogroup" aria-label="Timer style">
        {Object.entries(TIMER_STYLES).map(([key, { label }]) => <button key={key} type="button" role="radio" aria-checked={content.style === key} aria-label={`${label} style`} disabled={!structural}
          className={`eds-social-style eds-timer-style is-${key}`} onClick={() => onChange(timerStyled(content, key))}><span aria-hidden="true">{SAMPLES[key].map(sample => <b key={sample}>{sample}</b>)}</span><small>{label}</small></button>)}
      </div>
      <Prop label="Show"><select aria-label="Units to show" value={content.units} disabled={!structural} onChange={event => set({ units: event.target.value })}>
        {Object.entries(TIMER_UNITS).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></Prop>
      {color('Numbers', 'numberColor', 'Numbers color')}
      {color('Labels', 'labelColor', 'Labels color')}
      {boxes && color('Boxes', 'boxColor', 'Boxes color')}
      <Prop label="Size"><SpacingField label="Number size" value={content.size} min={TIMER_SIZE.min} max={TIMER_SIZE.max} suffix="px" required disabled={!structural} onCommit={size => set({ size })} /></Prop>
      {boxes && <Prop label="Corners"><SpacingField label="Box corners" value={content.radius} min={TIMER_CORNERS.min} max={TIMER_CORNERS.max} suffix="px" required disabled={!structural} onCommit={radius => set({ radius })} /></Prop>}
      <Prop label="Align"><div className="eds-segmented" role="group" aria-label="Timer alignment">{[['left', AlignLeft], ['center', AlignCenter], ['right', AlignRight]].map(([value, Icon]) =>
        <button key={value} type="button" aria-label={`Align ${value}`} aria-pressed={content.align === value} disabled={!structural} onClick={() => set({ align: value })}><Icon size={15} /></button>)}</div></Prop>
      <label className="cc-prop"><span className="cc-prop-label">End date as text</span><input type="checkbox" role="switch" checked={content.showDate !== false} disabled={!structural} onChange={event => set({ showDate: event.target.checked })} /></label>
    </section>
    <section className="cc-sec"><h3>Link</h3>
      <LinkInput label="Timer link" value={content.href} onCommit={href => set({ href })} />
    </section>
  </>
}
