// All Spanish text (owner, Dec 18 2026), merged from one file per area of the app. Keys are the exact English text.
// Areas: common (shell basics) · teenBrowse (Explore, event page, Map, Discover, I'm bored, covers) · teenPoints
// (check-in, points, levels, badges, Me, Store, season, School Challenge) · parentShell (parent view, notifications,
// reminders, App shell, Viewing as, desktop panel) · staff (host, approver, sponsor).
// tests/i18n.test.ts checks that a text shared by two areas has the same Spanish in both.
import type { Es } from '../i18n.ts'
import { common } from './common.ts'
import { teenBrowse } from './teenBrowse.ts'
import { teenPoints } from './teenPoints.ts'
import { parentShell } from './parentShell.ts'
import { staff } from './staff.ts'

export const areas: Record<string, Record<string, Es>> = { common, teenBrowse, teenPoints, parentShell, staff }
export const es: Record<string, Es> = Object.assign({}, ...Object.values(areas))
