import { useMemo } from 'react'
import { motion } from 'framer-motion'
import QuestCard from '@/components/gamification/QuestCard'
import BadgeGrid from '@/components/gamification/BadgeGrid'
import AppHeader from '@/components/layout/AppHeader'
import PageContainer from '@/components/layout/PageContainer'
import { useAuthStore } from '@/stores/authStore'
import { useGamificationStore, calcActiveQuests, calcEarnedBadges } from '@/stores/gamificationStore'
import { LEVEL_TITLES, getXPForNextLevel, getXPProgress, DEFAULT_BADGES } from '@/types/gamification'

export default function QuestsPage() {
  const user = useAuthStore(s => s.user)
  const quests = useGamificationStore(s => s.quests)
  const userQuests = useGamificationStore(s => s.userQuests)
  const badges = useGamificationStore(s => s.badges)
  const userBadges = useGamificationStore(s => s.userBadges)
  const activeQuests = useMemo(() => calcActiveQuests(quests, userQuests), [quests, userQuests])
  const earnedCount = useMemo(() => calcEarnedBadges(badges, userBadges).length, [badges, userBadges])

  if (!user) return null

  const levelTitle = LEVEL_TITLES[user.level - 1] || LEVEL_TITLES[0]
  const nextLevelXP = getXPForNextLevel(user.level)
  const xpProgress = getXPProgress(user.xp, user.level)
  const xpRemaining = Math.max(0, nextLevelXP - user.xp)

  return (
    <PageContainer className="min-h-screen pb-28 bg-background">
      <AppHeader />

      <main className="px-5 mt-5 space-y-6">
        {/* ============================================================
            LEVEL HERO — tonal gradient, no photo, editorial typography.
           ============================================================ */}
        <section>
          <div
            className="relative overflow-hidden rounded-3xl px-5 pt-5 pb-5 text-white
              shadow-[0_16px_40px_-16px_rgba(17,0,115,0.28)]"
            style={{
              backgroundImage: `
                radial-gradient(120% 80% at 100% 0%, rgba(131,26,218,0.5), transparent 55%),
                linear-gradient(145deg, #110073, #2000b0)
              `,
            }}
          >
            {/* Starfield dust */}
            <div
              className="absolute inset-0 pointer-events-none opacity-80"
              style={{
                backgroundImage: `
                  radial-gradient(1.5px 1.5px at 75% 25%, rgba(255,255,255,0.35) 50%, transparent 51%),
                  radial-gradient(1px 1px at 25% 65%, rgba(255,255,255,0.25) 50%, transparent 51%),
                  radial-gradient(1px 1px at 60% 85%, rgba(255,255,255,0.2) 50%, transparent 51%)
                `,
              }}
            />

            <div className="relative z-10">
              <span className="font-mono text-[10px] tracking-[0.18em] uppercase text-tertiary-fixed font-semibold">
                Niveau {user.level} · {levelTitle}
              </span>

              <h2 className="mt-2 font-headline font-extrabold text-[26px] leading-[1.05] tracking-[-0.025em]">
                <span className="num-mono">{xpRemaining}</span> XP
                <br />
                jusqu'au <span className="font-narrative italic text-tertiary-fixed">coffre</span>.
              </h2>

              <p className="mt-2 text-[11px] leading-snug text-white/70 max-w-[240px]">
                Atteins le niveau {user.level + 1} pour débloquer le coffre mystère
                « {LEVEL_TITLES[user.level] || 'Visionnaire'} ».
              </p>

              {/* XP bar with labels */}
              <div className="mt-4 flex justify-between font-mono text-[9px] tracking-[0.12em] uppercase">
                <span className="opacity-70 num-mono">{user.xp} XP</span>
                <span className="text-tertiary-fixed font-semibold num-mono">{nextLevelXP} XP</span>
              </div>
              <div className="mt-1.5 h-[3px] w-full bg-white/10 rounded-full overflow-hidden">
                <motion.div
                  className="h-full rounded-full"
                  style={{
                    background: 'linear-gradient(90deg, #4edea3, #6ffbbe)',
                    boxShadow: '0 0 12px rgba(111,251,190,0.55)',
                  }}
                  initial={{ width: 0 }}
                  animate={{ width: `${xpProgress}%` }}
                  transition={{ duration: 1, ease: 'easeOut' }}
                />
              </div>
            </div>
          </div>
        </section>

        {/* ============================================================
            ACTIVE QUESTS — glowing progress bars, compact cards.
           ============================================================ */}
        <section>
          <div className="flex items-baseline justify-between mb-3">
            <h3 className="font-headline font-bold text-primary text-[19px] tracking-[-0.02em]">
              Quêtes <span className="font-narrative">en cours</span>
            </h3>
            <span className="font-mono text-[9px] font-semibold tracking-[0.16em] uppercase text-secondary">
              {activeQuests.length} active{activeQuests.length > 1 ? 's' : ''}
            </span>
          </div>

          <div className="space-y-3">
            {activeQuests.length > 0 ? (
              activeQuests.map((q, i) => (
                <QuestCard
                  key={q.id}
                  quest={q}
                  // Alternate accent so savings-style quests read as "gain"
                  accent={i % 2 === 1 ? 'tertiary' : 'secondary'}
                />
              ))
            ) : (
              <div className="bg-surface rounded-2xl px-4 py-8 text-center">
                <p className="text-[12px] text-on-surface-variant">
                  Toutes tes <em className="font-narrative not-italic">quêtes</em> sont complétées.
                </p>
                <p className="text-[11px] text-on-surface-variant/60 mt-1">
                  Reviens demain pour de nouveaux défis.
                </p>
              </div>
            )}
          </div>
        </section>

        {/* ============================================================
            BADGE COLLECTION — 4×N, earned illuminated, locked ghosted.
           ============================================================ */}
        <section>
          <div className="flex items-baseline justify-between mb-3">
            <h3 className="font-headline font-bold text-primary text-[19px] tracking-[-0.02em]">
              Collection
            </h3>
            <span className="font-mono text-[9px] font-semibold tracking-[0.14em] uppercase text-on-surface-variant/70">
              <span className="num-mono">{earnedCount}</span> / {DEFAULT_BADGES.length}
            </span>
          </div>
          <BadgeGrid />
        </section>
      </main>
    </PageContainer>
  )
}
