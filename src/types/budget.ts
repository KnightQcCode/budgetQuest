export interface Budget {
  id: string
  userId: string
  month: number
  year: number
  totalIncome: number
  createdAt: string
}

export interface BudgetCategory {
  id: string
  budgetId: string
  name: string
  icon: string
  plannedAmount: number
  color: string
}

export interface Transaction {
  id: string
  userId: string
  categoryId: string
  amount: number
  note: string
  date: string
  createdAt: string
}

export const DEFAULT_CATEGORIES: Omit<BudgetCategory, 'id' | 'budgetId' | 'plannedAmount'>[] = [
  { name: 'Logement', icon: 'Home', color: '#6366f1' },
  { name: 'Nourriture', icon: 'UtensilsCrossed', color: '#22c55e' },
  { name: 'Transport', icon: 'Car', color: '#f59e0b' },
  { name: 'Loisirs', icon: 'Gamepad2', color: '#ec4899' },
  { name: 'Vêtements', icon: 'Shirt', color: '#8b5cf6' },
  { name: 'Santé', icon: 'Heart', color: '#ef4444' },
  { name: 'Éducation', icon: 'GraduationCap', color: '#14b8a6' },
  { name: 'Abonnements', icon: 'Smartphone', color: '#f97316' },
  { name: 'Épargne', icon: 'PiggyBank', color: '#eab308' },
  { name: 'Autre', icon: 'Package', color: '#64748b' },
]

export interface SavingsGoal {
  id: string
  userId: string
  name: string
  icon: string
  color: string
  targetAmount: number
  currentAmount: number
  deadline: string | null
  completed: boolean
  completedAt: string | null
  createdAt: string
}

export function suggest5030_20(income: number): Record<string, number> {
  const needs = income * 0.5
  const wants = income * 0.3
  const savings = income * 0.2

  return {
    'Logement': Math.round(needs * 0.5),
    'Nourriture': Math.round(needs * 0.3),
    'Transport': Math.round(needs * 0.15),
    'Santé': Math.round(needs * 0.05),
    'Loisirs': Math.round(wants * 0.35),
    'Vêtements': Math.round(wants * 0.2),
    'Abonnements': Math.round(wants * 0.25),
    'Éducation': Math.round(wants * 0.2),
    'Épargne': Math.round(savings),
    'Autre': 0,
  }
}
