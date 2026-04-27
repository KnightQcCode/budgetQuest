import { create } from 'zustand'
import { supabase } from '@/services/supabase'
import { profileToDb, profileFromDb, profileUpdatesToDb } from '@/services/dbMappers'
import { getLevelFromXP, type UserProfile } from '@/types/gamification'

interface AuthState {
  user: UserProfile | null
  loading: boolean
  initialized: boolean
  signUp: (email: string, password: string, displayName: string) => Promise<void>
  signIn: (email: string, password: string) => Promise<void>
  signInWithGoogle: () => Promise<void>
  signOut: () => Promise<void>
  initialize: () => Promise<void>
  updateProfile: (updates: Partial<UserProfile>) => void
  addXP: (amount: number) => void
}

function createDefaultProfile(userId: string, email: string, displayName: string): UserProfile {
  return {
    id: userId,
    email,
    displayName,
    level: 1,
    xp: 0,
    currentStreak: 0,
    longestStreak: 0,
    lastActiveDate: new Date().toISOString().split('T')[0],
    onboardingComplete: false,
    createdAt: new Date().toISOString(),
  }
}

async function loadOrCreateProfile(userId: string, email: string, displayName: string): Promise<UserProfile> {
  // Try to load existing profile
  const { data: existing, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle()

  if (existing && !error) {
    return profileFromDb(existing)
  }

  // Create new profile
  const profile = createDefaultProfile(userId, email, displayName)
  const { error: insertError } = await supabase.from('profiles').insert(profileToDb(profile))
  if (insertError) console.error('[auth] Error inserting profile:', insertError)

  return profile
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  loading: false,
  initialized: false,

  initialize: async () => {
    console.log('[auth] initialize start')

    try {
      // Step 1: Get current session (Supabase v2 recommended: getSession before onAuthStateChange)
      const { data: { session } } = await supabase.auth.getSession()
      console.log('[auth] getSession:', session ? session.user.email : 'no session')

      if (session?.user) {
        const profile = await loadOrCreateProfile(
          session.user.id,
          session.user.email || '',
          session.user.user_metadata?.full_name || session.user.email?.split('@')[0] || 'Utilisateur'
        )
        set({ user: profile })
      }

      // Step 2: Listen for future auth changes (OAuth redirect, token refresh, sign-out)
      supabase.auth.onAuthStateChange(async (event, session) => {
        console.log('[auth] onAuthStateChange:', event)

        if ((event === 'SIGNED_IN') && session?.user) {
          const currentUser = get().user
          if (currentUser?.id === session.user.id) return // Already loaded

          try {
            const profile = await loadOrCreateProfile(
              session.user.id,
              session.user.email || '',
              session.user.user_metadata?.full_name || session.user.email?.split('@')[0] || 'Utilisateur'
            )
            set({ user: profile })
          } catch (err) {
            console.error('[auth] Error in onAuthStateChange:', err)
          }
        } else if (event === 'SIGNED_OUT') {
          set({ user: null })
        }
      })
    } catch (err) {
      console.error('[auth] Error during initialize:', err)
    }

    set({ initialized: true })
    console.log('[auth] initialized, user:', get().user?.email || 'none')
  },

  signUp: async (email, password, displayName) => {
    set({ loading: true })

    const { data, error } = await supabase.auth.signUp({ email, password })
    if (error) { set({ loading: false }); throw error }

    if (data.user) {
      const profile = await loadOrCreateProfile(data.user.id, email, displayName)
      set({ user: profile, loading: false })
    }
  },

  signIn: async (email, password) => {
    set({ loading: true })

    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) { set({ loading: false }); throw error }

    if (data.user) {
      const profile = await loadOrCreateProfile(
        data.user.id,
        data.user.email || email,
        data.user.user_metadata?.full_name || email.split('@')[0]
      )
      set({ user: profile, loading: false })
    }
  },

  signInWithGoogle: async () => {
    set({ loading: true })

    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: window.location.origin },
    })

    if (error) {
      set({ loading: false })
      throw error
    }
  },

  signOut: async () => {
    await supabase.auth.signOut()
    set({ user: null })
  },

  updateProfile: (updates) => {
    const { user } = get()
    if (!user) return
    const updated = { ...user, ...updates }
    set({ user: updated })

    const dbUpdates = profileUpdatesToDb(updates)
    supabase.from('profiles').update(dbUpdates).eq('id', user.id).then(({ error }) => {
      if (error) console.error('[auth] Error updating profile:', error)
    })
  },

  addXP: (amount) => {
    const { user, updateProfile } = get()
    if (!user) return
    const newXP = user.xp + amount
    const newLevel = getLevelFromXP(newXP)
    updateProfile({ xp: newXP, level: newLevel })
  },
}))
