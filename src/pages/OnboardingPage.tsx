import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Rocket, Banknote, BarChart3, PartyPopper, Trophy } from 'lucide-react'
import Button from '@/components/common/Button'
import CategoryIcon from '@/components/common/CategoryIcon'
import { useAuthStore } from '@/stores/authStore'
import { useBudgetStore } from '@/stores/budgetStore'
import { DEFAULT_CATEGORIES, suggest5030_20 } from '@/types/budget'
import { formatCurrency } from '@/utils/format'

const steps = ['Bienvenue', 'Revenus', 'Catégories', 'Confirmation']

export default function OnboardingPage() {
  const [step, setStep] = useState(0)
  const [income, setIncome] = useState('')
  const [selectedCategories, setSelectedCategories] = useState<string[]>(
    DEFAULT_CATEGORIES.map(c => c.name)
  )
  const [categoryAmounts, setCategoryAmounts] = useState<Record<string, number>>({})

  const { user, updateProfile } = useAuthStore()
  const { createBudget } = useBudgetStore()

  const handleIncomeChange = (val: string) => {
    setIncome(val)
    const num = parseFloat(val)
    if (!isNaN(num) && num > 0) {
      setCategoryAmounts(suggest5030_20(num))
    }
  }

  const toggleCategory = (name: string) => {
    setSelectedCategories(prev =>
      prev.includes(name) ? prev.filter(c => c !== name) : [...prev, name]
    )
  }

  const updateAmount = (name: string, val: string) => {
    setCategoryAmounts(prev => ({ ...prev, [name]: parseFloat(val) || 0 }))
  }

  const handleFinish = async () => {
    const incomeNum = parseFloat(income) || 0
    const cats = DEFAULT_CATEGORIES
      .filter(c => selectedCategories.includes(c.name))
      .map(c => ({
        name: c.name,
        icon: c.icon,
        color: c.color,
        plannedAmount: categoryAmounts[c.name] || 0,
      }))

    await createBudget(incomeNum, cats)
    updateProfile({ onboardingComplete: true })
  }

  const totalAllocated = Object.entries(categoryAmounts)
    .filter(([name]) => selectedCategories.includes(name))
    .reduce((sum, [, amt]) => sum + amt, 0)

  const incomeNum = parseFloat(income) || 0
  const remaining = incomeNum - totalAllocated
  const progressPct = ((step + 1) / steps.length) * 100

  return (
    <div className="min-h-screen bg-background flex flex-col relative">
      {/* Decorative background blurs */}
      <div className="fixed top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/5 blur-[120px] rounded-full pointer-events-none" />
      <div className="fixed bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-secondary/5 blur-[120px] rounded-full pointer-events-none" />

      {/* Progress Header */}
      <header className="w-full max-w-xl mx-auto px-6 pt-12 pb-6 relative z-10">
        <div className="flex justify-between items-end mb-4">
          <div>
            <span className="text-secondary font-bold text-xs uppercase tracking-widest font-label">
              Étape {step + 1} sur {steps.length}
            </span>
            <h2 className="text-primary text-xl font-extrabold tracking-tight font-headline">
              {steps[step]}
            </h2>
          </div>
          <div className="text-right">
            <span className="text-on-surface-variant text-sm font-medium">
              Progression : {Math.round(progressPct)}%
            </span>
          </div>
        </div>
        <div className="h-2 w-full bg-surface-container-high rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-gradient-to-r from-tertiary-fixed-dim to-tertiary-fixed rounded-full"
            style={{ boxShadow: '0 0 12px rgba(111,251,190,0.5)' }}
            animate={{ width: `${progressPct}%` }}
            transition={{ duration: 0.5 }}
          />
        </div>
      </header>

      <div className="flex-1 flex items-center justify-center px-4 relative z-10">
        <div className="w-full max-w-md">
          <AnimatePresence mode="wait">
            {/* Step 0: Welcome */}
            {step === 0 && (
              <motion.div
                key="welcome"
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
                className="text-center space-y-4"
              >
                <div className="inline-flex items-center justify-center p-3 rounded-2xl bg-secondary-fixed mb-2">
                  <Rocket size={40} className="text-secondary" />
                </div>
                <h1 className="text-4xl font-extrabold text-primary tracking-tight leading-tight font-headline">
                  Salut <span className="text-secondary">{user?.displayName || 'champion'}</span> !
                </h1>
                <p className="text-on-surface-variant text-lg max-w-md mx-auto leading-relaxed">
                  On va créer ton premier budget ensemble.
                  Ça prend moins de 3 minutes et tu vas gagner tes premiers XP !
                </p>
                <div className="pt-4">
                  <Button onClick={() => setStep(1)} size="lg" fullWidth>
                    C'est parti !
                  </Button>
                </div>
              </motion.div>
            )}

            {/* Step 1: Income */}
            {step === 1 && (
              <motion.div
                key="income"
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
                className="space-y-8"
              >
                <section className="text-center space-y-4">
                  <div className="inline-flex items-center justify-center p-3 rounded-2xl bg-secondary-fixed mb-2">
                    <Banknote size={32} className="text-secondary" />
                  </div>
                  <h1 className="text-4xl font-extrabold text-primary tracking-tight leading-tight font-headline">
                    Commençons par <span className="text-secondary">votre trésor</span>
                  </h1>
                  <p className="text-on-surface-variant text-lg max-w-md mx-auto leading-relaxed">
                    Combien tu gagnes par mois environ ? (salaire, pourboires, bourses...)
                  </p>
                </section>

                <div className="relative group">
                  <div className="flex flex-col items-center">
                    <div className="flex items-center">
                      <span className="text-4xl font-bold text-primary-container mr-2">€</span>
                      <input
                        type="number"
                        value={income}
                        onChange={e => handleIncomeChange(e.target.value)}
                        className="bg-transparent border-none text-5xl font-extrabold text-primary
                          focus:ring-0 placeholder:text-surface-container-highest w-full max-w-[280px]
                          text-center font-headline"
                        placeholder="0,00"
                        inputMode="decimal"
                        autoFocus
                      />
                    </div>
                    <div className="h-[2px] w-48 bg-surface-container-highest group-focus-within:bg-secondary
                      group-focus-within:w-64 transition-all duration-500 ease-out mt-2" />
                  </div>
                </div>

                <div className="flex justify-center items-center gap-3 flex-wrap">
                  {[500, 1000, 1500, 2000, 3000].map(amt => (
                    <button
                      key={amt}
                      onClick={() => handleIncomeChange(String(amt))}
                      className={`px-5 py-2.5 rounded-full text-sm font-semibold transition-all hover:scale-105 active:scale-95
                        ${income === String(amt)
                          ? 'bg-primary text-on-primary shadow-xl shadow-primary/20'
                          : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-container-high'
                        }`}
                    >
                      {amt}€
                    </button>
                  ))}
                </div>

                {/* Glassmorphic tip */}
                <section className="glass-card rounded-2xl p-5 border border-white/20 shadow-2xl shadow-primary/5 relative">
                  <div className="absolute -top-3 -right-3">
                    <span className="bg-tertiary-fixed text-on-tertiary-fixed text-[10px] font-bold px-2 py-1 rounded-lg uppercase tracking-wider">
                      Astuce Pro
                    </span>
                  </div>
                  <p className="text-on-surface text-sm font-medium leading-relaxed">
                    Incluez votre salaire net, mais aussi vos revenus passifs ou aides pour une vision à 360°.
                  </p>
                </section>

                <div className="flex gap-3">
                  <Button variant="secondary" onClick={() => setStep(0)}>Retour</Button>
                  <Button
                    onClick={() => setStep(2)}
                    fullWidth
                    disabled={!income || parseFloat(income) <= 0}
                  >
                    Continuer ma quête
                  </Button>
                </div>
              </motion.div>
            )}

            {/* Step 2: Categories */}
            {step === 2 && (
              <motion.div
                key="categories"
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
              >
                <div className="text-center mb-4">
                  <div className="inline-flex items-center justify-center p-3 rounded-2xl bg-secondary-fixed mb-2">
                    <BarChart3 size={32} className="text-secondary" />
                  </div>
                  <h2 className="text-3xl font-extrabold text-primary font-headline">Tes catégories</h2>
                  <p className="text-on-surface-variant mt-1 text-sm">
                    On a pré-rempli selon la règle 50/30/20. Ajuste à ton goût !
                  </p>
                </div>

                {/* Summary bar */}
                <div className={`rounded-full px-4 py-2 mb-4 text-center text-sm font-semibold ${
                  remaining >= 0
                    ? 'bg-tertiary-fixed/20 text-on-tertiary-container'
                    : 'bg-error-container text-on-error-container'
                }`}>
                  {remaining >= 0
                    ? `${formatCurrency(remaining)} non alloué`
                    : `${formatCurrency(Math.abs(remaining))} en trop !`
                  }
                </div>

                <div className="space-y-2 max-h-[45vh] overflow-y-auto no-scrollbar">
                  {DEFAULT_CATEGORIES.map(cat => {
                    const isSelected = selectedCategories.includes(cat.name)
                    return (
                      <div
                        key={cat.name}
                        className={`flex items-center gap-3 p-3 rounded-xl transition-colors ${
                          isSelected
                            ? 'bg-surface-container-lowest shadow-[0_4px_12px_rgba(17,0,115,0.06)]'
                            : 'bg-surface-container-low opacity-50'
                        }`}
                      >
                        <button
                          onClick={() => toggleCategory(cat.name)}
                          className="shrink-0"
                        >
                          <CategoryIcon icon={cat.icon} color={cat.color} size={18} />
                        </button>
                        <span className="text-on-surface text-sm font-medium flex-1 min-w-0 truncate">
                          {cat.name}
                        </span>
                        {isSelected && (
                          <div className="relative w-24 shrink-0">
                            <span className="absolute left-2 top-1/2 -translate-y-1/2 text-on-surface-variant text-xs">€</span>
                            <input
                              type="number"
                              value={categoryAmounts[cat.name] || ''}
                              onChange={e => updateAmount(cat.name, e.target.value)}
                              className="w-full bg-surface-container-low rounded-lg pl-5 pr-2 py-1.5
                                text-on-surface text-sm text-right focus:outline-none focus:ring-1
                                focus:ring-primary/30 border-none"
                              inputMode="decimal"
                            />
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>

                <div className="flex gap-3 mt-4">
                  <Button variant="secondary" onClick={() => setStep(1)}>Retour</Button>
                  <Button onClick={() => setStep(3)} fullWidth>
                    Continuer
                  </Button>
                </div>
              </motion.div>
            )}

            {/* Step 3: Confirm */}
            {step === 3 && (
              <motion.div
                key="confirm"
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
                className="text-center"
              >
                <motion.div
                  className="flex justify-center mb-4"
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 0.6, repeat: 2 }}
                >
                  <PartyPopper size={56} className="text-secondary" />
                </motion.div>
                <h2 className="text-3xl font-extrabold text-primary mb-2 font-headline">Ton budget est prêt !</h2>
                <p className="text-on-surface-variant mb-2">
                  Revenu : <span className="text-on-surface font-semibold">{formatCurrency(incomeNum)}</span>/mois
                </p>
                <p className="text-on-surface-variant mb-6">
                  {selectedCategories.length} catégories configurées
                </p>

                <div className="bg-surface-container-low rounded-xl p-4 mb-6 text-left">
                  <p className="text-secondary font-semibold text-sm mb-2 flex items-center gap-1.5">
                    <Trophy size={16} /> Quête débloquée !
                  </p>
                  <p className="text-on-surface text-sm">Saisis ta première dépense pour gagner +10 XP</p>
                </div>

                <div className="flex gap-3">
                  <Button variant="secondary" onClick={() => setStep(2)}>Modifier</Button>
                  <Button onClick={handleFinish} fullWidth size="lg">
                    Commencer l'aventure !
                  </Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}
