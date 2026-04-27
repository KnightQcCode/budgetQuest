import { useBudgetStore } from '@/stores/budgetStore'
import { useAuthStore } from '@/stores/authStore'
import { useGamificationStore } from '@/stores/gamificationStore'
import { XP_REWARDS, getLevelFromXP } from '@/types/gamification'
import { todayString } from '@/utils/format'

export function useAddTransaction() {
  const transactions = useBudgetStore(s => s.transactions)
  const addTransaction = useBudgetStore(s => s.addTransaction)
  const user = useAuthStore(s => s.user)
  const updateProfile = useAuthStore(s => s.updateProfile)
  const addXPEvent = useGamificationStore(s => s.addXPEvent)
  const updateQuestProgress = useGamificationStore(s => s.updateQuestProgress)
  const checkAndAwardBadge = useGamificationStore(s => s.checkAndAwardBadge)

  const submit = async (data: {
    amount: number
    categoryId: string
    note: string
    date: string
  }) => {
    await addTransaction(data)

    // Award XP
    const xp = XP_REWARDS.TRANSACTION_ADDED
    if (user) {
      const newXP = user.xp + xp
      const newLevel = getLevelFromXP(newXP)
      updateProfile({ xp: newXP, level: newLevel })
    }
    addXPEvent(xp, 'Dépense ajoutée')

    // Update quests
    const totalTx = transactions.length + 1
    updateQuestProgress('first_transaction', 1)
    updateQuestProgress('total_transactions', totalTx)

    // Check badges
    checkAndAwardBadge('first_transaction', 1)

    // Check streak
    if (user) {
      const today = todayString()
      if (user.lastActiveDate !== today) {
        const yesterday = new Date()
        yesterday.setDate(yesterday.getDate() - 1)
        const yesterdayStr = yesterday.toISOString().split('T')[0]

        let newStreak = 1
        if (user.lastActiveDate === yesterdayStr) {
          newStreak = user.currentStreak + 1
        }
        const longestStreak = Math.max(newStreak, user.longestStreak)

        updateProfile({
          lastActiveDate: today,
          currentStreak: newStreak,
          longestStreak,
        })

        updateQuestProgress('streak_days', newStreak)
        checkAndAwardBadge('streak_days', newStreak)

        if (newStreak === 7) {
          const streakXP = XP_REWARDS.STREAK_7_DAYS
          const totalXP = (user.xp + xp) + streakXP
          updateProfile({ xp: totalXP, level: getLevelFromXP(totalXP) })
          addXPEvent(streakXP, 'Streak de 7 jours !')
        }
      }
    }
  }

  return { submit }
}
