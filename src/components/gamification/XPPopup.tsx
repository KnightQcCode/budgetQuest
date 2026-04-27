import { motion, AnimatePresence } from 'framer-motion'
import { useEffect, useState } from 'react'
import { Sparkles } from 'lucide-react'
import { useGamificationStore } from '@/stores/gamificationStore'

export default function XPPopup() {
  const lastXPGain = useGamificationStore(s => s.lastXPGain)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (lastXPGain) {
      setVisible(true)
      const timer = setTimeout(() => setVisible(false), 2000)
      return () => clearTimeout(timer)
    }
  }, [lastXPGain?.timestamp])

  return (
    <AnimatePresence>
      {visible && lastXPGain && (
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.8 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -30, scale: 0.8 }}
          className="fixed top-20 left-1/2 -translate-x-1/2 z-50
            bg-tertiary-fixed text-on-tertiary-fixed px-6 py-3 rounded-2xl
            font-bold text-lg shadow-lg shadow-tertiary-fixed/30
            flex items-center gap-2"
        >
          +{lastXPGain.amount} XP <Sparkles size={18} />
          <span className="block text-sm font-normal opacity-80">
            {lastXPGain.reason}
          </span>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
