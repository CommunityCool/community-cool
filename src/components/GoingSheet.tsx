import { placeById } from '../data/places'
import { currentCommunity } from '../community/sun-prairie'
import { dayLabel, timeRange, type DemoEvent } from '../events'
import { downloadIcs, googleCalendarUrl, REMINDER_MINUTES, type CalEvent } from '../calendar'
import { showNotice } from '../notice'
import { EventImage } from './EventCover'
import { rules } from '../rules'
import { Icon } from './Icon'

export const calEventFor = (e: DemoEvent): CalEvent => {
  const p = placeById[e.placeId]
  return { id: e.id, title: e.title, start: e.start, end: e.end, about: e.blurb,
    place: `${p.name}, ${p.address}, ${currentCommunity.name}, ${currentCommunity.state}` }
}

export const reminderText = (e: DemoEvent) => ({
  title: `${e.title} starts in 1 hour`,
  body: `${timeRange(e)} at ${placeById[e.placeId].name}. Tap to see the details.`,
  eventId: e.id,
})

// Shown right after a teen taps "I'm going": reminder info + Add to calendar.
export function GoingSheet({ event: e, onClose }: { event: DemoEvent; onClose: () => void }) {
  const remindAt = new Date(e.start.getTime() - REMINDER_MINUTES * 60000)
  const started = Date.now() >= e.start.getTime()
  const cal = calEventFor(e)
  return (
    <div className="overlay sheet-wrap" role="dialog" aria-modal="true" aria-label="You’re going" onClick={onClose}>
      <div className="sheet going-sheet" onClick={(ev) => ev.stopPropagation()}>
        <div className="grabber" />
        <div className="gs-head">
          <div className="gs-art"><EventImage event={e} /></div>
          <div>
            <h2>You’re going! 🎉</h2>
            <p className="muted">{e.title}<br />{dayLabel(e.start)} · {timeRange(e)}</p>
          </div>
        </div>

        <div className="gs-remind">
          <span className="gs-bell"><Icon name="bell" size={22} /></span>
          <p>{started
            ? <><strong>It’s already started</strong>, so no reminder. Head over and check in!</>
            : <><strong>We’ll remind you 1 hour before</strong> ({dayLabel(remindAt)} at {remindAt.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })}).</>}</p>
        </div>

        <h3 className="gs-h3">Add to calendar</h3>
        <div className="gs-cal">
          <button className="btn primary" onClick={() => downloadIcs(cal)}><Icon name="calendar" size={20} /> Phone calendar</button>
          <a className="btn ghost" href={googleCalendarUrl(cal)} target="_blank" rel="noopener noreferrer">Google Calendar</a>
        </div>
        <p className="gs-follow"><Icon name="bolt" size={16} /> Check in when you get there for <strong>+{rules.followThroughBonus} follow-through bonus</strong>. Plans change? No problem, there’s no penalty.</p>
        <p className="muted small">The calendar entry has its own 1-hour reminder too. Only you see your plans.</p>

        <button className="btn demo-btn" onClick={() => { onClose(); setTimeout(() => showNotice(reminderText(e)), 400) }}>
          Demo: show the reminder now
        </button>
        <button className="btn ghost gs-done" onClick={onClose}>Done</button>
      </div>
    </div>
  )
}
