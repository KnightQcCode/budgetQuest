import { useState, useCallback, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ArrowLeft, Plus, Pencil, Trash2, Check, X, TrendingUp, PartyPopper,
  Home, Car, Plane, Laptop, PiggyBank, Gift, Gamepad2, GraduationCap,
  Camera, Bike, Tent, Gem, Trophy, Sparkles, Target, Heart, Music, Shirt,
  type LucideIcon,
} from 'lucide-react'
import Card from '@/components/common/Card'
import CategoryIcon from '@/components/common/CategoryIcon'
import Button from '@/components/common/Button'
import PageContainer from '@/components/layout/PageContainer'
import { useSavingsStore } from '@/stores/savingsStore'
import { useAuthStore } from '@/stores/authStore'
import { formatCurrency } from '@/utils/format'

const GOAL_ICONS: { name: string; component: LucideIcon }[] = [
  { name: 'Plane', component: Plane },
  { name: 'Home', component: Home },
  { name: 'Car', component: Car },
  { name: 'Laptop', component: Laptop },
  { name: 'GraduationCap', component: GraduationCap },
  { name: 'PiggyBank', component: PiggyBank },
  { name: 'Camera', component: Camera },
  { name: 'Bike', component: Bike },
  { name: 'Tent', component: Tent },
  { name: 'Gem', component: Gem },
  { name: 'Trophy', component: Trophy },
  { name: 'Sparkles', component: Sparkles },
  { name: 'Gift', component: Gift },
  { name: 'Gamepad2', component: Gamepad2 },
  { name: 'Target', component: Target },
  { name: 'Heart', component: Heart },
  { name: 'Music', component: Music },
  { name: 'Shirt', component: Shirt },
]

const GOAL_COLORS = [
  '#6366f1', '#8b5cf6', '#a855f7', '#ec4899', '#f43f5e',
  '#f97316', '#eab308', '#22c55e', '#14b8a6', '#06b6d4',
  '#3b82f6', '#64748b',
]

interface EditingGoal {
  id?: string
  name: string
  icon: string
  color: string
  targetAmount: number
  deadline: string
}

export default function SavingsGoalsPage() {
  const navigate = useNavigate()
  const user = useAuthStore(s => s.user)
  const goals = useSavingsStore(s => s.goals)
  const loading = useSavingsStore(s => s.loading)
  const loadGoals = useSavingsStore(s => s.loadGoals)
  const addGoal = useSavingsStore(s => s.addGoal)
  const updateGoal = useSavingsStore(s => s.updateGoal)
  const deleteGoal = useSavingsStore(s => s.deleteGoal)
  const contribute = useSavingsStore(s => s.contribute)

  const [editing, setEditing] = useState<EditingGoal | null>(null)
  const [showIconPicker, setShowIconPicker] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null)
  const [contributing, setContributing] = useState<string | null>(null)
  const [contributionAmount, setContributionAmount] = useState('')
  const [celebratingGoal, setCelebratingGoal] = useState<string | null>(null)

  useEffect(() => {
    if (user) loadGoals(user.id)
  }, [user?.id])

  const activeGoals = goals.filter(g => !g.completed)
  const completedGoals = goals.filter(g => g.completed)

  const startAdd = useCallback(() => {
    setEditing({
      name: '',
      icon: 'Plane',
      color: GOAL_COLORS[Math.floor(Math.random() * GOAL_COLORS.length)],
      targetAmount: 0,
      deadline: '',
    })
    setShowIconPicker(false)
  }, [])

  const startEdit = useCallback((goal: typeof goals[0]) => {
    setEditing({
      id: goal.id,
      name: goal.name,
      icon: goal.icon,
      color: goal.color,
      targetAmount: goal.targetAmount,
      deadline: goal.deadline || '',
    })
    setShowIconPicker(false)
  }, [])

  const saveGoal = useCallback(async () => {
    if (!editing || !editing.name.trim() || !user) return

    if (editing.id) {
      await updateGoal(editing.id, {
        name: editing.name.trim(),
        icon: editing.icon,
        color: editing.color,
        targetAmount: editing.targetAmount,
        deadline: editing.deadline || undefined,
      })
    } else {
      await addGoal({
        userId: user.id,
        name: editing.name.trim(),
        icon: editing.icon,
        color: editing.color,
        targetAmount: editing.targetAmount,
        deadline: editing.deadline || null,
      })
    }

    setEditing(null)
  }, [editing, user, updateGoal, addGoal])

  const handleContribute = useCallback(async () => {
    if (!contributing) return
    const amount = parseFloat(contributionAmount)
    if (isNaN(amount) || amount <= 0) return

    const goal = goals.find(g => g.id === contributing)
    const wasIncomplete = goal && !goal.completed
    const willComplete = goal && (goal.currentAmount + amount >= goal.targetAmount)

    await contribute(contributing, amount)

    if (wasIncomplete && willComplete) {
      setCelebratingGoal(contributing)
      setTimeout(() => setCelebratingGoal(null), 3000)
    }

    setContributing(null)
    setContributionAmount('')
  }, [contributing, contributionAmount, goals, contribute])

  const handleDelete = useCallback(async (id: string) => {
    await deleteGoal(id)
    setConfirmDelete(null)
  }, [deleteGoal])

  const getProgress = (goal: typeof goals[0]) => {
    if (goal.targetAmount <= 0) return 0
    return Math.min((goal.currentAmount / goal.targetAmount) * 100, 100)
  }

  const getDaysLeft = (deadline: string | null) => {
    if (!deadline) return null
    const diff = new Date(deadline).getTime() - Date.now()
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24))
    return days
  }

  if (loading && goals.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-on-surface-variant">Chargement...</p>
      </div>
    )
  }

  return (
    <PageContainer className="min-h-screen pb-24">
      {/* Header */}
      <div className="px-5 pt-6 pb-4">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/profile')}
              className="p-2 hover:bg-surface-container rounded-xl transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-on-surface-variant" />
            </button>
            <h1 className="text-xl font-bold font-headline text-on-surface">Objectifs d'épargne</h1>
          </div>
          <button
            onClick={startAdd}
            className="flex items-center gap-1.5 text-primary text-sm font-medium
              hover:text-primary/80 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Nouveau
          </button>
        </div>
      </div>

      <div className="px-5">
        {/* Empty state */}
        {goals.length === 0 && (
          <Card className="text-center py-10">
            <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
              <Target className="w-8 h-8 text-primary" />
            </div>
            <h3 className="text-on-surface font-semibold font-headline mb-2">Aucun objectif</h3>
            <p className="text-on-surface-variant text-sm mb-5">
              Crée ton premier objectif d'épargne pour suivre tes progrès !
            </p>
            <Button onClick={startAdd} size="sm">
              <span className="flex items-center gap-2">
                <Plus className="w-4 h-4" />
                Créer un objectif
              </span>
            </Button>
          </Card>
        )}

        {/* Active goals */}
        {activeGoals.length > 0 && (
          <div className="space-y-3 mb-6">
            {activeGoals.map(goal => {
              const progress = getProgress(goal)
              const daysLeft = getDaysLeft(goal.deadline)

              return (
                <motion.div key={goal.id} layout>
                  <Card className="!p-4 relative overflow-hidden">
                    {/* Celebration overlay */}
                    <AnimatePresence>
                      {celebratingGoal === goal.id && (
                        <motion.div
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0 }}
                          className="absolute inset-0 bg-gradient-to-br from-yellow-500/20 to-primary/20
                            flex items-center justify-center z-10 backdrop-blur-sm rounded-2xl"
                        >
                          <div className="text-center">
                            <PartyPopper className="w-10 h-10 text-yellow-400 mx-auto mb-2" />
                            <p className="text-on-surface font-bold">Objectif atteint !</p>
                            <p className="text-yellow-300 text-sm">+200 XP</p>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* Goal header */}
                    <div className="flex items-start gap-3 mb-3">
                      <CategoryIcon icon={goal.icon} color={goal.color} size={22} />
                      <div className="flex-1 min-w-0">
                        <h3 className="text-on-surface font-semibold font-headline text-sm">{goal.name}</h3>
                        <p className="text-on-surface-variant/60 text-xs mt-0.5">
                          {formatCurrency(goal.currentAmount)} / {formatCurrency(goal.targetAmount)}
                          {daysLeft !== null && (
                            <span className={daysLeft < 0 ? 'text-error' : 'text-on-surface-variant/60'}>
                              {' · '}{daysLeft > 0 ? `${daysLeft}j restants` : daysLeft === 0 ? "Aujourd'hui" : `${Math.abs(daysLeft)}j en retard`}
                            </span>
                          )}
                        </p>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => startEdit(goal)}
                          className="p-1.5 hover:bg-surface-container rounded-lg transition-colors"
                        >
                          <Pencil className="w-3.5 h-3.5 text-on-surface-variant/60" />
                        </button>
                        <button
                          onClick={() => setConfirmDelete(goal.id)}
                          className="p-1.5 hover:bg-surface-container rounded-lg transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5 text-outline" />
                        </button>
                      </div>
                    </div>

                    {/* Progress bar */}
                    <div className="relative mb-3">
                      <div className="w-full bg-surface-container rounded-full h-3">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${progress}%` }}
                          transition={{ duration: 0.8, ease: 'easeOut' }}
                          className="h-3 rounded-full relative"
                          style={{ backgroundColor: goal.color }}
                        >
                          {progress > 10 && (
                            <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] font-bold text-on-surface/90">
                              {Math.round(progress)}%
                            </span>
                          )}
                        </motion.div>
                      </div>
                      {progress <= 10 && (
                        <span className="text-[10px] text-on-surface-variant/60 mt-0.5 block">
                          {Math.round(progress)}%
                        </span>
                      )}
                    </div>

                    {/* Contribute button */}
                    {contributing === goal.id ? (
                      <div className="flex items-center gap-2">
                        <div className="relative flex-1">
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant/60 text-sm">$</span>
                          <input
                            type="number"
                            value={contributionAmount}
                            onChange={e => setContributionAmount(e.target.value)}
                            placeholder="0"
                            className="w-full bg-surface-container border border-outline-variant/30 rounded-xl pl-7 pr-3 py-2 text-on-surface text-sm
                              focus:outline-none focus:ring-1 focus:ring-primary/30"
                            autoFocus
                          />
                        </div>
                        <button
                          onClick={handleContribute}
                          className="p-2 bg-tertiary-fixed/20 hover:bg-tertiary-fixed/30 rounded-xl transition-colors"
                        >
                          <Check className="w-4 h-4 text-on-tertiary-container" />
                        </button>
                        <button
                          onClick={() => { setContributing(null); setContributionAmount('') }}
                          className="p-2 hover:bg-surface-container rounded-xl transition-colors"
                        >
                          <X className="w-4 h-4 text-on-surface-variant/60" />
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setContributing(goal.id)}
                        className="flex items-center justify-center gap-2 w-full py-2 rounded-xl
                          text-sm font-medium transition-colors"
                        style={{
                          backgroundColor: `${goal.color}15`,
                          color: goal.color,
                        }}
                      >
                        <TrendingUp className="w-4 h-4" />
                        Ajouter un montant
                      </button>
                    )}

                    {/* Delete confirmation */}
                    <AnimatePresence>
                      {confirmDelete === goal.id && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="overflow-hidden"
                        >
                          <div className="flex items-center justify-between mt-3 pt-3 border-t border-outline-variant/20">
                            <p className="text-error text-xs">Supprimer cet objectif ?</p>
                            <div className="flex gap-2">
                              <button
                                onClick={() => setConfirmDelete(null)}
                                className="px-3 py-1 text-xs text-on-surface-variant hover:bg-surface-container rounded-lg"
                              >
                                Annuler
                              </button>
                              <button
                                onClick={() => handleDelete(goal.id)}
                                className="px-3 py-1 text-xs text-on-surface bg-error hover:bg-red-600 rounded-lg"
                              >
                                Supprimer
                              </button>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </Card>
                </motion.div>
              )
            })}
          </div>
        )}

        {/* Completed goals */}
        {completedGoals.length > 0 && (
          <>
            <h2 className="text-on-surface-variant text-sm font-medium font-headline mb-3 flex items-center gap-2">
              <Trophy className="w-4 h-4" />
              Objectifs atteints ({completedGoals.length})
            </h2>
            <div className="space-y-2">
              {completedGoals.map(goal => (
                <Card key={goal.id} className="!p-3 opacity-75">
                  <div className="flex items-center gap-3">
                    <CategoryIcon icon={goal.icon} color={goal.color} size={16} />
                    <div className="flex-1 min-w-0">
                      <p className="text-on-surface font-medium text-sm">{goal.name}</p>
                      <p className="text-on-surface-variant/60 text-xs">{formatCurrency(goal.targetAmount)} atteint</p>
                    </div>
                    <div className="flex items-center gap-1 text-on-tertiary-container">
                      <Check className="w-4 h-4" />
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Edit / Add modal */}
      <AnimatePresence>
        {editing && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 z-50 flex items-end justify-center"
            onClick={() => setEditing(null)}
          >
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="w-full max-w-md bg-surface-container-low border-t border-outline-variant/30 rounded-t-3xl p-5 pb-8"
              onClick={e => e.stopPropagation()}
            >
              <h3 className="text-on-surface font-bold font-headline text-lg mb-4">
                {editing.id ? "Modifier l'objectif" : 'Nouvel objectif'}
              </h3>

              {/* Name */}
              <div className="mb-4">
                <label className="text-on-surface-variant text-sm mb-1.5 block">Nom</label>
                <input
                  type="text"
                  value={editing.name}
                  onChange={e => setEditing({ ...editing, name: e.target.value })}
                  placeholder="Ex: Voyage au Japon"
                  className="w-full bg-surface-container border border-outline-variant/30 rounded-xl px-4 py-3 text-on-surface
                    placeholder:text-outline focus:outline-none focus:ring-1 focus:ring-primary/30"
                  autoFocus
                />
              </div>

              {/* Target amount */}
              <div className="mb-4">
                <label className="text-on-surface-variant text-sm mb-1.5 block">Montant cible ($)</label>
                <input
                  type="number"
                  value={editing.targetAmount || ''}
                  onChange={e => setEditing({ ...editing, targetAmount: parseFloat(e.target.value) || 0 })}
                  placeholder="5000"
                  className="w-full bg-surface-container border border-outline-variant/30 rounded-xl px-4 py-3 text-on-surface
                    placeholder:text-outline focus:outline-none focus:ring-1 focus:ring-primary/30"
                />
              </div>

              {/* Deadline */}
              <div className="mb-4">
                <label className="text-on-surface-variant text-sm mb-1.5 block">Date limite (optionnel)</label>
                <input
                  type="date"
                  value={editing.deadline}
                  onChange={e => setEditing({ ...editing, deadline: e.target.value })}
                  className="w-full bg-surface-container border border-outline-variant/30 rounded-xl px-4 py-3 text-on-surface
                    focus:outline-none focus:ring-1 focus:ring-primary/30"
                />
              </div>

              {/* Icon picker */}
              <div className="mb-4">
                <label className="text-on-surface-variant text-sm mb-1.5 block">Icône</label>
                <button
                  onClick={() => setShowIconPicker(!showIconPicker)}
                  className="flex items-center gap-3 w-full bg-surface-container border border-outline-variant/30
                    rounded-xl px-4 py-3 hover:border-outline-variant transition-colors"
                >
                  <CategoryIcon icon={editing.icon} color={editing.color} size={18} />
                  <span className="text-on-surface text-sm">{editing.icon}</span>
                </button>
                <AnimatePresence>
                  {showIconPicker && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="grid grid-cols-6 gap-2 mt-2 p-3 bg-surface-container rounded-xl">
                        {GOAL_ICONS.map(({ name, component: Icon }) => (
                          <button
                            key={name}
                            onClick={() => { setEditing({ ...editing, icon: name }); setShowIconPicker(false) }}
                            className={`p-2.5 rounded-xl flex items-center justify-center transition-colors
                              ${editing.icon === name
                                ? 'bg-primary/15 ring-1 ring-primary'
                                : 'hover:bg-surface-container'}`}
                          >
                            <Icon className="w-5 h-5" style={{ color: editing.color }} />
                          </button>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Color picker */}
              <div className="mb-6">
                <label className="text-on-surface-variant text-sm mb-1.5 block">Couleur</label>
                <div className="flex flex-wrap gap-4">
                  {GOAL_COLORS.map(color => (
                    <button
                      key={color}
                      onClick={() => setEditing({ ...editing, color })}
                      className={`w-6 h-6 rounded-full transition-transform
                        ${editing.color === color ? 'scale-125 ring-2 ring-on-surface ring-offset-2 ring-offset-surface' : 'hover:scale-110'}`}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-3">
                <Button variant="ghost" onClick={() => setEditing(null)} className="flex-1">
                  Annuler
                </Button>
                <Button
                  onClick={saveGoal}
                  disabled={!editing.name.trim() || editing.targetAmount <= 0}
                  fullWidth
                  className="flex-[2]"
                >
                  {editing.id ? 'Enregistrer' : 'Créer'}
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </PageContainer>
  )
}
