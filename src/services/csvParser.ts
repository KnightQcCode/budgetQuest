/**
 * CSV Parser for bank statements.
 * Supports Desjardins (headerless) + generic CSV with headers.
 */

export interface RawTransaction {
  date: string
  description: string
  amount: number
}

export interface ParseResult {
  success: boolean
  transactions: RawTransaction[]
  errors: string[]
  skipped: number
}

/**
 * Parse a CSV string into rows of string arrays.
 * Handles quoted fields with commas and newlines.
 */
function parseCSVRows(text: string): string[][] {
  const rows: string[][] = []
  let current = ''
  let inQuotes = false
  let row: string[] = []

  for (let i = 0; i < text.length; i++) {
    const ch = text[i]
    const next = text[i + 1]

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        current += '"'
        i++
      } else if (ch === '"') {
        inQuotes = false
      } else {
        current += ch
      }
    } else {
      if (ch === '"') {
        inQuotes = true
      } else if (ch === ',' || ch === ';') {
        row.push(current.trim())
        current = ''
      } else if (ch === '\n' || (ch === '\r' && next === '\n')) {
        row.push(current.trim())
        current = ''
        if (row.some(cell => cell !== '')) rows.push(row)
        row = []
        if (ch === '\r') i++
      } else {
        current += ch
      }
    }
  }

  row.push(current.trim())
  if (row.some(cell => cell !== '')) rows.push(row)

  return rows
}

/**
 * Parse a date string in various formats to YYYY-MM-DD.
 */
function parseDate(dateStr: string): string | null {
  const s = dateStr.trim().replace(/['"]/g, '')

  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s

  // YYYY/MM/DD (Desjardins format)
  const ymd = s.match(/^(\d{4})[/.](\d{1,2})[/.](\d{1,2})$/)
  if (ymd) {
    const [, y, m, d] = ymd
    return `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`
  }

  // DD/MM/YYYY or DD-MM-YYYY
  const dmy = s.match(/^(\d{1,2})[/\-.](\d{1,2})[/\-.](\d{4})$/)
  if (dmy) {
    const [, d, m, y] = dmy
    const day = parseInt(d)
    const month = parseInt(m)
    if (day > 12) return `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`
    if (month > 12) return `${y}-${d.padStart(2, '0')}-${m.padStart(2, '0')}`
    return `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`
  }

  // MM/DD/YY
  const mdy = s.match(/^(\d{1,2})[/\-.](\d{1,2})[/\-.](\d{2})$/)
  if (mdy) {
    const [, m, d, y] = mdy
    const fullYear = parseInt(y) > 50 ? `19${y}` : `20${y}`
    return `${fullYear}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`
  }

  const d = new Date(s)
  if (!isNaN(d.getTime())) return d.toISOString().split('T')[0]

  return null
}

/**
 * Parse amount string, handling various formats.
 */
function parseAmount(amountStr: string): number | null {
  let s = amountStr.trim().replace(/['"$€£CAD\s]/gi, '')
  if (!s) return null

  const parenMatch = s.match(/^\((.+)\)$/)
  if (parenMatch) s = '-' + parenMatch[1]

  if (s.includes(',') && !s.includes('.')) {
    s = s.replace(/\s/g, '').replace(',', '.')
  } else {
    s = s.replace(/\s/g, '')
  }

  const num = parseFloat(s)
  return isNaN(num) ? null : num
}

// ─── Desjardins-specific patterns to exclude ───
const DESJARDINS_SKIP_PATTERNS = [
  /^virement.*acc.{0,2}sd/i,       // Inter-account transfers (AccèsD, handles encoding issues)
  /^virement.*internet.*e\s*(t|op)/i, // Transfers between own accounts via internet
  /^paiement facture/i,             // Bill payments to credit cards (avoid double-counting)
  /^paiement caisse/i,              // Payments from Caisse (on credit card)
  /^paiement\s+\/gcep/i,           // Rent/loan payments via GCEP
  /^frais de cr[eé]dit/i,          // Credit fees
  /^int[eé]r[eê]t sur et/i,        // Savings interest
  /^boni$/i,                        // Bonus interest
  /^frais fixes/i,                  // Fixed fees (bank fees)
  /^remboursement des frais/i,      // Fee reimbursement
  /^fonds manquants/i,              // Insufficient funds notice
]

/**
 * Check if a description should be skipped (transfers, fees, internal ops).
 */
function shouldSkipDesjardins(description: string): boolean {
  return DESJARDINS_SKIP_PATTERNS.some(pattern => pattern.test(description))
}

/**
 * Clean up Desjardins description for readability.
 * "Achat /PHARMAPRIX #1926" → "Pharmaprix #1926"
 * "Retrait direct /Wealthsimple Investments Inc." → "Wealthsimple Investments Inc."
 * "Assurance /DESJARDINS ASS. GENERALES" → "Desjardins Ass. Generales"
 */
function cleanDesjardinsDescription(desc: string): string {
  // Remove prefix before /
  let clean = desc.replace(/^(Achat|Retrait direct|Paiement|Assurance|Paie|Virement Interac [àa]|Virement Interac de)\s*\//i, '')
  clean = clean.trim()

  // Title case: "PHARMAPRIX #1926" → "Pharmaprix #1926"
  if (clean === clean.toUpperCase() && clean.length > 3) {
    clean = clean.toLowerCase().replace(/\b\w/g, c => c.toUpperCase())
  }

  return clean
}

/**
 * Detect if this is a Desjardins headerless CSV.
 * Desjardins format: "Caisse","Folio","Account","YYYY/MM/DD",Seq,"Description","",Debit,"",Credit,...,Balance
 */
function isDesjardinsFormat(rows: string[][]): boolean {
  if (rows.length === 0) return false
  const first = rows[0]
  // Check: column count >= 10, column 3 looks like YYYY/MM/DD, column 0 is a string name
  return first.length >= 10 &&
    /^\d{4}\/\d{2}\/\d{2}$/.test(first[3]) &&
    /^[A-Za-zÀ-ÿ\s]+$/.test(first[0])
}

/**
 * Parse Desjardins headerless CSV.
 * Columns: 0=Caisse, 1=Folio, 2=Account, 3=Date, 4=Seq, 5=Description, 6=(empty), 7=Debit, 8=(empty), 9=Credit, ..., last=Balance
 */
function parseDesjardins(rows: string[][]): ParseResult {
  const transactions: RawTransaction[] = []
  const errors: string[] = []
  let skipped = 0

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i]
    if (row.length < 10) { skipped++; continue }

    const account = row[2]
    // Only process EOP (checking) account, skip ET3/ET5 (savings)
    // Actually let's keep all accounts but skip internal transfers

    const dateStr = row[3]
    const description = row[5] || ''
    const debitStr = row[7] || ''
    const creditStr = row[9] || ''

    const date = parseDate(dateStr)
    if (!date) {
      errors.push(`Ligne ${i + 1}: date invalide "${dateStr}"`)
      skipped++
      continue
    }

    // Skip internal operations
    if (shouldSkipDesjardins(description)) {
      skipped++
      continue
    }

    // Skip savings accounts (ET3, ET5) — mostly internal transfers
    if (account !== 'EOP') {
      skipped++
      continue
    }

    // Determine amount: debit = expense, credit = income (skip income)
    const debit = parseAmount(debitStr)
    const credit = parseAmount(creditStr)

    if (credit && credit > 0 && (!debit || debit === 0)) {
      // This is income (pay, incoming transfer) — skip
      skipped++
      continue
    }

    if (!debit || debit <= 0) {
      skipped++
      continue
    }

    const cleanDesc = cleanDesjardinsDescription(description)
    if (!cleanDesc) { skipped++; continue }

    transactions.push({
      date,
      description: cleanDesc,
      amount: Math.abs(debit),
    })
  }

  return { success: transactions.length > 0, transactions, errors, skipped }
}

// ─── CIBC credit card CSV (headerless) ───

/**
 * Detect if this is a CIBC headerless CSV.
 * CIBC format: "YYYY-MM-DD","Description",Debit,Credit,CardNumber
 * 5 columns, no header, date in YYYY-MM-DD, last column is card number (digits + *)
 */
function isCIBCFormat(rows: string[][]): boolean {
  if (rows.length === 0) return false
  const first = rows[0]
  return first.length >= 4 &&
    first.length <= 6 &&
    /^\d{4}-\d{2}-\d{2}$/.test(first[0]) &&
    /\*/.test(first[first.length - 1]) // Card number has asterisks
}

/**
 * Patterns to skip for CIBC (payments to the card, etc.)
 */
const CIBC_SKIP_PATTERNS = [
  /^payment\s+thank\s+you/i,
  /^paiemen?t\s+merci/i,
  /^interest/i,
  /^int[eé]r[eê]t/i,
  /^annual\s+fee/i,
  /^frais\s+annuel/i,
]

/**
 * Clean CIBC description: remove trailing city/province and currency conversion info.
 * "MCDONALD'S #29042 Q04 ST.EMILE, QC" → "Mcdonald's #29042"
 * "CLAUDE.AI SUBSCRIPTION SAN FRANCISCO, CA" → "Claude.Ai Subscription"
 * "PADDLE.NET* SETAPP London 11.49 USD @ 1.415143" → "Paddle.Net* Setapp"
 */
function cleanCIBCDescription(desc: string): string {
  let clean = desc.trim()

  // Remove currency conversion: "23.00 USD @ 1.394782"
  clean = clean.replace(/\s+\d+[\d.]*\s+[A-Z]{3}\s+@\s+[\d.]+$/i, '')

  // Remove trailing ", XX" province/state only (keep the city for context)
  // "MONDOU QUEBEC, QC" → "MONDOU QUEBEC"
  clean = clean.replace(/,\s*[A-Z]{2}\s*$/, '')

  // Remove trailing phone numbers like "8002553700"
  clean = clean.replace(/\s+\d{7,}\s*$/, '')

  // Remove trailing alphanumeric IDs like "CA1582027571"
  clean = clean.replace(/\s+[A-Z]{1,2}\d{8,}\s*$/, '')

  // Title case if all uppercase
  if (clean === clean.toUpperCase() && clean.length > 3) {
    clean = clean.toLowerCase().replace(/\b\w/g, c => c.toUpperCase())
  }

  return clean.trim()
}

function parseCIBC(rows: string[][]): ParseResult {
  const transactions: RawTransaction[] = []
  const errors: string[] = []
  let skipped = 0

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i]
    if (row.length < 4) { skipped++; continue }

    const dateStr = row[0]
    const description = row[1] || ''
    const debitStr = row[2] || ''
    const creditStr = row[3] || ''

    const date = parseDate(dateStr)
    if (!date) {
      if (dateStr) errors.push(`Ligne ${i + 1}: date invalide "${dateStr}"`)
      skipped++
      continue
    }

    // Skip payments to the card (credit column has value)
    if (CIBC_SKIP_PATTERNS.some(p => p.test(description))) {
      skipped++
      continue
    }

    // Credit column = payment to card → skip
    const credit = parseAmount(creditStr)
    if (credit && credit > 0) {
      skipped++
      continue
    }

    // Debit column = purchase
    const debit = parseAmount(debitStr)
    if (!debit || debit <= 0) {
      skipped++
      continue
    }

    const cleanDesc = cleanCIBCDescription(description)
    if (!cleanDesc) { skipped++; continue }

    transactions.push({
      date,
      description: cleanDesc,
      amount: Math.abs(debit),
    })
  }

  return { success: transactions.length > 0, transactions, errors, skipped }
}

// ─── Generic CSV with headers ───

interface ColumnMapping {
  date: number
  description: number
  amount: number
  debit?: number
  credit?: number
}

function detectColumns(headers: string[]): ColumnMapping | null {
  const lower = headers.map(h => h.toLowerCase().replace(/['"]/g, '').trim())

  let date = -1, description = -1, amount = -1, debit = -1, credit = -1

  for (let i = 0; i < lower.length; i++) {
    const h = lower[i]

    if (date === -1 && (h.includes('date') || h === 'jour' || h.includes('posted')))
      date = i

    if (description === -1 && (
      h.includes('description') || h.includes('détail') || h.includes('detail') ||
      h.includes('payee') || h.includes('merchant') || h.includes('libellé') ||
      h.includes('memo')))
      description = i

    if (amount === -1 && (h === 'amount' || h === 'montant' || h === 'somme'))
      amount = i

    if (debit === -1 && (h === 'debit' || h === 'débit' || h === 'withdrawal' || h === 'retrait'))
      debit = i

    if (credit === -1 && (h === 'credit' || h === 'crédit' || h === 'deposit' || h === 'dépôt'))
      credit = i
  }

  if (description === -1 && headers.length >= 3) description = date === 0 ? 1 : 0
  if (date === -1) date = 0

  if (amount === -1 && debit === -1) {
    for (let i = lower.length - 1; i >= 0; i--) {
      if (i !== date && i !== description) { amount = i; break }
    }
  }

  if (date >= 0 && description >= 0 && (amount >= 0 || debit >= 0))
    return { date, description, amount, debit, credit }

  return null
}

function parseGenericCSV(rows: string[][]): ParseResult {
  const errors: string[] = []

  if (rows.length < 2) {
    return { success: false, transactions: [], errors: ['Le fichier est vide ou ne contient qu\'un en-tête.'], skipped: 0 }
  }

  const mapping = detectColumns(rows[0])
  if (!mapping) {
    return {
      success: false, transactions: [],
      errors: ['Impossible de détecter les colonnes. Le CSV doit contenir Date, Description et Montant.'],
      skipped: 0,
    }
  }

  const transactions: RawTransaction[] = []
  let skipped = 0

  for (let i = 1; i < rows.length; i++) {
    const row = rows[i]
    const dateStr = row[mapping.date] || ''
    const descStr = row[mapping.description] || ''

    let amt: number | null = null
    if (mapping.amount >= 0 && row[mapping.amount]) {
      amt = parseAmount(row[mapping.amount])
    } else if (mapping.debit !== undefined && mapping.debit >= 0 && row[mapping.debit]) {
      amt = parseAmount(row[mapping.debit])
    }

    if (mapping.credit !== undefined && mapping.credit >= 0 && row[mapping.credit]) {
      const cr = parseAmount(row[mapping.credit])
      if (cr && cr > 0 && !amt) { skipped++; continue }
    }

    const date = parseDate(dateStr)
    if (!date) { if (dateStr) errors.push(`Ligne ${i + 1}: date invalide "${dateStr}"`); skipped++; continue }
    if (amt === null || amt === 0) { skipped++; continue }
    if (!descStr.trim()) { skipped++; continue }

    transactions.push({ date, description: descStr.trim(), amount: Math.abs(amt) })
  }

  return { success: transactions.length > 0, transactions, errors, skipped }
}

// ─── Main entry point ───

export function parseCSV(content: string): ParseResult {
  const rows = parseCSVRows(content)

  if (rows.length === 0) {
    return { success: false, transactions: [], errors: ['Le fichier est vide.'], skipped: 0 }
  }

  // Auto-detect format
  if (isDesjardinsFormat(rows)) {
    return parseDesjardins(rows)
  }

  if (isCIBCFormat(rows)) {
    return parseCIBC(rows)
  }

  return parseGenericCSV(rows)
}
