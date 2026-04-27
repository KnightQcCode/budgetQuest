import { useMemo } from 'react'
import { useBudgetStore, calcSpentByCategory } from '@/stores/budgetStore'
import { formatCurrency } from '@/utils/format'
import CategoryIcon from '@/components/common/CategoryIcon'
import type { BudgetCategory } from '@/types/budget'

interface BudgetCategoryBarProps {
  category: BudgetCategory
}

export default function BudgetCategoryBar({ category }: BudgetCategoryBarProps) {
  const transactions = useBudgetStore(s => s.transactions)
  const spent = useMemo(
    () => calcSpentByCategory(transactions, category.id),
    [transactions, category.id]
  )
  const pct = category.plannedAmount > 0
    ? (spent / category.plannedAmount) * 100
    : 0
  const remaining = category.plannedAmount - spent
  const isOverBudget = remaining < 0
  const isWarning = !isOverBudget && pct >= 80

  const amountColor = isOverBudget
    ? 'text-error'
    : isWarning
    ? 'text-amber'
    : 'text-on-surface'
  const catColor = category.color || '#110073'
  const barColor = isOverBudget
    ? 'var(--color-error)'
    : isWarning
    ? 'var(--color-amber)'
    : catColor

  return (
    <div className="grid grid-cols-[auto_1fr_auto] items-center gap-3">
      {/* Icon tile — 32px, soft color-tinted background */}
      <div
        className="w-8 h-8 rounded-[10px] grid place-items-center shrink-0"
        style={{ backgroundColor: `${catColor}1f` }}
      >
        <CategoryIcon
          icon={category.icon}
          color={catColor}
          size={14}
          className="!w-auto !h-auto !rounded-none !bg-transparent"
        />
      </div>

      {/* Name + thin 3px progress bar */}
      <div className="min-w-0">
        <p className="text-[11px] font-semibold text-on-surface leading-tight truncate">
          {category.name}
        </p>
        <div className="h-[3px] w-full bg-surface-container-low rounded-full overflow-hidden mt-1.5">
          <div
            className="h-full rounded-full transition-all duration-700"
            style={{
              width: `${Math.min(pct, 100)}%`,
              backgroundColor: barColor,
            }}
          />
        </div>
      </div>

      {/* Amount — tabular-nums mono, right aligned, total in muted */}
      <div className="text-right shrink-0">
        <span className={`text-[11px] font-bold num-mono ${amountColor}`}>
          {formatCurrency(spent)}
        </span>
        <span className="text-[9px] text-on-surface-variant/70 font-medium num-mono ml-0.5">
          /{formatCurrency(category.plannedAmount)}
        </span>
      </div>
    </div>
  )
}
