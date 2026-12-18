// The app's ONE icon set: Lucide (https://lucide.dev, ISC license), always the same
// 2px line style. Used only small: labels, chips, buttons, the tab bar. No drawings.
import {
  Amphora, ArrowLeft, Basketball, Bell, Blocks, BookOpen, Bot, CalendarDays, Check, ChefHat, ChevronDown,
  CircleCheck, CircleDot, CircleFadingArrowUp, CirclePlus, CodeXml, Compass, Download, Flag, Flame, Footprints,
  Gamepad2, Gift, Goal, Hash, HeartPulse, ImageIcon, Inbox, Info, Landmark, Library, Lock, MapPin, Palette,
  PartyPopper, PenTool, Pizza, Play, Plus, QrCode, RotateCcw, ScanLine, ShieldCheck, Sticker, Ticket, TreePine,
  Trophy, UserRound, UsersRound, Volleyball, Wrench, X, Zap, Clock3, Star, Award, Upload, Camera, Sparkles,
  Snowflake, Sun, Mountain, School, Shuffle, Navigation, BellOff, Share2, SlidersHorizontal, ChartLine, Store, Hand,
  type LucideIcon,
} from 'lucide-react'

const icons: Record<string, LucideIcon> = {
  // app
  compass: Compass, pin: MapPin, check: CircleCheck, tick: Check, gift: Gift, user: UserRound, users: UsersRound,
  image: ImageIcon, calendar: CalendarDays, plus: CirclePlus, add: Plus, hash: Hash, inbox: Inbox, shield: ShieldCheck,
  chevron: ChevronDown, bolt: Zap, lock: Lock, back: ArrowLeft, reset: RotateCcw, info: Info, play: Play,
  bell: Bell, flame: Flame, star: Star, flag: Flag, download: Download, x: X, scan: ScanLine, qr: QrCode,
  ticket: Ticket, clock: Clock3, award: Award, upload: Upload, camera: Camera, sparkles: Sparkles, levelup: CircleFadingArrowUp,
  snowflake: Snowflake, sun: Sun, mountain: Mountain, school: School, shuffle: Shuffle, nav: Navigation, 'bell-off': BellOff, share: Share2, filter: SlidersHorizontal,
  chart: ChartLine, wave: Hand, store: Store,
  // activities & categories
  basketball: Basketball, volleyball: Volleyball, goal: Goal, 'circle-dot': CircleDot, sticker: Sticker,
  gamepad: Gamepad2, book: BookOpen, pizza: Pizza, code: CodeXml, bot: Bot, trees: TreePine, footprints: Footprints,
  amphora: Amphora, palette: Palette, pen: PenTool, 'first-aid': HeartPulse, chef: ChefHat, wrench: Wrench,
  party: PartyPopper, blocks: Blocks, trophy: Trophy, library: Library, landmark: Landmark,
}

export function Icon({ name, size = 24, className }: { name: string; size?: number; className?: string }) {
  const C = icons[name] ?? Info
  return <C size={size} strokeWidth={2} absoluteStrokeWidth={size < 18} aria-hidden="true" className={className} />
}
