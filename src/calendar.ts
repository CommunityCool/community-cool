// "Add to calendar": a standard calendar file (.ics, works with Apple/Outlook/most phones)
// with a reminder 1 hour before, and a Google Calendar link. Tested in tests/calendar.test.ts.
// The .ics file uses exact UTC times (the same moment everywhere); the Google link uses Central time + ctz.
// Formats: RFC 5545 (VEVENT + VALARM: ACTION, TRIGGER, DESCRIPTION) and Google's
// calendar.google.com/calendar/render?action=TEMPLATE link (text, dates, details, location).

import { centralStamp } from './tz.ts'
import { t } from './i18n.ts'
import { sunPrairie } from './community/sun-prairie.ts'

export type CalEvent = { id: string; title: string; start: Date; end: Date; place: string; about: string }

export const REMINDER_MINUTES = 60

const utc = (d: Date) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '') // 20261210T230000Z
const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/([,;])/g, '\\$1')

export function icsFor(e: CalEvent, now = new Date()): string {
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Community Cool//Demo//EN',
    'BEGIN:VEVENT',
    `UID:${e.id}-${e.start.getTime()}@community-cool.demo`,
    `DTSTAMP:${utc(now)}`,
    `DTSTART:${utc(e.start)}`,
    `DTEND:${utc(e.end)}`,
    `SUMMARY:${esc(e.title)}`,
    `LOCATION:${esc(e.place)}`,
    `DESCRIPTION:${esc(e.about + '\n\n' + t('Sample event from the Community Cool demo.'))}`,
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `TRIGGER:-PT${REMINDER_MINUTES / 60}H`,
    `DESCRIPTION:${esc(t('{title} starts in 1 hour', { title: e.title }))}`,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ].join('\r\n')
}

// Google: Sun Prairie wall-clock times plus ctz=America/Chicago, so the event lands at the right time
// whatever time zone the person's phone or Google account uses (owner, Dec 18 2026).
const central = (d: Date) => centralStamp(d)
export function googleCalendarUrl(e: CalEvent): string {
  const q = new URLSearchParams({
    action: 'TEMPLATE',
    text: e.title,
    dates: `${central(e.start)}/${central(e.end)}`,
    ctz: sunPrairie.timeZone,
    details: e.about + '\n\n' + t('Sample event from the Community Cool demo.'),
    location: e.place,
  })
  return 'https://calendar.google.com/calendar/render?' + q.toString()
}

export function downloadIcs(e: CalEvent) {
  const url = URL.createObjectURL(new Blob([icsFor(e)], { type: 'text/calendar;charset=utf-8' }))
  const a = document.createElement('a')
  a.href = url
  a.download = e.title.replace(/[^\w]+/g, '-').replace(/^-|-$/g, '').toLowerCase() + '.ics'
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 5000)
}
