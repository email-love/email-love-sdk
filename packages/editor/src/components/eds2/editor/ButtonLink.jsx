import { useRef } from 'react'
import { EVENT_MAX, createEvent, endAfter, eventAddress, eventTimes, readEventAddress } from '../../../../../core/src/edsCalendar.mjs'
import { TIMER_ZONES } from '../../../../../core/src/edsTimer.mjs'
import { Prop, TextSetting, WhenInput } from './settingInputs'

/**
 * What a button opens: a web page, or a calendar event people can add to their calendar (shared/edsCalendar.mjs), whose
 * details are kept in the link itself. value: the link. children: the field for a web page's address, as any link has.
 */
export default function ButtonLink({ value, onChange, error, children }) {
  const saved = readEventAddress(value), event = saved?.event
  // The event's details come back if they switch to a web page and back again while the button is selected.
  const last = useRef(null)
  const save = (next, web) => onChange(eventAddress(saved?.host || window.location.origin, next, { web }))
  const set = patch => save({ ...event, ...patch }, saved.web)
  const open = calendar => {
    if (calendar === !!saved) return
    if (calendar) return save(last.current || createEvent(), typeof value === 'string' ? value : '')
    last.current = event
    onChange(saved.web)
  }
  const real = patch => eventTimes({ zone: event.zone, date: '2030-01-01', allDay: true, ...patch }) !== null
  return <div className="eds-button-link">
    <h3>Link</h3>
    <div className="eds-show-on" role="group" aria-label="What the button opens">
      <button type="button" aria-pressed={!saved} onClick={() => open(false)}>Web page</button>
      <button type="button" aria-pressed={!!saved} onClick={() => open(true)}>Calendar event</button>
    </div>
    {!saved ? children : <>
      <TextSetting label="Event name" value={event.name} maxLength={EVENT_MAX.name} placeholder="Shown in their calendar" onCommit={name => set({ name })} />
      <Prop label="Date"><WhenInput type="date" label="Event date" value={event.date} real={date => real({ date })} onCommit={date => set({ date })} /></Prop>
      <label className="cc-prop"><span className="cc-prop-label">All day</span><input type="checkbox" role="switch" checked={event.allDay} onChange={change => set({ allDay: change.target.checked })} /></label>
      {!event.allDay && <>
        <Prop label="Starts"><WhenInput type="time" label="Start time" value={event.start} real={start => real({ allDay: false, start, end: endAfter({}, start) })} onCommit={start => set({ start, end: endAfter(event, start) })} /></Prop>
        <Prop label="Ends"><WhenInput type="time" label="End time" value={event.end} real={end => real({ allDay: false, start: end, end: endAfter({}, end) })} onCommit={end => set({ end })} /></Prop>
        <Prop label="Time zone"><select aria-label="Time zone" value={event.zone} onChange={change => set({ zone: change.target.value })}>
          {TIMER_ZONES.map(({ zone, label }) => <option key={zone} value={zone}>{label}</option>)}</select></Prop>
      </>}
      <TextSetting label="Link or place" value={event.place} maxLength={EVENT_MAX.place} placeholder="https://… or an address" onCommit={place => set({ place })} />
      <TextSetting label="Notes" value={event.notes} maxLength={EVENT_MAX.notes} multiline rows={3} placeholder="What to expect, or how to join" onCommit={notes => set({ notes })} />
      {error && <p className="text-caption text-red-600">{error}</p>}
    </>}
  </div>
}
