import type { BudgetCategory } from '@/types/budget'

const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY || ''
const GEMINI_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent'

interface GeminiResponse {
  candidates?: {
    content?: {
      parts?: { text?: string }[]
    }
  }[]
}

/**
 * Call Gemini 2.0 Flash to categorize uncategorized transactions.
 * Sends a single batch request for efficiency.
 * Returns a map of description → category name.
 */
export async function geminiCategorize(
  descriptions: string[],
  categories: BudgetCategory[],
): Promise<Record<string, string>> {
  if (!GEMINI_API_KEY) {
    console.warn('[gemini] No API key configured (VITE_GEMINI_API_KEY)')
    return {}
  }

  if (descriptions.length === 0) return {}

  const categoryNames = categories.map(c => c.name).join(', ')

  const prompt = `Tu es un assistant de catégorisation de transactions bancaires.

Catégories disponibles : ${categoryNames}

Pour chaque transaction ci-dessous, retourne UNIQUEMENT un JSON array avec la catégorie correspondante. Si tu n'es pas sûr, utilise "Autre".

Format de réponse attendu (JSON array, même ordre que les transactions) :
["Nourriture", "Transport", "Loisirs"]

Transactions :
${descriptions.map((d, i) => `${i + 1}. ${d}`).join('\n')}

Réponds UNIQUEMENT avec le JSON array, rien d'autre.`

  try {
    const response = await fetch(`${GEMINI_URL}?key=${GEMINI_API_KEY}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.1,
          maxOutputTokens: 1024,
        },
      }),
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error('[gemini] API error:', response.status, errorText)
      return {}
    }

    const data: GeminiResponse = await response.json()
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || ''

    // Extract JSON array from response (handle markdown code blocks)
    const jsonMatch = text.match(/\[[\s\S]*\]/)
    if (!jsonMatch) {
      console.error('[gemini] Could not parse response:', text)
      return {}
    }

    const results: string[] = JSON.parse(jsonMatch[0])

    // Map descriptions to category names
    const mapping: Record<string, string> = {}
    for (let i = 0; i < descriptions.length && i < results.length; i++) {
      const categoryName = results[i]?.trim()
      // Validate that the category exists
      if (categoryName && categories.some(c => c.name === categoryName)) {
        mapping[descriptions[i]] = categoryName
      }
    }

    return mapping
  } catch (err) {
    console.error('[gemini] Error:', err)
    return {}
  }
}

/**
 * Check if Gemini API is configured.
 */
export function isGeminiConfigured(): boolean {
  return !!GEMINI_API_KEY
}
