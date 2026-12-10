// "Add to calendar": a standard calendar file (.ics, works with Apple/Outlook/most phones)
// with a reminder 1 hour before, and a Google Calendar link. Tested in tests/calendar.test.ts.
// Formats: RFC 5545 (VEVENT + VALARM: ACTION, TRIGGER, DESCRIPTION) and Google's
// calendar.google.com/calendar/render?action=TEMPLATE link (text, dates, details, location).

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
    `DESCRIPTION:${esc(e.about + '\n\nSample event from the Community Cool demo.')}`,
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `TRIGGER:-PT${REMINDER_MINUTES / 60}H`,
    `DESCRIPTION:${esc(e.title + ' starts in 1 hour')}`,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ].join('\r\n')
}

export function googleCalendarUrl(e: CalEvent): string {
  const q = new URLSearchParams({
    action: 'TEMPLATE',
    text: e.title,
    dates: `${utc(e.start)}/${utc(e.end)}`,
    details: e.about + '\n\nSample event from the Community Cool demo.',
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
