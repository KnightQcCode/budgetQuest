import { useState, useCallback } from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft, Delete } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import CategoryIcon from '@/components/common/CategoryIcon'
import { useBudgetStore } from '@/stores/budgetStore'
import { useAddTransaction } from '@/hooks/useAddTransaction'
import PageContainer from '@/components/layout/PageContainer'
import { todayString } from '@/utils/format'

export default function AddExpensePage() {
  const navigate = useNavigate()
  const [amount, setAmount] = useState('0,00')
  const [categoryId, setCategoryId] = useState('')
  const categories = useBudgetStore(s => s.categories)
  const { submit } = useAddTransaction()

  const handleNumpadPress = useCallback((key: string) => {
    setAmount(prev => {
      const raw = prev.replace(',', '').replace(/^0+/, '') || '0'

      if (key === 'backspace') {
        const newRaw = raw.length <= 1 ? '0' : raw.slice(0, -1)
        const padded = newRaw.padStart(3, '0')
        return padded.slice(0, -2) + ',' + padded.slice(-2)
      }

      if (raw.length >= 8) return prev

      const newRaw = raw + key
      const padded = newRaw.padStart(3, '0')
      return padded.slice(0, -2) + ',' + padded.slice(-2)
    })
  }, [])

  const handleSubmit = async () => {
    const numericAmount = parseFloat(amount.replace(',', '.'))
    if (numericAmount <= 0 || !categoryId) return

    await submit({
      amount: numericAmount,
      categoryId,
      note: '',
      date: todayString(),
    })

    navigate('/')
  }

  const numericValue = parseFloat(amount.replace(',', '.'))
  const canSubmit = numericValue > 0 && !!categoryId

  return (
    <PageContainer className="min-h-screen bg-background flex flex-col">
      {/* Header — back + page title (no big logo) */}
      <header className="bg-white/80 backdrop-blur-xl sticky top-0 z-50 border-b border-primary/[0.06]">
        <div className="flex justify-between items-center px-5 py-3.5">
          <div className="flex items-center gap-2">
            <button
              onClick={() => navigate(-1)}
              aria-label="Retour"
              className="w-9 h-9 grid place-items-center rounded-xl hover:bg-surface-container-low transition-colors"
            >
              <ArrowLeft className="w-4 h-4 text-on-surface-variant" />
            </button>
            <h1 className="font-headline font-bold text-primary text-[17px] tracking-[-0.02em]">
              Nouvelle dépense
            </h1>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-lg mx-auto w-full px-5 pt-4 pb-6 flex flex-col gap-4">
        {/* ============================================================
            AMOUNT DISPLAY — the star.
            44px display, currency tail demi-ton, XP chip below.
           ============================================================ */}
        <section className="flex flex-col items-center pt-3 pb-2">
          <div className="flex items-baseline">
            <span className="font-headline font-extrabold text-primary text-[44px] leading-none tracking-[-0.04em] num-mono">
              {amount}
            </span>
            <span className="font-headline font-medium text-primary/40 text-[20px] ml-1">
              €
            </span>
          </div>
          <div className="mt-3 flex items-center gap-1.5 bg-tertiary-fixed/35 px-2.5 py-1 rounded-full">
            <span
              className="font-mono text-[9px] font-semibold tracking-[0.14em] uppercase"
              style={{ color: 'var(--color-tertiary-deep)' }}
            >
              ⚡ Gagnez +5 XP
            </span>
          </div>
        </section>

        {/* ============================================================
            CATEGORY RAIL — horizontal scroll, not grid.
            Active state flips to primary bg + white icon/text.
           ============================================================ */}
        <section>
          <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-5 px-5 py-1">
            {categories.map(cat => {
              const active = categoryId === cat.id
              return (
                <motion.button
                  key={cat.id}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setCategoryId(cat.id)}
                  className={`flex flex-col items-center gap-1 shrink-0 px-3 py-2.5 rounded-xl transition-colors
                    min-w-[64px] ${
                      active
                        ? 'bg-primary text-white shadow-[0_8px_20px_-8px_rgba(17,0,115,0.55)]'
                        : 'bg-surface text-on-surface-variant'
                    }`}
                >
                  <CategoryIcon
                    icon={cat.icon}
                    color={active ? '#ffffff' : cat.color}
                    size={16}
                    className="!bg-transparent !w-auto !h-auto"
                  />
                  <span
                    className={`font-mono text-[8px] font-semibold tracking-[0.1em] uppercase truncate w-full text-center ${
                      active ? 'text-white' : 'text-on-surface-variant'
                    }`}
                  >
                    {cat.name.slice(0, 6).toUpperCase()}.
                  </span>
                </motion.button>
              )
            })}
          </div>
        </section>

        {/* ============================================================
            NUMPAD — 3×4 grid, compact keys, op keys in secondary.
           ============================================================ */}
        <section className="grid grid-cols-3 gap-2 flex-1">
          {['1','2','3','4','5','6','7','8','9',',','0','backspace'].map(key => {
            const isOp = key === ',' || key === 'backspace'
            return (
              <motion.button
                key={key}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleNumpadPress(key)}
                className={`h-14 grid place-items-center text-[20px] font-headline font-bold
                  rounded-xl transition-colors ${
                    isOp
                      ? 'bg-surface text-secondary active:bg-surface-container-low'
                      : 'bg-surface text-on-surface active:bg-surface-container-low'
                  }`}
              >
                {key === 'backspace' ? <Delete className="w-5 h-5" /> : key}
              </motion.button>
            )
          })}
        </section>

        {/* ============================================================
            CTA — gradient pill 100% width, montant in label.
           ============================================================ */}
        <section>
          <motion.button
            whileTap={{ scale: canSubmit ? 0.98 : 1 }}
            onClick={handleSubmit}
            disabled={!canSubmit}
            className="w-full py-3.5 rounded-full text-white font-semibold text-[14px]
              tracking-[-0.01em] shadow-[0_8px_20px_-6px_rgba(131,26,218,0.45)]
              disabled:opacity-40 disabled:cursor-not-allowed transition-opacity"
            style={{
              background: 'linear-gradient(90deg, #110073, #831ada)',
            }}
          >
            Confirmer{numericValue > 0 ? ` · ${amount} €` : ''}
          </motion.button>
        </section>
      </main>
    </PageContainer>
  )
}
