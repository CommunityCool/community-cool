import { useId } from 'react'
import type { CategoryId } from '../data/categories'
import { categoryById } from '../data/categories'

// Bold, glossy "slightly 3D" pictures of each kind of activity. No people, ever.
// One object per picture, same lighting everywhere: light from the top left, a
// shine spot, and a soft shadow underneath. Each event picks a "scene"; if it has
// none, its category's default is used. `{p}` in the drawings is replaced with a
// unique prefix so many pictures can share a page.

// ---------- small drawing helpers ----------
const CX = 160
const CY = 86

const shadow = (cx: number, cy: number, rx: number) =>
  `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${(rx * 0.17).toFixed(1)}" fill="#000" opacity=".38" filter="url(#{p}blur)"/>`

// Shading + shine laid over any round object
const sphereLight = (cx: number, cy: number, r: number) =>
  `<circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#{p}shade)"/>` +
  `<ellipse cx="${cx - r * 0.38}" cy="${cy - r * 0.45}" rx="${r * 0.3}" ry="${r * 0.17}" fill="#fff" opacity=".55" transform="rotate(-32 ${cx - r * 0.38} ${cy - r * 0.45})"/>`

const shine = (x: number, y: number, rx: number, ry: number, rot = -25, o = 0.5) =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#fff" opacity="${o}" transform="rotate(${rot} ${x} ${y})"/>`

const grad = (id: string, a: string, b: string, c?: string, x2 = 0.3, y2 = 1) =>
  `<linearGradient id="{p}${id}" x1="0" y1="0" x2="${x2}" y2="${y2}"><stop offset="0" stop-color="${a}"/>` +
  (c ? `<stop offset=".55" stop-color="${b}"/><stop offset="1" stop-color="${c}"/>` : `<stop offset="1" stop-color="${b}"/>`) +
  `</linearGradient>`

const rgrad = (id: string, a: string, b: string, c: string) =>
  `<radialGradient id="{p}${id}" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="${a}"/><stop offset=".55" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></radialGradient>`

function starPts(cx: number, cy: number, R: number, r: number, n = 5, rot = -90) {
  const pts: string[] = []
  for (let i = 0; i < n * 2; i++) {
    const a = ((rot + (i * 180) / n) * Math.PI) / 180
    const rr = i % 2 ? r : R
    pts.push(`${(cx + rr * Math.cos(a)).toFixed(1)},${(cy + rr * Math.sin(a)).toFixed(1)}`)
  }
  return pts.join(' ')
}

function gearPath(cx: number, cy: number, r: number, teeth: number, h: number) {
  const pts: string[] = []
  const step = (Math.PI * 2) / teeth
  for (let i = 0; i < teeth; i++) {
    const a = i * step
    for (const [da, rr] of [[-0.3, r], [-0.18, r + h], [0.18, r + h], [0.3, r]] as const) {
      const t = a + da * step * 1.6
      pts.push(`${(cx + rr * Math.cos(t)).toFixed(1)},${(cy + rr * Math.sin(t)).toFixed(1)}`)
    }
  }
  return `M${pts.join(' L')} Z`
}

// Isometric toy block
function cube(x: number, y: number, s: number, top: string, left: string, right: string) {
  const h = s * 0.5
  return `<path d="M${x} ${y} l${s} ${-h} l${s} ${h} l${-s} ${h} z" fill="${top}"/>` +
    `<path d="M${x} ${y} l${s} ${h} v${s * 1.1} l${-s} ${-h} z" fill="${left}"/>` +
    `<path d="M${x + 2 * s} ${y} l${-s} ${h} v${s * 1.1} l${s} ${-h} z" fill="${right}"/>` +
    `<path d="M${x + s * 0.5} ${y - h * 0.05} l${s * 0.5} ${-h * 0.5}" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".55"/>`
}

// ---------- the 20 pictures ----------
const R = 56 // ball size

const volleyballSvg = (() => {
  const pt = (deg: number, r: number, cx = CX, cy = CY) => {
    const a = (deg * Math.PI) / 180
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)]
  }
  const e = (deg: number) => pt(deg, R).map((n) => n.toFixed(1)).join(' ')
  // Three curved seams spiral out from the middle, like a real volleyball
  const seams = [
    { to: 210, q: [CX - 40, CY + 4] },
    { to: 330, q: [CX + 12, CY - 40] },
    { to: 90, q: [CX + 38, CY + 30] },
  ]
  const fwd = (i: number) => `Q${seams[i].q[0]} ${seams[i].q[1]} ${e(seams[i].to)}`
  const back = (i: number) => `Q${seams[i].q[0]} ${seams[i].q[1]} ${CX} ${CY}`
  const wedge = (i: number) => {
    const j = (i + 1) % 3
    return `M${CX} ${CY} ${fwd(i)} A${R} ${R} 0 0 1 ${e(seams[j].to)} ${back(j)} Z`
  }
  // Each panel has three curved strips; colours rotate so the ball swirls
  const fills = ['url(#{p}vy)', 'url(#{p}vw)', 'url(#{p}vb)']
  const panel = (i: number) => {
    const mid = (seams[i].to + 60) % 360
    const [ox, oy] = pt(mid - 35, R * 1.55)
    const radii = [R * 1.75, R * 1.3, R * 0.9]
    const cols = [fills[(i + 2) % 3], fills[(i + 1) % 3], fills[i]]
    return `<g clip-path="url(#{p}w${i})">` +
      radii.map((r, k) => `<circle cx="${ox.toFixed(1)}" cy="${oy.toFixed(1)}" r="${r.toFixed(1)}" fill="${cols[k]}" stroke="#1d2550" stroke-width="2.2"/>`).join('') +
      `</g>`
  }
  return `<defs>${rgrad('vy', '#fff3a8', '#ffd21f', '#d99a00')}${rgrad('vb', '#8fb4ff', '#2f6bff', '#1638a8')}${rgrad('vw', '#ffffff', '#eef1f7', '#c3c9da')}
    ${[0, 1, 2].map((i) => `<clipPath id="{p}w${i}"><path d="${wedge(i)}"/></clipPath>`).join('')}</defs>
    ${shadow(CX, 156, 52)}
    <circle cx="${CX}" cy="${CY}" r="${R}" fill="#eef1f7"/>
    ${[0, 1, 2].map(panel).join('')}
    <g fill="none" stroke="#1d2550" stroke-width="3.2" stroke-linecap="round">${[0, 1, 2].map((i) => `<path d="M${CX} ${CY} ${fwd(i)}"/>`).join('')}</g>
    <circle cx="${CX}" cy="${CY}" r="${R}" fill="none" stroke="#1d2550" stroke-opacity=".35" stroke-width="2"/>
    ${sphereLight(CX, CY, R)}`
})()

const soccerSvg = (() => {
  const outer = [0, 1, 2, 3, 4].map((i) => {
    const a = ((-90 + 36 + i * 72) * Math.PI) / 180
    return `<polygon points="${starPts(CX + 52 * Math.cos(a), CY + 52 * Math.sin(a), 20, 20, 5 / 2, -90 + 36 + i * 72)}" fill="#1b1b2a"/>`
  })
  const pent = (cx: number, cy: number, r: number, rot: number) =>
    Array.from({ length: 5 }, (_, i) => {
      const a = ((rot + i * 72) * Math.PI) / 180
      return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`
    }).join(' ')
  void outer
  const ring = [0, 1, 2, 3, 4].map((i) => {
    const deg = -90 + 36 + i * 72
    const a = (deg * Math.PI) / 180
    return `<polygon points="${pent(CX + 50 * Math.cos(a), CY + 50 * Math.sin(a), 19, deg)}" fill="#1b1b2a"/>` +
      `<line x1="${(CX + 20 * Math.cos(a)).toFixed(1)}" y1="${(CY + 20 * Math.sin(a)).toFixed(1)}" x2="${(CX + 34 * Math.cos(a)).toFixed(1)}" y2="${(CY + 34 * Math.sin(a)).toFixed(1)}" stroke="#1b1b2a" stroke-width="3"/>`
  })
  return `<defs>${rgrad('sw', '#ffffff', '#f1f3f8', '#bfc5d6')}<clipPath id="{p}sc"><circle cx="${CX}" cy="${CY}" r="${R}"/></clipPath></defs>
    ${shadow(CX, 156, 52)}
    <circle cx="${CX}" cy="${CY}" r="${R}" fill="url(#{p}sw)"/>
    <g clip-path="url(#{p}sc)">${ring.join('')}<polygon points="${pent(CX, CY, 21, -90)}" fill="#1b1b2a"/></g>
    ${sphereLight(CX, CY, R)}`
})()

const svgs: Record<string, { label: string; svg: string }> = {
  basketball: { label: 'Basketball', svg: `<defs>${rgrad('bb', '#ffb877', '#f26a1b', '#a33208')}<clipPath id="{p}bc"><circle cx="${CX}" cy="${CY}" r="${R}"/></clipPath></defs>
    ${shadow(CX, 156, 52)}
    <circle cx="${CX}" cy="${CY}" r="${R}" fill="url(#{p}bb)"/>
    <g clip-path="url(#{p}bc)" stroke="#3b1404" stroke-width="3.5" fill="none">
      <path d="M${CX} ${CY - R} V${CY + R}"/><path d="M${CX - R} ${CY} H${CX + R}"/>
      <path d="M${CX - 40} ${CY - 42} C${CX - 14} ${CY - 18} ${CX - 14} ${CY + 18} ${CX - 40} ${CY + 42}"/>
      <path d="M${CX + 40} ${CY - 42} C${CX + 14} ${CY - 18} ${CX + 14} ${CY + 18} ${CX + 40} ${CY + 42}"/>
    </g>${sphereLight(CX, CY, R)}` },
  volleyball: { label: 'Volleyball', svg: volleyballSvg },
  soccer: { label: 'Soccer / futsal', svg: soccerSvg },
  kickball: { label: 'Kickball', svg: `<defs>${rgrad('kb', '#ff8a8a', '#ee2b3b', '#8f0f1d')}<pattern id="{p}kp" width="9" height="9" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.6" fill="#000" opacity=".16"/><circle cx="6.5" cy="6.5" r="1.6" fill="#000" opacity=".16"/></pattern></defs>
    ${shadow(CX, 156, 52)}
    <circle cx="${CX}" cy="${CY}" r="${R}" fill="url(#{p}kb)"/><circle cx="${CX}" cy="${CY}" r="${R}" fill="url(#{p}kp)"/>
    <path d="M${CX - R + 4} ${CY + 10} Q${CX} ${CY + 34} ${CX + R - 4} ${CY + 10}" stroke="#fff" stroke-opacity=".75" stroke-width="5" fill="none"/>
    <circle cx="${CX + 22}" cy="${CY - 20}" r="4" fill="#6b0a14"/>${sphereLight(CX, CY, R)}` },
  stickers: { label: 'Stickers / crafts', svg: `<defs>${grad('st', '#fff3a0', '#ffc21a', '#ff9d00')}${grad('sh', '#ff8fc0', '#ff3d8b', '#c8135f')}${grad('ss', '#9ff5ff', '#3dd6ff', '#1d8fd8')}</defs>
    ${shadow(CX, 158, 62)}
    <g filter="url(#{p}drop)" transform="rotate(-12 ${CX - 30} ${CY - 6})">
      <polygon points="${starPts(CX - 30, CY - 6, 50, 24)}" fill="#fff" stroke="#fff" stroke-width="12" stroke-linejoin="round"/>
      <polygon points="${starPts(CX - 30, CY - 6, 44, 20)}" fill="url(#{p}st)"/>
      <circle cx="${CX - 38}" cy="${CY - 10}" r="3.5" fill="#5a3300"/><circle cx="${CX - 22}" cy="${CY - 10}" r="3.5" fill="#5a3300"/>
      <path d="M${CX - 38} ${CY + 2} q8 7 16 0" stroke="#5a3300" stroke-width="3" fill="none" stroke-linecap="round"/>
      ${shine(CX - 46, CY - 24, 10, 5)}
    </g>
    <g filter="url(#{p}drop)" transform="rotate(12 ${CX + 40} ${CY + 18})">
      <path d="M${CX + 40} ${CY + 56} C${CX - 6} ${CY + 28} ${CX + 4} ${CY - 14} ${CX + 26} ${CY - 12} C${CX + 34} ${CY - 11} ${CX + 40} ${CY - 2} ${CX + 40} ${CY - 2} C${CX + 40} ${CY - 2} ${CX + 46} ${CY - 11} ${CX + 54} ${CY - 12} C${CX + 76} ${CY - 14} ${CX + 86} ${CY + 28} ${CX + 40} ${CY + 56} Z" fill="#fff" stroke="#fff" stroke-width="12" stroke-linejoin="round"/>
      <path d="M${CX + 40} ${CY + 50} C${CX + 2} ${CY + 26} ${CX + 10} ${CY - 6} ${CX + 27} ${CY - 6} C${CX + 34} ${CY - 6} ${CX + 40} ${CY + 3} ${CX + 40} ${CY + 3} C${CX + 40} ${CY + 3} ${CX + 46} ${CY - 6} ${CX + 53} ${CY - 6} C${CX + 70} ${CY - 6} ${CX + 78} ${CY + 26} ${CX + 40} ${CY + 50} Z" fill="url(#{p}sh)"/>
      ${shine(CX + 26, CY + 6, 8, 5, -30)}
    </g>
    <g filter="url(#{p}drop)"><circle cx="${CX + 62}" cy="${CY - 38}" r="18" fill="#fff"/><circle cx="${CX + 62}" cy="${CY - 38}" r="13" fill="url(#{p}ss)"/>
      <path d="M${CX + 56} ${CY - 38} l5 5 9 -10" stroke="#fff" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>` },
  controller: { label: 'Video games', svg: `<defs>${grad('cb', '#9b8cff', '#5b3ff0', '#2a178c')}${rgrad('cbt', '#fff', '#ff3d8b', '#a3124f')}</defs>
    ${shadow(CX, 152, 86)}
    <g filter="url(#{p}drop)">
      <path d="M${CX - 70} ${CY - 30} h140 c32 0 48 34 50 72 c2 30 -26 42 -46 22 l-22 -22 h-114 l-22 22 c-20 20 -48 8 -46 -22 c2 -38 18 -72 50 -72z" fill="url(#{p}cb)"/>
      <path d="M${CX - 70} ${CY - 26} h140 c22 0 36 18 42 40 c-60 -14 -164 -14 -224 0 c6 -22 20 -40 42 -40z" fill="#fff" opacity=".18"/>
      <rect x="${CX - 86}" y="${CY - 2}" width="40" height="13" rx="4" fill="#1a1040"/><rect x="${CX - 72.5}" y="${CY - 15.5}" width="13" height="40" rx="4" fill="#1a1040"/>
      <circle cx="${CX + 66}" cy="${CY - 8}" r="8.5" fill="#c6ff3d"/><circle cx="${CX + 84}" cy="${CY + 8}" r="8.5" fill="#ff3d8b"/>
      <circle cx="${CX + 48}" cy="${CY + 8}" r="8.5" fill="#3dd6ff"/><circle cx="${CX + 66}" cy="${CY + 24}" r="8.5" fill="#ffd23d"/>
      ${[[66, -8], [84, 8], [48, 8], [66, 24]].map(([x, y]) => shine(CX + x - 2.5, CY + y - 3, 3.5, 2, -30, 0.7)).join('')}
      <circle cx="${CX - 26}" cy="${CY + 26}" r="13" fill="#1a1040"/><circle cx="${CX + 26}" cy="${CY + 26}" r="13" fill="#1a1040"/>
      <circle cx="${CX - 26}" cy="${CY + 24}" r="8" fill="#3b2a8f"/><circle cx="${CX + 26}" cy="${CY + 24}" r="8" fill="#3b2a8f"/>
      <rect x="${CX - 14}" y="${CY - 10}" width="28" height="7" rx="3.5" fill="#1a1040" opacity=".7"/>
    </g>` },
  books: { label: 'Books / reading', svg: `<defs>${grad('b1', '#ff7a8a', '#e0244a', '#8f0f2c', 0, 1)}${grad('b2', '#7df0dd', '#18b89f', '#0b6e60', 0, 1)}${grad('b3', '#fff09a', '#ffc21a', '#c27c00', 0, 1)}${grad('pg', '#ffffff', '#e8e2d6', undefined, 0, 1)}</defs>
    ${shadow(CX, 156, 84)}
    <g filter="url(#{p}drop)">
      <rect x="${CX - 82}" y="${CY + 30}" width="164" height="32" rx="6" fill="url(#{p}b1)"/><rect x="${CX - 66}" y="${CY + 35}" width="142" height="22" rx="3" fill="url(#{p}pg)"/>
      <path d="M${CX - 62} ${CY + 41} h134 M${CX - 62} ${CY + 46} h134 M${CX - 62} ${CY + 51} h134" stroke="#c9c0b0" stroke-width="1.5"/>
      <rect x="${CX - 70}" y="${CY - 2}" width="150" height="32" rx="6" fill="url(#{p}b2)"/><rect x="${CX - 76}" y="${CY + 3}" width="134" height="22" rx="3" fill="url(#{p}pg)"/>
      <path d="M${CX - 72} ${CY + 9} h126 M${CX - 72} ${CY + 14} h126 M${CX - 72} ${CY + 19} h126" stroke="#c9c0b0" stroke-width="1.5"/>
      <rect x="${CX - 54}" y="${CY - 34}" width="132" height="32" rx="6" fill="url(#{p}b3)" transform="rotate(-5 ${CX} ${CY - 18})"/>
      <rect x="${CX - 40}" y="${CY - 29}" width="112" height="22" rx="3" fill="url(#{p}pg)" transform="rotate(-5 ${CX} ${CY - 18})"/>
      <rect x="${CX + 30}" y="${CY - 56}" width="10" height="30" rx="2" fill="#ff3d8b" transform="rotate(-5 ${CX} ${CY - 18})"/>
      ${shine(CX - 50, CY + 34, 22, 3, 0, 0.5)}${shine(CX - 40, CY + 2, 22, 3, 0, 0.5)}
    </g>` },
  'books-pizza': { label: 'Books + pizza', svg: `<defs>${grad('b1', '#7df0dd', '#18b89f', '#0b6e60', 0, 1)}${grad('b2', '#b9a6ff', '#7c5cff', '#3c22a8', 0, 1)}${grad('pg', '#ffffff', '#e8e2d6', undefined, 0, 1)}${grad('pz', '#ffe68a', '#ffc53d', '#f29b00')}${grad('cr', '#f6b25a', '#c9741f')}</defs>
    ${shadow(CX, 156, 84)}
    <g filter="url(#{p}drop)">
      <rect x="${CX - 82}" y="${CY + 30}" width="164" height="32" rx="6" fill="url(#{p}b1)"/><rect x="${CX - 66}" y="${CY + 35}" width="142" height="22" rx="3" fill="url(#{p}pg)"/>
      <rect x="${CX - 72}" y="${CY - 2}" width="150" height="32" rx="6" fill="url(#{p}b2)"/><rect x="${CX - 78}" y="${CY + 3}" width="134" height="22" rx="3" fill="url(#{p}pg)"/>
    </g>
    <g filter="url(#{p}drop)" transform="rotate(-8 ${CX} ${CY - 30})">
      <path d="M${CX - 62} ${CY - 22} L${CX + 64} ${CY - 44} L${CX + 14} ${CY - 2} Z" fill="url(#{p}pz)"/>
      <path d="M${CX - 66} ${CY - 20} L${CX + 66} ${CY - 46}" stroke="url(#{p}cr)" stroke-width="12" stroke-linecap="round"/>
      <circle cx="${CX - 8}" cy="${CY - 24}" r="7" fill="#e8343f"/><circle cx="${CX + 22}" cy="${CY - 30}" r="6" fill="#e8343f"/><circle cx="${CX + 10}" cy="${CY - 14}" r="5" fill="#e8343f"/>
      ${shine(CX - 30, CY - 26, 12, 3, -10, 0.6)}
    </g>` },
  code: { label: 'Coding / tech', svg: `<defs>${grad('lp', '#3a3560', '#15122b', undefined, 0, 1)}${grad('lb', '#e9ecf5', '#a9b0c6', '#7d849c', 0, 1)}</defs>
    ${shadow(CX, 158, 92)}
    <g filter="url(#{p}drop)">
      <rect x="${CX - 76}" y="${CY - 54}" width="152" height="102" rx="10" fill="#c8cde0"/>
      <rect x="${CX - 69}" y="${CY - 47}" width="138" height="88" rx="5" fill="url(#{p}lp)"/>
      <g stroke-linecap="round" stroke-width="7">
        <path d="M${CX - 56} ${CY - 32} h34" stroke="#ff3d8b"/><path d="M${CX - 14} ${CY - 32} h28" stroke="#c6ff3d"/>
        <path d="M${CX - 44} ${CY - 16} h46" stroke="#3dd6ff"/><path d="M${CX + 10} ${CY - 16} h20" stroke="#ffd23d"/>
        <path d="M${CX - 44} ${CY} h24" stroke="#b07cff"/><path d="M${CX - 12} ${CY} h40" stroke="#3dd6ff"/>
        <path d="M${CX - 56} ${CY + 16} h28" stroke="#c6ff3d"/><path d="M${CX - 20} ${CY + 16} h30" stroke="#ff3d8b"/>
      </g>
      <path d="M${CX + 34} ${CY + 4} l-10 10 10 10 M${CX + 54} ${CY + 4} l10 10 -10 10" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M${CX - 96} ${CY + 52} h192 l-14 14 h-164 z" fill="url(#{p}lb)"/>
      <rect x="${CX - 20}" y="${CY + 52}" width="40" height="5" rx="2.5" fill="#7d849c"/>
      <path d="M${CX - 69} ${CY - 47} h40 l-30 88 h-10 z" fill="#fff" opacity=".07"/>
    </g>` },
  robot: { label: 'Robotics / STEM', svg: `<defs>${grad('rh', '#f4f6fb', '#b8c0d6', '#7f89a6')}${grad('rv', '#2b2550', '#0f0c22', undefined, 0, 1)}<radialGradient id="{p}re"><stop offset="0" stop-color="#e6ffff"/><stop offset=".5" stop-color="#3dd6ff"/><stop offset="1" stop-color="#3dd6ff" stop-opacity="0"/></radialGradient></defs>
    ${shadow(CX, 158, 66)}
    <g filter="url(#{p}drop)">
      <path d="M${CX} ${CY - 50} v-16" stroke="#9aa3bd" stroke-width="5"/><circle cx="${CX}" cy="${CY - 70}" r="9" fill="#ff3d8b"/>${shine(CX - 3, CY - 73, 3, 2)}
      <rect x="${CX - 74}" y="${CY - 18}" width="16" height="36" rx="6" fill="#8f99b5"/><rect x="${CX + 58}" y="${CY - 18}" width="16" height="36" rx="6" fill="#8f99b5"/>
      <rect x="${CX - 62}" y="${CY - 52}" width="124" height="104" rx="28" fill="url(#{p}rh)"/>
      <rect x="${CX - 48}" y="${CY - 34}" width="96" height="58" rx="18" fill="url(#{p}rv)"/>
      <circle cx="${CX - 22}" cy="${CY - 8}" r="16" fill="url(#{p}re)"/><circle cx="${CX + 22}" cy="${CY - 8}" r="16" fill="url(#{p}re)"/>
      <circle cx="${CX - 22}" cy="${CY - 8}" r="6" fill="#e6ffff"/><circle cx="${CX + 22}" cy="${CY - 8}" r="6" fill="#e6ffff"/>
      <path d="M${CX - 14} ${CY + 10} q14 10 28 0" stroke="#3dd6ff" stroke-width="4" fill="none" stroke-linecap="round"/>
      <path d="M${CX - 50} ${CY - 46} q30 -8 70 -4" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" opacity=".7"/>
      <circle cx="${CX - 44}" cy="${CY + 38}" r="4" fill="#8f99b5"/><circle cx="${CX + 44}" cy="${CY + 38}" r="4" fill="#8f99b5"/>
    </g>` },
  trail: { label: 'Parks / trails', svg: `<defs>${grad('mt', '#b9a6ff', '#6a4fe0', '#33207e', 0, 1)}${grad('tr', '#7ef29a', '#22b35a', '#0d6b33', 0, 1)}${grad('hl', '#8be38f', '#2f9e55', undefined, 0, 1)}<radialGradient id="{p}sun"><stop offset="0" stop-color="#fff7c2"/><stop offset=".6" stop-color="#ffd23d"/><stop offset="1" stop-color="#ffb300"/></radialGradient></defs>
    ${shadow(CX, 158, 90)}
    <circle cx="${CX + 44}" cy="${CY - 34}" r="22" fill="url(#{p}sun)"/>
    <g filter="url(#{p}drop)">
      <path d="M${CX - 92} ${CY + 56} L${CX - 26} ${CY - 44} L${CX + 34} ${CY + 56} Z" fill="url(#{p}mt)"/>
      <path d="M${CX - 26} ${CY - 44} l-17 26 10 -4 7 8 7 -8 10 4 z" fill="#fff"/>
      <path d="M${CX - 10} ${CY + 56} L${CX + 44} ${CY - 18} L${CX + 96} ${CY + 56} Z" fill="url(#{p}mt)" opacity=".85"/>
      <path d="M${CX + 44} ${CY - 18} l-13 18 8 -3 5 6 5 -6 8 3 z" fill="#fff"/>
      <path d="M${CX - 96} ${CY + 56} Q${CX} ${CY + 22} ${CX + 98} ${CY + 56} Z" fill="url(#{p}hl)"/>
      <path d="M${CX - 20} ${CY + 56} Q${CX + 4} ${CY + 44} ${CX - 6} ${CY + 36} T${CX + 16} ${CY + 30}" stroke="#ffe6a8" stroke-width="6" fill="none" stroke-linecap="round" stroke-dasharray="1 10"/>
      ${[[-62, 30, 1], [-44, 36, 0.8], [62, 32, 0.9]].map(([x, y, s]) => `<g transform="translate(${CX + x} ${CY + y}) scale(${s})"><rect x="-3" y="10" width="6" height="12" fill="#6b3d1e"/><path d="M0 -34 L18 -8 h-8 L22 12 h-44 L-10 -8 h-8 Z" fill="url(#{p}tr)"/></g>`).join('')}
    </g>` },
  running: { label: 'Running / fitness', svg: `<defs>${grad('sn', '#ff9ac6', '#ff3d8b', '#b10f58')}${grad('so', '#ffffff', '#d9dde8', undefined, 0, 1)}</defs>
    ${shadow(CX + 4, 150, 86)}
    <g stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".55"><path d="M${CX - 120} ${CY - 6} h40"/><path d="M${CX - 128} ${CY + 14} h50"/><path d="M${CX - 112} ${CY + 34} h30"/></g>
    <g filter="url(#{p}drop)" transform="rotate(-6 ${CX} ${CY})">
      <path d="M${CX - 76} ${CY + 28} C${CX - 80} ${CY - 6} ${CX - 64} ${CY - 28} ${CX - 44} ${CY - 34} L${CX - 18} ${CY - 40} C${CX - 6} ${CY - 18} ${CX + 20} ${CY - 6} ${CX + 54} ${CY - 2} C${CX + 82} ${CY + 2} ${CX + 92} ${CY + 18} ${CX + 90} ${CY + 30} Z" fill="url(#{p}sn)"/>
      <path d="M${CX - 82} ${CY + 26} H${CX + 94} c4 0 6 16 -4 20 H${CX - 74} c-10 0 -14 -18 -8 -20z" fill="url(#{p}so)"/>
      <path d="M${CX - 78} ${CY + 40} H${CX + 90}" stroke="#ff3d8b" stroke-width="3"/>
      <path d="M${CX - 34} ${CY + 8} L${CX - 4} ${CY - 4} L${CX - 10} ${CY + 8} L${CX + 22} ${CY - 2}" stroke="#c6ff3d" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <g stroke="#fff" stroke-width="4" stroke-linecap="round"><path d="M${CX - 30} ${CY - 26} l14 8"/><path d="M${CX - 22} ${CY - 34} l14 8"/><path d="M${CX - 38} ${CY - 18} l14 8"/></g>
      ${shine(CX - 52, CY - 16, 12, 5, -40, 0.45)}
    </g>` },
  clay: { label: 'Clay / pottery', svg: `<defs>${grad('cl', '#ffb07a', '#e06a2c', '#8a3410', 1, 0)}${grad('wh', '#e7eaf3', '#8e96ad', undefined, 0, 1)}</defs>
    ${shadow(CX, 158, 80)}
    <g filter="url(#{p}drop)">
      <ellipse cx="${CX}" cy="${CY + 52}" rx="82" ry="16" fill="url(#{p}wh)"/><ellipse cx="${CX}" cy="${CY + 48}" rx="82" ry="16" fill="#cfd4e2"/>
      <path d="M${CX - 26} ${CY - 50} h52 c0 10 -8 14 -8 22 c0 12 34 22 34 50 c0 18 -18 30 -52 30 c-34 0 -52 -12 -52 -30 c0 -28 34 -38 34 -50 c0 -8 -8 -12 -8 -22z" fill="url(#{p}cl)"/>
      <ellipse cx="${CX}" cy="${CY - 50}" rx="26" ry="6" fill="#7a2c0c"/>
      <path d="M${CX - 46} ${CY + 18} q46 14 92 0" stroke="#ffd2b0" stroke-width="4" fill="none" opacity=".6"/>
      <path d="M${CX - 42} ${CY + 30} q42 12 84 0" stroke="#ffd2b0" stroke-width="3" fill="none" opacity=".4"/>
      ${shine(CX - 22, CY + 6, 7, 18, 20, 0.45)}
    </g>` },
  paint: { label: 'Painting / murals', svg: `<defs>${grad('pl', '#fff4dc', '#f2d6a2', '#c99a55')}${grad('br', '#ffd23d', '#d4910a', undefined, 1, 0)}</defs>
    ${shadow(CX, 156, 88)}
    <g filter="url(#{p}drop)">
      <path d="M${CX - 20} ${CY - 50} c50 -6 98 14 98 54 c0 26 -22 40 -46 34 c-14 -4 -22 4 -20 16 c3 14 -14 22 -36 20 c-44 -4 -78 -30 -78 -66 c0 -32 34 -54 82 -58z" fill="url(#{p}pl)"/>
      <ellipse cx="${CX + 22}" cy="${CY + 28}" rx="11" ry="9" fill="#2a1a4a" opacity=".85"/>
      ${[[-52, -14, '#ff3d8b'], [-26, -34, '#ffd23d'], [10, -36, '#c6ff3d'], [44, -20, '#3dd6ff'], [-48, 22, '#8b5cff']].map(([x, y, c]) => `<circle cx="${CX + (x as number)}" cy="${CY + (y as number)}" r="12" fill="${c}"/>${shine(CX + (x as number) - 4, CY + (y as number) - 4, 4, 2.5, -30, 0.75)}`).join('')}
    </g>
    <g filter="url(#{p}drop)" transform="rotate(38 ${CX + 40} ${CY + 10})">
      <rect x="${CX + 34}" y="${CY - 60}" width="12" height="88" rx="6" fill="url(#{p}br)"/>
      <rect x="${CX + 33}" y="${CY + 22}" width="14" height="14" fill="#c0c6d8"/>
      <path d="M${CX + 33} ${CY + 36} h14 l-3 18 q-4 8 -8 0z" fill="#ff3d8b"/>
    </g>` },
  comics: { label: 'Comics / drawing', svg: `<defs>${grad('cm', '#fff6a0', '#ffd23d', '#ff9d00')}</defs>
    ${shadow(CX, 158, 80)}
    <g filter="url(#{p}drop)">
      <polygon points="${starPts(CX, CY, 76, 46, 12, -90)}" fill="#ff3d5e"/>
      <polygon points="${starPts(CX, CY, 66, 40, 12, -90)}" fill="url(#{p}cm)"/>
      <text x="${CX}" y="${CY + 15}" text-anchor="middle" font-family="Outfit, system-ui, sans-serif" font-weight="800" font-size="42" fill="#ff3d5e" stroke="#2a0a14" stroke-width="3" paint-order="stroke" transform="rotate(-8 ${CX} ${CY})">POW!</text>
      ${shine(CX - 30, CY - 30, 12, 5, -30, 0.55)}
    </g>` },
  'first-aid': { label: 'First aid / safety', svg: `<defs>${grad('fa', '#ff7a7a', '#e8253b', '#8f0f1d', 0, 1)}</defs>
    ${shadow(CX, 158, 82)}
    <g filter="url(#{p}drop)">
      <path d="M${CX - 26} ${CY - 44} v-12 q0 -8 8 -8 h36 q8 0 8 8 v12" stroke="#b3c0d6" stroke-width="9" fill="none"/>
      <rect x="${CX - 76}" y="${CY - 46}" width="152" height="100" rx="18" fill="url(#{p}fa)"/>
      <rect x="${CX - 76}" y="${CY - 46}" width="152" height="22" rx="11" fill="#fff" opacity=".18"/>
      <rect x="${CX - 30}" y="${CY - 10}" width="60" height="20" rx="4" fill="#fff"/><rect x="${CX - 10}" y="${CY - 30}" width="20" height="60" rx="4" fill="#fff"/>
      <rect x="${CX - 76}" y="${CY + 36}" width="152" height="18" rx="9" fill="#000" opacity=".15"/>
    </g>` },
  cooking: { label: 'Cooking', svg: `<defs>${rgrad('pn', '#5d5b78', '#2a2840', '#121120')}${rgrad('yk', '#fff2a8', '#ffb400', '#e07a00')}</defs>
    ${shadow(CX + 10, 156, 90)}
    <g filter="url(#{p}drop)">
      <rect x="${CX + 54}" y="${CY + 10}" width="86" height="14" rx="7" fill="#2a2840" transform="rotate(-14 ${CX + 54} ${CY + 16})"/>
      <ellipse cx="${CX - 6}" cy="${CY + 24}" rx="76" ry="40" fill="#1a1930"/>
      <ellipse cx="${CX - 6}" cy="${CY + 18}" rx="72" ry="36" fill="url(#{p}pn)"/>
      <path d="M${CX - 46} ${CY + 18} c-6 -22 20 -30 36 -24 c18 -12 50 0 42 18 c14 10 -2 30 -24 26 c-14 10 -46 6 -54 -20z" fill="#fff"/>
      <circle cx="${CX - 6}" cy="${CY + 14}" r="14" fill="url(#{p}yk)"/>${shine(CX - 10, CY + 9, 5, 3, -30, 0.8)}
    </g>
    <g stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".7">
      <path d="M${CX - 30} ${CY - 26} q-8 -10 0 -20 q8 -10 0 -20"/><path d="M${CX} ${CY - 30} q-8 -10 0 -20 q8 -10 0 -20"/><path d="M${CX + 30} ${CY - 26} q-8 -10 0 -20 q8 -10 0 -20"/>
    </g>` },
  gears: { label: 'Workshop / hands-on', svg: `<defs>${grad('g1', '#f1f4fa', '#a8b1c8', '#6b7592')}${grad('g2', '#ffe58a', '#ffc21a', '#c27c00')}</defs>
    ${shadow(CX, 158, 84)}
    <g filter="url(#{p}drop)">
      <path d="${gearPath(CX - 30, CY + 4, 40, 10, 11)}" fill="url(#{p}g1)"/><circle cx="${CX - 30}" cy="${CY + 4}" r="14" fill="#2a2840"/>
      <circle cx="${CX - 30}" cy="${CY + 4}" r="30" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="3"/>
      <path d="${gearPath(CX + 44, CY - 26, 26, 8, 9)}" fill="url(#{p}g2)"/><circle cx="${CX + 44}" cy="${CY - 26}" r="9" fill="#2a2840"/>
      <path d="${gearPath(CX + 46, CY + 40, 18, 7, 7)}" fill="url(#{p}g1)"/><circle cx="${CX + 46}" cy="${CY + 40}" r="6" fill="#2a2840"/>
      ${shine(CX - 46, CY - 16, 10, 5, -35, 0.6)}${shine(CX + 36, CY - 36, 6, 3, -35, 0.7)}
    </g>` },
  parade: { label: 'Parade / festival', svg: `<defs>${rgrad('p1', '#ffa3c9', '#ff3d8b', '#a3124f')}${rgrad('p2', '#a8f0ff', '#3dd6ff', '#1279b8')}${rgrad('p3', '#fff3a0', '#ffd23d', '#d18f00')}</defs>
    ${shadow(CX, 160, 60)}
    <g stroke="#fff" stroke-width="2" fill="none" opacity=".8"><path d="M${CX - 34} ${CY + 30} q10 30 30 56"/><path d="M${CX + 6} ${CY + 18} q-4 36 -6 68"/><path d="M${CX + 44} ${CY + 30} q-16 30 -44 56"/></g>
    <g filter="url(#{p}drop)">
      ${[[-34, -6, 'p1', 30, 36], [44, -6, 'p2', 28, 34], [6, -26, 'p3', 32, 38]].map(([x, y, g, rx, ry]) => `<ellipse cx="${CX + (x as number)}" cy="${CY + (y as number)}" rx="${rx}" ry="${ry}" fill="url(#{p}${g})"/><path d="M${CX + (x as number) - 5} ${CY + (y as number) + (ry as number) + 6} l5 -7 5 7z" fill="${g === 'p1' ? '#c8135f' : g === 'p2' ? '#1d8fd8' : '#d18f00'}"/>${shine(CX + (x as number) - (rx as number) * 0.4, CY + (y as number) - (ry as number) * 0.45, (rx as number) * 0.28, (ry as number) * 0.16, -35, 0.65)}`).join('')}
    </g>
    ${[[-96, -40, '#c6ff3d', 20], [92, -48, '#ff3d8b', -25], [-86, 30, '#3dd6ff', 40], [98, 26, '#ffd23d', -10], [-60, -62, '#ffd23d', 60], [70, -70, '#c6ff3d', 15]].map(([x, y, c, r]) => `<rect x="${CX + (x as number)}" y="${CY + (y as number)}" width="12" height="6" rx="2" fill="${c}" transform="rotate(${r} ${CX + (x as number)} ${CY + (y as number)})"/>`).join('')}` },
  blocks: { label: 'Museum / play', svg: `
    ${shadow(CX, 158, 80)}
    <g filter="url(#{p}drop)">
      ${cube(CX - 72, CY + 18, 36, '#ff8fb8', '#ff3d8b', '#b10f58')}
      ${cube(CX + 0, CY + 18, 36, '#9ff5ff', '#3dd6ff', '#1279b8')}
      ${cube(CX - 36, CY - 22, 36, '#fff3a0', '#ffd23d', '#c48a00')}
    </g>` },
}

export const scenes = svgs as Record<
  | 'basketball' | 'volleyball' | 'soccer' | 'kickball' | 'stickers' | 'controller' | 'books' | 'books-pizza'
  | 'code' | 'robot' | 'trail' | 'running' | 'clay' | 'paint' | 'comics' | 'first-aid' | 'cooking'
  | 'gears' | 'parade' | 'blocks',
  { label: string; svg: string }
>

export type SceneId = keyof typeof scenes

export const defaultScene: Record<CategoryId, SceneId> = {
  park: 'trail', 'open-gym': 'basketball', sports: 'soccer', art: 'paint',
  workshop: 'gears', parade: 'parade', library: 'books', museum: 'blocks',
}

// Shared lighting: soft blur for shadows, a drop shadow, and the round-object shading
const sharedDefs = (p: string) => `
  <filter id="${p}blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5"/></filter>
  <filter id="${p}drop" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="6" stdDeviation="5" flood-color="#14062e" flood-opacity=".45"/></filter>
  <radialGradient id="${p}shade" cx=".36" cy=".3" r=".82"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#14062e" stop-opacity=".5"/></radialGradient>
  <radialGradient id="${p}glow"><stop offset="0" stop-color="#fff" stop-opacity=".42"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>`

const sparkle = (x: number, y: number, s: number, o: number) =>
  `<path d="M${x} ${y - s} Q${x + s * 0.18} ${y - s * 0.18} ${x + s} ${y} Q${x + s * 0.18} ${y + s * 0.18} ${x} ${y + s} Q${x - s * 0.18} ${y + s * 0.18} ${x - s} ${y} Q${x - s * 0.18} ${y - s * 0.18} ${x} ${y - s}Z" fill="#fff" opacity="${o}"/>`

const backdrop = `
  <circle cx="${CX}" cy="${CY}" r="104" fill="url(#{p}glow)"/>
  <circle cx="34" cy="150" r="40" fill="#fff" opacity=".06"/><circle cx="292" cy="24" r="52" fill="#fff" opacity=".07"/>
  ${sparkle(46, 38, 9, 0.8)}${sparkle(276, 132, 7, 0.7)}${sparkle(258, 42, 5, 0.6)}${sparkle(70, 128, 5, 0.5)}
  <circle cx="92" cy="30" r="3" fill="#fff" opacity=".6"/><circle cx="236" cy="154" r="3" fill="#fff" opacity=".5"/>`

const withPrefix = (svg: string, p: string) => svg.replaceAll('{p}', p)

// variant "tall" fills a whole phone screen (the Discover feed): the object sits near the top
// and the background stretches to cover any screen shape.
export function CategoryArt({ category, scene, className, variant = 'card' }: { category: CategoryId; scene?: SceneId; className?: string; variant?: 'card' | 'tall' }) {
  const p = 'a' + useId().replace(/[^a-zA-Z0-9]/g, '') + '-'
  const color = categoryById[category].color
  const s = scenes[scene ?? defaultScene[category]]
  const tall = variant === 'tall'
  const [x1, y1, x2, y2] = tall ? [50, -110, 270, 400] : [0, 0, 320, 180]
  return (
    <svg className={className} viewBox={tall ? '50 -96 220 220' : '0 0 320 180'}
      preserveAspectRatio={tall ? 'xMidYMin meet' : 'xMidYMid slice'} aria-hidden="true">
      <defs dangerouslySetInnerHTML={{ __html: sharedDefs(p) +
        `<linearGradient id="${p}bg" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"><stop offset="0" stop-color="${color}"/><stop offset=".55" stop-color="${color}" stop-opacity=".55"/><stop offset="1" stop-color="#1d1240"/></linearGradient>` }} />
      <rect x="-400" y="-400" width="1120" height="1000" fill="#1d1240" />
      <rect x="-400" y="-400" width="1120" height="1000" fill={`url(#${p}bg)`} />
      <g dangerouslySetInnerHTML={{ __html: withPrefix(backdrop + (tall ? tallExtras : '') + s.svg, p) }} />
    </svg>
  )
}

const tallExtras = `${sparkle(84, -52, 8, 0.7)}${sparkle(236, -30, 6, 0.6)}${sparkle(240, 176, 5, 0.5)}<circle cx="110" cy="-70" r="3" fill="#fff" opacity=".5"/>`

// Just the object (no background), for small icons such as the category buttons.
export function SceneIcon({ scene, size = 22, className }: { scene: SceneId; size?: number; className?: string }) {
  const p = 'i' + useId().replace(/[^a-zA-Z0-9]/g, '') + '-'
  return (
    <svg className={className} width={size} height={size} viewBox="62 -2 196 176" aria-hidden="true">
      <defs dangerouslySetInnerHTML={{ __html: sharedDefs(p) }} />
      <g dangerouslySetInnerHTML={{ __html: withPrefix(scenes[scene].svg, p) }} />
    </svg>
  )
}

export const CategoryIcon = ({ category, size }: { category: CategoryId; size?: number }) =>
  <SceneIcon scene={defaultScene[category]} size={size} className="cat-icon" />
