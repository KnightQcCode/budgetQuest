import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X } from 'lucide-react'
import Button from '@/components/common/Button'
import CategoryIcon from '@/components/common/CategoryIcon'
import { useBudgetStore } from '@/stores/budgetStore'
import { useAddTransaction } from '@/hooks/useAddTransaction'
import { todayString } from '@/utils/format'

interface TransactionFormProps {
  open: boolean
  onClose: () => void
}

export default function TransactionForm({ open, onClose }: TransactionFormProps) {
  const [amount, setAmount] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [note, setNote] = useState('')
  const [date, setDate] = useState(todayString())

  const categories = useBudgetStore(s => s.categories)
  const { submit } = useAddTransaction()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!amount || !categoryId) return

    await submit({
      amount: parseFloat(amount),
      categoryId,
      note,
      date,
    })

    // Reset form
    setAmount('')
    setCategoryId('')
    setNote('')
    setDate(todayString())
    onClose()
  }

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/40 z-40"
          />

          {/* Bottom sheet */}
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="fixed bottom-0 left-0 right-0 z-50 bg-surface-container-lowest rounded-t-3xl
              shadow-[0_-10px_40px_rgba(0,0,0,0.1)] p-6 max-h-[85vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-on-surface font-headline">Nouvelle dépense</h3>
              <button onClick={onClose} className="p-2 hover:bg-surface-container-low rounded-xl">
                <X className="w-5 h-5 text-on-surface-variant" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Amount */}
              <div>
                <label className="block text-sm text-on-surface-variant mb-2">Montant</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant text-xl">€</span>
                  <input
                    type="number"
                    value={amount}
                    onChange={e => setAmount(e.target.value)}
                    className="w-full bg-surface-container-low border-none rounded-xl pl-10 pr-4 py-4
                      text-on-surface text-3xl font-bold text-center focus:outline-none
                      focus:ring-1 focus:ring-primary/30 transition-colors"
                    placeholder="0.00"
                    inputMode="decimal"
                    step="0.01"
                    required
                    autoFocus
                  />
                </div>
              </div>

              {/* Category picker */}
              <div>
                <label className="block text-sm text-on-surface-variant mb-2">Catégorie</label>
                <div className="grid grid-cols-5 gap-2">
                  {categories.map(cat => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setCategoryId(cat.id)}
                      className={`flex flex-col items-center gap-1 p-2.5 rounded-xl transition-all ${
                        categoryId === cat.id
                          ? 'bg-primary/10 ring-1 ring-primary/30 scale-105'
                          : 'bg-surface-container-low hover:bg-surface-container'
                      }`}
                    >
                      <CategoryIcon icon={cat.icon} color={cat.color} size={18} />
                      <span className="text-[10px] text-on-surface-variant truncate w-full text-center">
                        {cat.name}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Note */}
              <div>
                <label className="block text-sm text-on-surface-variant mb-2">Note (optionnel)</label>
                <input
                  type="text"
                  value={note}
                  onChange={e => setNote(e.target.value)}
                  className="w-full bg-surface-container-low border-none rounded-xl px-4 py-3
                    text-on-surface placeholder-outline focus:outline-none focus:ring-1
                    focus:ring-primary/30 transition-colors"
                  placeholder="Ex: Lunch avec des amis"
                />
              </div>

              {/* Date */}
              <div>
                <label className="block text-sm text-on-surface-variant mb-2">Date</label>
                <input
                  type="date"
                  value={date}
                  onChange={e => setDate(e.target.value)}
                  className="w-full bg-surface-container-low border-none rounded-xl px-4 py-3
                    text-on-surface focus:outline-none focus:ring-1 focus:ring-primary/30 transition-colors"
                />
              </div>

              <Button type="submit" fullWidth size="lg" disabled={!amount || !categoryId}>
                Ajouter +5 XP
              </Button>
            </form>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
