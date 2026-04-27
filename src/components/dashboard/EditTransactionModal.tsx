import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X } from 'lucide-react'
import CategoryIcon from '@/components/common/CategoryIcon'
import { useBudgetStore } from '@/stores/budgetStore'
import type { Transaction } from '@/types/budget'

interface EditTransactionModalProps {
  transaction: Transaction | null
  onClose: () => void
}

export default function EditTransactionModal({ transaction, onClose }: EditTransactionModalProps) {
  const categories = useBudgetStore(s => s.categories)
  const updateTransaction = useBudgetStore(s => s.updateTransaction)

  const [categoryId, setCategoryId] = useState('')
  const [amount, setAmount] = useState('')
  const [note, setNote] = useState('')
  const [date, setDate] = useState('')

  useEffect(() => {
    if (transaction) {
      setCategoryId(transaction.categoryId)
      setAmount(transaction.amount.toFixed(2))
      setNote(transaction.note || '')
      setDate(transaction.date.slice(0, 10))
    }
  }, [transaction])

  const handleSave = () => {
    if (!transaction) return
    const numericAmount = parseFloat(amount.replace(',', '.'))
    if (isNaN(numericAmount) || numericAmount <= 0 || !categoryId) return

    updateTransaction(transaction.id, {
      categoryId,
      amount: numericAmount,
      note: note.trim(),
      date,
    })
    onClose()
  }

  return (
    <AnimatePresence>
      {transaction && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/40 z-50"
          />
          <motion.div
            initial={{ opacity: 0, y: '100%' }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 280 }}
            className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md z-50
              bg-white rounded-t-3xl shadow-[0_-12px_40px_rgba(17,0,115,0.15)]
              max-h-[90vh] overflow-y-auto"
          >
            <div className="sticky top-0 bg-white flex items-center justify-between px-6 py-4 border-b border-outline-variant/20">
              <h2 className="text-lg font-headline font-bold text-primary">Modifier</h2>
              <button
                onClick={onClose}
                aria-label="Fermer"
                className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-surface-container-low transition-colors"
              >
                <X className="w-5 h-5 text-on-surface-variant" />
              </button>
            </div>

            <div className="px-6 py-5 space-y-5">
              {/* Amount */}
              <div>
                <label className="text-[10px] font-bold text-secondary uppercase tracking-widest">
                  Montant
                </label>
                <div className="mt-1.5 flex items-baseline gap-2">
                  <input
                    type="text"
                    inputMode="decimal"
                    value={amount}
                    onChange={e => setAmount(e.target.value.replace(/[^\d.,]/g, ''))}
                    className="flex-1 text-3xl font-headline font-extrabold text-on-surface
                      bg-transparent focus:outline-none"
                    placeholder="0.00"
                  />
                  <span className="text-xl font-bold text-on-surface-variant">€</span>
                </div>
                <div className="h-[1px] bg-outline-variant/30 mt-2" />
              </div>

              {/* Category */}
              <div>
                <label className="text-[10px] font-bold text-secondary uppercase tracking-widest">
                  Catégorie
                </label>
                <div className="mt-2 grid grid-cols-4 gap-2">
                  {categories.map(cat => (
                    <button
                      key={cat.id}
                      onClick={() => setCategoryId(cat.id)}
                      className={`flex flex-col items-center gap-1.5 p-2.5 rounded-xl transition-all ${
                        categoryId === cat.id
                          ? 'bg-primary text-on-primary shadow-md shadow-primary/20'
                          : 'bg-surface-container-low hover:bg-surface-container'
                      }`}
                    >
                      <CategoryIcon
                        icon={cat.icon}
                        color={categoryId === cat.id ? '#ffffff' : cat.color}
                        size={16}
                        className="!bg-transparent !w-auto !h-auto"
                      />
                      <span className={`text-[10px] font-bold uppercase tracking-tight truncate w-full text-center ${
                        categoryId === cat.id ? 'text-white' : 'text-on-surface-variant'
                      }`}>
                        {cat.name.slice(0, 7)}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Note */}
              <div>
                <label className="text-[10px] font-bold text-secondary uppercase tracking-widest">
                  Note
                </label>
                <input
                  type="text"
                  value={note}
                  onChange={e => setNote(e.target.value)}
                  placeholder="Ajouter une description..."
                  className="mt-1.5 w-full px-4 py-3 bg-surface-container-low rounded-xl text-sm
                    text-on-surface placeholder:text-on-surface-variant/60
                    focus:outline-none focus:ring-2 focus:ring-secondary/30"
                />
              </div>

              {/* Date */}
              <div>
                <label className="text-[10px] font-bold text-secondary uppercase tracking-widest">
                  Date
                </label>
                <input
                  type="date"
                  value={date}
                  onChange={e => setDate(e.target.value)}
                  className="mt-1.5 w-full px-4 py-3 bg-surface-container-low rounded-xl text-sm
                    text-on-surface focus:outline-none focus:ring-2 focus:ring-secondary/30"
                />
              </div>

              <motion.button
                whileTap={{ scale: 0.98 }}
                onClick={handleSave}
                disabled={!categoryId || parseFloat(amount.replace(',', '.')) <= 0}
                className="w-full py-4 rounded-full bg-gradient-to-r from-primary to-secondary text-white
                  font-bold shadow-lg shadow-primary/30
                  disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                Enregistrer
              </motion.button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
