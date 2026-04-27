import { create } from 'zustand'
import { supabase } from '@/services/supabase'
import {
  budgetToDb,
  budgetFromDb,
  categoryToDb,
  categoryFromDb,
  transactionToDb,
  transactionFromDb,
} from '@/services/dbMappers'
import type { Budget, BudgetCategory, Transaction } from '@/types/budget'

interface BudgetState {
  budget: Budget | null
  categories: BudgetCategory[]
  transactions: Transaction[]
  loading: boolean
  currentMonth: number
  currentYear: number
  availableMonths: { month: number; year: number }[]

  createBudget: (income: number, categories: Omit<BudgetCategory, 'id' | 'budgetId'>[]) => Promise<void>
  ensureBudgetForMonths: (months: { month: number; year: number }[]) => Promise<void>
  addTransaction: (tx: Omit<Transaction, 'id' | 'userId' | 'createdAt'>) => Promise<Transaction>
  addTransactions: (txs: Omit<Transaction, 'id' | 'userId' | 'createdAt'>[]) => Promise<void>
  addCategory: (cat: Omit<BudgetCategory, 'id'>) => Promise<void>
  updateCategory: (id: string, updates: Partial<BudgetCategory>) => Promise<void>
  deleteCategory: (id: string) => Promise<void>
  updateBudgetIncome: (income: number) => Promise<void>
  updateTransaction: (id: string, updates: Partial<Transaction>) => void
  deleteTransaction: (id: string) => void
  loadBudget: (userId: string, month?: number, year?: number) => Promise<void>
  loadAvailableMonths: (userId: string) => Promise<void>
  setMonth: (month: number, year: number) => void
}

// Pure helper functions — use with useMemo in components
export function calcSpentByCategory(transactions: Transaction[], categoryId: string): number {
  return transactions
    .filter(t => t.categoryId === categoryId)
    .reduce((sum, t) => sum + t.amount, 0)
}

export function calcTotalSpent(transactions: Transaction[]): number {
  return transactions.reduce((sum, t) => sum + t.amount, 0)
}

export const useBudgetStore = create<BudgetState>((set, get) => ({
  budget: null,
  categories: [],
  transactions: [],
  loading: false,
  currentMonth: new Date().getMonth() + 1,
  currentYear: new Date().getFullYear(),
  availableMonths: [],

  createBudget: async (income, categoryInputs) => {
    const now = new Date()
    const budgetId = crypto.randomUUID()

    // Get the current auth user ID from Supabase
    const { data: { session } } = await supabase.auth.getSession()
    const userId = session?.user?.id || ''

    const budget: Budget = {
      id: budgetId,
      userId,
      month: now.getMonth() + 1,
      year: now.getFullYear(),
      totalIncome: income,
      createdAt: now.toISOString(),
    }

    const categories: BudgetCategory[] = categoryInputs.map(cat => ({
      ...cat,
      id: crypto.randomUUID(),
      budgetId,
    }))

    const { error: budgetError } = await supabase.from('budgets').insert(budgetToDb(budget))
    if (budgetError) console.error('[budget] Error inserting budget:', budgetError)

    const { error: catError } = await supabase.from('budget_categories').insert(categories.map(categoryToDb))
    if (catError) console.error('[budget] Error inserting categories:', catError)

    set({ budget, categories })
  },

  ensureBudgetForMonths: async (months) => {
    const { data: { session } } = await supabase.auth.getSession()
    const userId = session?.user?.id || ''
    if (!userId) return

    // Get the current month's budget as a template
    const now = new Date()
    const { data: templateBudget } = await supabase
      .from('budgets')
      .select('*')
      .eq('user_id', userId)
      .eq('month', now.getMonth() + 1)
      .eq('year', now.getFullYear())
      .maybeSingle()

    if (!templateBudget) return

    const { data: templateCategories } = await supabase
      .from('budget_categories')
      .select('*')
      .eq('budget_id', templateBudget.id)

    if (!templateCategories || templateCategories.length === 0) return

    for (const { month, year } of months) {
      // Check if budget already exists for this month
      const { data: existing } = await supabase
        .from('budgets')
        .select('id')
        .eq('user_id', userId)
        .eq('month', month)
        .eq('year', year)
        .maybeSingle()

      if (existing) continue

      // Clone the template budget for this month
      const newBudgetId = crypto.randomUUID()
      const newBudget: Budget = {
        id: newBudgetId,
        userId,
        month,
        year,
        totalIncome: budgetFromDb(templateBudget).totalIncome,
        createdAt: new Date().toISOString(),
      }

      const { error: bErr } = await supabase.from('budgets').insert(budgetToDb(newBudget))
      if (bErr) { console.error('[budget] Error cloning budget:', bErr); continue }

      // Clone categories with new IDs
      const newCats: BudgetCategory[] = templateCategories.map(cat => {
        const fromDb = categoryFromDb(cat)
        return {
          ...fromDb,
          id: crypto.randomUUID(),
          budgetId: newBudgetId,
        }
      })

      const { error: cErr } = await supabase.from('budget_categories').insert(newCats.map(categoryToDb))
      if (cErr) console.error('[budget] Error cloning categories:', cErr)

      console.log(`[budget] Cloned budget for ${month}/${year}`)
    }
  },

  addTransaction: async (txInput) => {
    const { data: { session } } = await supabase.auth.getSession()
    const userId = session?.user?.id || ''

    const tx: Transaction = {
      ...txInput,
      id: crypto.randomUUID(),
      userId,
      createdAt: new Date().toISOString(),
    }

    const { transactions } = get()
    const updated = [tx, ...transactions]

    const { error } = await supabase.from('transactions').insert(transactionToDb(tx))
    if (error) console.error('[budget] Error inserting transaction:', error)

    set({ transactions: updated })
    return tx
  },

  addTransactions: async (txInputs) => {
    const { data: { session } } = await supabase.auth.getSession()
    const userId = session?.user?.id || ''

    const txs: Transaction[] = txInputs.map(txInput => ({
      ...txInput,
      id: crypto.randomUUID(),
      userId,
      createdAt: new Date().toISOString(),
    }))

    const { error } = await supabase.from('transactions').insert(txs.map(transactionToDb))
    if (error) console.error('[budget] Error inserting transactions:', error)

    const { transactions } = get()
    set({ transactions: [...txs, ...transactions] })
  },

  addCategory: async (catInput) => {
    const cat: BudgetCategory = {
      ...catInput,
      id: crypto.randomUUID(),
    }

    const { categories } = get()
    set({ categories: [...categories, cat] })

    const { error } = await supabase.from('budget_categories').insert(categoryToDb(cat))
    if (error) {
      console.error('[budget] Error adding category:', error)
      // Rollback on failure
      set({ categories })
    }
  },

  updateCategory: async (id, updates) => {
    const { categories } = get()
    const updated = categories.map(c => c.id === id ? { ...c, ...updates } : c)
    set({ categories: updated })

    const dbUpdates: Record<string, unknown> = {}
    if (updates.name !== undefined) dbUpdates.name = updates.name
    if (updates.icon !== undefined) dbUpdates.icon = updates.icon
    if (updates.plannedAmount !== undefined) dbUpdates.planned_amount = updates.plannedAmount
    if (updates.color !== undefined) dbUpdates.color = updates.color

    const { error } = await supabase.from('budget_categories').update(dbUpdates).eq('id', id)
    if (error) {
      console.error('[budget] Error updating category:', error)
      // Rollback on failure
      set({ categories })
    }
  },

  deleteCategory: async (id) => {
    const { categories } = get()
    set({ categories: categories.filter(c => c.id !== id) })

    const { error } = await supabase.from('budget_categories').delete().eq('id', id)
    if (error) {
      console.error('[budget] Error deleting category:', error)
      // Rollback on failure
      set({ categories })
    }
  },

  updateBudgetIncome: async (income) => {
    const { budget } = get()
    if (!budget) return

    set({ budget: { ...budget, totalIncome: income } })

    const { error } = await supabase
      .from('budgets')
      .update({ total_income: income })
      .eq('id', budget.id)
    if (error) console.error('[budget] Error updating income:', error)
  },

  updateTransaction: (id, updates) => {
    const { transactions } = get()
    const updated = transactions.map(t => t.id === id ? { ...t, ...updates } : t)
    set({ transactions: updated })

    const dbUpdates: Record<string, unknown> = {}
    if (updates.categoryId !== undefined) dbUpdates.category_id = updates.categoryId
    if (updates.amount !== undefined) dbUpdates.amount = updates.amount
    if (updates.note !== undefined) dbUpdates.note = updates.note
    if (updates.date !== undefined) dbUpdates.date = updates.date

    supabase.from('transactions').update(dbUpdates).eq('id', id).then(({ error }) => {
      if (error) console.error('[budget] Error updating transaction:', error)
    })
  },

  deleteTransaction: (id) => {
    const { transactions } = get()
    const updated = transactions.filter(t => t.id !== id)
    set({ transactions: updated })

    supabase.from('transactions').delete().eq('id', id).then(({ error }) => {
      if (error) console.error('[budget] Error deleting transaction:', error)
    })
  },

  loadBudget: async (userId, month?, year?) => {
    set({ loading: true })
    const m = month ?? get().currentMonth
    const y = year ?? get().currentYear

    const { data: budgetRow, error: budgetError } = await supabase
      .from('budgets')
      .select('*')
      .eq('user_id', userId)
      .eq('month', m)
      .eq('year', y)
      .maybeSingle()

    if (budgetError) {
      console.error('[budget] Error loading budget:', budgetError)
      set({ loading: false })
      return
    }

    // Load transactions for this month regardless of budget existence
    const startDate = `${y}-${String(m).padStart(2, '0')}-01`
    const endMonth = m === 12 ? 1 : m + 1
    const endYear = m === 12 ? y + 1 : y
    const endDate = `${endYear}-${String(endMonth).padStart(2, '0')}-01`

    const { data: txRows } = await supabase
      .from('transactions')
      .select('*')
      .eq('user_id', userId)
      .gte('date', startDate)
      .lt('date', endDate)
      .order('date', { ascending: false })

    if (budgetRow) {
      const budget = budgetFromDb(budgetRow)

      const { data: catRows } = await supabase
        .from('budget_categories')
        .select('*')
        .eq('budget_id', budgetRow.id)

      set({
        budget,
        categories: (catRows || []).map(categoryFromDb),
        transactions: (txRows || []).map(transactionFromDb),
        currentMonth: m,
        currentYear: y,
        loading: false,
      })
    } else {
      set({
        budget: null,
        categories: [],
        transactions: (txRows || []).map(transactionFromDb),
        currentMonth: m,
        currentYear: y,
        loading: false,
      })
    }
  },

  loadAvailableMonths: async (userId) => {
    const { data, error } = await supabase
      .from('transactions')
      .select('date')
      .eq('user_id', userId)
      .order('date', { ascending: false })

    if (error) {
      console.error('[budget] Error loading available months:', error)
      return
    }

    const monthSet = new Set<string>()
    // Always include current month
    const now = new Date()
    monthSet.add(`${now.getFullYear()}-${now.getMonth() + 1}`)

    for (const row of data || []) {
      const d = new Date(row.date)
      monthSet.add(`${d.getFullYear()}-${d.getMonth() + 1}`)
    }

    const months = Array.from(monthSet)
      .map(s => {
        const [y, m] = s.split('-').map(Number)
        return { month: m, year: y }
      })
      .sort((a, b) => (b.year - a.year) || (b.month - a.month))

    set({ availableMonths: months })
  },

  setMonth: (month, year) => {
    set({ currentMonth: month, currentYear: year })
  },
}))
