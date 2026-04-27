/**
 * Conversion functions between camelCase (TypeScript) and snake_case (Supabase/PostgreSQL)
 */

import type { Budget, BudgetCategory, Transaction, SavingsGoal } from '@/types/budget'
import type { UserProfile, Quest, UserQuest, Badge, UserBadge } from '@/types/gamification'

// ── Profiles ───────────────────────────────────────────────

export function profileToDb(p: UserProfile) {
  return {
    id: p.id,
    email: p.email,
    display_name: p.displayName,
    level: p.level,
    xp: p.xp,
    current_streak: p.currentStreak,
    longest_streak: p.longestStreak,
    last_active_date: p.lastActiveDate,
    onboarding_complete: p.onboardingComplete,
    created_at: p.createdAt,
  }
}

export function profileFromDb(row: Record<string, unknown>): UserProfile {
  return {
    id: row.id as string,
    email: row.email as string,
    displayName: row.display_name as string,
    level: row.level as number,
    xp: row.xp as number,
    currentStreak: row.current_streak as number,
    longestStreak: row.longest_streak as number,
    lastActiveDate: row.last_active_date as string,
    onboardingComplete: row.onboarding_complete as boolean,
    createdAt: row.created_at as string,
  }
}

export function profileUpdatesToDb(updates: Partial<UserProfile>) {
  const mapped: Record<string, unknown> = {}
  if (updates.displayName !== undefined) mapped.display_name = updates.displayName
  if (updates.level !== undefined) mapped.level = updates.level
  if (updates.xp !== undefined) mapped.xp = updates.xp
  if (updates.currentStreak !== undefined) mapped.current_streak = updates.currentStreak
  if (updates.longestStreak !== undefined) mapped.longest_streak = updates.longestStreak
  if (updates.lastActiveDate !== undefined) mapped.last_active_date = updates.lastActiveDate
  if (updates.onboardingComplete !== undefined) mapped.onboarding_complete = updates.onboardingComplete
  return mapped
}

// ── Budgets ────────────────────────────────────────────────

export function budgetToDb(b: Budget) {
  return {
    id: b.id,
    user_id: b.userId,
    month: b.month,
    year: b.year,
    total_income: b.totalIncome,
    created_at: b.createdAt,
  }
}

export function budgetFromDb(row: Record<string, unknown>): Budget {
  return {
    id: row.id as string,
    userId: row.user_id as string,
    month: row.month as number,
    year: row.year as number,
    totalIncome: Number(row.total_income),
    createdAt: row.created_at as string,
  }
}

// ── Budget Categories ──────────────────────────────────────

export function categoryToDb(c: BudgetCategory) {
  return {
    id: c.id,
    budget_id: c.budgetId,
    name: c.name,
    icon: c.icon,
    planned_amount: c.plannedAmount,
    color: c.color,
  }
}

export function categoryFromDb(row: Record<string, unknown>): BudgetCategory {
  return {
    id: row.id as string,
    budgetId: row.budget_id as string,
    name: row.name as string,
    icon: row.icon as string,
    plannedAmount: Number(row.planned_amount),
    color: row.color as string,
  }
}

// ── Transactions ───────────────────────────────────────────

export function transactionToDb(t: Transaction) {
  return {
    id: t.id,
    user_id: t.userId,
    category_id: t.categoryId,
    amount: t.amount,
    note: t.note,
    date: t.date,
    created_at: t.createdAt,
  }
}

export function transactionFromDb(row: Record<string, unknown>): Transaction {
  return {
    id: row.id as string,
    userId: row.user_id as string,
    categoryId: row.category_id as string,
    amount: Number(row.amount),
    note: (row.note as string) || '',
    date: row.date as string,
    createdAt: row.created_at as string,
  }
}

// ── Savings Goals ─────────────────────────────────────────

export function savingsGoalToDb(g: SavingsGoal) {
  return {
    id: g.id,
    user_id: g.userId,
    name: g.name,
    icon: g.icon,
    color: g.color,
    target_amount: g.targetAmount,
    current_amount: g.currentAmount,
    deadline: g.deadline,
    completed: g.completed,
    completed_at: g.completedAt,
    created_at: g.createdAt,
  }
}

export function savingsGoalFromDb(row: Record<string, unknown>): SavingsGoal {
  return {
    id: row.id as string,
    userId: row.user_id as string,
    name: row.name as string,
    icon: (row.icon as string) || 'Target',
    color: (row.color as string) || '#6366f1',
    targetAmount: Number(row.target_amount),
    currentAmount: Number(row.current_amount),
    deadline: (row.deadline as string) || null,
    completed: row.completed as boolean,
    completedAt: (row.completed_at as string) || null,
    createdAt: row.created_at as string,
  }
}

// ── Quests ─────────────────────────────────────────────────

export function questFromDb(row: Record<string, unknown>): Quest {
  return {
    id: row.id as string,
    title: row.title as string,
    description: row.description as string,
    icon: row.icon as string,
    xpReward: row.xp_reward as number,
    type: row.type as Quest['type'],
    criteriaType: row.criteria_type as Quest['criteriaType'],
    criteriaValue: row.criteria_value as number,
  }
}

// ── User Quests ────────────────────────────────────────────

export function userQuestToDb(uq: UserQuest, userId: string) {
  return {
    id: uq.id,
    user_id: userId,
    quest_id: uq.questId,
    progress: uq.progress,
    status: uq.status,
    completed_at: uq.completedAt,
  }
}

export function userQuestFromDb(row: Record<string, unknown>): UserQuest {
  return {
    id: row.id as string,
    questId: row.quest_id as string,
    progress: row.progress as number,
    status: row.status as UserQuest['status'],
    completedAt: (row.completed_at as string) || null,
  }
}

// ── Badges ─────────────────────────────────────────────────

export function badgeFromDb(row: Record<string, unknown>): Badge {
  return {
    id: row.id as string,
    name: row.name as string,
    description: row.description as string,
    icon: row.icon as string,
    rarity: row.rarity as Badge['rarity'],
    criteriaType: row.criteria_type as string,
    criteriaValue: row.criteria_value as number,
  }
}

// ── User Badges ────────────────────────────────────────────

export function userBadgeFromDb(row: Record<string, unknown>): UserBadge {
  return {
    id: row.id as string,
    badgeId: row.badge_id as string,
    earnedAt: row.earned_at as string,
  }
}
