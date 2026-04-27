import type { BudgetCategory } from '@/types/budget'

/**
 * Smart keyword-based transaction categorizer.
 * Matches transaction descriptions to budget categories using keyword patterns.
 * Free, instant, no API needed.
 */

// French + English keywords mapped to default category names
const CATEGORY_KEYWORDS: Record<string, string[]> = {
  'Logement': [
    'loyer', 'rent', 'hydro', 'électricité', 'electricity', 'chauffage', 'heating',
    'assurance habitation', 'home insurance', 'condo', 'hypothèque', 'mortgage',
    'internet', 'bell', 'vidéotron', 'videotron', 'fido', 'rogers', 'telus',
    'cogeco', 'fizz', 'wifi', 'câble', 'cable', 'meuble', 'furniture', 'ikea',
    'home depot', 'reno', 'réno', 'plombier', 'plumber', 'électricien',
  ],
  'Nourriture': [
    'épicerie', 'grocery', 'iga', 'metro', 'maxi', 'provigo', 'super c',
    'walmart', 'costco', 'marché', 'market', 'restaurant', 'resto', 'café',
    'coffee', 'starbucks', 'tim horton', 'mcdonald', 'subway', 'pizza',
    'uber eats', 'doordash', 'skip', 'grubhub', 'boulangerie', 'bakery',
    'boucherie', 'butcher', 'poissonnerie', 'fish', 'sushi', 'thai',
    'burger', 'poutine', 'a&w', 'harvey', 'st-hubert', 'poulet',
    'lunch', 'dîner', 'souper', 'déjeuner', 'breakfast', 'dinner',
    'food', 'nourriture', 'alimentation', 'dollarama', 'couche-tard',
    'dépanneur', 'dep', 'snack', 'bar', 'bière', 'beer', 'vin', 'wine',
    'saq', 'lcbo', 'alcool', 'alcohol', 'boisson', 'drink',
  ],
  'Transport': [
    'essence', 'gas', 'petro', 'shell', 'esso', 'ultramar', 'irving',
    'stm', 'rtc', 'sto', 'bus', 'métro', 'transit', 'opus', 'taxi',
    'uber', 'lyft', 'stationnement', 'parking', 'auto', 'car', 'garage',
    'mécanique', 'mechanic', 'pneu', 'tire', 'assurance auto', 'car insurance',
    'immatriculation', 'saaq', 'permis', 'license', 'communauto', 'turo',
    'bixi', 'vélo', 'bike', 'avion', 'flight', 'air canada', 'westjet',
    'train', 'via rail', 'covoiturage', 'carpool',
  ],
  'Loisirs': [
    'netflix', 'spotify', 'disney', 'amazon prime', 'youtube', 'twitch',
    'playstation', 'xbox', 'nintendo', 'steam', 'jeu', 'game', 'gaming',
    'cinéma', 'cinema', 'movie', 'film', 'concert', 'spectacle', 'show',
    'festival', 'musée', 'museum', 'zoo', 'parc', 'park', 'gym', 'sport',
    'fitness', 'yoga', 'escalade', 'climbing', 'ski', 'snowboard', 'golf',
    'hockey', 'soccer', 'tennis', 'natation', 'swim', 'bowling', 'karting',
    'spa', 'massage', 'salon', 'hobby', 'loisir', 'divertissement',
    'entertainment', 'apple music', 'deezer', 'crave', 'hbo',
  ],
  'Vêtements': [
    'vêtement', 'clothing', 'zara', 'h&m', 'uniqlo', 'shein', 'forever 21',
    'old navy', 'gap', 'simons', 'winners', 'marshalls', 'nike', 'adidas',
    'puma', 'chaussure', 'shoe', 'boots', 'manteau', 'coat', 'jacket',
    'pantalon', 'pants', 'jeans', 'chemise', 'shirt', 't-shirt', 'robe',
    'dress', 'lingerie', 'sous-vêtement', 'underwear', 'sportswear',
    'boutique', 'mode', 'fashion', 'accessoire', 'accessory', 'bijou',
    'jewelry', 'montre', 'watch', 'lunettes', 'glasses',
  ],
  'Santé': [
    'pharmacie', 'pharmacy', 'jean coutu', 'pharmaprix', 'uniprix',
    'médicament', 'medication', 'médecin', 'doctor', 'dentiste', 'dentist',
    'optométriste', 'optometrist', 'physio', 'chiropracteur', 'chiropractor',
    'hôpital', 'hospital', 'clinique', 'clinic', 'psychologue', 'psychologist',
    'thérapie', 'therapy', 'ordonnance', 'prescription', 'vitamine', 'vitamin',
    'santé', 'health', 'assurance maladie', 'health insurance',
  ],
  'Éducation': [
    'université', 'university', 'cégep', 'cegep', 'collège', 'college',
    'école', 'school', 'cours', 'course', 'udemy', 'coursera', 'skillshare',
    'livre', 'book', 'amazon kindle', 'librairie', 'bookstore', 'renaud-bray',
    'indigo', 'formation', 'training', 'tuteur', 'tutor', 'frais scolaire',
    'tuition', 'matériel scolaire', 'school supplies', 'étude', 'study',
    'certification', 'examen', 'exam',
  ],
  'Abonnements': [
    'abonnement', 'subscription', 'mensuel', 'monthly', 'annuel', 'annual',
    'forfait', 'plan', 'cellulaire', 'mobile', 'phone', 'cloud', 'storage',
    'icloud', 'google one', 'dropbox', 'adobe', 'microsoft', 'office 365',
    'chatgpt', 'openai', 'notion', 'canva', 'figma', 'github', 'domain',
    'hébergement', 'hosting', 'vpn', 'antivirus', 'software', 'logiciel',
    'app store', 'google play', 'patreon', 'twitch sub',
  ],
  'Épargne': [
    'épargne', 'savings', 'reer', 'rrsp', 'celi', 'tfsa', 'placement',
    'investment', 'investissement', 'action', 'stock', 'crypto', 'bitcoin',
    'ethereum', 'etf', 'fonds', 'fund', 'wealthsimple', 'questrade',
    'disnat', 'td direct', 'régime', 'reee', 'resp', 'obligation', 'bond',
    'dividende', 'dividend', 'rendement', 'return', 'portefeuille', 'portfolio',
  ],
}

/**
 * Match a transaction description to the best category.
 * Returns the category ID or null if no match found.
 */
export function categorizeTransaction(
  description: string,
  categories: BudgetCategory[],
): string | null {
  const lower = description.toLowerCase().trim()

  let bestMatch: { categoryName: string; score: number } | null = null

  for (const [categoryName, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    for (const keyword of keywords) {
      if (lower.includes(keyword.toLowerCase())) {
        // Longer keyword matches = more specific = higher confidence
        const score = keyword.length
        if (!bestMatch || score > bestMatch.score) {
          bestMatch = { categoryName, score }
        }
      }
    }
  }

  if (!bestMatch) return null

  // Find the matching category by name
  const cat = categories.find(
    c => c.name.toLowerCase() === bestMatch!.categoryName.toLowerCase(),
  )
  return cat?.id || null
}

export interface ParsedTransaction {
  date: string
  description: string
  amount: number
  categoryId: string | null
  categoryName: string | null
}

/**
 * Auto-categorize an array of parsed transactions.
 */
export function autoCategorize(
  items: { date: string; description: string; amount: number }[],
  categories: BudgetCategory[],
): ParsedTransaction[] {
  return items.map(item => {
    const categoryId = categorizeTransaction(item.description, categories)
    const cat = categoryId ? categories.find(c => c.id === categoryId) : null
    return {
      ...item,
      categoryId,
      categoryName: cat?.name || null,
    }
  })
}
