import { placeById } from '../data/places'
import { currentCommunity } from '../community/sun-prairie'
import { dayLabel, timeRange, type DemoEvent } from '../events'
import { downloadIcs, googleCalendarUrl, type CalEvent } from '../calendar'
import { useDemo } from '../demoState'
import { answerNotif, notifAskedFor, notifOnFor, plansOf, updatePlans, type Who } from '../going'
import { manualChoices, whenPhrase, type ManualReminder } from '../plans'
import { kids } from '../data/family'
import { useState } from 'react'
import { EventImage } from './EventCover'
import { rules } from '../rules'
import { Icon } from './Icon'
import { t } from '../i18n'

export const calEventFor = (e: DemoEvent): CalEvent => {
  const p = placeById[e.placeId]
  return { id: e.id, title: e.title, start: e.start, end: e.end, about: e.blurb,
    place: `${p.name}, ${p.address}, ${currentCommunity.name}, ${currentCommunity.state}` }
}

// Shown right after a teen taps "I'm going": reminder info + Add to calendar.
const manualLabel: Record<ManualReminder, string> = { dayOf: 'Remind me day of', dayBefore: 'Remind me the day before' }

// Shown right after a teen taps "I'm going": reminders + Add to calendar.
// Notifications (owner, Dec 2026): the first "I'm going" asks, nicely, to turn them on (iPhone only asks once).
// On: reminders come by themselves (evening before + 1 hour before). Off: a reminder button for this event.
// who = 'mia': a parent's "Going with Mia" (chaperone mode); same sheet, the parent's own notification switch.
export function GoingSheet({ event: e, who = 'teen', onClose, onSettings }: { event: DemoEvent; who?: Who; onClose: () => void; onSettings: () => void }) {
  const demo = useDemo()
  const forMia = who === 'mia'
  const miaName = kids[1].name.split(' ')[0]
  const notifOn = notifOnFor(demo, who)
  const [tip, setTip] = useState(false)
  const now = Date.now()
  const started = now >= e.start.getTime()
  const cal = calEventFor(e)
  const follow = t('Check in when you get there for {bonus}.').split('{bonus}')
  const picked = plansOf(demo, who).remindMe[e.id] ?? []
  const pick = (r: ManualReminder) => {
    updatePlans(who, (p) => {
      const cur = p.remindMe[e.id] ?? []
      return { ...p, remindMe: { ...p.remindMe, [e.id]: cur.includes(r) ? cur.filter((x) => x !== r) : [...cur, r] } }
    })
    setTip(true)
  }
  return (
    <div className="overlay sheet-wrap" role="dialog" aria-modal="true" aria-label={t('You’re going')} onClick={onClose}>
      <div className="sheet going-sheet" onClick={(ev) => ev.stopPropagation()}>
        <div className="grabber" />
        <div className="gs-head">
          <div className="gs-art"><EventImage event={e} /></div>
          <div>
            <h2>{forMia ? t('You’re going with {name}! 🎉', { name: miaName }) : t('You’re going! 🎉')}</h2>
            <p className="muted">{e.title}<br />{dayLabel(e.start)} · {timeRange(e)}</p>
          </div>
        </div>

        {!notifAskedFor(demo, who) && !started ? (
          <div className="gs-remind gs-ask">
            <span className="gs-bell"><Icon name="bell" size={22} /></span>
            <div>
              <p><strong>{t('Want a reminder before events?')}</strong> {t('We’ll send one the evening before and 1 hour before. Nothing else spammy.')}</p>
              <div className="row">
                <button className="btn primary sm" onClick={() => answerNotif(who, true)}>{t('Turn on notifications')}</button>
                <button className="btn ghost sm" onClick={() => answerNotif(who, false)}>{t('Not now')}</button>
              </div>
              <small className="muted">{t('Demo: your iPhone would ask “Allow notifications?” next.')}</small>
            </div>
          </div>
        ) : (
          <div className="gs-remind">
            <span className="gs-bell"><Icon name="bell" size={22} /></span>
            {started
              ? <p><strong>{t('It’s already started')}</strong>{t(', so no reminder. Head over and check in!')}</p>
              : notifOn
                ? <p><strong>{t('We’ll remind you')}</strong> {manualChoices(e, now).includes('dayBefore')
                    ? t('the evening before and 1 hour before. It’s {when}.', { when: whenPhrase(e.start, now) })
                    : t('1 hour before. It’s {when}.', { when: whenPhrase(e.start, now) })}</p>
                : <div>
                    <p>{t('It’s {when}.', { when: whenPhrase(e.start, now) })}</p>
                    <div className="row gs-manual">
                      {manualChoices(e, now).map((r) => (
                        <button key={r} className={'btn sm ' + (picked.includes(r) ? 'going-on' : 'ghost')} aria-pressed={picked.includes(r)} onClick={() => pick(r)}>
                          {picked.includes(r) && <Icon name="check" size={14} />} {t(manualLabel[r])}
                        </button>
                      ))}
                    </div>
                    {tip && (
                      <p className="gs-tip">{t('Turn on notifications to get reminders for every event automatically.')}{' '}
                        {forMia
                          ? <button className="linkish" onClick={() => answerNotif(who, true)}>{t('Turn on notifications')}</button>
                          : <button className="linkish" onClick={() => { onClose(); onSettings() }}>{t('Notification settings')}</button>}</p>
                    )}
                  </div>}
          </div>
        )}

        <h3 className="gs-h3">{t('Add to calendar')}</h3>
        <div className="gs-cal">
          <button className="btn primary" onClick={() => downloadIcs(cal)}><Icon name="calendar" size={20} /> {t('Phone calendar')}</button>
          <a className="btn ghost" href={googleCalendarUrl(cal)} target="_blank" rel="noopener noreferrer">Google Calendar</a>
        </div>
        <p className="gs-follow"><Icon name="bolt" size={16} /> {forMia ? t('Check in with {name} when you get there, and the points go to {name}.', { name: miaName }) : <>{follow[0]}<strong>{t('+{n} follow-through bonus', { n: rules.followThroughBonus })}</strong>{follow[1]}</>} {e.capacity ? t('Plans change? Take back “I’m going” so someone on the waitlist gets your spot.') : t('Plans change? No problem, there’s no penalty.')}</p>
        <p className="muted small">{t('The calendar entry has its own 1-hour reminder too. Only you see your plans.')}</p>

        <button className="btn ghost gs-done" onClick={onClose}>{t('Done')}</button>
      </div>
    </div>
  )
}
