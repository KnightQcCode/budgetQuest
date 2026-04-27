import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { DEFAULT_BADGES } from '@/types/gamification'
import { useGamificationStore, calcEarnedBadges } from '@/stores/gamificationStore'
import AppIcon from '@/components/common/AppIcon'

/** Rarity → icon tint used when the badge is earned (illuminated). */
const rarityIconColors: Record<string, string> = {
  common: '#3a25c4',   // primary-soft
  uncommon: '#00b27b', // tertiary-deep
  rare: '#831ada',     // secondary
  epic: '#2000b0',     // primary-container
  legendary: '#f59e0b', // amber
}

/** Rarity → subtle glow ring shown on earned badges. */
const rarityDotColors: Record<string, string> = {
  common: '#4edea3',
  uncommon: '#4edea3',
  rare: '#ddb8ff',
  epic: '#ddb8ff',
  legendary: '#f59e0b',
}

export default function BadgeGrid() {
  const badges = useGamificationStore(s => s.badges)
  const userBadges = useGamificationStore(s => s.userBadges)
  const earnedBadges = useMemo(() => calcEarnedBadges(badges, userBadges), [badges, userBadges])

  const allBadges = DEFAULT_BADGES.map((b, i) => ({ ...b, id: `badge_${i}` }))

  return (
    <div className="grid grid-cols-4 gap-2">
      {allBadges.map((badge, i) => {
        const earned = earnedBadges.find(eb => eb.id === badge.id)

        if (!earned) {
          // Locked state — pale, ghost, no color
          return (
            <div
              key={badge.id}
              className="aspect-square rounded-2xl bg-surface grid place-items-center
                font-mono text-[11px] text-on-surface-variant/40 font-medium"
              title={badge.name}
              aria-label={`${badge.name} — verrouillé`}
            >
              —
            </div>
          )
        }

        // Earned state — soft primary/tertiary gradient tile + tiny glow dot
        return (
          <motion.div
            key={badge.id}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.04 }}
            whileHover={{ scale: 1.05 }}
            title={badge.name}
            aria-label={`${badge.name} — débloqué`}
            className="relative aspect-square rounded-2xl grid place-items-center cursor-pointer"
            style={{
              background:
                'linear-gradient(145deg, rgba(131,26,218,0.15), rgba(111,251,190,0.12))',
            }}
          >
            <AppIcon icon={badge.icon} size={18} color={rarityIconColors[badge.rarity]} />
            {/* Glow dot in top-right indicating "earned" */}
            <span
              className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full"
              style={{
                backgroundColor: rarityDotColors[badge.rarity],
                boxShadow: `0 0 6px ${rarityDotColors[badge.rarity]}`,
              }}
            />
          </motion.div>
        )
      })}
    </div>
  )
}
