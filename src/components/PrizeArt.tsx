import type { PrizeArtId } from '../data/prizes'

// Simple drawn prize pictures (no logos, no photos).
const art: Record<PrizeArtId, string> = {
  stickers: '<g transform="rotate(-12 26 30)"><rect x="12" y="16" width="28" height="28" rx="7" fill="#fff"/><path d="M26 22l3 6 6 1-4 4 1 6-6-3-6 3 1-6-4-4 6-1z" fill="#ffd23d"/></g><g transform="rotate(10 44 40)"><circle cx="44" cy="40" r="13" fill="#fff"/><path d="M44 47c-8-5-8-11-4-12 2-1 4 2 4 2s2-3 4-2c4 1 4 7-4 12z" fill="#ff3d8b"/></g>',
  book: '<path d="M12 14h18c3 0 4 2 4 4v32c0-2-1-3-4-3H12z" fill="#fff"/><path d="M52 14H38c-3 0-4 2-4 4v32c0-2 1-3 4-3h14z" fill="#fffc"/><path d="M17 24h11M17 30h11M39 24h9M39 30h9" stroke="#0003" stroke-width="2"/>',
  band: '<ellipse cx="32" cy="32" rx="20" ry="12" fill="none" stroke="#fff" stroke-width="8"/><ellipse cx="32" cy="32" rx="20" ry="12" fill="none" stroke="#ff3d5e" stroke-width="4"/>',
  ticket: '<path d="M8 20h48v8a4 4 0 0 0 0 8v8H8v-8a4 4 0 0 0 0-8z" fill="#fff"/><path d="M40 20v24" stroke="#0004" stroke-width="2" stroke-dasharray="3 3"/><path d="M16 28h16M16 34h10" stroke="#ff3d8b" stroke-width="3"/>',
  shirt: '<path d="M22 12l-12 8 6 9 5-3v26h22V26l5 3 6-9-12-8c-2 4-6 6-10 6s-8-2-10-6z" fill="#fff"/><circle cx="32" cy="32" r="5" fill="#ff3d5e"/>',
  class: '<rect x="10" y="12" width="44" height="30" rx="3" fill="#fff"/><path d="M16 20h20M16 26h28M16 32h14" stroke="#3dd6ff" stroke-width="3"/><path d="M26 42l-4 10M38 42l4 10" stroke="#fff" stroke-width="3"/>',
  pass: '<rect x="12" y="14" width="40" height="36" rx="6" fill="#fff"/><rect x="12" y="14" width="40" height="10" rx="5" fill="#4ade80"/><path d="M20 34l6 6 12-12" stroke="#111" stroke-width="4" fill="none" stroke-linecap="round"/>',
  pizza: '<path d="M12 16l42 6-26 32z" fill="#ffd23d"/><path d="M12 16l42 6" stroke="#e08a2e" stroke-width="6" stroke-linecap="round"/><circle cx="30" cy="27" r="3.5" fill="#ff3d5e"/><circle cx="38" cy="31" r="3" fill="#ff3d5e"/><circle cx="29" cy="38" r="3" fill="#ff3d5e"/>',
  icecream: '<path d="M22 30h20l-10 24z" fill="#e8b46a"/><circle cx="32" cy="24" r="12" fill="#fff"/><circle cx="26" cy="18" r="4" fill="#ff6b9e"/>',
  token: '<circle cx="26" cy="34" r="14" fill="#fff"/><circle cx="38" cy="28" r="14" fill="#ffd23d" stroke="#fff" stroke-width="3"/><text x="38" y="33" text-anchor="middle" font-size="14" font-weight="800" fill="#111" font-family="Outfit,sans-serif">10</text>',
  smoothie: '<path d="M20 22h24l-3 30H23z" fill="#fff"/><path d="M21 30h22l-2 22H23z" fill="#ff6b9e"/><path d="M34 22l6-12" stroke="#fff" stroke-width="3"/><rect x="18" y="19" width="28" height="5" rx="2" fill="#fff"/>',
  cup: '<path d="M16 24h26v16a10 10 0 0 1-10 10h-6a10 10 0 0 1-10-10z" fill="#fff"/><path d="M42 28h4a5 5 0 0 1 0 10h-4" stroke="#fff" stroke-width="4" fill="none"/><path d="M24 18q-3-4 0-8M32 18q-3-4 0-8" stroke="#fff" stroke-width="3" fill="none"/>',
  bike: '<circle cx="18" cy="40" r="10" fill="none" stroke="#fff" stroke-width="4"/><circle cx="46" cy="40" r="10" fill="none" stroke="#fff" stroke-width="4"/><path d="M18 40l10-16h12l6 16M28 24l6 16M38 18h6" stroke="#fff" stroke-width="4" fill="none" stroke-linejoin="round"/>',
}

export function PrizeArt({ id, color, className }: { id: PrizeArtId; color: string; className?: string }) {
  const g = `pa-${id}`
  return (
    <svg className={className} viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <linearGradient id={g} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={color} />
          <stop offset="1" stopColor="#2a1a4a" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" fill={`url(#${g})`} />
      <g dangerouslySetInnerHTML={{ __html: art[id] }} />
    </svg>
  )
}
