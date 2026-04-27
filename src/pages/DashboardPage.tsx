import { useMemo, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import BudgetCategoryBar from '@/components/dashboard/BudgetCategoryBar'
import TransactionList from '@/components/dashboard/TransactionList'
import AppIcon from '@/components/common/AppIcon'
import AppHeader from '@/components/layout/AppHeader'
import PageContainer from '@/components/layout/PageContainer'
import { useAuthStore } from '@/stores/authStore'
import { useBudgetStore, calcTotalSpent } from '@/stores/budgetStore'
import { useGamificationStore, calcActiveQuests } from '@/stores/gamificationStore'
import { formatCurrency, getMonthName } from '@/utils/format'
import { getXPForNextLevel, getXPProgress } from '@/types/gamification'

/** Split a formatted currency string into integer + decimal/currency tail.
 *  e.g. "1 240,50 $" → { head: "1 240", tail: ",50 $" }  */
function splitCurrency(formatted: string): { head: string; tail: string } {
  // fr-CA uses a comma as decimal separator; match the first comma onward.
  const idx = formatted.indexOf(',')
  if (idx === -1) return { head: formatted, tail: '' }
  return { head: formatted.slice(0, idx), tail: formatted.slice(idx) }
}

export default function DashboardPage() {
  const navigate = useNavigate()

  const user = useAuthStore(s => s.user)
  const budget = useBudgetStore(s => s.budget)
  const categories = useBudgetStore(s => s.categories)
  const transactions = useBudgetStore(s => s.transactions)
  const currentMonth = useBudgetStore(s => s.currentMonth)
  const currentYear = useBudgetStore(s => s.currentYear)
  const loadBudget = useBudgetStore(s => s.loadBudget)
  const quests = useGamificationStore(s => s.quests)
  const userQuests = useGamificationStore(s => s.userQuests)
  const activeQuests = useMemo(() => calcActiveQuests(quests, userQuests), [quests, userQuests])
  const topQuest = activeQuests[0]

  const totalSpent = useMemo(() => calcTotalSpent(transactions), [transactions])
  const totalBudget = budget?.totalIncome || 0
  const remaining = totalBudget - totalSpent

  const spentPct = totalBudget > 0 ? Math.min(Math.round((totalSpent / totalBudget) * 100), 100) : 0
  const remainingPct = Math.max(100 - spentPct, 0)

  const now = new Date()
  const isCurrentMonth = currentMonth === now.getMonth() + 1 && currentYear === now.getFullYear()

  const goToPrevMonth = useCallback(() => {
    if (!user) return
    const m = currentMonth === 1 ? 12 : currentMonth - 1
    const y = currentMonth === 1 ? currentYear - 1 : currentYear
    loadBudget(user.id, m, y)
  }, [user, currentMonth, currentYear, loadBudget])

  const goToNextMonth = useCallback(() => {
    if (!user || isCurrentMonth) return
    const m = currentMonth === 12 ? 1 : currentMonth + 1
    const y = currentMonth === 12 ? currentYear + 1 : currentYear
    loadBudget(user.id, m, y)
  }, [user, currentMonth, currentYear, isCurrentMonth, loadBudget])

  const xpProgress = user ? getXPProgress(user.xp, user.level) : 0
  const nextLevelXP = user ? getXPForNextLevel(user.level) : 0

  const remainingCurrency = splitCurrency(formatCurrency(remaining))

  return (
    <PageContainer className="min-h-screen pb-28 bg-background">
      <AppHeader />

      <main className="px-5 mt-5 space-y-6">
        {/* ============================================================
            HERO · SOLDE — the star of the dashboard.
            Dark primary gradient + secondary radial + starfield noise.
           ============================================================ */}
        <section>
          <div
            className="relative overflow-hidden rounded-3xl px-5 pt-5 pb-5 text-white
              shadow-[0_16px_40px_-16px_rgba(17,0,115,0.28)]"
            style={{
              backgroundImage: `
                radial-gradient(120% 80% at 100% 0%, rgba(131,26,218,0.55), transparent 55%),
                linear-gradient(145deg, #110073, #1b008f 55%, #2000b0)
              `,
            }}
          >
            {/* Starfield dust */}
            <div
              className="absolute inset-0 pointer-events-none opacity-80"
              style={{
                backgroundImage: `
                  radial-gradient(1.5px 1.5px at 80% 28%, rgba(255,255,255,0.35) 50%, transparent 51%),
                  radial-gradient(1px 1px at 22% 70%, rgba(255,255,255,0.28) 50%, transparent 51%),
                  radial-gradient(1px 1px at 62% 88%, rgba(255,255,255,0.22) 50%, transparent 51%),
                  radial-gradient(1.5px 1.5px at 10% 40%, rgba(255,255,255,0.2) 50%, transparent 51%)
                `,
              }}
            />

            {/* Top row: kicker label + month nav */}
            <div className="relative z-10 flex items-center justify-between">
              <span className="font-mono text-[10px] tracking-[0.18em] uppercase text-tertiary-fixed font-semibold">
                Solde · {getMonthName(currentMonth)} {currentYear}
              </span>
              <div className="flex items-center gap-0.5">
                <button
                  onClick={goToPrevMonth}
                  aria-label="Mois précédent"
                  className="p-1 rounded-md hover:bg-white/10 transition-colors"
                >
                  <ChevronLeft className="w-3.5 h-3.5 text-white/70" />
                </button>
                <button
                  onClick={goToNextMonth}
                  disabled={isCurrentMonth}
                  aria-label="Mois suivant"
                  className={`p-1 rounded-md transition-colors ${
                    isCurrentMonth ? 'opacity-30' : 'hover:bg-white/10'
                  }`}
                >
                  <ChevronRight className="w-3.5 h-3.5 text-white/70" />
                </button>
              </div>
            </div>

            {/* Amount: 40px display, demi-ton currency tail */}
            <h2
              className="relative z-10 mt-2 font-headline font-extrabold leading-none tracking-[-0.03em] num-mono
                text-[40px]"
            >
              {remainingCurrency.head}
              <span className="text-[22px] opacity-60 font-medium ml-0.5">
                {remainingCurrency.tail}
              </span>
            </h2>

            {/* Sub-line: % restant chip + context */}
            <div className="relative z-10 mt-2 flex items-center gap-2 text-[10px]">
              <span
                className="bg-tertiary-fixed/20 text-tertiary-fixed px-2 py-[3px] rounded-full font-mono
                  font-semibold tracking-[0.08em] num-mono"
              >
                {remainingPct}% restant
              </span>
              <span className="text-white/60">
                <span className="num-mono">{formatCurrency(totalSpent)}</span> dépensé sur{' '}
                <span className="num-mono">{formatCurrency(totalBudget)}</span>
              </span>
            </div>

            {/* 6px segmented bar: spent (lavender) + remaining (mint) */}
            {totalBudget > 0 && (
              <div className="relative z-10 mt-4 space-y-2">
                <div className="flex h-1.5 w-full gap-0.5 rounded-full overflow-hidden bg-white/10">
                  <div
                    className="h-full bg-secondary-fixed-dim"
                    style={{ width: `${spentPct}%` }}
                  />
                  <div className="h-full bg-tertiary-fixed flex-1" />
                </div>
                <div
                  className="flex justify-between text-[9px] font-mono tracking-[0.1em] uppercase num-mono
                    opacity-80"
                >
                  <span className="flex items-center gap-1.5 text-secondary-fixed-dim">
                    <span className="w-1.5 h-1.5 rounded-[2px] bg-secondary-fixed-dim" />
                    Dépensé {spentPct}%
                  </span>
                  <span className="flex items-center gap-1.5 text-tertiary-fixed">
                    <span className="w-1.5 h-1.5 rounded-[2px] bg-tertiary-fixed" />
                    Restant {remainingPct}%
                  </span>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* ============================================================
            QUÊTE ACTIVE + XP — compact secondary block, not hero.
            Floating "QUÊTE · J-X" pill badge to break the grid.
           ============================================================ */}
        <section>
          <div className="flex items-baseline justify-between mb-3">
            <h3 className="font-headline font-bold text-primary text-[19px] tracking-[-0.02em]">
              {topQuest ? (
                <>
                  Ta <span className="font-narrative">quête</span> active
                </>
              ) : (
                'Progression'
              )}
            </h3>
            {topQuest && (
              <button
                onClick={() => navigate('/quests')}
                className="font-mono text-[9px] font-semibold tracking-[0.18em] uppercase text-secondary"
              >
                Tout voir
              </button>
            )}
          </div>

          <div className="space-y-3">
            {topQuest && (
              <div
                className="relative bg-surface rounded-2xl px-4 pt-4 pb-4
                  shadow-[0_8px_24px_-12px_rgba(17,0,115,0.12)]"
              >
                {/* Floating badge — pill rounded-full, JetBrains Mono */}
                <span
                  className="absolute -top-2 right-4 bg-secondary text-white font-mono font-semibold
                    text-[8px] tracking-[0.16em] px-2.5 py-[3px] rounded-full
                    shadow-[0_6px_14px_-4px_rgba(131,26,218,0.55)]"
                >
                  QUÊTE · EN COURS
                </span>

                <div className="flex items-start gap-3">
                  {/* Icon tile — 36px, soft secondary gradient */}
                  <div
                    className="w-9 h-9 shrink-0 rounded-[10px] grid place-items-center"
                    style={{
                      background:
                        'linear-gradient(135deg, rgba(131,26,218,0.18), rgba(131,26,218,0.04))',
                    }}
                  >
                    <AppIcon icon={topQuest.icon} size={18} color="#831ada" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <h4 className="font-headline italic font-semibold text-secondary text-[14px] leading-tight tracking-[-0.01em]">
                      {topQuest.title}
                    </h4>
                    <p className="text-[11px] text-on-surface-variant mt-0.5 leading-tight">
                      {topQuest.description}
                    </p>
                  </div>

                  <span className="font-mono font-semibold text-[10px] tracking-[0.06em] text-secondary shrink-0 num-mono">
                    +{topQuest.xpReward} XP
                  </span>
                </div>

                <div className="mt-3 space-y-1.5">
                  <div className="flex justify-between font-mono text-[8px] tracking-[0.14em] uppercase text-on-surface-variant/80">
                    <span>Progression</span>
                    <span className="num-mono">
                      {topQuest.progress} / {topQuest.target}
                    </span>
                  </div>
                  <div className="h-[3px] w-full bg-surface-container rounded-full overflow-hidden">
                    <motion.div
                      className="h-full rounded-full"
                      style={{
                        background: 'linear-gradient(90deg, #110073, #831ada)',
                        boxShadow: '0 0 8px rgba(131,26,218,0.45)',
                      }}
                      initial={{ width: 0 }}
                      animate={{
                        width: `${Math.min((topQuest.progress / topQuest.target) * 100, 100)}%`,
                      }}
                      transition={{ duration: 0.8, ease: 'easeOut' }}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* XP panel — ultra compact, single progress row */}
            <div className="bg-surface rounded-2xl px-4 py-3">
              <div className="flex justify-between items-center mb-1.5">
                <div className="flex items-baseline gap-2">
                  <span className="font-mono text-[9px] font-semibold tracking-[0.16em] uppercase text-on-surface-variant/80">
                    XP · Niveau {user?.level || 1}
                  </span>
                </div>
                <span className="font-mono text-[10px] font-medium text-on-surface num-mono">
                  {user?.xp || 0} <span className="text-on-surface-variant/60">/ {nextLevelXP}</span>
                </span>
              </div>
              <div className="h-[3px] w-full bg-surface-container rounded-full overflow-hidden">
                <motion.div
                  className="h-full rounded-full"
                  style={{
                    background: 'linear-gradient(90deg, #4edea3, #6ffbbe)',
                    boxShadow: '0 0 8px rgba(111,251,190,0.55)',
                  }}
                  initial={{ width: 0 }}
                  animate={{ width: `${xpProgress}%` }}
                  transition={{ duration: 1, ease: 'easeOut' }}
                />
              </div>
            </div>
          </div>
        </section>

        {/* ============================================================
            RÉPARTITION — compact category list (not cards).
            Each row: icon tile · name + thin bar · amount.
           ============================================================ */}
        <section>
          <div className="flex items-baseline justify-between mb-3">
            <h3 className="font-headline font-bold text-primary text-[19px] tracking-[-0.02em]">
              Répartition
            </h3>
            <span
              className="font-mono text-[9px] font-semibold tracking-[0.14em] uppercase
                text-on-surface-variant/70"
            >
              {getMonthName(currentMonth)} · {categories.length} catégories
            </span>
          </div>
          {categories.length > 0 ? (
            <div className="bg-surface rounded-2xl px-4 py-4 space-y-3.5">
              {categories.map(cat => (
                <BudgetCategoryBar key={cat.id} category={cat} />
              ))}
            </div>
          ) : (
            <div className="bg-surface rounded-2xl px-4 py-8 text-center">
              <p className="text-[12px] text-on-surface-variant">
                Aucune catégorie pour ce mois.
              </p>
            </div>
          )}
        </section>

        {/* ============================================================
            HISTORIQUE — recent transactions.
           ============================================================ */}
        <section>
          <div className="flex items-baseline justify-between mb-3">
            <h3 className="font-headline font-bold text-primary text-[19px] tracking-[-0.02em]">
              Historique récent
            </h3>
            <button
              onClick={() => navigate('/transactions')}
              className="font-mono text-[9px] font-semibold tracking-[0.18em] uppercase text-secondary"
            >
              Tout voir
            </button>
          </div>
          <TransactionList limit={3} />
        </section>
      </main>
    </PageContainer>
  )
}
