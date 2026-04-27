export interface UserProfile {
  id: string
  email: string
  displayName: string
  level: number
  xp: number
  currentStreak: number
  longestStreak: number
  lastActiveDate: string
  onboardingComplete: boolean
  createdAt: string
}

export interface Quest {
  id: string
  title: string
  description: string
  icon: string
  xpReward: number
  type: 'one_time' | 'weekly' | 'monthly'
  criteriaType: QuestCriteriaType
  criteriaValue: number
}

export type QuestCriteriaType =
  | 'first_transaction'
  | 'streak_days'
  | 'budget_respected'
  | 'tag_avoidable'
  | 'savings_goal_reached'
  | 'total_transactions'
  | 'complete_month'
  | 'complete_lessons'

export interface UserQuest {
  id: string
  questId: string
  progress: number
  status: 'active' | 'completed'
  completedAt: string | null
}

export interface Badge {
  id: string
  name: string
  description: string
  icon: string
  rarity: 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary'
  criteriaType: string
  criteriaValue: number
}

export interface UserBadge {
  id: string
  badgeId: string
  earnedAt: string
}

// XP needed per level (cumulative)
export const LEVEL_THRESHOLDS = [
  0,     // Level 1
  100,   // Level 2
  300,   // Level 3
  600,   // Level 4
  1000,  // Level 5
  1500,  // Level 6
  2200,  // Level 7
  3000,  // Level 8
  4000,  // Level 9
  5500,  // Level 10
]

export const LEVEL_TITLES = [
  'Débutant financier',
  'Apprenti budgéteur',
  'Compteur de sous',
  'Gestionnaire en herbe',
  'Planificateur avisé',
  'Stratège financier',
  'Expert budgétaire',
  'Maître des finances',
  'Sage financier',
  'Légende du budget',
]

export function getLevelFromXP(xp: number): number {
  for (let i = LEVEL_THRESHOLDS.length - 1; i >= 0; i--) {
    if (xp >= LEVEL_THRESHOLDS[i]) return i + 1
  }
  return 1
}

export function getXPForNextLevel(level: number): number {
  if (level >= LEVEL_THRESHOLDS.length) return LEVEL_THRESHOLDS[LEVEL_THRESHOLDS.length - 1]
  return LEVEL_THRESHOLDS[level]
}

export function getXPProgress(xp: number, level: number): number {
  const currentThreshold = LEVEL_THRESHOLDS[level - 1] || 0
  const nextThreshold = LEVEL_THRESHOLDS[level] || LEVEL_THRESHOLDS[LEVEL_THRESHOLDS.length - 1]
  const range = nextThreshold - currentThreshold
  if (range === 0) return 100
  return Math.min(100, ((xp - currentThreshold) / range) * 100)
}

// XP rewards
export const XP_REWARDS = {
  TRANSACTION_ADDED: 5,
  DAILY_ALL_LOGGED: 15,
  STREAK_7_DAYS: 50,
  QUEST_COMPLETED_BASE: 25,
  BUDGET_CATEGORY_RESPECTED: 30,
  LESSON_COMPLETED: 10,
  SAVINGS_GOAL_REACHED: 200,
}

// Default quests
export const DEFAULT_QUESTS: Omit<Quest, 'id'>[] = [
  {
    title: 'Première dépense',
    description: 'Saisis ta toute première dépense',
    icon: 'Target',
    xpReward: 10,
    type: 'one_time',
    criteriaType: 'first_transaction',
    criteriaValue: 1,
  },
  {
    title: 'Semaine complète',
    description: 'Saisis tes dépenses 7 jours de suite',
    icon: 'Flame',
    xpReward: 50,
    type: 'one_time',
    criteriaType: 'streak_days',
    criteriaValue: 7,
  },
  {
    title: 'Budget respecté',
    description: 'Reste dans ton budget pour au moins 1 catégorie ce mois',
    icon: 'CheckCircle',
    xpReward: 30,
    type: 'monthly',
    criteriaType: 'budget_respected',
    criteriaValue: 1,
  },
  {
    title: 'Chasseur d\'économies',
    description: 'Identifie 3 dépenses que tu aurais pu éviter',
    icon: 'Search',
    xpReward: 25,
    type: 'one_time',
    criteriaType: 'tag_avoidable',
    criteriaValue: 3,
  },
  {
    title: 'Premier objectif',
    description: 'Définis et atteins un objectif d\'épargne',
    icon: 'Trophy',
    xpReward: 200,
    type: 'one_time',
    criteriaType: 'savings_goal_reached',
    criteriaValue: 1,
  },
]

// Default badges
export const DEFAULT_BADGES: Omit<Badge, 'id'>[] = [
  { name: 'Premier pas', description: 'Saisir sa première dépense', icon: 'Footprints', rarity: 'common', criteriaType: 'first_transaction', criteriaValue: 1 },
  { name: 'Régulier', description: 'Streak de 7 jours consécutifs', icon: 'Flame', rarity: 'common', criteriaType: 'streak_days', criteriaValue: 7 },
  { name: 'Discipline', description: 'Respecter le budget d\'une catégorie', icon: 'Target', rarity: 'uncommon', criteriaType: 'budget_respected', criteriaValue: 1 },
  { name: 'Œil de lynx', description: 'Identifier 3 dépenses évitables', icon: 'Search', rarity: 'uncommon', criteriaType: 'tag_avoidable', criteriaValue: 3 },
  { name: 'Épargnant', description: 'Atteindre un objectif d\'épargne', icon: 'PiggyBank', rarity: 'rare', criteriaType: 'savings_goal_reached', criteriaValue: 1 },
  { name: 'Marathonien', description: 'Streak de 30 jours consécutifs', icon: 'PersonStanding', rarity: 'rare', criteriaType: 'streak_days', criteriaValue: 30 },
  { name: 'Maître budgéteur', description: 'Respecter toutes les catégories 1 mois', icon: 'Crown', rarity: 'epic', criteriaType: 'budget_all_respected', criteriaValue: 1 },
  { name: 'Premier mois', description: 'Compléter un mois complet de suivi', icon: 'CalendarCheck', rarity: 'common', criteriaType: 'complete_month', criteriaValue: 1 },
  { name: 'Étudiant modèle', description: 'Compléter 5 mini-leçons', icon: 'BookOpen', rarity: 'uncommon', criteriaType: 'complete_lessons', criteriaValue: 5 },
  { name: 'Légendaire', description: 'Atteindre le niveau 10', icon: 'Star', rarity: 'legendary', criteriaType: 'reach_level', criteriaValue: 10 },
]
