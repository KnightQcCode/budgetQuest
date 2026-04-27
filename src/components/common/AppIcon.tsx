import {
  Gamepad2,
  Target,
  Flame,
  CheckCircle,
  Search,
  Trophy,
  Footprints,
  PiggyBank,
  PersonStanding,
  Crown,
  CalendarCheck,
  BookOpen,
  Star,
  Rocket,
  Banknote,
  BarChart3,
  PartyPopper,
  Sparkles,
  FileText,
  Zap,
  type LucideIcon,
} from 'lucide-react'

/** Map icon name → Lucide component (for quests, badges, and UI elements) */
const APP_ICON_MAP: Record<string, LucideIcon> = {
  Gamepad2,
  Target,
  Flame,
  CheckCircle,
  Search,
  Trophy,
  Footprints,
  PiggyBank,
  PersonStanding,
  Crown,
  CalendarCheck,
  BookOpen,
  Star,
  Rocket,
  Banknote,
  BarChart3,
  PartyPopper,
  Sparkles,
  FileText,
  Zap,
}

/** Legacy emoji → Lucide name */
const EMOJI_MAP: Record<string, string> = {
  '🎮': 'Gamepad2',
  '🎯': 'Target',
  '🔥': 'Flame',
  '✅': 'CheckCircle',
  '🔍': 'Search',
  '🏆': 'Trophy',
  '👣': 'Footprints',
  '💰': 'PiggyBank',
  '🏃': 'PersonStanding',
  '👑': 'Crown',
  '📅': 'CalendarCheck',
  '📖': 'BookOpen',
  '⭐': 'Star',
  '🚀': 'Rocket',
  '💵': 'Banknote',
  '📊': 'BarChart3',
  '🎉': 'PartyPopper',
  '✨': 'Sparkles',
  '📝': 'FileText',
  '⚡': 'Zap',
}

interface AppIconProps {
  icon: string
  size?: number
  className?: string
  color?: string
}

export default function AppIcon({ icon, size = 24, className = '', color }: AppIconProps) {
  const resolvedName = APP_ICON_MAP[icon] ? icon : EMOJI_MAP[icon]
  const IconComponent = resolvedName ? APP_ICON_MAP[resolvedName] : undefined

  if (!IconComponent) {
    return <span className={className} style={{ fontSize: size }}>{icon}</span>
  }

  return <IconComponent size={size} className={className} style={color ? { color } : undefined} />
}
