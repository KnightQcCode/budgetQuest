import { create } from 'zustand'
import { supabase } from '@/services/supabase'
import { savingsGoalFromDb } from '@/services/dbMappers'
import { useGamificationStore } from '@/stores/gamificationStore'
import { useAuthStore } from '@/stores/authStore'
import type { SavingsGoal } from '@/types/budget'
import { XP_REWARDS } from '@/types/gamification'

interface SavingsState {
  goals: SavingsGoal[]
  loading: boolean

  loadGoals: (userId: string) => Promise<void>
  addGoal: (goal: Omit<SavingsGoal, 'id' | 'createdAt' | 'completed' | 'completedAt' | 'currentAmount'>) => Promise<void>
  updateGoal: (id: string, updates: Partial<Pick<SavingsGoal, 'name' | 'icon' | 'color' | 'targetAmount' | 'deadline'>>) => Promise<void>
  deleteGoal: (id: string) => Promise<void>
  contribute: (id: string, amount: number) => Promise<void>
}

export const useSavingsStore = create<SavingsState>((set, get) => ({
  goals: [],
  loading: false,

  loadGoals: async (userId: string) => {
    set({ loading: true })
    const { data, error } = await supabase
      .from('savings_goals')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('[savings] Error loading goals:', error)
      set({ loading: false })
      return
    }

    set({ goals: (data || []).map(savingsGoalFromDb), loading: false })
  },

  addGoal: async (goalInput) => {
    const id = crypto.randomUUID()
    const now = new Date().toISOString()
    const goal: SavingsGoal = {
      ...goalInput,
      id,
      currentAmount: 0,
      completed: false,
      completedAt: null,
      createdAt: now,
    }

    const { goals } = get()
    set({ goals: [goal, ...goals] })

    const { error } = await supabase.from('savings_goals').insert({
      id: goal.id,
      user_id: goal.userId,
      name: goal.name,
      icon: goal.icon,
      color: goal.color,
      target_amount: goal.targetAmount,
      current_amount: 0,
      deadline: goal.deadline,
      completed: false,
      completed_at: null,
    })

    if (error) {
      console.error('[savings] Error adding goal:', error)
      set({ goals })
    }
  },

  updateGoal: async (id, updates) => {
    const { goals } = get()
    const updated = goals.map(g => g.id === id ? { ...g, ...updates } : g)
    set({ goals: updated })

    const dbUpdates: Record<string, unknown> = {}
    if (updates.name !== undefined) dbUpdates.name = updates.name
    if (updates.icon !== undefined) dbUpdates.icon = updates.icon
    if (updates.color !== undefined) dbUpdates.color = updates.color
    if (updates.targetAmount !== undefined) dbUpdates.target_amount = updates.targetAmount
    if (updates.deadline !== undefined) dbUpdates.deadline = updates.deadline

    const { error } = await supabase.from('savings_goals').update(dbUpdates).eq('id', id)
    if (error) {
      console.error('[savings] Error updating goal:', error)
      set({ goals })
    }
  },

  deleteGoal: async (id) => {
    const { goals } = get()
    set({ goals: goals.filter(g => g.id !== id) })

    const { error } = await supabase.from('savings_goals').delete().eq('id', id)
    if (error) {
      console.error('[savings] Error deleting goal:', error)
      set({ goals })
    }
  },

  contribute: async (id, amount) => {
    const { goals } = get()
    const goal = goals.find(g => g.id === id)
    if (!goal || goal.completed) return

    const newAmount = Math.min(goal.currentAmount + amount, goal.targetAmount)
    const justCompleted = newAmount >= goal.targetAmount
    const now = justCompleted ? new Date().toISOString() : null

    const updated = goals.map(g =>
      g.id === id
        ? { ...g, currentAmount: newAmount, completed: justCompleted, completedAt: now }
        : g
    )
    set({ goals: updated })

    const { error } = await supabase
      .from('savings_goals')
      .update({
        current_amount: newAmount,
        completed: justCompleted,
        completed_at: now,
      })
      .eq('id', id)

    if (error) {
      console.error('[savings] Error contributing:', error)
      set({ goals })
      return
    }

    // XP rewards
    const gamification = useGamificationStore.getState()
    const user = useAuthStore.getState().user

    // +10 XP per contribution
    gamification.addXPEvent(10, `Contribution à "${goal.name}"`)
    if (user) {
      const newXP = user.xp + 10
      useAuthStore.getState().updateProfile({ xp: newXP })
    }

    // Goal completed: +200 XP bonus + quest/badge progression
    if (justCompleted) {
      gamification.addXPEvent(XP_REWARDS.SAVINGS_GOAL_REACHED, `Objectif atteint: "${goal.name}" !`)
      if (user) {
        const currentXP = user.xp + 10 // already added 10 above
        useAuthStore.getState().updateProfile({ xp: currentXP + XP_REWARDS.SAVINGS_GOAL_REACHED })
      }

      // Count completed goals for quest/badge progression
      const completedCount = updated.filter(g => g.completed).length
      gamification.updateQuestProgress('savings_goal_reached', completedCount)
      gamification.checkAndAwardBadge('savings_goal_reached', completedCount)
    }
  },
}))
