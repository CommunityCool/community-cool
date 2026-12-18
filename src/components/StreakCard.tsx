import { useProgress } from '../useProgress'
import { Icon } from './Icon'
import { fmtDay } from '../tz'
import { t, tn } from '../i18n'

// Weekly streak: go to at least one event each week (Monday–Sunday). Not daily, on purpose.
export function StreakCard({ compact = false }: { compact?: boolean }) {
  const { streak } = useProgress()
  const daysLeft = Math.max(1, Math.ceil((streak.endsAt.getTime() - Date.now()) / 86400000))
  const note = streak.thisWeekDone
    ? t('This week counts! Go to one event next week to keep it going.')
    : streak.count > 0
      ? tn(daysLeft, 'Go to any event in the next {n} day (by Sunday) to keep your streak.', 'Go to any event in the next {n} days (by Sunday) to keep your streak.')
      : t('Go to one event a week to start a streak. Any event counts.')
  return (
    <section className={'streak-card' + (streak.count > 0 ? ' hot' : '') + (compact ? ' compact' : '')} aria-label={t('Weekly streak')}>
      <div className="streak-top">
        <span className="streak-flame"><Icon name="flame" size={compact ? 24 : 30} /></span>
        <div>
          <strong>{streak.count === 1 ? t('1-week streak') : t('{n}-week streak', { n: streak.count })}</strong>
          <small>{note}</small>
        </div>
      </div>
      {!compact && (
        <ol className="streak-weeks">
          {streak.weeks.map((w) => (
            <li key={w.monday.getTime()} className={(w.done ? 'done' : '') + (w.current ? ' cur' : '')}>
              <span>{w.done ? <Icon name="check" size={18} /> : ''}</span>
              <small>{w.current ? t('This wk') : fmtDay(w.monday, { month: 'numeric', day: 'numeric' })}</small>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}
