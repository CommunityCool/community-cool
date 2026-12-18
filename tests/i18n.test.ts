// English / Español (owner, Dec 18 2026). Run with: npm test
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { es } from '../src/i18n/es.ts'
import { setFormal, setLang, t, tn, fixEs } from '../src/i18n.ts'

const files = (d: string): string[] => readdirSync(d).flatMap((f) => {
  const p = join(d, f)
  return statSync(p).isDirectory() ? (f === 'i18n' ? [] : files(p)) : /\.tsx?$/.test(f) && f !== 'i18n.ts' ? [p] : []
})
const unq = (s: string) => s.replace(/\\(['"`\\])/g, '$1').replace(/\\n/g, '\n').replace(/\\u00a0/g, '\u00a0')
// Every literal key passed to t('…') / tn(n, '…', '…') in the app
function keys() {
  const out = new Map<string, string>()
  const str = String.raw`(['"\x60])((?:\\.|(?!\1)[^\\])*)\1`
  const re1 = new RegExp(String.raw`\bt\(\s*` + str, 'g')
  const re2 = new RegExp(String.raw`\btn\(\s*[^,]+,\s*` + str + String.raw`\s*,\s*` + str, 'g')
  for (const f of files('src')) {
    const src = readFileSync(f, 'utf8')
    for (const m of src.matchAll(re1)) out.set(unq(m[2]), f + (m[1] === '`' ? ' (template)' : ''))
    for (const m of src.matchAll(re2)) { out.set(unq(m[2]), f); out.set(unq(m[4]), f) }
  }
  return out
}

test('every t(…) text in the app has Spanish', () => {
  const missing = [...keys()].filter(([k]) => !(k in es)).map(([k, f]) => `${f}: ${k}`)
  assert.deepEqual(missing, [], 'missing Spanish')
})

test('no template literals with ${} as keys (use {name} placeholders)', () => {
  const bad = [...keys()].filter(([k, f]) => f.endsWith('(template)') && k.includes('${'))
  assert.deepEqual(bad, [])
})

test('Spanish keeps the same {placeholders} as the English', () => {
  const ph = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(',')
  const bad = Object.entries(es).filter(([k, v]) => (typeof v === 'string' ? [v] : v).some((x) => ph(x) !== ph(k)))
  assert.deepEqual(bad.map(([k]) => k), [])
})

test('tú for teens, usted for everyone else; English untouched', () => {
  setLang('es')
  setFormal(false); assert.equal(t('Language'), 'Idioma')
  setLang('en'); assert.equal(t('Language'), 'Language'); assert.equal(tn(1, '{n} going', '{n} going'), '1 going')
})

test('Spanish dates follow the RAE: "jueves 17 de diciembre, 7:15 p. m."', async () => {
  const { fmt, zoned } = await import('../src/tz.ts')
  setLang('es')
  const d = zoned(2026, 11, 17, 19, 15)
  assert.equal(fmt(d, { weekday: 'long', day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit' }).replace(/\s/g, ' '), 'jueves 17 de diciembre, 7:15 p. m.')
  assert.equal(fixEs('9:00 a.m.'), '9:00\u00a0a.\u00a0m.', 'no-break spaces: never splits')
  setLang('en')
  assert.equal(fmt(d, { hour: 'numeric', minute: '2-digit' }).replace(/\s/g, ' '), '7:15 PM')
})

test('a text in two areas has the same Spanish in both', async () => {
  const { areas } = await import('../src/i18n/es.ts')
  const seen = new Map<string, [string, string]>()
  const bad: string[] = []
  for (const [area, d] of Object.entries(areas)) for (const [k, v] of Object.entries(d)) {
    const j = JSON.stringify(v), s = seen.get(k)
    if (s && s[1] !== j) bad.push(`${k}: ${s[0]} ${s[1]} vs ${area} ${j}`)
    else seen.set(k, [area, j])
  }
  assert.deepEqual(bad, [])
})

test('every sample event has a Spanish description of its current English', async () => {
  const { eventSeeds } = await import('../src/data/events.ts')
  const { eventBlurbsEs } = await import('../src/i18n/eventBlurbs.ts')
  for (const e of eventSeeds) assert.equal(eventBlurbsEs[e.id]?.en, e.blurb, e.id)
})
