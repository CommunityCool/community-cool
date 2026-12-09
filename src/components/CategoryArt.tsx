import type { CategoryId } from '../data/categories'
import { categoryById } from '../data/categories'

// Bold illustrations of each kind of activity. No people, ever.
const scenes: Record<CategoryId, string> = {
  park: `<circle cx="250" cy="48" r="22" fill="#fff6" />
    <path d="M0 150 Q80 110 160 140 T320 130 V180 H0Z" fill="#0004"/>
    <g fill="#0b0b12aa"><path d="M70 150 l22-60 22 60z"/><path d="M110 152 l16-44 16 44z"/><rect x="88" y="150" width="8" height="14"/></g>`,
  'open-gym': `<rect x="196" y="30" width="80" height="54" rx="4" fill="none" stroke="#fff9" stroke-width="5"/>
    <rect x="222" y="58" width="28" height="18" fill="none" stroke="#fff9" stroke-width="4"/>
    <path d="M224 84 h24 l-4 34 h-16z" fill="none" stroke="#fff6" stroke-width="3" stroke-dasharray="4 4"/>
    <circle cx="110" cy="112" r="34" fill="#0b0b12aa"/><path d="M76 112 h68 M110 78 v68 M86 88 q24 24 0 48 M134 88 q-24 24 0 48" stroke="#fff5" stroke-width="3" fill="none"/>`,
  sports: `<path d="M0 140 H320" stroke="#fff7" stroke-width="4"/><circle cx="160" cy="140" r="40" fill="none" stroke="#fff7" stroke-width="4"/>
    <path d="M160 30 v150" stroke="#fff4" stroke-width="4"/>
    <g fill="#0b0b12aa"><rect x="34" y="40" width="40" height="60" rx="6"/><rect x="246" y="40" width="40" height="60" rx="6"/></g>
    <text x="54" y="80" font-size="26" font-weight="800" fill="#fff" text-anchor="middle" font-family="Outfit,sans-serif">48</text>
    <text x="266" y="80" font-size="26" font-weight="800" fill="#fff" text-anchor="middle" font-family="Outfit,sans-serif">45</text>`,
  art: `<path d="M40 150 C80 40 160 160 220 60 S300 90 300 40" stroke="#fff8" stroke-width="16" fill="none" stroke-linecap="round"/>
    <path d="M30 60 C90 90 120 20 180 50" stroke="#0b0b1288" stroke-width="12" fill="none" stroke-linecap="round"/>
    <g><circle cx="250" cy="130" r="14" fill="#ffd23d"/><circle cx="280" cy="140" r="10" fill="#3dd6ff"/><circle cx="226" cy="150" r="9" fill="#ff3d8b"/></g>`,
  workshop: `<g fill="none" stroke="#fff9" stroke-width="6"><circle cx="110" cy="96" r="30"/><circle cx="188" cy="118" r="20"/></g>
    <g fill="#fff9"><rect x="104" y="54" width="12" height="14"/><rect x="104" y="124" width="12" height="14"/><rect x="68" y="90" width="14" height="12"/><rect x="138" y="90" width="14" height="12"/></g>
    <rect x="220" y="40" width="70" height="46" rx="6" fill="#0b0b12aa"/><path d="M232 56 l10 8 -10 8 M250 72 h20" stroke="#c6ff3d" stroke-width="4" fill="none"/>`,
  parade: `<path d="M0 40 Q80 70 160 40 T320 40" stroke="#fff8" stroke-width="3" fill="none"/>
    <g fill="#0b0b12aa"><path d="M30 50 l14 28 14-26z"/><path d="M90 58 l14 28 14-28z"/><path d="M150 46 l14 28 14-26z"/><path d="M210 50 l14 28 14-28z"/><path d="M270 56 l14 28 14-28z"/></g>
    <g><circle cx="70" cy="128" r="22" fill="#ff3d8b"/><circle cx="110" cy="118" r="22" fill="#3dd6ff"/><circle cx="246" cy="126" r="22" fill="#b07cff"/></g>
    <path d="M70 150 v30 M110 140 v40 M246 148 v32" stroke="#fff8" stroke-width="2"/>`,
  library: `<g><rect x="60" y="60" width="26" height="100" rx="3" fill="#0b0b12aa"/><rect x="90" y="44" width="22" height="116" rx="3" fill="#fff8"/>
    <rect x="116" y="70" width="30" height="90" rx="3" fill="#0b0b1266"/><rect x="152" y="54" width="20" height="106" rx="3" transform="rotate(10 162 107)" fill="#fff5"/></g>
    <rect x="40" y="160" width="240" height="8" rx="4" fill="#0b0b12aa"/>
    <path d="M220 70 l14 -26 14 26 z M234 70 v30" stroke="#fff8" stroke-width="5" fill="none"/>`,
  museum: `<g fill="#0b0b12aa"><rect x="60" y="110" width="50" height="50" rx="6"/><rect x="116" y="110" width="50" height="50" rx="6"/><rect x="88" y="56" width="50" height="50" rx="6"/></g>
    <g fill="#fff8"><circle cx="230" cy="80" r="26"/><path d="M200 160 l30-52 30 52z"/></g>`,
}

export function CategoryArt({ category, className }: { category: CategoryId; className?: string }) {
  const color = categoryById[category].color
  const id = 'g-' + category
  return (
    <svg className={className} viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={color} />
          <stop offset="1" stopColor="#2a1a4a" />
        </linearGradient>
      </defs>
      <rect width="320" height="180" fill={`url(#${id})`} />
      <g dangerouslySetInnerHTML={{ __html: scenes[category] }} />
    </svg>
  )
}
