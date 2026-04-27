import { create } from 'zustand'
import { supabase } from '@/services/supabase'
import {
  questFromDb,
  userQuestFromDb,
  badgeFromDb,
  userBadgeFromDb,
} from '@/services/dbMappers'
import type { Quest, Badge, UserQuest, UserBadge } from '@/types/gamification'

interface XPEvent {
  amount: number
  reason: string
  timestamp: number
}

interface GamificationState {
  quests: Quest[]
  userQuests: UserQuest[]
  badges: Badge[]
  userBadges: UserBadge[]
  xpEvents: XPEvent[]
  lastXPGain: XPEvent | null

  initialize: (userId: string) => Promise<void>
  checkAndAwardBadge: (criteriaType: string, criteriaValue: number) => Promise<Badge | null>
  updateQuestProgress: (criteriaType: string, value: number) => Promise<Quest | null>
  addXPEvent: (amount: number, reason: string) => void
}

// Pure helper functions — call these with data from selectors + useMemo
export function calcActiveQuests(
  quests: Quest[],
  userQuests: UserQuest[]
): (Quest & { progress: number; target: number })[] {
  return quests
    .map(q => {
      const uq = userQuests.find(uq => uq.questId === q.id)
      return {
        ...q,
        progress: uq?.progress || 0,
        target: q.criteriaValue,
        status: uq?.status || 'active',
      }
    })
    .filter(q => q.status === 'active') as (Quest & { progress: number; target: number })[]
}

export function calcEarnedBadges(
  badges: Badge[],
  userBadges: UserBadge[]
): (Badge & { earnedAt: string })[] {
  return userBadges
    .map(ub => {
      const badge = badges.find(b => b.id === ub.badgeId)
      if (!badge) return null
      return { ...badge, earnedAt: ub.earnedAt }
    })
    .filter(Boolean) as (Badge & { earnedAt: string })[]
}

export const useGamificationStore = create<GamificationState>((set, get) => ({
  quests: [],
  userQuests: [],
  badges: [],
  userBadges: [],
  xpEvents: [],
  lastXPGain: null,

  initialize: async (userId: string) => {
    // Load quests and badges from DB (global templates)
    const [questsRes, badgesRes, userQuestsRes, userBadgesRes, xpRes] = await Promise.all([
      supabase.from('quests').select('*'),
      supabase.from('badges').select('*'),
      supabase.from('user_quests').select('*').eq('user_id', userId),
      supabase.from('user_badges').select('*').eq('user_id', userId),
      supabase.from('xp_events').select('*').eq('user_id', userId).order('created_at', { ascending: false }).limit(50),
    ])

    const quests = (questsRes.data || []).map(questFromDb)
    const badges = (badgesRes.data || []).map(badgeFromDb)
    const userQuests = (userQuestsRes.data || []).map(userQuestFromDb)
    const userBadges = (userBadgesRes.data || []).map(userBadgeFromDb)
    const xpEvents = (xpRes.data || []).map((row: Record<string, unknown>) => ({
      amount: row.amount as number,
      reason: row.reason as string,
      timestamp: new Date(row.created_at as string).getTime(),
    }))

    // If user has no quest progress yet, seed it
    if (userQuests.length === 0 && quests.length > 0) {
      const { data: { session } } = await supabase.auth.getSession()
      const uid = session?.user?.id || userId

      const seedRows = quests.map(q => ({
        user_id: uid,
        quest_id: q.id,
        progress: 0,
        status: 'active',
      }))

      const { data: inserted, error } = await supabase
        .from('user_quests')
        .insert(seedRows)
        .select()

      if (error) {
        console.error('[gamification] Error seeding user_quests:', error)
      } else if (inserted) {
        const seeded = inserted.map(userQuestFromDb)
        set({ quests, badges, userQuests: seeded, userBadges, xpEvents })
        return
      }
    }

    set({ quests, badges, userQuests, userBadges, xpEvents })
  },

  addXPEvent: (amount, reason) => {
    const event: XPEvent = { amount, reason, timestamp: Date.now() }
    const { xpEvents } = get()
    const updated = [event, ...xpEvents].slice(0, 100)
    set({ xpEvents: updated, lastXPGain: event })

    // Persist to DB (fire-and-forget)
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session?.user) return
      supabase.from('xp_events').insert({
        user_id: session.user.id,
        amount,
        reason,
      }).then(({ error }) => {
        if (error) console.error('[gamification] Error inserting xp_event:', error)
      })
    })
  },

  checkAndAwardBadge: async (criteriaType, criteriaValue) => {
    const { badges, userBadges } = get()
    const eligibleBadge = badges.find(
      b => b.criteriaType === criteriaType && criteriaValue >= b.criteriaValue
    )

    if (!eligibleBadge) return null
    if (userBadges.some(ub => ub.badgeId === eligibleBadge.id)) return null

    // Insert into DB
    const { data: { session } } = await supabase.auth.getSession()
    if (!session?.user) return null

    const { data: inserted, error } = await supabase
      .from('user_badges')
      .insert({
        user_id: session.user.id,
        badge_id: eligibleBadge.id,
      })
      .select()
      .single()

    if (error) {
      console.error('[gamification] Error awarding badge:', error)
      return null
    }

    const newUserBadge = userBadgeFromDb(inserted)
    set({ userBadges: [...userBadges, newUserBadge] })

    return eligibleBadge
  },

  updateQuestProgress: async (criteriaType, value) => {
    const { quests, userQuests } = get()
    let completedQuest: Quest | null = null

    const { data: { session } } = await supabase.auth.getSession()
    if (!session?.user) return null

    const updatedUserQuests = userQuests.map(uq => {
      const quest = quests.find(q => q.id === uq.questId)
      if (!quest || quest.criteriaType !== criteriaType || uq.status === 'completed') return uq

      const newProgress = Math.min(value, quest.criteriaValue)
      const isComplete = newProgress >= quest.criteriaValue

      if (isComplete) {
        completedQuest = quest
      }

      return {
        ...uq,
        progress: newProgress,
        status: (isComplete ? 'completed' : 'active') as UserQuest['status'],
        completedAt: isComplete ? new Date().toISOString() : null,
      }
    })

    set({ userQuests: updatedUserQuests })

    // Persist changes to DB
    for (const uq of updatedUserQuests) {
      const original = userQuests.find(o => o.id === uq.id)
      if (original && (original.progress !== uq.progress || original.status !== uq.status)) {
        supabase.from('user_quests')
          .update({
            progress: uq.progress,
            status: uq.status,
            completed_at: uq.completedAt,
          })
          .eq('id', uq.id)
          .then(({ error }) => {
            if (error) console.error('[gamification] Error updating quest:', error)
          })
      }
    }

    return completedQuest
  },
}))
