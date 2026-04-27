import { useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ArrowLeft, Plus, Pencil, Trash2, Check, X, DollarSign,
  Home, UtensilsCrossed, Car, Gamepad2, Shirt, Heart,
  GraduationCap, Smartphone, PiggyBank, Package, ShoppingCart,
  Coffee, Wifi, Dumbbell, Plane, Gift, Music, Wrench, Baby, Dog,
  type LucideIcon,
} from 'lucide-react'
import Card from '@/components/common/Card'
import CategoryIcon from '@/components/common/CategoryIcon'
import Button from '@/components/common/Button'
import PageContainer from '@/components/layout/PageContainer'
import { useBudgetStore } from '@/stores/budgetStore'
import { formatCurrency } from '@/utils/format'

// Available icons for selection
const AVAILABLE_ICONS: { name: string; component: LucideIcon }[] = [
  { name: 'Home', component: Home },
  { name: 'UtensilsCrossed', component: UtensilsCrossed },
  { name: 'Car', component: Car },
  { name: 'Gamepad2', component: Gamepad2 },
  { name: 'Shirt', component: Shirt },
  { name: 'Heart', component: Heart },
  { name: 'GraduationCap', component: GraduationCap },
  { name: 'Smartphone', component: Smartphone },
  { name: 'PiggyBank', component: PiggyBank },
  { name: 'Package', component: Package },
  { name: 'ShoppingCart', component: ShoppingCart },
  { name: 'Coffee', component: Coffee },
  { name: 'Wifi', component: Wifi },
  { name: 'Dumbbell', component: Dumbbell },
  { name: 'Plane', component: Plane },
  { name: 'Gift', component: Gift },
  { name: 'Music', component: Music },
  { name: 'Wrench', component: Wrench },
  { name: 'Baby', component: Baby },
  { name: 'Dog', component: Dog },
]

const AVAILABLE_COLORS = [
  '#6366f1', '#22c55e', '#f59e0b', '#ec4899', '#8b5cf6',
  '#ef4444', '#14b8a6', '#f97316', '#eab308', '#64748b',
  '#3b82f6', '#06b6d4', '#84cc16', '#a855f7', '#e11d48',
]

interface EditingCategory {
  id?: string
  name: string
  icon: string
  color: string
  plannedAmount: number
}

export default function CategoriesPage() {
  const navigate = useNavigate()
  const budget = useBudgetStore(s => s.budget)
  const categories = useBudgetStore(s => s.categories)
  const addCategory = useBudgetStore(s => s.addCategory)
  const updateCategory = useBudgetStore(s => s.updateCategory)
  const deleteCategory = useBudgetStore(s => s.deleteCategory)
  const updateBudgetIncome = useBudgetStore(s => s.updateBudgetIncome)

  const [editing, setEditing] = useState<EditingCategory | null>(null)
  const [showIconPicker, setShowIconPicker] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null)
  const [editingIncome, setEditingIncome] = useState(false)
  const [incomeValue, setIncomeValue] = useState('')

  const totalPlanned = categories.reduce((sum, c) => sum + c.plannedAmount, 0)
  const income = budget?.totalIncome || 0

  const startEdit = useCallback((cat: typeof categories[0]) => {
    setEditing({
      id: cat.id,
      name: cat.name,
      icon: cat.icon,
      color: cat.color,
      plannedAmount: cat.plannedAmount,
    })
    setShowIconPicker(false)
  }, [])

  const startAdd = useCallback(() => {
    setEditing({
      name: '',
      icon: 'Package',
      color: AVAILABLE_COLORS[Math.floor(Math.random() * AVAILABLE_COLORS.length)],
      plannedAmount: 0,
    })
    setShowIconPicker(false)
  }, [])

  const saveCategory = useCallback(async () => {
    if (!editing || !editing.name.trim()) return

    if (editing.id) {
      await updateCategory(editing.id, {
        name: editing.name.trim(),
        icon: editing.icon,
        color: editing.color,
        plannedAmount: editing.plannedAmount,
      })
    } else {
      if (!budget) return
      await addCategory({
        budgetId: budget.id,
        name: editing.name.trim(),
        icon: editing.icon,
        color: editing.color,
        plannedAmount: editing.plannedAmount,
      })
    }

    setEditing(null)
  }, [editing, budget, updateCategory, addCategory])

  const handleDelete = useCallback(async (id: string) => {
    await deleteCategory(id)
    setConfirmDelete(null)
  }, [deleteCategory])

  const saveIncome = useCallback(async () => {
    const val = parseFloat(incomeValue)
    if (!isNaN(val) && val >= 0) {
      await updateBudgetIncome(val)
    }
    setEditingIncome(false)
  }, [incomeValue, updateBudgetIncome])

  return (
    <PageContainer className="min-h-screen pb-24">
      {/* Header */}
      <div className="px-5 pt-6 pb-4">
        <div className="flex items-center gap-3 mb-5">
          <button
            onClick={() => navigate('/')}
            className="p-2 hover:bg-surface-container-low rounded-xl transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-on-surface-variant" />
          </button>
          <h1 className="text-xl font-bold font-headline text-on-surface">Catégories & Revenus</h1>
        </div>
      </div>

      <div className="px-5">
        {/* Income section */}
        <Card className="mb-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-tertiary-fixed/20 flex items-center justify-center">
                <DollarSign className="w-5 h-5 text-on-tertiary-container" />
              </div>
              <div>
                <p className="text-on-surface-variant text-sm">Revenus mensuels</p>
                {editingIncome ? (
                  <div className="flex items-center gap-2 mt-1">
                    <input
                      type="number"
                      value={incomeValue}
                      onChange={e => setIncomeValue(e.target.value)}
                      className="w-28 bg-surface-container border border-outline-variant/30 rounded-lg px-2 py-1 text-on-surface text-lg
                        focus:outline-none focus:ring-1 focus:ring-primary/30"
                      autoFocus
                    />
                    <button onClick={saveIncome} className="p-1 hover:bg-surface-container-low rounded-lg">
                      <Check className="w-4 h-4 text-on-tertiary-container" />
                    </button>
                    <button onClick={() => setEditingIncome(false)} className="p-1 hover:bg-surface-container-low rounded-lg">
                      <X className="w-4 h-4 text-on-surface-variant/60" />
                    </button>
                  </div>
                ) : (
                  <p className="text-on-surface text-lg font-bold">{formatCurrency(income)}</p>
                )}
              </div>
            </div>
            {!editingIncome && (
              <button
                onClick={() => { setEditingIncome(true); setIncomeValue(String(income)) }}
                className="p-2 hover:bg-surface-container-low rounded-xl transition-colors"
              >
                <Pencil className="w-4 h-4 text-on-surface-variant" />
              </button>
            )}
          </div>
          <div className="mt-3 pt-3 border-t border-outline-variant/20">
            <div className="flex justify-between text-sm">
              <span className="text-on-surface-variant/60">Budget alloué</span>
              <span className={totalPlanned > income ? 'text-error' : 'text-on-surface'}>
                {formatCurrency(totalPlanned)} / {formatCurrency(income)}
              </span>
            </div>
            <div className="w-full bg-surface-container rounded-full h-1.5 mt-2">
              <div
                className={`h-1.5 rounded-full transition-all ${totalPlanned > income ? 'bg-error' : 'bg-primary'}`}
                style={{ width: `${Math.min((totalPlanned / income) * 100, 100)}%` }}
              />
            </div>
          </div>
        </Card>

        {/* Categories list */}
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-on-surface font-semibold font-headline">Catégories ({categories.length})</h2>
          <button
            onClick={startAdd}
            className="flex items-center gap-1.5 text-primary text-sm font-medium
              hover:text-primary/80 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Ajouter
          </button>
        </div>

        <div className="space-y-2">
          {categories.map(cat => (
            <motion.div key={cat.id} layout>
              <Card className="!p-3">
                <div className="flex items-center gap-3">
                  <CategoryIcon icon={cat.icon} color={cat.color} size={18} />

                  <div className="flex-1 min-w-0">
                    <p className="text-on-surface font-medium text-sm">{cat.name}</p>
                    <p className="text-on-surface-variant/60 text-xs">{formatCurrency(cat.plannedAmount)} / mois</p>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => startEdit(cat)}
                      className="p-2 hover:bg-surface-container-low rounded-lg transition-colors"
                    >
                      <Pencil className="w-3.5 h-3.5 text-on-surface-variant/60" />
                    </button>
                    <button
                      onClick={() => setConfirmDelete(cat.id)}
                      className="p-2 hover:bg-surface-container-low rounded-lg transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5 text-on-surface-variant/60 hover:text-error" />
                    </button>
                  </div>
                </div>

                {/* Delete confirmation */}
                <AnimatePresence>
                  {confirmDelete === cat.id && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="flex items-center justify-between mt-3 pt-3 border-t border-outline-variant/20">
                        <p className="text-error text-xs">Supprimer cette catégorie ?</p>
                        <div className="flex gap-2">
                          <button
                            onClick={() => setConfirmDelete(null)}
                            className="px-3 py-1 text-xs text-on-surface-variant hover:bg-surface-container-low rounded-lg"
                          >
                            Annuler
                          </button>
                          <button
                            onClick={() => handleDelete(cat.id)}
                            className="px-3 py-1 text-xs text-on-surface bg-error hover:bg-error/90 rounded-lg"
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
          ))}
        </div>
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
                {editing.id ? 'Modifier la catégorie' : 'Nouvelle catégorie'}
              </h3>

              {/* Name */}
              <div className="mb-4">
                <label className="text-on-surface-variant text-sm mb-1.5 block">Nom</label>
                <input
                  type="text"
                  value={editing.name}
                  onChange={e => setEditing({ ...editing, name: e.target.value })}
                  placeholder="Ex: Restaurants"
                  className="w-full bg-surface-container border border-outline-variant/30 rounded-xl px-4 py-3 text-on-surface
                    placeholder:text-outline focus:outline-none focus:ring-1 focus:ring-primary/30"
                  autoFocus
                />
              </div>

              {/* Amount */}
              <div className="mb-4">
                <label className="text-on-surface-variant text-sm mb-1.5 block">Budget mensuel ($)</label>
                <input
                  type="number"
                  value={editing.plannedAmount || ''}
                  onChange={e => setEditing({ ...editing, plannedAmount: parseFloat(e.target.value) || 0 })}
                  placeholder="0"
                  className="w-full bg-surface-container border border-outline-variant/30 rounded-xl px-4 py-3 text-on-surface
                    placeholder:text-outline focus:outline-none focus:ring-1 focus:ring-primary/30"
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
                      <div className="grid grid-cols-5 gap-2 mt-2 p-3 bg-surface-container rounded-xl">
                        {AVAILABLE_ICONS.map(({ name, component: Icon }) => (
                          <button
                            key={name}
                            onClick={() => { setEditing({ ...editing, icon: name }); setShowIconPicker(false) }}
                            className={`p-2.5 rounded-xl flex items-center justify-center transition-colors
                              ${editing.icon === name
                                ? 'bg-primary/10 ring-1 ring-primary/30'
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
                  {AVAILABLE_COLORS.map(color => (
                    <button
                      key={color}
                      onClick={() => setEditing({ ...editing, color })}
                      className={`w-6 h-6 rounded-full transition-transform
                        ${editing.color === color ? 'scale-125 ring-2 ring-white ring-offset-2 ring-offset-surface-container-low' : 'hover:scale-110'}`}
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
                  onClick={saveCategory}
                  disabled={!editing.name.trim()}
                  fullWidth
                  className="flex-[2]"
                >
                  {editing.id ? 'Enregistrer' : 'Ajouter'}
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </PageContainer>
  )
}
