import { motion } from 'framer-motion'
import { Trash2, FileText } from 'lucide-react'
import { useBudgetStore } from '@/stores/budgetStore'
import { formatCurrency, formatDate } from '@/utils/format'
import CategoryIcon from '@/components/common/CategoryIcon'
import type { Transaction } from '@/types/budget'

interface TransactionListProps {
  limit?: number
  transactions?: Transaction[]
  onEdit?: (tx: Transaction) => void
}

export default function TransactionList({ limit, transactions: transactionsProp, onEdit }: TransactionListProps) {
  const { transactions: storeTransactions, categories, deleteTransaction } = useBudgetStore()
  const transactions = transactionsProp ?? storeTransactions

  if (transactions.length === 0) {
    return (
      <div className="text-center py-10">
        <FileText size={40} className="text-outline mx-auto mb-3" />
        <p className="text-on-surface-variant">Aucune dépense encore.</p>
        <p className="text-on-surface-variant/60 text-sm mt-1">
          Appuie sur + pour ajouter ta première !
        </p>
      </div>
    )
  }

  const displayed = limit ? transactions.slice(0, limit) : transactions

  return (
    <div className="space-y-3">
      {displayed.map((tx, i) => {
        const cat = categories.find(c => c.id === tx.categoryId)
        return (
          <motion.div
            key={tx.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.03 }}
            onClick={onEdit ? () => onEdit(tx) : undefined}
            className={`flex items-center justify-between p-4 bg-surface-container-lowest rounded-xl
              hover:bg-surface-container-low transition-colors group ${
                onEdit ? 'cursor-pointer' : ''
              }`}
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-surface-container-low flex items-center justify-center
                group-hover:bg-white transition-colors">
                <CategoryIcon
                  icon={cat?.icon || 'Package'}
                  color={cat?.color}
                  size={18}
                  className="!w-auto !h-auto !rounded-none !bg-transparent"
                />
              </div>
              <div>
                <p className="font-bold text-sm text-on-surface">
                  {tx.note || cat?.name || 'Dépense'}
                </p>
                <p className="text-[10px] text-on-surface-variant uppercase tracking-tighter">
                  {formatDate(tx.date)} {cat ? `• ${cat.name}` : ''}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="text-right">
                <p className="font-bold text-error num-mono">-{formatCurrency(tx.amount)}</p>
                <p className="text-[10px] text-tertiary-fixed-dim font-bold num-mono">+5 XP</p>
              </div>
              <button
                onClick={e => { e.stopPropagation(); deleteTransaction(tx.id) }}
                aria-label="Supprimer la transaction"
                className="p-1.5 rounded-lg hover:bg-surface-container transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5 text-on-surface-variant" />
              </button>
            </div>
          </motion.div>
        )
      })}
    </div>
  )
}
