import {
  Home,
  UtensilsCrossed,
  Car,
  Gamepad2,
  Shirt,
  Heart,
  GraduationCap,
  Smartphone,
  PiggyBank,
  Package,
  ShoppingCart,
  Coffee,
  Wifi,
  Dumbbell,
  Plane,
  Gift,
  Music,
  Wrench,
  Baby,
  Dog,
  Target,
  Gem,
  Trophy,
  Laptop,
  Camera,
  Bike,
  Tent,
  Sparkles,
  type LucideIcon,
} from 'lucide-react'

/** Map icon name (stored in DB) → Lucide component */
const ICON_MAP: Record<string, LucideIcon> = {
  Home,
  UtensilsCrossed,
  Car,
  Gamepad2,
  Shirt,
  Heart,
  GraduationCap,
  Smartphone,
  PiggyBank,
  Package,
  ShoppingCart,
  Coffee,
  Wifi,
  Dumbbell,
  Plane,
  Gift,
  Music,
  Wrench,
  Baby,
  Dog,
  Target,
  Gem,
  Trophy,
  Laptop,
  Camera,
  Bike,
  Tent,
  Sparkles,
}

/** Legacy emoji → Lucide name migration */
const EMOJI_TO_LUCIDE: Record<string, string> = {
  '🏠': 'Home',
  '🍔': 'UtensilsCrossed',
  '🚗': 'Car',
  '🎮': 'Gamepad2',
  '👕': 'Shirt',
  '💊': 'Heart',
  '📚': 'GraduationCap',
  '📱': 'Smartphone',
  '💰': 'PiggyBank',
  '📦': 'Package',
  '🛒': 'ShoppingCart',
  '☕': 'Coffee',
  '🏋️': 'Dumbbell',
  '✈️': 'Plane',
  '🎁': 'Gift',
  '🎵': 'Music',
  '🔧': 'Wrench',
  '👶': 'Baby',
  '🐕': 'Dog',
}

interface CategoryIconProps {
  icon: string
  color?: string
  size?: number
  className?: string
}

export default function CategoryIcon({ icon, color, size = 20, className = '' }: CategoryIconProps) {
  // Resolve: try direct name first, then check emoji migration map
  const resolvedName = ICON_MAP[icon] ? icon : EMOJI_TO_LUCIDE[icon]
  const IconComponent = resolvedName ? ICON_MAP[resolvedName] : undefined

  if (!IconComponent) {
    return <span className={className} style={{ fontSize: size }}>{icon}</span>
  }

  return (
    <div
      className={`flex items-center justify-center rounded-2xl ${className}`}
      style={{
        width: size + 20,
        height: size + 20,
        backgroundColor: color ? `${color}15` : '#f0f3ff',
      }}
    >
      <IconComponent size={size} style={{ color: color || 'currentColor' }} />
    </div>
  )
}
