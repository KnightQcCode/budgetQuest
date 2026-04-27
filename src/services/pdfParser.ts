/**
 * PDF Parser for Desjardins Visa credit card statements.
 * Uses pdf.js loaded from CDN to extract text, then parses transaction lines.
 */

import type { RawTransaction, ParseResult } from './csvParser'

// Dynamically load pdf.js from CDN
let pdfjsLoaded: Promise<PdfjsLib> | null = null

interface PdfjsLib {
  getDocument: (data: { data: ArrayBuffer }) => { promise: Promise<PdfDocument> }
  GlobalWorkerOptions: { workerSrc: string }
}

interface PdfDocument {
  numPages: number
  getPage: (n: number) => Promise<PdfPage>
}

interface PdfPage {
  getTextContent: () => Promise<{ items: { str: string; transform: number[] }[] }>
}

declare global {
  interface Window {
    pdfjsLib: PdfjsLib
  }
}

function loadPdfJs(): Promise<PdfjsLib> {
  if (pdfjsLoaded) return pdfjsLoaded

  pdfjsLoaded = new Promise((resolve, reject) => {
    if (window.pdfjsLib) {
      resolve(window.pdfjsLib)
      return
    }

    const script = document.createElement('script')
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.4.168/pdf.min.mjs'
    script.type = 'module'

    // For module scripts, we need a different approach
    // Use the global build instead
    script.remove()

    const script2 = document.createElement('script')
    script2.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js'
    script2.onload = () => {
      if (window.pdfjsLib) {
        window.pdfjsLib.GlobalWorkerOptions.workerSrc =
          'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js'
        resolve(window.pdfjsLib)
      } else {
        reject(new Error('pdf.js failed to load'))
      }
    }
    script2.onerror = () => reject(new Error('Failed to load pdf.js from CDN'))
    document.head.appendChild(script2)
  })

  return pdfjsLoaded
}

/**
 * Extract all text from a PDF file as an array of lines.
 */
async function extractPdfText(arrayBuffer: ArrayBuffer): Promise<string[]> {
  const pdfjsLib = await loadPdfJs()
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise

  const allLines: string[] = []

  for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
    const page = await pdf.getPage(pageNum)
    const textContent = await page.getTextContent()

    // Group text items by Y position to reconstruct lines
    const lineMap = new Map<number, { x: number; text: string }[]>()

    for (const item of textContent.items) {
      // Round Y to group items on the same line (within 2px)
      const y = Math.round(item.transform[5] / 2) * 2
      if (!lineMap.has(y)) lineMap.set(y, [])
      lineMap.get(y)!.push({ x: item.transform[4], text: item.str })
    }

    // Sort lines top-to-bottom (higher Y = higher on page in PDF coords)
    const sortedLines = Array.from(lineMap.entries())
      .sort((a, b) => b[0] - a[0])

    for (const [, items] of sortedLines) {
      // Sort items left-to-right within each line
      items.sort((a, b) => a.x - b.x)
      const line = items.map(i => i.text).join(' ').trim()
      if (line) allLines.push(line)
    }
  }

  return allLines
}

/**
 * Parse Desjardins Visa statement transaction lines.
 *
 * Format: "06 03 06 03 LEVY-IGLOOFEST-40741 QUEBEC QC 2,00 % 25,70"
 * Pattern: DD MM DD MM DESCRIPTION CITY PROV REMISE% AMOUNT
 *
 * Also handles: "13 03 13 03 PAIEMENT CAISSE 200,00CR"
 */
function parseDesjardinsVisaTransactions(lines: string[], year: number): RawTransaction[] {
  const transactions: RawTransaction[] = []

  // Match transaction lines: starts with DD MM DD MM
  const txPattern = /^(\d{2})\s+(\d{2})\s+\d{2}\s+\d{2}\s+(.+?)(\d[\d\s]*[,.]?\d{2})(CR)?$/

  for (const line of lines) {
    const match = line.match(txPattern)
    if (!match) continue

    const day = match[1]
    const month = match[2]
    const rest = match[3]
    const amountStr = match[4]
    const isCredit = !!match[5]

    // Skip credits (payments to the card)
    if (isCredit) continue

    // Parse amount
    let amount = parseFloat(amountStr.replace(/\s/g, '').replace(',', '.'))
    if (isNaN(amount) || amount <= 0) continue

    // Clean description: remove trailing location info and remise percentage
    let description = rest.trim()
    // Remove trailing remise pattern like "2,00 %" or "0,50 %"
    description = description.replace(/\d+[,.]\d+\s*%\s*$/, '').trim()
    // Remove trailing province codes
    description = description.replace(/\s+(QC|ON|BC|AB|SK|MB|NB|NS|PE|NL|NT|NU|YT)\s*$/i, '').trim()
    // Remove trailing city
    // Try to clean common city patterns at the end
    description = description.replace(/\s+(QUEBEC|MONTREAL|MONTREBLAINVILLE|VERDUN|MISSISSAUGA|TORONTO|OTTAWA|LAVAL)\s*$/i, '').trim()

    if (!description) continue

    // Skip internal operations
    if (/^paiement caisse/i.test(description)) continue
    if (/^frais de cr[eé]dit/i.test(description)) continue

    // Title case
    if (description === description.toUpperCase() && description.length > 3) {
      description = description.toLowerCase().replace(/\b\w/g, c => c.toUpperCase())
    }

    // Determine year: if month > statement month (e.g. March tx on April statement), same year
    const date = `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`

    transactions.push({ date, description, amount })
  }

  return transactions
}

/**
 * Detect statement year from PDF text lines.
 * Looks for "DATE DU RELEVÉ" or "Année 2026" patterns.
 */
function detectStatementYear(lines: string[]): number {
  for (const line of lines) {
    // "DATE DU RELEVÉ 02 04 2026" or "Année 2026"
    const yearMatch = line.match(/(\d{4})\s*$/)
    if (yearMatch) {
      const y = parseInt(yearMatch[1])
      if (y >= 2020 && y <= 2030) return y
    }

    const anneeMatch = line.match(/ann[ée]e\s+(\d{4})/i)
    if (anneeMatch) return parseInt(anneeMatch[1])
  }

  return new Date().getFullYear()
}

/**
 * Parse a PDF bank statement into transactions.
 */
export async function parsePDF(arrayBuffer: ArrayBuffer): Promise<ParseResult> {
  try {
    const lines = await extractPdfText(arrayBuffer)

    if (lines.length === 0) {
      return { success: false, transactions: [], errors: ['Impossible d\'extraire le texte du PDF.'], skipped: 0 }
    }

    // Detect if it's a Desjardins Visa statement
    const isDesjardinsVisa = lines.some(l =>
      /visa.*desjardins/i.test(l) || /desjardins.*visa/i.test(l) || /relev[ée] de compte/i.test(l)
    )

    if (!isDesjardinsVisa) {
      return {
        success: false,
        transactions: [],
        errors: ['Format PDF non reconnu. Seuls les relevés Visa Desjardins sont supportés pour le moment.'],
        skipped: 0,
      }
    }

    const year = detectStatementYear(lines)
    const transactions = parseDesjardinsVisaTransactions(lines, year)

    return {
      success: transactions.length > 0,
      transactions,
      errors: transactions.length === 0 ? ['Aucune transaction trouvée dans le PDF.'] : [],
      skipped: 0,
    }
  } catch (err) {
    console.error('[pdfParser] Error:', err)
    return {
      success: false,
      transactions: [],
      errors: [`Erreur lors de la lecture du PDF: ${err instanceof Error ? err.message : 'Erreur inconnue'}`],
      skipped: 0,
    }
  }
}
