import { motion } from 'framer-motion'
import { getXPProgress, LEVEL_TITLES } from '@/types/gamification'
import ProgressBar from '@/components/common/ProgressBar'

interface LevelBadgeProps {
  level: number
  xp: number
  compact?: boolean
}

export default function LevelBadge({ level, xp, compact = false }: LevelBadgeProps) {
  const progress = getXPProgress(xp, level)
  const title = LEVEL_TITLES[level - 1] || 'Inconnu'

  if (compact) {
    return (
      <div className="flex items-center gap-2">
        <motion.div
          className="w-9 h-9 rounded-full bg-gradient-to-tr from-secondary to-primary
            flex items-center justify-center text-white font-bold text-sm shadow-md shadow-primary/30
            ring-2 ring-surface-container-low"
          whileHover={{ scale: 1.1 }}
        >
          {level}
        </motion.div>
        <div className="flex-1 min-w-0">
          <div className="text-xs text-on-surface-variant truncate">{title}</div>
          <ProgressBar value={progress} color="#4edea3" height={4} glow />
        </div>
      </div>
    )
  }

  return (
    <div className="text-center">
      <motion.div
        className="w-20 h-20 mx-auto rounded-2xl bg-gradient-to-br from-primary to-primary-container
          flex items-center justify-center text-white font-bold text-3xl
          shadow-xl shadow-primary/30 mb-3"
        whileHover={{ scale: 1.05, rotate: 5 }}
      >
        {level}
      </motion.div>
      <h3 className="text-on-surface font-semibold text-lg">{title}</h3>
      <p className="text-on-surface-variant text-sm mt-1">{xp} XP</p>
      <div className="mt-3 max-w-xs mx-auto">
        <ProgressBar value={progress} color="#4edea3" height={8} showLabel label="Prochain niveau" glow />
      </div>
    </div>
  )
}
