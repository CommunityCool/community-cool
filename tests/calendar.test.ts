// Automatic checks for "Add to calendar". Run with: npm test
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { googleCalendarUrl, icsFor } from '../src/calendar.ts'

const e = {
  id: 'hoops', title: 'Hoops Night, all levels', about: 'Bring water; wear sneakers.',
  start: new Date(Date.UTC(2026, 11, 10, 23, 0)), end: new Date(Date.UTC(2026, 11, 11, 1, 0)), place: 'Sun Prairie East High',
}

test('calendar file has the event, times in UTC and a 1-hour reminder', () => {
  const ics = icsFor(e, new Date(Date.UTC(2026, 11, 10, 12)))
  const lines = ics.split('\r\n')
  assert.equal(lines[0], 'BEGIN:VCALENDAR')
  assert.ok(lines.includes('DTSTART:20261210T230000Z'))
  assert.ok(lines.includes('DTEND:20261211T010000Z'))
  assert.ok(lines.includes('SUMMARY:Hoops Night\\, all levels')) // commas escaped
  assert.ok(lines.includes('BEGIN:VALARM'))
  assert.ok(lines.includes('TRIGGER:-PT1H'))
  assert.ok(lines.includes('ACTION:DISPLAY'))
  assert.ok(lines.indexOf('END:VALARM') < lines.indexOf('END:VEVENT'))
})

test('Google Calendar link carries title, times and place', () => {
  const u = new URL(googleCalendarUrl(e))
  assert.equal(u.hostname, 'calendar.google.com')
  assert.equal(u.searchParams.get('action'), 'TEMPLATE')
  assert.equal(u.searchParams.get('text'), e.title)
  // Sun Prairie time + the zone name, so it's right whatever zone the phone or Google account uses (owner, Dec 18 2026)
  assert.equal(u.searchParams.get('dates'), '20261210T170000/20261210T190000')
  assert.equal(u.searchParams.get('ctz'), 'America/Chicago')
  assert.equal(u.searchParams.get('location'), e.place)
})
