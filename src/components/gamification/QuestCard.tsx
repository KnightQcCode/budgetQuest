import { motion } from 'framer-motion'
import AppIcon from '@/components/common/AppIcon'
import type { Quest } from '@/types/gamification'

interface QuestCardProps {
  quest: Quest & { progress: number; target: number }
  /** Optional accent state: purple (secondary) by default, green for savings-type quests */
  accent?: 'secondary' | 'tertiary'
}

export default function QuestCard({ quest, accent = 'secondary' }: QuestCardProps) {
  const progressPct = Math.min((quest.progress / quest.target) * 100, 100)

  const iconBg =
    accent === 'tertiary'
      ? 'linear-gradient(135deg, rgba(111,251,190,0.25), rgba(111,251,190,0.04))'
      : 'linear-gradient(135deg, rgba(131,26,218,0.18), rgba(131,26,218,0.04))'
  const iconColor = accent === 'tertiary' ? '#00b27b' : '#831ada'
  const barGradient =
    accent === 'tertiary'
      ? 'linear-gradient(90deg, #4edea3, #6ffbbe)'
      : 'linear-gradient(90deg, #110073, #831ada)'
  const barGlow =
    accent === 'tertiary'
      ? '0 0 8px rgba(111,251,190,0.55)'
      : '0 0 8px rgba(131,26,218,0.45)'
  const rewardColor = accent === 'tertiary' ? 'text-tertiary-deep' : 'text-secondary'

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-surface rounded-2xl px-4 py-3.5 space-y-2.5 shadow-[0_8px_24px_-14px_rgba(17,0,115,0.1)]"
    >
      <div className="flex items-start gap-3">
        <div
          className="w-9 h-9 rounded-[10px] grid place-items-center shrink-0"
          style={{ background: iconBg }}
        >
          <AppIcon icon={quest.icon} size={18} color={iconColor} />
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="font-headline italic font-semibold text-[13px] leading-tight tracking-[-0.01em]"
              style={{ color: iconColor }}>
            {quest.title}
          </h4>
          <p className="text-[10px] text-on-surface-variant mt-0.5 leading-snug">
            {quest.description}
          </p>
        </div>
        <span className={`font-mono text-[10px] font-semibold tracking-[0.06em] shrink-0 num-mono ${rewardColor}`}>
          +{quest.xpReward}
        </span>
      </div>
      <div className="space-y-1.5">
        <div className="flex justify-between font-mono text-[8px] tracking-[0.14em] uppercase text-on-surface-variant/80">
          <span>Progression</span>
          <span className="num-mono">
            {quest.progress} / {quest.target}
          </span>
        </div>
        <div className="h-[3px] w-full bg-surface-container rounded-full overflow-hidden">
          <motion.div
            className="h-full rounded-full"
            style={{ background: barGradient, boxShadow: barGlow }}
            initial={{ width: 0 }}
            animate={{ width: `${progressPct}%` }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
          />
        </div>
      </div>
    </motion.div>
  )
}
