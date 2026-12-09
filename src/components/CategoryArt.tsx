import type { CategoryId } from '../data/categories'
import { categoryById } from '../data/categories'

// Bold illustrations of each kind of activity. No people, ever.
// Each event picks a "scene"; if it has none, its category's default is used.
// Hosts will choose one of these when they submit an event (Step 9).

const ink = '#0b0b12aa'
const light = '#fff9'

export const scenes = {
  basketball: { label: 'Basketball', svg: `<rect x="196" y="30" width="80" height="54" rx="4" fill="none" stroke="${light}" stroke-width="5"/>
    <rect x="222" y="58" width="28" height="18" fill="none" stroke="${light}" stroke-width="4"/>
    <path d="M222 84 h28" stroke="#ff9f2e" stroke-width="5"/><path d="M224 86 l4 30 h16 l4 -30" fill="none" stroke="#fff6" stroke-width="3" stroke-dasharray="4 4"/>
    <circle cx="110" cy="112" r="34" fill="${ink}"/><path d="M76 112 h68 M110 78 v68 M86 88 q24 24 0 48 M134 88 q-24 24 0 48" stroke="#fff5" stroke-width="3" fill="none"/>` },
  volleyball: { label: 'Volleyball', svg: `<path d="M30 70 V170 M290 70 V170" stroke="${ink}" stroke-width="8" stroke-linecap="round"/>
    <rect x="30" y="72" width="260" height="40" fill="none" stroke="${light}" stroke-width="3"/>
    <path d="M30 82 H290 M30 92 H290 M30 102 H290 M56 72 v40 M82 72 v40 M108 72 v40 M134 72 v40 M160 72 v40 M186 72 v40 M212 72 v40 M238 72 v40 M264 72 v40" stroke="#fff5" stroke-width="1.5"/>
    <rect x="28" y="68" width="264" height="7" rx="3" fill="#fff"/>
    <circle cx="214" cy="38" r="24" fill="#fff"/><path d="M196 24 q22 4 30 30 M214 14 q-8 22 8 44 M191 44 q20 -14 46 -6" stroke="#3dd6ff" stroke-width="3" fill="none"/>` },
  soccer: { label: 'Soccer / futsal', svg: `<path d="M50 160 V60 H270 V160" fill="none" stroke="${light}" stroke-width="6"/>
    <path d="M60 70 H260 M60 90 H260 M60 110 H260 M60 130 H260 M60 150 H260 M90 62 v98 M130 62 v98 M170 62 v98 M210 62 v98 M250 62 v98" stroke="#fff3" stroke-width="2"/>
    <circle cx="160" cy="138" r="28" fill="#fff"/><path d="M160 126 l11 8 -4 13 h-14 l-4 -13z" fill="#111"/><path d="M160 110 v16 M171 134 l15 -6 M167 147 l9 14 M153 147 l-9 14 M149 134 l-15 -6" stroke="#111" stroke-width="2"/>` },
  kickball: { label: 'Kickball', svg: `<path d="M160 40 L270 110 L160 175 L50 110 Z" fill="none" stroke="${light}" stroke-width="4"/>
    <g fill="#fff"><rect x="150" y="30" width="20" height="20" transform="rotate(45 160 40)"/><rect x="260" y="100" width="20" height="20" transform="rotate(45 270 110)"/><rect x="40" y="100" width="20" height="20" transform="rotate(45 50 110)"/></g>
    <circle cx="160" cy="112" r="30" fill="#ff3d5e"/><path d="M134 100 q26 10 52 0 M134 124 q26 -10 52 0" stroke="#fff6" stroke-width="3" fill="none"/>` },
  stickers: { label: 'Stickers / crafts', svg: `<g transform="rotate(-10 90 90)"><rect x="50" y="50" width="80" height="80" rx="18" fill="#fff"/><path d="M90 66 l9 18 20 3 -14 14 3 20 -18 -9 -18 9 3 -20 -14 -14 20 -3z" fill="#ffd23d"/></g>
    <g transform="rotate(8 200 80)"><rect x="160" y="40" width="76" height="76" rx="38" fill="#fff"/><path d="M198 100 c-24 -16 -26 -34 -12 -38 c8 -2 12 6 12 6 c0 0 4 -8 12 -6 c14 4 12 22 -12 38z" fill="#ff3d8b"/></g>
    <g transform="rotate(-6 250 140)"><rect x="216" y="112" width="70" height="56" rx="14" fill="#fff"/><path d="M256 118 l-16 26 h14 l-6 20 18 -28 h-14z" fill="#8b5cff"/></g>` },
  controller: { label: 'Video games', svg: `<path d="M80 70 h160 c30 0 44 30 44 64 c0 26 -24 34 -40 18 l-20 -20 h-128 l-20 20 c-16 16 -40 8 -40 -18 c0 -34 14 -64 44 -64z" fill="${ink}"/>
    <path d="M100 100 v30 M85 115 h30" stroke="#fff" stroke-width="9" stroke-linecap="round"/>
    <circle cx="215" cy="104" r="9" fill="#c6ff3d"/><circle cx="235" cy="122" r="9" fill="#ff3d8b"/><circle cx="195" cy="122" r="9" fill="#3dd6ff"/><circle cx="215" cy="140" r="9" fill="#ffd23d"/>` },
  books: { label: 'Books / reading', svg: `<g><rect x="70" y="60" width="26" height="100" rx="3" fill="${ink}"/><rect x="100" y="44" width="22" height="116" rx="3" fill="${light}"/>
    <rect x="126" y="70" width="30" height="90" rx="3" fill="#0b0b1266"/><rect x="164" y="54" width="20" height="106" rx="3" transform="rotate(12 174 107)" fill="#fff5"/></g>
    <rect x="40" y="160" width="240" height="8" rx="4" fill="${ink}"/>
    <path d="M240 160 v-30 M228 130 q12 -30 24 0" stroke="${light}" stroke-width="5" fill="none"/><circle cx="240" cy="118" r="12" fill="#c6ff3d"/>` },
  'books-pizza': { label: 'Books + food', svg: `<g><rect x="50" y="64" width="26" height="96" rx="3" fill="${ink}"/><rect x="80" y="48" width="22" height="112" rx="3" fill="${light}"/><rect x="106" y="74" width="28" height="86" rx="3" fill="#0b0b1266"/></g>
    <rect x="30" y="160" width="260" height="8" rx="4" fill="${ink}"/>
    <path d="M170 60 L290 80 L210 160 Z" fill="#ffd23d"/><path d="M170 60 L290 80" stroke="#ff9f2e" stroke-width="12" stroke-linecap="round"/>
    <g fill="#ff3d5e"><circle cx="220" cy="96" r="9"/><circle cx="246" cy="104" r="8"/><circle cx="214" cy="126" r="8"/></g>` },
  code: { label: 'Coding / tech', svg: `<rect x="50" y="34" width="220" height="130" rx="12" fill="${ink}"/><rect x="50" y="34" width="220" height="24" rx="12" fill="#fff2"/>
    <g fill="#fff8"><circle cx="68" cy="46" r="5"/><circle cx="84" cy="46" r="5"/><circle cx="100" cy="46" r="5"/></g>
    <path d="M120 86 l-26 24 26 24 M200 86 l26 24 -26 24 M172 80 l-24 60" stroke="#c6ff3d" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` },
  robot: { label: 'Robotics / STEM', svg: `<path d="M160 30 v20" stroke="${light}" stroke-width="5"/><circle cx="160" cy="26" r="8" fill="#ff3d8b"/>
    <rect x="104" y="50" width="112" height="80" rx="18" fill="${ink}"/><circle cx="138" cy="88" r="12" fill="#c6ff3d"/><circle cx="182" cy="88" r="12" fill="#c6ff3d"/>
    <rect x="138" y="110" width="44" height="6" rx="3" fill="#fff8"/><rect x="88" y="138" width="144" height="26" rx="8" fill="${light}"/>
    <circle cx="112" cy="166" r="10" fill="#111"/><circle cx="208" cy="166" r="10" fill="#111"/>` },
  trail: { label: 'Parks / trails', svg: `<circle cx="256" cy="44" r="22" fill="#fff6"/>
    <path d="M0 150 Q80 110 160 140 T320 130 V180 H0Z" fill="#0004"/>
    <path d="M150 180 C170 150 120 140 160 116 S220 100 210 84" stroke="#fff8" stroke-width="5" fill="none" stroke-dasharray="10 8"/>
    <g fill="${ink}"><path d="M50 150 l22-60 22 60z"/><path d="M90 152 l16-44 16 44z"/><path d="M250 144 l18-50 18 50z"/></g>
    <path d="M210 84 v-34" stroke="#fff" stroke-width="4"/><path d="M212 50 h26 l-8 8 8 8 h-26z" fill="#ff3d8b"/>` },
  running: { label: 'Running / fitness', svg: `<path d="M0 180 L120 60 M60 180 L140 60 M130 180 L160 60 M200 180 L180 60 M260 180 L200 60 M320 180 L220 60" stroke="#fff5" stroke-width="3"/>
    <path d="M100 60 V30 M220 60 V30" stroke="${light}" stroke-width="5"/>
    <rect x="96" y="26" width="128" height="26" rx="4" fill="#fff"/>
    <g fill="#111"><rect x="100" y="30" width="9" height="9"/><rect x="118" y="30" width="9" height="9"/><rect x="136" y="30" width="9" height="9"/><rect x="154" y="30" width="9" height="9"/><rect x="172" y="30" width="9" height="9"/><rect x="190" y="30" width="9" height="9"/><rect x="208" y="30" width="9" height="9"/>
    <rect x="109" y="39" width="9" height="9"/><rect x="127" y="39" width="9" height="9"/><rect x="145" y="39" width="9" height="9"/><rect x="163" y="39" width="9" height="9"/><rect x="181" y="39" width="9" height="9"/><rect x="199" y="39" width="9" height="9"/></g>` },
  clay: { label: 'Clay / pottery', svg: `<ellipse cx="160" cy="158" rx="90" ry="14" fill="${ink}"/>
    <path d="M128 70 h64 c-6 14 -6 20 6 34 c18 22 6 50 -38 50 c-44 0 -56 -28 -38 -50 c12 -14 12 -20 6 -34z" fill="#ff6b5e"/>
    <path d="M128 70 h64" stroke="#fff8" stroke-width="6" stroke-linecap="round"/><path d="M128 120 q32 10 64 0" stroke="#fff6" stroke-width="4" fill="none"/>
    <g fill="#fff8"><circle cx="246" cy="60" r="10"/><circle cx="270" cy="84" r="7"/><circle cx="64" cy="72" r="8"/></g>` },
  paint: { label: 'Painting / murals', svg: `<path d="M40 150 C80 40 160 160 220 60 S300 90 300 40" stroke="#fff8" stroke-width="16" fill="none" stroke-linecap="round"/>
    <path d="M30 60 C90 90 120 20 180 50" stroke="${ink}" stroke-width="12" fill="none" stroke-linecap="round"/>
    <g><circle cx="250" cy="130" r="14" fill="#ffd23d"/><circle cx="280" cy="140" r="10" fill="#3dd6ff"/><circle cx="226" cy="150" r="9" fill="#ff3d8b"/></g>` },
  comics: { label: 'Comics / drawing', svg: `<g fill="${ink}"><rect x="40" y="30" width="110" height="70" rx="6"/><rect x="160" y="30" width="120" height="70" rx="6"/><rect x="40" y="108" width="240" height="58" rx="6"/></g>
    <path d="M190 44 h72 a10 10 0 0 1 10 10 v20 a10 10 0 0 1 -10 10 h-50 l-14 12 v-12 h-8 a10 10 0 0 1 -10 -10 v-20 a10 10 0 0 1 10 -10z" fill="#fff"/>
    <path d="M196 60 h56 M196 70 h36" stroke="#111" stroke-width="4"/>
    <path d="M60 150 l30 -30 20 16 30 -26 40 40" stroke="#ffd23d" stroke-width="5" fill="none"/><path d="M70 84 l26 -36 26 36z" fill="#fff8"/>` },
  'first-aid': { label: 'First aid / safety', svg: `<rect x="110" y="40" width="100" height="100" rx="22" fill="#fff"/>
    <path d="M160 62 v56 M132 90 h56" stroke="#ff3d5e" stroke-width="18" stroke-linecap="round"/>
    <g transform="rotate(-30 250 140)"><rect x="210" y="126" width="80" height="28" rx="14" fill="#ffd9b3"/><rect x="238" y="126" width="24" height="28" fill="#f0c090"/></g>` },
  cooking: { label: 'Cooking', svg: `<path d="M90 90 h140 v40 a30 30 0 0 1 -30 30 h-80 a30 30 0 0 1 -30 -30z" fill="${ink}"/>
    <rect x="80" y="82" width="160" height="12" rx="6" fill="${light}"/><path d="M80 100 h-20 M240 100 h20" stroke="${light}" stroke-width="8" stroke-linecap="round"/>
    <path d="M130 70 q-10 -14 0 -28 M160 70 q-10 -14 0 -28 M190 70 q-10 -14 0 -28" stroke="#fff8" stroke-width="5" fill="none" stroke-linecap="round"/>` },
  gears: { label: 'Workshop / hands-on', svg: `<g fill="none" stroke="${light}" stroke-width="6"><circle cx="110" cy="96" r="30"/><circle cx="188" cy="118" r="20"/></g>
    <g fill="${light}"><rect x="104" y="54" width="12" height="14"/><rect x="104" y="124" width="12" height="14"/><rect x="68" y="90" width="14" height="12"/><rect x="138" y="90" width="14" height="12"/></g>
    <rect x="220" y="40" width="70" height="46" rx="6" fill="${ink}"/><path d="M232 56 l10 8 -10 8 M250 72 h20" stroke="#c6ff3d" stroke-width="4" fill="none"/>` },
  parade: { label: 'Parade / festival', svg: `<path d="M0 40 Q80 70 160 40 T320 40" stroke="#fff8" stroke-width="3" fill="none"/>
    <g fill="${ink}"><path d="M30 50 l14 28 14-26z"/><path d="M90 58 l14 28 14-28z"/><path d="M150 46 l14 28 14-26z"/><path d="M210 50 l14 28 14-28z"/><path d="M270 56 l14 28 14-28z"/></g>
    <g><circle cx="70" cy="128" r="22" fill="#ff3d8b"/><circle cx="110" cy="118" r="22" fill="#3dd6ff"/><circle cx="246" cy="126" r="22" fill="#b07cff"/></g>
    <path d="M70 150 v30 M110 140 v40 M246 148 v32" stroke="#fff8" stroke-width="2"/>` },
  blocks: { label: 'Museum / play', svg: `<g fill="${ink}"><rect x="60" y="110" width="50" height="50" rx="6"/><rect x="116" y="110" width="50" height="50" rx="6"/><rect x="88" y="56" width="50" height="50" rx="6"/></g>
    <g fill="${light}"><circle cx="230" cy="80" r="26"/><path d="M200 160 l30-52 30 52z"/></g>` },
} as const

export type SceneId = keyof typeof scenes

export const defaultScene: Record<CategoryId, SceneId> = {
  park: 'trail', 'open-gym': 'basketball', sports: 'basketball', art: 'paint',
  workshop: 'gears', parade: 'parade', library: 'books', museum: 'blocks',
}

export function CategoryArt({ category, scene, className }: { category: CategoryId; scene?: SceneId; className?: string }) {
  const color = categoryById[category].color
  const id = 'g-' + category
  const s = scenes[scene ?? defaultScene[category]]
  return (
    <svg className={className} viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={color} />
          <stop offset="1" stopColor="#2a1a4a" />
        </linearGradient>
      </defs>
      <rect width="320" height="180" fill={`url(#${id})`} />
      <g dangerouslySetInnerHTML={{ __html: s.svg }} />
    </svg>
  )
}
