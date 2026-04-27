# Handoff BudgetQuest — Refonte V1

## Vue d'ensemble

Refonte design complète de **BudgetQuest**, l'app de budget gamifiée (16–30 ans).
L'audit des 5 écrans existants a révélé 9 frictions ; ce bundle livre les fondations
(palette v2, typographie éditoriale) + 24 écrans finalisés couvrant la V1.

Le codebase cible est **déjà identifié** : React 19 + TypeScript + Tailwind v4 + Vite,
stores Zustand, Supabase backend, Framer Motion, lucide-react, recharts.
Les tokens de palette v2 sont **déjà injectés** dans `src/index.css` via `@theme`.

## À propos des fichiers

Les HTML dans `designs/` sont des **références visuelles** — pas du code à coller.
Le travail consiste à **recréer ces designs dans le codebase React/Tailwind existant**,
en utilisant les composants, stores et patterns déjà en place.

## Fidélité

**High-fidelity.** Couleurs exactes (tokens déjà dans index.css), typographie Fraunces/Inter/JetBrains Mono déjà chargée, spacing en rem (Tailwind), border-radius explicites. À reproduire au pixel près avec les classes Tailwind du projet.

---

## Ordre d'implémentation recommandé

| Priorité | Pages concernées | Fichiers source (codebase) | Ref design |
|---|---|---|---|
| 🔴 P0 | Dashboard | `src/pages/DashboardPage.tsx` | `designs/Audit BudgetQuest.html` section "Dashboard avant/après" |
| 🔴 P0 | Ajout dépense | `src/pages/AddExpensePage.tsx` | `designs/Audit BudgetQuest.html` section "Saisie avant/après" |
| 🔴 P0 | Stats | `src/pages/StatsPage.tsx` | `designs/Audit BudgetQuest.html` section "Stats avant/après" |
| 🔴 P0 | Quêtes | `src/pages/QuestsPage.tsx` | `designs/Audit BudgetQuest.html` section "Quêtes avant/après" |
| 🟠 P1 | Auth (5 écrans) | `src/pages/AuthPage.tsx` | `designs/Livraison 1 - Auth.html` |
| 🟠 P1 | Onboarding (5 étapes) | `src/pages/OnboardingPage.tsx` | `designs/Livraison 2 - Onboarding.html` |
| 🟠 P1 | Célébrations | nouveaux composants `src/components/gamification/` | `designs/Livraison 3 - Célébrations.html` |
| 🟠 P1 | Profil, Transactions | `src/pages/ProfilePage.tsx`, `TransactionsPage.tsx` | `designs/Livraison 4 - Profil & Transactions.html` |
| 🟣 P2 | Objectifs épargne | `src/pages/SavingsGoalsPage.tsx` | `designs/Livraison 5 - Épargne & États vides.html` |
| 🟣 P2 | Empty states | transverses | `designs/Livraison 5` (3 dernières cartes) |
| 🟣 P2 | Settings, Notifications, mini-leçons, Détail catégorie/transaction, édition budget | à créer (n'existent pas encore) | `designs/Livraison 6 - Compléments P2.html` |

---

## Design tokens (déjà dans `src/index.css` via @theme)

### Couleurs
| Rôle | Token Tailwind | Hex |
|---|---|---|
| Primary | `bg-primary` / `text-primary` | `#110073` |
| Primary container | `bg-primary-container` | `#2000b0` |
| Secondary (violet) | `bg-secondary` | `#831ada` |
| Tertiary fixed (menthe) | `bg-tertiary-fixed` | `#6ffbbe` |
| Tertiary deep | `text-tertiary-deep` | `#00b27b` |
| Amber (alerte budget) | `bg-amber` | `#f59e0b` |
| Amber soft | `bg-amber-soft` | `#fef3c7` |
| Background | `bg-background` | `#f4f3ff` |
| Surface | `bg-surface` | `#ffffff` |
| Surface container | `bg-surface-container` | `#e7eeff` |
| On-surface-variant | `text-on-surface-variant` | `#46464d` |

### Typographie
- **Serif narrative** : `Fraunces` (titres, moments éditoriaux) — italic = voix
- **Sans UI** : `Inter` (corps, boutons, labels)
- **Mono data** : `JetBrains Mono` (chiffres, montants, XP, timestamps)

Classes suggérées (à ajouter si absentes) :
```css
.font-display { font-family: 'Fraunces', serif; letter-spacing: -0.025em; }
.font-mono-num { font-family: 'JetBrains Mono', monospace; font-variant-numeric: tabular-nums; }
```

### Radius
- Cards : `rounded-2xl` (14–18px)
- Hero cards : `rounded-3xl` (18–24px)
- Inputs/chips : `rounded-xl` (10–12px)
- Boutons : `rounded-2xl`

### Shadows
- Cards élevées : `shadow-[0_16px_40px_-16px_rgba(17,0,115,0.22)]`
- CTAs : `shadow-[0_8px_20px_-6px_rgba(131,26,218,0.4)]`

---

## Principes clés à respecter partout

1. **Hiérarchie du dashboard** : le **solde est hero**, le XP est secondaire (panneau compact en haut). Inverser le poids actuel.
2. **Barre catégorie segmentée** remplace les 3 barres individuelles sur le dashboard.
3. **Saisie dépense** : montant d'abord, catégories en RAIL horizontal scrollable (pas une grille 4×2).
4. **Stats** : jamais de donut sans insight. Toujours une card foncée "Conseil du Sage" en dessous.
5. **Empty states** : jamais d'écran vide. Toujours une checklist, un compte à rebours, ou une quête "soft".
6. **Ton** : encourageant, jamais moralisateur. "Ta quête" pas "Tes obligations".
7. **Italique Fraunces** pour les moments narratifs : "ta *quête*", "*trésors*", "*commence ici*".
8. **Supprimer l'image "parrain"** du dashboard — anti-brand.

---

## Fichiers livrés

- `designs/` — Tous les HTML de référence (index, audit, fondations, 6 livraisons)
- `README.md` — Ce document
- `tokens-reference.md` — Listing exhaustif des tokens design
