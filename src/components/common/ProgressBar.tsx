import { motion } from 'framer-motion'

interface ProgressBarProps {
  value: number // 0-100
  color?: string
  height?: number
  showLabel?: boolean
  label?: string
  animated?: boolean
  glow?: boolean
}

function getColor(value: number, customColor?: string): string {
  if (customColor) return customColor
  if (value < 60) return '#4edea3'  // tertiary-fixed-dim
  if (value < 85) return '#831ada'  // secondary
  return '#ba1a1a'                   // error
}

export default function ProgressBar({
  value,
  color,
  height = 8,
  showLabel = false,
  label,
  animated = true,
  glow = false,
}: ProgressBarProps) {
  const clampedValue = Math.min(100, Math.max(0, value))
  const barColor = getColor(clampedValue, color)

  return (
    <div>
      {showLabel && (
        <div className="flex justify-between text-xs text-on-surface-variant mb-1">
          <span>{label}</span>
          <span>{Math.round(clampedValue)}%</span>
        </div>
      )}
      <div
        className="w-full bg-surface-container-high rounded-full overflow-hidden"
        style={{ height }}
      >
        <motion.div
          className="h-full rounded-full"
          style={{
            backgroundColor: barColor,
            boxShadow: glow ? `0 0 12px ${barColor}66` : undefined,
          }}
          initial={animated ? { width: 0 } : { width: `${clampedValue}%` }}
          animate={{ width: `${clampedValue}%` }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
        />
      </div>
    </div>
  )
}
