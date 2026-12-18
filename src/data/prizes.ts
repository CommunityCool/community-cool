// FAKE store prizes. Schools, library, Community Schools and Parks & Rec appear by
// name only. Sponsors are MADE-UP businesses (checked Dec 2026 that the names
// don't match real Sun Prairie businesses) and are labeled "sample sponsor".

export type PrizeArtId = 'stickers' | 'book' | 'band' | 'ticket' | 'shirt' | 'class' | 'pass' | 'pizza' | 'icecream' | 'token' | 'smoothie' | 'cup' | 'bike'

export type Provider = { id: string; name: string; color: string; sponsor: boolean; group: 'school' | 'library' | 'commed' | 'parks' | 'sponsor' }

export const providers: Provider[] = [
  { id: 'district', name: 'Sun Prairie schools', color: '#ff3d8b', sponsor: false, group: 'school' },
  { id: 'library', name: 'Public Library', color: '#2ee6c5', sponsor: false, group: 'library' },
  { id: 'commed', name: 'Community Schools', color: '#3dd6ff', sponsor: false, group: 'commed' },
  { id: 'parks', name: 'Parks & Rec', color: '#4ade80', sponsor: false, group: 'parks' },
  { id: 'slice', name: 'Prairie Slice Pizza', color: '#ff9f2e', sponsor: true, group: 'sponsor' },
  { id: 'scoop', name: 'Prairie Scoops', color: '#ff6b9e', sponsor: true, group: 'sponsor' },
  { id: 'pixel', name: 'Pixel Plaza Arcade', color: '#b07cff', sponsor: true, group: 'sponsor' },
  { id: 'sunny', name: 'Sunny Side Smoothies', color: '#ffd23d', sponsor: true, group: 'sponsor' },
  { id: 'mug', name: 'Morning Mug Café', color: '#d9a066', sponsor: true, group: 'sponsor' },
  { id: 'bolt', name: 'Bolt Bikes & Boards', color: '#c6ff3d', sponsor: true, group: 'sponsor' },
]
export const providerById = Object.fromEntries(providers.map((p) => [p.id, p])) as Record<string, Provider>

export type Prize = {
  id: string
  title: string
  providerId: string
  kind: 'pickup' | 'coupon' // pickup at school/library, or on-phone QR coupon scanned at a business
  cost: number
  stock: number // sample number left
  limit?: number // most one teen can redeem
  art: PrizeArtId
  where: string // pickup spot, or where to show the coupon
  blurb: string
}

export const prizes: Prize[] = [
  { id: 'sticker-pack', title: 'Community Cool sticker pack', providerId: 'library', kind: 'pickup', cost: 100, stock: 40, art: 'stickers',
    where: 'Sun Prairie Public Library · front desk', blurb: 'Six glossy stickers for your water bottle or laptop.' },
  { id: 'spirit-band', title: 'Cardinals spirit wristband', providerId: 'district', kind: 'pickup', cost: 150, stock: 60, art: 'band',
    where: 'Your school office', blurb: 'Red silicone wristband. Wear it to the next home game.' },
  { id: 'cocoa', title: 'Free hot cocoa', providerId: 'mug', kind: 'coupon', cost: 100, stock: 30, art: 'cup',
    where: 'Show the QR code at the counter', blurb: 'Any size hot cocoa, whipped cream included.' },
  // Prairie Scoops' Store prize (owner, Dec 18 2026: the free single scoop is for events it sponsors). Stock: My shop.
  { id: 'scoop', title: 'Kids’ sundae', providerId: 'scoop', kind: 'coupon', cost: 300, stock: 8, art: 'icecream',
    where: 'Show the QR code at the counter', blurb: 'A small sundae with one topping, in a cup.' },
  { id: 'slice', title: 'Free slice + drink', providerId: 'slice', kind: 'coupon', cost: 200, stock: 20, art: 'pizza',
    where: 'Show the QR code at the counter', blurb: 'Any slice from the case and a fountain drink.' },
  { id: 'smoothie', title: 'Free small smoothie', providerId: 'sunny', kind: 'coupon', cost: 200, stock: 18, art: 'smoothie',
    where: 'Show the QR code at the counter', blurb: 'Pick any small smoothie on the menu.' },
  { id: 'library-bag', title: 'Library prize bag', providerId: 'library', kind: 'pickup', cost: 250, stock: 12, art: 'book',
    where: 'Sun Prairie Public Library · front desk', blurb: 'A brand-new book of your choice plus snacks, in a tote bag.' },
  { id: 'tokens', title: '10 free game tokens', providerId: 'pixel', kind: 'coupon', cost: 250, stock: 15, art: 'token',
    where: 'Show the QR code at the prize counter', blurb: 'Ten tokens for any game in the arcade.' },
  { id: 'parks-pass', title: 'Parks & Rec activity day pass', providerId: 'parks', kind: 'pickup', cost: 250, stock: 15, art: 'pass',
    where: 'Parks & Rec office', blurb: 'One free drop-in day at a Parks & Rec program.' },
  { id: 'game-tix', title: 'Home game tickets for 2', providerId: 'district', kind: 'pickup', cost: 300, stock: 20, limit: 1, art: 'ticket',
    where: 'Your school office', blurb: 'Two student tickets to any regular-season home game.' },
  { id: 'bike', title: '$10 off a bike tune-up', providerId: 'bolt', kind: 'coupon', cost: 350, stock: 10, art: 'bike',
    where: 'Show the QR code at the register', blurb: 'Get your bike or board ready to ride.' },
  { id: 'commed-class', title: 'Free Community Schools class', providerId: 'commed', kind: 'pickup', cost: 500, stock: 8, limit: 1, art: 'class',
    where: 'Community Schools office', blurb: 'Pick any one youth class: cooking, coding, art, and more.' },
  { id: 'spirit-tee', title: 'Spirit wear T-shirt', providerId: 'district', kind: 'pickup', cost: 600, stock: 0, art: 'shirt',
    where: 'Your school office', blurb: 'Soft red tee with the Cardinals logo. More coming soon!' },
]
export const prizeById = Object.fromEntries(prizes.map((p) => [p.id, p])) as Record<string, Prize>
