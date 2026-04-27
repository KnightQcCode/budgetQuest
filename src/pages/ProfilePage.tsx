import { useMemo } from 'react'
import { LogOut, ChevronRight, LayoutGrid, DollarSign, Target } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import Card from '@/components/common/Card'
import Button from '@/components/common/Button'
import LevelBadge from '@/components/gamification/LevelBadge'
import BadgeGrid from '@/components/gamification/BadgeGrid'
import AppHeader from '@/components/layout/AppHeader'
import PageContainer from '@/components/layout/PageContainer'
import { useAuthStore } from '@/stores/authStore'
import { useBudgetStore } from '@/stores/budgetStore'
import { useGamificationStore, calcEarnedBadges } from '@/stores/gamificationStore'
import { useSavingsStore } from '@/stores/savingsStore'
import { formatCurrency } from '@/utils/format'

export default function ProfilePage() {
  const navigate = useNavigate()
  const { user, signOut } = useAuthStore()
  const budget = useBudgetStore(s => s.budget)
  const categories = useBudgetStore(s => s.categories)
  const badges = useGamificationStore(s => s.badges)
  const userBadges = useGamificationStore(s => s.userBadges)
  const earnedBadges = useMemo(() => calcEarnedBadges(badges, userBadges), [badges, userBadges])
  const savingsGoals = useSavingsStore(s => s.goals)
  const activeGoals = savingsGoals.filter(g => !g.completed)

  if (!user) return null

  const handleSignOut = async () => {
    await signOut()
    navigate('/')
  }

  return (
    <PageContainer className="min-h-screen pb-28 bg-background">
      <AppHeader />

      <div className="px-5 mt-6 space-y-5">
        {/* Level card */}
        <Card>
          <LevelBadge level={user.level} xp={user.xp} />
        </Card>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3">
          <Card className="text-center">
            <p className="text-2xl font-bold text-on-surface num-mono">{user.currentStreak}</p>
            <p className="text-xs text-on-surface-variant mt-1">Streak actuel</p>
          </Card>
          <Card className="text-center">
            <p className="text-2xl font-bold text-on-surface num-mono">{user.longestStreak}</p>
            <p className="text-xs text-on-surface-variant mt-1">Record</p>
          </Card>
          <Card className="text-center">
            <p className="text-2xl font-bold text-on-surface num-mono">{earnedBadges.length}</p>
            <p className="text-xs text-on-surface-variant mt-1">Badges</p>
          </Card>
        </div>

        {/* Budget settings */}
        <Card>
          <h3 className="text-on-surface font-semibold mb-3">Mon budget</h3>
          <div className="space-y-2">
            <div className="flex items-center justify-between py-2">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-tertiary-fixed/20 flex items-center justify-center">
                  <DollarSign className="w-4 h-4 text-on-tertiary-container" />
                </div>
                <span className="text-on-surface-variant text-sm">Revenus mensuels</span>
              </div>
              <span className="text-on-surface font-semibold text-sm num-mono">
                {formatCurrency(budget?.totalIncome || 0)}
              </span>
            </div>
            <button
              onClick={() => navigate('/categories')}
              className="flex items-center justify-between w-full py-2.5 group"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                  <LayoutGrid className="w-4 h-4 text-primary" />
                </div>
                <div className="text-left">
                  <span className="text-on-surface-variant text-sm">Catégories</span>
                  <p className="text-on-surface-variant/60 text-xs">{categories.length} catégories configurées</p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-outline group-hover:text-on-surface-variant transition-colors" />
            </button>
            <button
              onClick={() => navigate('/savings')}
              className="flex items-center justify-between w-full py-2.5 group"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-secondary/10 flex items-center justify-center">
                  <Target className="w-4 h-4 text-secondary" />
                </div>
                <div className="text-left">
                  <span className="text-on-surface-variant text-sm">Objectifs d'épargne</span>
                  <p className="text-on-surface-variant/60 text-xs">{activeGoals.length} objectif{activeGoals.length !== 1 ? 's' : ''} en cours</p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-outline group-hover:text-on-surface-variant transition-colors" />
            </button>
          </div>
        </Card>

        {/* Badges */}
        <Card>
          <h3 className="text-on-surface font-semibold mb-4">Collection de badges</h3>
          <BadgeGrid />
        </Card>

        {/* Sign out */}
        <Button variant="ghost" fullWidth onClick={handleSignOut}>
          <span className="flex items-center justify-center gap-2 text-on-surface-variant">
            <LogOut className="w-4 h-4" />
            Se déconnecter
          </span>
        </Button>
      </div>
    </PageContainer>
  )
}
