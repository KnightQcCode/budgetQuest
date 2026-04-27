-- BudgetQuest - Migration 002: Gamification tables
-- Exécuter ce SQL dans l'éditeur SQL de Supabase

-- Quests (global templates, same for every user)
CREATE TABLE IF NOT EXISTS quests (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  icon TEXT NOT NULL DEFAULT '🎯',
  xp_reward INTEGER NOT NULL DEFAULT 0,
  type TEXT NOT NULL DEFAULT 'one_time',
  criteria_type TEXT NOT NULL,
  criteria_value INTEGER NOT NULL DEFAULT 1
);

-- User quest progress
CREATE TABLE IF NOT EXISTS user_quests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  quest_id TEXT NOT NULL REFERENCES quests(id) ON DELETE CASCADE,
  progress INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'active',
  completed_at TIMESTAMPTZ,
  UNIQUE(user_id, quest_id)
);

-- Badges (global templates)
CREATE TABLE IF NOT EXISTS badges (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  icon TEXT NOT NULL DEFAULT '🏅',
  rarity TEXT NOT NULL DEFAULT 'common',
  criteria_type TEXT NOT NULL,
  criteria_value INTEGER NOT NULL DEFAULT 1
);

-- User earned badges
CREATE TABLE IF NOT EXISTS user_badges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  badge_id TEXT NOT NULL REFERENCES badges(id) ON DELETE CASCADE,
  earned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, badge_id)
);

-- XP events log
CREATE TABLE IF NOT EXISTS xp_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  amount INTEGER NOT NULL,
  reason TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_user_quests_user ON user_quests(user_id);
CREATE INDEX IF NOT EXISTS idx_user_badges_user ON user_badges(user_id);
CREATE INDEX IF NOT EXISTS idx_xp_events_user ON xp_events(user_id, created_at DESC);

-- RLS
ALTER TABLE quests ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_quests ENABLE ROW LEVEL SECURITY;
ALTER TABLE badges ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_badges ENABLE ROW LEVEL SECURITY;
ALTER TABLE xp_events ENABLE ROW LEVEL SECURITY;

-- Quests and badges are readable by everyone (global templates)
CREATE POLICY "Anyone can view quests" ON quests FOR SELECT USING (true);
CREATE POLICY "Anyone can view badges" ON badges FOR SELECT USING (true);

-- User-specific data: users can only see/modify their own
CREATE POLICY "Users can view own user_quests" ON user_quests FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own user_quests" ON user_quests FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own user_quests" ON user_quests FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can view own user_badges" ON user_badges FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own user_badges" ON user_badges FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view own xp_events" ON xp_events FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own xp_events" ON xp_events FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Seed default quests
INSERT INTO quests (id, title, description, icon, xp_reward, type, criteria_type, criteria_value) VALUES
  ('quest_0', 'Première dépense', 'Saisis ta toute première dépense', '🎯', 10, 'one_time', 'first_transaction', 1),
  ('quest_1', 'Semaine complète', 'Saisis tes dépenses 7 jours de suite', '🔥', 50, 'one_time', 'streak_days', 7),
  ('quest_2', 'Budget respecté', 'Reste dans ton budget pour au moins 1 catégorie ce mois', '✅', 30, 'monthly', 'budget_respected', 1),
  ('quest_3', 'Chasseur d''économies', 'Identifie 3 dépenses que tu aurais pu éviter', '🔍', 25, 'one_time', 'tag_avoidable', 3),
  ('quest_4', 'Premier objectif', 'Définis et atteins un objectif d''épargne', '🏆', 200, 'one_time', 'savings_goal_reached', 1)
ON CONFLICT (id) DO NOTHING;

-- Seed default badges
INSERT INTO badges (id, name, description, icon, rarity, criteria_type, criteria_value) VALUES
  ('badge_0', 'Premier pas', 'Saisir sa première dépense', '👣', 'common', 'first_transaction', 1),
  ('badge_1', 'Régulier', 'Streak de 7 jours consécutifs', '🔥', 'common', 'streak_days', 7),
  ('badge_2', 'Discipline', 'Respecter le budget d''une catégorie', '🎯', 'uncommon', 'budget_respected', 1),
  ('badge_3', 'Œil de lynx', 'Identifier 3 dépenses évitables', '🔍', 'uncommon', 'tag_avoidable', 3),
  ('badge_4', 'Épargnant', 'Atteindre un objectif d''épargne', '💰', 'rare', 'savings_goal_reached', 1),
  ('badge_5', 'Marathonien', 'Streak de 30 jours consécutifs', '🏃', 'rare', 'streak_days', 30),
  ('badge_6', 'Maître budgéteur', 'Respecter toutes les catégories 1 mois', '👑', 'epic', 'budget_all_respected', 1),
  ('badge_7', 'Premier mois', 'Compléter un mois complet de suivi', '📅', 'common', 'complete_month', 1),
  ('badge_8', 'Étudiant modèle', 'Compléter 5 mini-leçons', '📖', 'uncommon', 'complete_lessons', 5),
  ('badge_9', 'Légendaire', 'Atteindre le niveau 10', '⭐', 'legendary', 'reach_level', 10)
ON CONFLICT (id) DO NOTHING;
