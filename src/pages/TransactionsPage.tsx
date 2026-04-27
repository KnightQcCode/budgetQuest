import { useMemo, useState, useRef, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Search, ChevronDown, ChevronLeft, ChevronRight, Check } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import TransactionList from '@/components/dashboard/TransactionList'
import EditTransactionModal from '@/components/dashboard/EditTransactionModal'
import CategoryIcon from '@/components/common/CategoryIcon'
import PageContainer from '@/components/layout/PageContainer'
import { useAuthStore } from '@/stores/authStore'
import { useBudgetStore } from '@/stores/budgetStore'
import { formatCurrency, getMonthName } from '@/utils/format'
import type { Transaction } from '@/types/budget'

export default function TransactionsPage() {
  const navigate = useNavigate()
  const user = useAuthStore(s => s.user)
  const transactions = useBudgetStore(s => s.transactions)
  const categories = useBudgetStore(s => s.categories)
  const currentMonth = useBudgetStore(s => s.currentMonth)
  const currentYear = useBudgetStore(s => s.currentYear)
  const loadBudget = useBudgetStore(s => s.loadBudget)

  const [query, setQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState<string | null>(null)
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [editingTx, setEditingTx] = useState<Transaction | null>(null)
  const dropdownRef = useRef<HTMLDivElement>(null)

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

  useEffect(() => {
    if (!dropdownOpen) return
    const onClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', onClickOutside)
    return () => document.removeEventListener('mousedown', onClickOutside)
  }, [dropdownOpen])

  const categoryStats = useMemo(() => {
    const counts = new Map<string, number>()
    transactions.forEach(tx => {
      counts.set(tx.categoryId, (counts.get(tx.categoryId) || 0) + 1)
    })
    return categories
      .map(cat => ({ cat, count: counts.get(cat.id) || 0 }))
      .filter(({ count }) => count > 0)
      .sort((a, b) => b.count - a.count)
  }, [transactions, categories])

  // If selected category no longer has transactions, reset filter
  useEffect(() => {
    if (categoryFilter && !categoryStats.some(({ cat }) => cat.id === categoryFilter)) {
      setCategoryFilter(null)
    }
  }, [categoryStats, categoryFilter])

  const selectedCategory = categoryFilter
    ? categoryStats.find(({ cat }) => cat.id === categoryFilter)?.cat
    : null

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return transactions.filter(tx => {
      if (categoryFilter && tx.categoryId !== categoryFilter) return false
      if (!q) return true
      const cat = categories.find(c => c.id === tx.categoryId)
      return (
        tx.note?.toLowerCase().includes(q) ||
        cat?.name.toLowerCase().includes(q)
      )
    })
  }, [transactions, categories, query, categoryFilter])

  const total = useMemo(() => filtered.reduce((sum, t) => sum + t.amount, 0), [filtered])

  return (
    <PageContainer className="min-h-screen pb-28 bg-background">
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-xl shadow-[0_32px_64px_rgba(17,0,115,0.06)]">
        <div className="flex items-center gap-3 px-6 py-4">
          <button
            onClick={() => navigate(-1)}
            className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-surface-container-low transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-on-surface-variant" />
          </button>
          <h1 className="font-headline tracking-[-0.02em] font-bold text-primary text-xl">
            Historique
          </h1>
        </div>
        <div className="bg-surface-container-high/50 h-[2px] w-full" />
      </header>

      <main className="px-6 mt-6 space-y-5">
        <section className="bg-surface-container-low rounded-xl p-5">
          <div className="flex items-center justify-center gap-1.5 mb-3">
            <button
              onClick={goToPrevMonth}
              aria-label="Mois précédent"
              className="p-1 hover:bg-surface-container rounded-lg transition-colors"
            >
              <ChevronLeft className="w-4 h-4 text-on-surface-variant" />
            </button>
            <span className="text-xs font-bold px-3 py-1 bg-surface-container rounded-full text-primary uppercase">
              {getMonthName(currentMonth)} {currentYear}
            </span>
            <button
              onClick={goToNextMonth}
              disabled={isCurrentMonth}
              aria-label="Mois suivant"
              className={`p-1 rounded-lg transition-colors ${
                isCurrentMonth ? 'opacity-30' : 'hover:bg-surface-container'
              }`}
            >
              <ChevronRight className="w-4 h-4 text-on-surface-variant" />
            </button>
          </div>
          <p className="text-xs font-bold text-secondary uppercase tracking-widest mb-1">
            {filtered.length} transaction{filtered.length > 1 ? 's' : ''}
          </p>
          <h2 className="text-2xl font-headline font-extrabold text-on-surface">
            {formatCurrency(total)}
          </h2>
        </section>

        <section>
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-on-surface-variant" />
            <input
              type="text"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Rechercher..."
              className="w-full pl-11 pr-4 py-3 bg-surface-container-low rounded-xl
                text-sm text-on-surface placeholder:text-on-surface-variant/60
                focus:outline-none focus:ring-2 focus:ring-secondary/30"
            />
          </div>
        </section>

        {categoryStats.length > 0 && (
          <section className="relative" ref={dropdownRef}>
            <button
              onClick={() => setDropdownOpen(o => !o)}
              aria-expanded={dropdownOpen}
              className="w-full flex items-center justify-between px-4 py-3 bg-surface-container-low
                rounded-xl hover:bg-surface-container transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                {selectedCategory ? (
                  <>
                    <CategoryIcon
                      icon={selectedCategory.icon}
                      color={selectedCategory.color}
                      size={16}
                      className="!w-8 !h-8 shrink-0"
                    />
                    <span className="text-sm font-bold text-on-surface truncate">
                      {selectedCategory.name}
                    </span>
                  </>
                ) : (
                  <span className="text-sm font-bold text-on-surface">Toutes les catégories</span>
                )}
                <span className="shrink-0 text-[10px] font-bold text-secondary bg-secondary/10
                  px-2 py-0.5 rounded-full">
                  {selectedCategory
                    ? categoryStats.find(s => s.cat.id === selectedCategory.id)?.count ?? 0
                    : transactions.length}
                </span>
              </div>
              <ChevronDown
                className={`w-4 h-4 text-on-surface-variant transition-transform ${dropdownOpen ? 'rotate-180' : ''}`}
              />
            </button>

            <AnimatePresence>
              {dropdownOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.15 }}
                  className="absolute top-full left-0 right-0 mt-2 z-30 bg-white rounded-xl
                    shadow-[0_12px_32px_rgba(17,0,115,0.12)] overflow-hidden max-h-80 overflow-y-auto"
                >
                  <button
                    onClick={() => { setCategoryFilter(null); setDropdownOpen(false) }}
                    className={`w-full flex items-center justify-between px-4 py-3 text-left
                      hover:bg-surface-container-low transition-colors ${
                        categoryFilter === null ? 'bg-secondary/5' : ''
                      }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-bold text-on-surface">Toutes les catégories</span>
                      <span className="text-[10px] font-bold text-secondary bg-secondary/10
                        px-2 py-0.5 rounded-full">
                        {transactions.length}
                      </span>
                    </div>
                    {categoryFilter === null && <Check className="w-4 h-4 text-secondary" />}
                  </button>
                  {categoryStats.map(({ cat, count }) => (
                    <button
                      key={cat.id}
                      onClick={() => { setCategoryFilter(cat.id); setDropdownOpen(false) }}
                      className={`w-full flex items-center justify-between px-4 py-3 text-left
                        hover:bg-surface-container-low transition-colors ${
                          categoryFilter === cat.id ? 'bg-secondary/5' : ''
                        }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <CategoryIcon
                          icon={cat.icon}
                          color={cat.color}
                          size={16}
                          className="!w-8 !h-8 shrink-0"
                        />
                        <span className="text-sm font-bold text-on-surface truncate">{cat.name}</span>
                        <span className="shrink-0 text-[10px] font-bold text-secondary bg-secondary/10
                          px-2 py-0.5 rounded-full">
                          {count}
                        </span>
                      </div>
                      {categoryFilter === cat.id && <Check className="w-4 h-4 text-secondary shrink-0" />}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </section>
        )}

        <section>
          <TransactionList transactions={filtered} onEdit={setEditingTx} />
        </section>
      </main>

      <EditTransactionModal
        transaction={editingTx}
        onClose={() => setEditingTx(null)}
      />
    </PageContainer>
  )
}
