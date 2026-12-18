import { useProgress } from '../useProgress'
import { Icon } from './Icon'
import { fmtDay } from '../tz'

// Weekly streak: go to at least one event each week (Monday–Sunday). Not daily, on purpose.
export function StreakCard({ compact = false }: { compact?: boolean }) {
  const { streak } = useProgress()
  const daysLeft = Math.max(1, Math.ceil((streak.endsAt.getTime() - Date.now()) / 86400000))
  const note = streak.thisWeekDone
    ? 'This week counts! Go to one event next week to keep it going.'
    : streak.count > 0
      ? `Go to any event in the next ${daysLeft} day${daysLeft === 1 ? '' : 's'} (by Sunday) to keep your streak.`
      : 'Go to one event a week to start a streak. Any event counts.'
  return (
    <section className={'streak-card' + (streak.count > 0 ? ' hot' : '') + (compact ? ' compact' : '')} aria-label="Weekly streak">
      <div className="streak-top">
        <span className="streak-flame"><Icon name="flame" size={compact ? 24 : 30} /></span>
        <div>
          <strong>{streak.count}-week streak</strong>
          <small>{note}</small>
        </div>
      </div>
      {!compact && (
        <ol className="streak-weeks">
          {streak.weeks.map((w) => (
            <li key={w.monday.getTime()} className={(w.done ? 'done' : '') + (w.current ? ' cur' : '')}>
              <span>{w.done ? <Icon name="check" size={18} /> : ''}</span>
              <small>{w.current ? 'This wk' : fmtDay(w.monday, { month: 'numeric', day: 'numeric' })}</small>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}
