import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import CategoryIcon from '@/components/common/CategoryIcon'
import AppHeader from '@/components/layout/AppHeader'
import PageContainer from '@/components/layout/PageContainer'
import { useBudgetStore, calcSpentByCategory, calcTotalSpent } from '@/stores/budgetStore'
import { formatCurrency, getMonthName } from '@/utils/format'

type Period = 'weekly' | 'monthly' | 'yearly'

const PERIOD_LABELS: Record<Period, string> = {
  weekly: 'Semaine',
  monthly: 'Mois',
  yearly: 'Année',
}

export default function StatsPage() {
  const navigate = useNavigate()
  const categories = useBudgetStore(s => s.categories)
  const transactions = useBudgetStore(s => s.transactions)
  const currentMonth = useBudgetStore(s => s.currentMonth)
  const [period, setPeriod] = useState<Period>('monthly')

  const filteredTransactions = useMemo(() => {
    if (period === 'monthly') return transactions
    if (period === 'yearly') return transactions // store only holds current month; same data
    const now = new Date()
    const day = now.getDay()
    const daysFromMonday = (day + 6) % 7
    const monday = new Date(now)
    monday.setHours(0, 0, 0, 0)
    monday.setDate(now.getDate() - daysFromMonday)
    const nextMonday = new Date(monday)
    nextMonday.setDate(monday.getDate() + 7)
    return transactions.filter(t => {
      const d = new Date(t.date)
      return d >= monday && d < nextMonday
    })
  }, [transactions, period])

  const totalSpent = useMemo(() => calcTotalSpent(filteredTransactions), [filteredTransactions])

  const data = useMemo(
    () =>
      categories
        .map(cat => ({
          id: cat.id,
          name: cat.name,
          icon: cat.icon,
          value: calcSpentByCategory(filteredTransactions, cat.id),
          color: cat.color,
          planned: cat.plannedAmount,
        }))
        .filter(d => d.value > 0)
        .sort((a, b) => b.value - a.value),
    [categories, filteredTransactions]
  )

  const topCategory = data[0]

  // Build the conic-gradient segments string for the unified ring.
  const conicGradient = useMemo(() => {
    if (data.length === 0 || totalSpent === 0) return 'var(--color-surface-container-high)'
    const stops: string[] = []
    let cursor = 0
    data.forEach((d, i) => {
      const pct = (d.value / totalSpent) * 100
      const start = cursor
      const end = cursor + pct
      const color = d.color || ['#831ada', '#110073', '#4edea3', '#c7c5ce'][i % 4]
      stops.push(`${color} ${start}% ${end}%`)
      cursor = end
    })
    return `conic-gradient(${stops.join(', ')})`
  }, [data, totalSpent])

  return (
    <PageContainer className="min-h-screen pb-28 bg-background">
      <AppHeader />

      <main className="px-5 mt-5 space-y-5">
        {/* ============================================================
            TITLE + period tabs pill
           ============================================================ */}
        <div className="flex flex-col gap-3">
          <h1 className="font-headline font-bold text-primary text-[26px] tracking-[-0.025em]">
            Analyse <span className="font-narrative">du trésor</span>
          </h1>
          <div className="flex gap-1 p-[3px] rounded-full bg-surface-container-low">
            {(['weekly', 'monthly', 'yearly'] as Period[]).map(p => (
              <button
                key={p}
                onClick={() => setPeriod(p)}
                className={`flex-1 py-1.5 rounded-full font-mono text-[10px] font-semibold tracking-[0.14em] uppercase transition-all ${
                  period === p
                    ? 'bg-white text-primary shadow-[0_4px_8px_-2px_rgba(17,0,115,0.08)]'
                    : 'text-on-surface-variant'
                }`}
              >
                {PERIOD_LABELS[p]}
              </button>
            ))}
          </div>
        </div>

        {/* ============================================================
            FUSED RING + LEGEND — a single card, no separate blocks.
           ============================================================ */}
        {data.length > 0 ? (
          <div className="bg-surface rounded-2xl p-4 grid grid-cols-[auto_1fr] items-center gap-4">
            {/* Conic-gradient donut ring */}
            <div
              className="relative w-[88px] h-[88px] rounded-full shrink-0"
              style={{ background: conicGradient }}
            >
              <div className="absolute inset-[10px] rounded-full bg-surface grid place-items-center">
                <div className="text-center">
                  <span className="block font-headline font-extrabold text-primary text-[15px] leading-none tracking-[-0.02em] num-mono">
                    {formatCurrency(totalSpent).replace(/[^\d\s,€$]/g, '').trim()}
                  </span>
                  <span className="block font-mono text-[7px] font-semibold tracking-[0.16em] uppercase text-on-surface-variant/60 mt-0.5">
                    Total
                  </span>
                </div>
              </div>
            </div>

            {/* Legend fused into the same card */}
            <div className="flex flex-col gap-1.5 min-w-0">
              {data.slice(0, 4).map(d => {
                const pct = Math.round((d.value / totalSpent) * 100)
                return (
                  <div key={d.id} className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span
                        className="w-2 h-2 rounded-[2px] shrink-0"
                        style={{ backgroundColor: d.color }}
                      />
                      <span className="text-[11px] font-medium text-on-surface truncate">
                        {d.name}
                      </span>
                    </div>
                    <span className="font-mono text-[10px] font-semibold text-on-surface-variant/80 shrink-0 num-mono">
                      {pct}%
                    </span>
                  </div>
                )
              })}
            </div>
          </div>
        ) : (
          <div className="bg-surface rounded-2xl p-8 text-center">
            <p className="text-[12px] text-on-surface-variant">
              Ajoute des dépenses pour voir <em className="font-narrative not-italic">ton trésor</em> se révéler.
            </p>
          </div>
        )}

        {/* ============================================================
            CONSEIL DU SAGE — dark tertiary insight card with CTA.
            Never a donut without an insight.
           ============================================================ */}
        {topCategory && (
          <div
            className="relative overflow-hidden rounded-2xl p-4 text-white"
            style={{
              background: 'linear-gradient(135deg, #002416, #003c27)',
            }}
          >
            {/* Glow accent */}
            <div
              className="absolute -top-8 -right-8 w-20 h-20 rounded-full pointer-events-none"
              style={{
                background: 'radial-gradient(circle, rgba(111,251,190,0.3), transparent)',
              }}
            />
            <div className="relative z-10 space-y-2">
              <span className="font-mono text-[9px] font-semibold tracking-[0.16em] uppercase text-tertiary-fixed">
                Insight · {getMonthName(currentMonth)}
              </span>
              <div className="flex items-baseline gap-2">
                <strong className="font-headline font-extrabold text-[22px] leading-none tracking-[-0.02em] num-mono text-white">
                  {formatCurrency(topCategory.value)}
                </strong>
                <span className="text-[10px] text-tertiary-fixed/80">
                  sur {topCategory.name}
                </span>
              </div>
              <p className="text-[11px] leading-relaxed opacity-80">
                C'est ta plus grosse catégorie ce mois-ci. Transforme-la en{' '}
                <em className="font-narrative not-italic text-tertiary-fixed">quête</em> pour viser{' '}
                <span className="font-semibold text-tertiary-fixed num-mono">+50 XP</span>.
              </p>
              <button
                onClick={() => navigate('/quests')}
                className="mt-2 inline-flex items-center gap-1.5 bg-tertiary-fixed text-primary
                  px-3 py-1.5 rounded-full font-semibold text-[10px] tracking-[-0.01em]
                  shadow-[0_4px_12px_-4px_rgba(111,251,190,0.5)]"
              >
                Créer la quête
                <ArrowRight className="w-3 h-3" strokeWidth={2.5} />
              </button>
            </div>
          </div>
        )}

        {/* ============================================================
            TOP CATEGORIES — compact rows (kicker + list)
           ============================================================ */}
        {data.length > 0 && (
          <section className="space-y-2.5">
            <span className="font-mono text-[9px] font-semibold tracking-[0.14em] uppercase text-on-surface-variant/70">
              Top catégories · {getMonthName(currentMonth)}
            </span>
            <div className="bg-surface rounded-2xl px-4 py-4 space-y-3.5">
              {data.slice(0, 5).map((d, i) => {
                const pct = totalSpent > 0 ? (d.value / totalSpent) * 100 : 0
                return (
                  <motion.div
                    key={d.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.04 }}
                    className="grid grid-cols-[auto_1fr_auto] items-center gap-3"
                  >
                    <div
                      className="w-8 h-8 rounded-[10px] grid place-items-center shrink-0"
                      style={{ backgroundColor: `${d.color}1f` }}
                    >
                      <CategoryIcon
                        icon={d.icon}
                        color={d.color}
                        size={14}
                        className="!w-auto !h-auto !rounded-none !bg-transparent"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold text-on-surface leading-tight truncate">
                        {d.name}
                      </p>
                      <div className="h-[3px] w-full bg-surface-container-low rounded-full overflow-hidden mt-1.5">
                        <motion.div
                          className="h-full rounded-full"
                          style={{ backgroundColor: d.color }}
                          initial={{ width: 0 }}
                          animate={{ width: `${pct}%` }}
                          transition={{ duration: 0.6, delay: i * 0.06 }}
                        />
                      </div>
                    </div>
                    <span className="font-mono text-[11px] font-bold text-on-surface shrink-0 num-mono">
                      {formatCurrency(d.value)}
                    </span>
                  </motion.div>
                )
              })}
            </div>
          </section>
        )}
      </main>
    </PageContainer>
  )
}
