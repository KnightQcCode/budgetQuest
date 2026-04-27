import { useState } from 'react'
import { motion } from 'framer-motion'
import { Gamepad2 } from 'lucide-react'
import Button from '@/components/common/Button'
import { useAuthStore } from '@/stores/authStore'

export default function AuthPage() {
  const [isSignUp, setIsSignUp] = useState(true)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [displayName, setDisplayName] = useState('')
  const [error, setError] = useState('')
  const signUp = useAuthStore(s => s.signUp)
  const signIn = useAuthStore(s => s.signIn)
  const signInWithGoogle = useAuthStore(s => s.signInWithGoogle)
  const loading = useAuthStore(s => s.loading)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    try {
      if (isSignUp) {
        await signUp(email, password, displayName || email.split('@')[0])
      } else {
        await signIn(email, password)
      }
    } catch (err: any) {
      setError(err.message || 'Une erreur est survenue')
    }
  }

  const handleGoogle = async () => {
    setError('')
    try {
      await signInWithGoogle()
    } catch (err: any) {
      setError(err.message || 'Erreur avec Google')
    }
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4 relative">
      {/* Decorative blurs */}
      <div className="fixed top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/5 blur-[120px] rounded-full pointer-events-none" />
      <div className="fixed bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-secondary/5 blur-[120px] rounded-full pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-sm relative z-10"
      >
        {/* Logo */}
        <div className="text-center mb-10">
          <motion.div
            className="mb-4 flex justify-center"
            animate={{ rotate: [0, 10, -10, 0] }}
            transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
          >
            <Gamepad2 size={56} className="text-primary" />
          </motion.div>
          <h1 className="text-3xl font-bold text-primary font-headline">BudgetQuest</h1>
          <p className="text-on-surface-variant mt-2">Apprends à budgéter en jouant</p>
        </div>

        {/* Google button */}
        <button
          onClick={handleGoogle}
          disabled={loading}
          className="w-full flex items-center justify-center gap-3 bg-white hover:bg-surface-container-low
            text-on-surface font-semibold py-3 px-5 rounded-full transition-colors
            shadow-lg shadow-primary/5
            disabled:opacity-50 disabled:cursor-not-allowed mb-6"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" />
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
          </svg>
          Continuer avec Google
        </button>

        {/* Divider */}
        <div className="flex items-center gap-3 mb-6">
          <div className="flex-1 h-px bg-outline-variant" />
          <span className="text-on-surface-variant text-sm">ou</span>
          <div className="flex-1 h-px bg-outline-variant" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {isSignUp && (
            <div>
              <label className="block text-sm text-on-surface-variant mb-1">Prénom ou pseudo</label>
              <input
                type="text"
                value={displayName}
                onChange={e => setDisplayName(e.target.value)}
                className="w-full bg-surface-container-low border-none rounded-xl px-4 py-3
                  text-on-surface placeholder-outline focus:outline-none focus:ring-1
                  focus:ring-primary/30 transition-colors"
                placeholder="Alexandre"
              />
            </div>
          )}

          <div>
            <label className="block text-sm text-on-surface-variant mb-1">Courriel</label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
              className="w-full bg-surface-container-low border-none rounded-xl px-4 py-3
                text-on-surface placeholder-outline focus:outline-none focus:ring-1
                focus:ring-primary/30 transition-colors"
              placeholder="alex@exemple.com"
            />
          </div>

          <div>
            <label className="block text-sm text-on-surface-variant mb-1">Mot de passe</label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
              minLength={6}
              className="w-full bg-surface-container-low border-none rounded-xl px-4 py-3
                text-on-surface placeholder-outline focus:outline-none focus:ring-1
                focus:ring-primary/30 transition-colors"
              placeholder="••••••••"
            />
          </div>

          {error && (
            <p className="text-error text-sm">{error}</p>
          )}

          <Button type="submit" fullWidth size="lg" disabled={loading}>
            {loading ? '...' : isSignUp ? 'Créer mon compte' : 'Se connecter'}
          </Button>
        </form>

        <p className="text-center text-on-surface-variant mt-6 text-sm">
          {isSignUp ? 'Déjà un compte ?' : 'Pas encore de compte ?'}{' '}
          <button
            onClick={() => setIsSignUp(!isSignUp)}
            className="text-secondary hover:text-secondary/80 font-semibold"
          >
            {isSignUp ? 'Se connecter' : 'S\'inscrire'}
          </button>
        </p>
      </motion.div>
    </div>
  )
}
