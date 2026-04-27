import { useState, useCallback, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ArrowLeft, Upload, FileText, CheckCircle, AlertCircle,
  ChevronDown, Loader2, Sparkles, X,
} from 'lucide-react'
import Button from '@/components/common/Button'
import Card from '@/components/common/Card'
import CategoryIcon from '@/components/common/CategoryIcon'
import PageContainer from '@/components/layout/PageContainer'
import { useBudgetStore } from '@/stores/budgetStore'
import { useAuthStore } from '@/stores/authStore'
import { parseCSV } from '@/services/csvParser'
import { parsePDF } from '@/services/pdfParser'
import { autoCategorize, type ParsedTransaction } from '@/services/categorizer'
import { geminiCategorize, isGeminiConfigured } from '@/services/geminiCategorizer'
import { formatCurrency } from '@/utils/format'

type Step = 'upload' | 'preview' | 'done'

export default function ImportPage() {
  const navigate = useNavigate()
  const [step, setStep] = useState<Step>('upload')
  const [transactions, setTransactions] = useState<ParsedTransaction[]>([])
  const [errors, setErrors] = useState<string[]>([])
  const [skipped, setSkipped] = useState(0)
  const [importing, setImporting] = useState(false)
  const [importedCount, setImportedCount] = useState(0)
  const [dragOver, setDragOver] = useState(false)
  const [aiLoading, setAiLoading] = useState(false)

  const categories = useBudgetStore(s => s.categories)
  const addTransactions = useBudgetStore(s => s.addTransactions)
  const ensureBudgetForMonths = useBudgetStore(s => s.ensureBudgetForMonths)
  const loadBudget = useBudgetStore(s => s.loadBudget)
  const user = useAuthStore(s => s.user)

  const runGeminiCategorization = useCallback(async (txs: ParsedTransaction[]) => {
    const uncategorized = txs.filter(tx => !tx.categoryId)
    if (uncategorized.length === 0 || !isGeminiConfigured()) return txs

    setAiLoading(true)
    try {
      const descriptions = uncategorized.map(tx => tx.description)
      const aiResults = await geminiCategorize(descriptions, categories)

      const updated = txs.map(tx => {
        if (tx.categoryId) return tx
        const aiCategoryName = aiResults[tx.description]
        if (!aiCategoryName) return tx
        const cat = categories.find(c => c.name === aiCategoryName)
        if (!cat) return tx
        return { ...tx, categoryId: cat.id, categoryName: cat.name }
      })

      return updated
    } catch (err) {
      console.error('[import] Gemini fallback error:', err)
      return txs
    } finally {
      setAiLoading(false)
    }
  }, [categories])

  const processResult = useCallback(async (result: { success: boolean; transactions: { date: string; description: string; amount: number }[]; errors: string[]; skipped: number }) => {
    if (!result.success) {
      setErrors(result.errors)
      return
    }

    // Step 1: Keyword-based categorization (instant, free)
    let categorized = autoCategorize(result.transactions, categories)

    setTransactions(categorized)
    setErrors(result.errors)
    setSkipped(result.skipped)
    setStep('preview')

    // Step 2: Gemini AI for uncategorized (async, cheap)
    const uncategorizedCount = categorized.filter(tx => !tx.categoryId).length
    if (uncategorizedCount > 0 && isGeminiConfigured()) {
      categorized = await runGeminiCategorization(categorized)
      setTransactions(categorized)
    }
  }, [categories, runGeminiCategorization])

  const handleFile = useCallback((file: File) => {
    const isCSV = file.name.toLowerCase().endsWith('.csv')
    const isPDF = file.name.toLowerCase().endsWith('.pdf')

    if (!isCSV && !isPDF) {
      setErrors(['Formats supportés : CSV et PDF.'])
      return
    }

    if (isCSV) {
      const reader = new FileReader()
      reader.onload = async (e) => {
        const content = e.target?.result as string
        const result = parseCSV(content)
        await processResult(result)
      }
      reader.readAsText(file)
    } else {
      const reader = new FileReader()
      reader.onload = async (e) => {
        const buffer = e.target?.result as ArrayBuffer
        const result = await parsePDF(buffer)
        await processResult(result)
      }
      reader.readAsArrayBuffer(file)
    }
  }, [processResult])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(false)
    const file = e.dataTransfer.files[0]
    if (file) handleFile(file)
  }, [handleFile])

  const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) handleFile(file)
  }, [handleFile])

  const updateCategory = useCallback((index: number, categoryId: string) => {
    setTransactions(prev => prev.map((tx, i) => {
      if (i !== index) return tx
      const cat = categories.find(c => c.id === categoryId)
      return { ...tx, categoryId, categoryName: cat?.name || null }
    }))
  }, [categories])

  const removeTransaction = useCallback((index: number) => {
    setTransactions(prev => prev.filter((_, i) => i !== index))
  }, [])

  const categorizedCount = useMemo(
    () => transactions.filter(tx => tx.categoryId).length,
    [transactions],
  )

  const totalAmount = useMemo(
    () => transactions.reduce((sum, tx) => sum + tx.amount, 0),
    [transactions],
  )

  const handleImport = async () => {
    if (!user) return
    setImporting(true)

    const defaultCat = categories.find(c => c.name === 'Autre')

    const txInputs = transactions.map(tx => ({
      amount: tx.amount,
      categoryId: tx.categoryId || defaultCat?.id || categories[0]?.id || '',
      note: tx.description,
      date: tx.date,
    }))

    // Detect all unique months in the imported transactions
    const monthSet = new Set<string>()
    for (const tx of txInputs) {
      const d = new Date(tx.date)
      monthSet.add(`${d.getMonth() + 1}-${d.getFullYear()}`)
    }
    const uniqueMonths = Array.from(monthSet).map(s => {
      const [m, y] = s.split('-').map(Number)
      return { month: m, year: y }
    })

    // Ensure budgets exist for all months (clone current month's budget)
    await ensureBudgetForMonths(uniqueMonths)

    // Now import the transactions
    await addTransactions(txInputs)
    setImportedCount(txInputs.length)

    // Reload budget for the month of the first transaction
    if (txInputs.length > 0) {
      const firstDate = new Date(txInputs[0].date)
      await loadBudget(user.id, firstDate.getMonth() + 1, firstDate.getFullYear())
    }

    setStep('done')
    setImporting(false)
  }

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
          <h1 className="text-xl font-bold text-on-surface font-headline">Importer des transactions</h1>
        </div>
      </div>

      <div className="px-5">
        <AnimatePresence mode="wait">
          {/* Step 1: Upload */}
          {step === 'upload' && (
            <motion.div
              key="upload"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <Card className="mb-4">
                <div className="flex items-start gap-3 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                    <FileText className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="text-on-surface font-semibold">Relevé bancaire</h3>
                    <p className="text-on-surface-variant text-sm mt-1">
                      Exporte ton relevé de compte depuis AccèsD au format CSV ou PDF,
                      puis glisse-le ici ou clique pour le sélectionner.
                    </p>
                  </div>
                </div>

                {/* Drop zone */}
                <div
                  onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
                  onDragLeave={() => setDragOver(false)}
                  onDrop={handleDrop}
                  className={`
                    border-2 border-dashed rounded-2xl p-10 text-center transition-all cursor-pointer
                    ${dragOver
                      ? 'border-primary bg-primary/10'
                      : 'border-outline-variant/30 hover:border-outline-variant hover:bg-surface-container-low/50'
                    }
                  `}
                  onClick={() => document.getElementById('file-input')?.click()}
                >
                  <Upload className={`w-10 h-10 mx-auto mb-3 ${dragOver ? 'text-primary' : 'text-on-surface-variant/60'}`} />
                  <p className="text-on-surface font-medium">
                    Glisse ton fichier ici
                  </p>
                  <p className="text-on-surface-variant/60 text-sm mt-1">
                    CSV ou PDF — clique pour parcourir
                  </p>
                  <input
                    id="file-input"
                    type="file"
                    accept=".csv,.pdf"
                    onChange={handleFileInput}
                    className="hidden"
                  />
                </div>
              </Card>

              {/* Supported banks info */}
              <Card className="bg-surface-container-low/50">
                <p className="text-on-surface-variant text-sm">
                  Compatible avec Desjardins (compte courant CSV + carte Visa PDF),
                  et la plupart des banques canadiennes en format CSV.
                </p>
                <p className="text-on-surface-variant/60 text-xs mt-2">
                  Les virements entre comptes, paiements de carte et frais bancaires
                  sont automatiquement exclus.
                </p>
              </Card>

              {/* Errors */}
              {errors.length > 0 && (
                <Card className="mt-4 border-danger-500/30 bg-danger-500/10">
                  <div className="flex items-start gap-2">
                    <AlertCircle className="w-5 h-5 text-danger-400 shrink-0 mt-0.5" />
                    <div>
                      {errors.map((err, i) => (
                        <p key={i} className="text-danger-300 text-sm">{err}</p>
                      ))}
                    </div>
                  </div>
                </Card>
              )}
            </motion.div>
          )}

          {/* Step 2: Preview & Categorize */}
          {step === 'preview' && (
            <motion.div
              key="preview"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              {/* Summary bar */}
              <Card className="mb-4 bg-gradient-to-r from-primary-600/10 to-accent-500/10 border-primary/20">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-on-surface font-semibold">{transactions.length} transactions</p>
                    <p className="text-on-surface-variant text-sm">
                      Total : {formatCurrency(totalAmount)}
                    </p>
                  </div>
                  <div className="text-right">
                    {aiLoading ? (
                      <div className="flex items-center gap-1.5">
                        <Loader2 className="w-4 h-4 text-accent-400 animate-spin" />
                        <span className="text-accent-400 font-semibold text-sm">
                          IA en cours...
                        </span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1.5">
                        <Sparkles className="w-4 h-4 text-accent-400" />
                        <span className="text-accent-400 font-semibold text-sm">
                          {categorizedCount}/{transactions.length} classées
                        </span>
                      </div>
                    )}
                    {skipped > 0 && (
                      <p className="text-on-surface-variant/60 text-xs mt-0.5">
                        {skipped} lignes ignorées
                      </p>
                    )}
                  </div>
                </div>
              </Card>

              {errors.length > 0 && (
                <Card className="mb-4 border-yellow-500/30 bg-yellow-500/10">
                  <div className="flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-yellow-400 shrink-0 mt-0.5" />
                    <div>
                      {errors.map((err, i) => (
                        <p key={i} className="text-yellow-300 text-xs">{err}</p>
                      ))}
                    </div>
                  </div>
                </Card>
              )}

              {/* Transaction list */}
              <div className="space-y-2 mb-6">
                {transactions.map((tx, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: Math.min(i * 0.02, 0.5) }}
                  >
                    <Card className="!p-3">
                      <div className="flex items-start gap-3">
                        {/* Category selector */}
                        <div className="relative shrink-0">
                          {tx.categoryId ? (
                            <div className="w-9 h-9 flex items-center justify-center">
                              <CategoryIcon
                                icon={categories.find(c => c.id === tx.categoryId)?.icon || 'Package'}
                                color={categories.find(c => c.id === tx.categoryId)?.color}
                                size={18}
                              />
                            </div>
                          ) : (
                            <div className="w-9 h-9 rounded-xl bg-surface-container-low border border-dashed border-outline-variant
                              flex items-center justify-center">
                              <ChevronDown className="w-4 h-4 text-on-surface-variant/60" />
                            </div>
                          )}
                        </div>

                        {/* Details */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <p className="text-on-surface text-sm font-medium truncate">
                                {tx.description}
                              </p>
                              <p className="text-on-surface-variant/60 text-xs">{tx.date}</p>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              <span className="text-on-surface font-semibold text-sm">
                                -{formatCurrency(tx.amount)}
                              </span>
                              <button
                                onClick={() => removeTransaction(i)}
                                className="p-1 hover:bg-surface-container-low rounded-lg transition-colors"
                              >
                                <X className="w-3.5 h-3.5 text-outline" />
                              </button>
                            </div>
                          </div>

                          {/* Category selector dropdown */}
                          <select
                            value={tx.categoryId || ''}
                            onChange={(e) => updateCategory(i, e.target.value)}
                            className={`mt-2 w-full bg-surface-container-low border rounded-lg px-2 py-1.5 text-xs
                              focus:outline-none focus:border-primary transition-colors appearance-none
                              ${tx.categoryId
                                ? 'border-outline-variant/30 text-on-surface'
                                : 'border-yellow-600/50 text-yellow-300'
                              }`}
                          >
                            <option value="">-- Choisir une catégorie --</option>
                            {categories.map(cat => (
                              <option key={cat.id} value={cat.id}>{cat.name}</option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </Card>
                  </motion.div>
                ))}
              </div>

              {/* Action buttons */}
              <div className="flex gap-3 mb-6">
                <Button
                  variant="ghost"
                  onClick={() => { setStep('upload'); setTransactions([]); setErrors([]) }}
                  className="flex-1"
                >
                  Annuler
                </Button>
                <Button
                  onClick={handleImport}
                  disabled={importing || transactions.length === 0}
                  fullWidth
                  className="flex-[2]"
                >
                  {importing ? (
                    <span className="flex items-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Importation...
                    </span>
                  ) : (
                    `Importer ${transactions.length} transactions`
                  )}
                </Button>
              </div>
            </motion.div>
          )}

          {/* Step 3: Done */}
          {step === 'done' && (
            <motion.div
              key="done"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center py-10"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', damping: 15, stiffness: 200, delay: 0.1 }}
              >
                <CheckCircle className="w-16 h-16 text-success-400 mx-auto mb-4" />
              </motion.div>
              <h2 className="text-2xl font-bold text-on-surface mb-2">Import terminé !</h2>
              <p className="text-on-surface-variant mb-8">
                {importedCount} transaction{importedCount > 1 ? 's' : ''} importée{importedCount > 1 ? 's' : ''} avec succès.
              </p>
              <Button onClick={() => navigate('/')} size="lg">
                Retour au budget
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </PageContainer>
  )
}
