// English / Español (owner, Dec 18 2026). The English text is the key: t('Check in') → 'Hacer check-in' in Español.
// Spanish lives in src/i18n/*.ts. A Spanish entry can be one string, or [tú, usted]: teens get "tú",
// parents, hosts, approvers and sponsors get "usted" (App sets which with setFormal on every render).
// Missing Spanish falls back to English; tests/i18n.test.ts checks that every t('…') in the code has Spanish.
import { useSyncExternalStore } from 'react'
import { es } from './i18n/es.ts'

export type Lang = 'en' | 'es'
export type Es = string | readonly [tu: string, usted: string]
const KEY = 'cc-lang'

// First open: the phone's own language (navigator.language). Spanish (es, es-MX, es-US…) → Español, else English.
// After that, the Language setting (Me) is saved on this device.
function initial(): Lang {
  try {
    const saved = localStorage.getItem(KEY)
    if (saved === 'en' || saved === 'es') return saved
  } catch { /* no storage */ }
  const phone = typeof navigator !== 'undefined' ? navigator.language || '' : ''
  return /^es\b/i.test(phone) ? 'es' : 'en'
}

let lang: Lang = initial()
let formal = false
const listeners = new Set<() => void>()
const sync = () => { if (typeof document !== 'undefined') document.documentElement.lang = lang }
sync()

export const getLang = () => lang
export function setLang(l: Lang) {
  if (l === lang) return
  lang = l
  try { localStorage.setItem(KEY, l) } catch { /* no storage */ }
  sync()
  listeners.forEach((f) => f())
}
export function useLang(): Lang {
  return useSyncExternalStore((f) => { listeners.add(f); return () => { listeners.delete(f) } }, getLang, getLang)
}
export const setFormal = (f: boolean) => { formal = f }

const fill = (s: string, vars?: Record<string, string | number>) =>
  vars ? s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m)) : s

// t('{n} here now', { n: 27 }) → "27 here now" / "27 aquí ahora"
export function t(en: string, vars?: Record<string, string | number>): string {
  if (lang === 'es') {
    const v = es[en]
    if (v !== undefined) return keepPm(fill(typeof v === 'string' ? v : v[formal ? 1 : 0], vars))
  }
  return fill(en, vars)
}
// Same, with a count: picks the "one" or "other" English key.
export const tn = (n: number, one: string, other: string, vars?: Record<string, string | number>) =>
  t(n === 1 ? one : other, { n, ...vars })

// Dates and times: Spanish per the RAE ("p. m." with a space; https://www.rae.es/dpd/post%20meridiem),
// e.g. "jueves 17 de diciembre, 7:15 p. m.". Always Sun Prairie (Central) time: see src/tz.ts.
export const locale = () => (lang === 'es' ? 'es-US' : 'en-US')
export function fixEs(s: string) {
  if (lang !== 'es') return s
  return keepPm(s).replace(/^(\p{L}+\.?), (?=\d)/u, '$1 ')
}
// "p. m." never splits across lines: no-break spaces inside it and before it
const keepPm = (s: string) => s.replace(/\b([ap])\.\s?m\./g, '$1.\u00a0m.').replace(/(\d)\s(?=[ap]\.\u00a0m\.)/g, '$1\u00a0')
