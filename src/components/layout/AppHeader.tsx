import { Settings } from 'lucide-react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuthStore } from '@/stores/authStore'
import { LEVEL_TITLES } from '@/types/gamification'

export default function AppHeader() {
  const navigate = useNavigate()
  const location = useLocation()
  const user = useAuthStore(s => s.user)
  const levelTitle = user ? (LEVEL_TITLES[user.level - 1] || LEVEL_TITLES[0]) : ''
  const onProfile = location.pathname === '/profile'

  return (
    <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-xl border-b border-primary/[0.06]">
      <div className="flex justify-between items-center px-6 py-4">
        <div className="flex items-center gap-3">
          <div
            className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary to-secondary
              grid place-items-center text-white font-mono font-bold text-[10px]
              tracking-[0.08em] shadow-[0_8px_20px_-6px_rgba(17,0,115,0.35)]"
            aria-hidden
          >
            BQ
          </div>
          <div className="flex flex-col">
            <h1 className="font-headline font-bold text-primary text-[17px] leading-none tracking-[-0.02em]">
              BudgetQuest
            </h1>
            <span
              className="font-mono text-[9px] text-on-surface-variant/80 font-semibold
                uppercase tracking-[0.18em] mt-1.5"
            >
              {user ? `NV ${user.level} · ${levelTitle}` : 'Bienvenue'}
            </span>
          </div>
        </div>
        {!onProfile && (
          <button
            onClick={() => navigate('/profile')}
            aria-label="Paramètres"
            className="w-9 h-9 grid place-items-center rounded-xl bg-surface
              text-on-surface-variant hover:text-primary hover:bg-surface-container-low
              transition-colors"
          >
            <Settings className="w-4 h-4" />
          </button>
        )}
      </div>
    </header>
  )
}
