import { useEffect, useState } from 'react'
import { Routes, Route, useLocation, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuthStore } from '@/stores/authStore'
import { useBudgetStore } from '@/stores/budgetStore'
import { useGamificationStore } from '@/stores/gamificationStore'
import { useSavingsStore } from '@/stores/savingsStore'
import AuthPage from '@/pages/AuthPage'
import OnboardingPage from '@/pages/OnboardingPage'
import DashboardPage from '@/pages/DashboardPage'
import StatsPage from '@/pages/StatsPage'
import ProfilePage from '@/pages/ProfilePage'
import ImportPage from '@/pages/ImportPage'
import CategoriesPage from '@/pages/CategoriesPage'
import SavingsGoalsPage from '@/pages/SavingsGoalsPage'
import QuestsPage from '@/pages/QuestsPage'
import AddExpensePage from '@/pages/AddExpensePage'
import TransactionsPage from '@/pages/TransactionsPage'
import DesignIndexPage from '@/pages/DesignIndexPage'
import BottomNav from '@/components/layout/BottomNav'
import XPPopup from '@/components/gamification/XPPopup'
import { Gamepad2, Plus, Pencil, FileUp } from 'lucide-react'

export default function App() {
  const user = useAuthStore(s => s.user)
  const initialize = useAuthStore(s => s.initialize)
  const loadBudget = useBudgetStore(s => s.loadBudget)
  const budget = useBudgetStore(s => s.budget)
  const currentMonth = useBudgetStore(s => s.currentMonth)
  const currentYear = useBudgetStore(s => s.currentYear)
  const initGamification = useGamificationStore(s => s.initialize)
  const loadSavingsGoals = useSavingsStore(s => s.loadGoals)
  const [ready, setReady] = useState(false)
  const [hasCompletedInitialLoad, setHasCompletedInitialLoad] = useState(false)
  const location = useLocation()

  useEffect(() => {
    const timeout = setTimeout(() => {
      if (!ready) {
        console.warn('[app] Initialize timed out after 10s, forcing ready')
        setReady(true)
      }
    }, 10000)

    initialize()
      .then(() => setReady(true))
      .catch((err) => {
        console.error('[app] Init error:', err)
        setReady(true)
      })

    return () => clearTimeout(timeout)
  }, [])

  useEffect(() => {
    if (user) {
      loadBudget(user.id).then(() => setHasCompletedInitialLoad(true))
      initGamification(user.id)
      loadSavingsGoals(user.id)
    }
  }, [user?.id])

  if (!ready) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Gamepad2 size={48} className="text-primary animate-bounce mx-auto" />
          <p className="text-on-surface-variant mt-4">Chargement...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return <AuthPage />
  }

  // Show loading while initial budget loads (avoids flash of onboarding)
  if (!hasCompletedInitialLoad) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Gamepad2 size={48} className="text-primary animate-bounce mx-auto" />
          <p className="text-on-surface-variant mt-4">Chargement...</p>
        </div>
      </div>
    )
  }

  // Only show onboarding if user hasn't completed it OR
  // if they're on the current month and have no budget (first setup)
  if (!user.onboardingComplete) {
    return <OnboardingPage />
  }

  const now = new Date()
  const isOnCurrentMonth = currentMonth === now.getMonth() + 1 && currentYear === now.getFullYear()
  if (isOnCurrentMonth && !budget) {
    return <OnboardingPage />
  }

  const hideBottomNav = location.pathname === '/add-expense' || location.pathname === '/design-index'
  const hideAddExpenseFab = location.pathname === '/add-expense' || location.pathname === '/design-index'
  const isWideLayout = location.pathname === '/design-index'

  return (
    <div className={`${isWideLayout ? '' : 'max-w-md'} mx-auto min-h-screen relative bg-background`}>
      <XPPopup />
      <Routes>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/stats" element={<StatsPage />} />
        <Route path="/quests" element={<QuestsPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/import" element={<ImportPage />} />
        <Route path="/categories" element={<CategoriesPage />} />
        <Route path="/savings" element={<SavingsGoalsPage />} />
        <Route path="/add-expense" element={<AddExpensePage />} />
        <Route path="/transactions" element={<TransactionsPage />} />
        <Route path="/design-index" element={<DesignIndexPage />} />
      </Routes>
      {!hideAddExpenseFab && <AddExpenseFab />}
      {!hideBottomNav && <BottomNav />}
    </div>
  )
}

function AddExpenseFab() {
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)

  const go = (path: string) => {
    setOpen(false)
    navigate(path)
  }

  const actions = [
    { label: 'Dépense rapide', icon: Pencil, path: '/add-expense' },
    { label: 'Importer un relevé', icon: FileUp, path: '/import' },
  ]

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
            className="fixed inset-0 bg-black/20 z-40"
          />
        )}
      </AnimatePresence>

      <div className="fixed bottom-28 right-6 z-50 flex flex-col items-end gap-3">
        <AnimatePresence>
          {open && actions.map((action, i) => (
            <motion.button
              key={action.path}
              initial={{ opacity: 0, y: 10, scale: 0.8 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.8 }}
              transition={{ delay: i * 0.04 }}
              onClick={() => go(action.path)}
              aria-label={action.label}
              className="flex items-center gap-3 pl-4 pr-2 py-2 bg-white rounded-full
                shadow-[0_8px_20px_rgba(17,0,115,0.15)]"
            >
              <span className="text-sm font-semibold text-on-surface whitespace-nowrap">
                {action.label}
              </span>
              <span className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-primary-container
                text-white flex items-center justify-center">
                <action.icon className="w-5 h-5" />
              </span>
            </motion.button>
          ))}
        </AnimatePresence>

        <motion.button
          whileTap={{ scale: 0.9 }}
          whileHover={{ scale: 1.1 }}
          onClick={() => setOpen(o => !o)}
          aria-label={open ? 'Fermer le menu' : 'Ajouter'}
          aria-expanded={open}
          className="w-14 h-14 bg-gradient-to-br from-primary to-primary-container
            text-white rounded-full flex items-center justify-center
            shadow-[0_12px_24px_rgba(17,0,115,0.3)] transition-all"
        >
          <motion.span
            animate={{ rotate: open ? 45 : 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 20 }}
          >
            <Plus className="w-7 h-7" />
          </motion.span>
        </motion.button>
      </div>
    </>
  )
}
