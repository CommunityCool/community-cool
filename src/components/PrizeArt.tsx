import type { CSSProperties } from 'react'
import type { PrizeArtId } from '../data/prizes'
import { t } from '../i18n'

// Prize covers are typographic, like a gift card or coupon: the prize in big
// letters on the giver's color. No drawings, no logos.
const words: Record<PrizeArtId, [string, string]> = {
  stickers: ['STICKER', 'PACK'], book: ['BOOK', '+ TOTE'], band: ['WRIST', 'BAND'], ticket: ['2', 'TICKETS'],
  shirt: ['SPIRIT', 'TEE'], class: ['1 FREE', 'CLASS'], pass: ['DAY', 'PASS'], pizza: ['SLICE', '+ DRINK'],
  icecream: ['1', 'SCOOP'], token: ['10', 'TOKENS'], smoothie: ['SMALL', 'SMOOTHIE'], cup: ['HOT', 'COCOA'], bike: ['$10', 'OFF'],
}

export function PrizeArt({ id, color, className }: { id: PrizeArtId; color: string; className?: string }) {
  const [a, b] = words[id]
  return (
    <div className={'prize-cover ' + (className ?? '')} style={{ '--pc': color } as CSSProperties} aria-hidden="true">
      <span className="pc-a">{t(a)}</span>
      <span className="pc-b">{t(b)}</span>
      <i className="pc-notch l" /><i className="pc-notch r" />
    </div>
  )
}
