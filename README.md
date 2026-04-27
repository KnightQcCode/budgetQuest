# BudgetQuest 🎮💰

Application gamifiée d'apprentissage du budget pour les jeunes (16-30 ans).

## Démarrage rapide

```bash
# Installer les dépendances
npm install

# Copier le fichier d'environnement
cp .env.example .env

# Lancer en mode développement
npm run dev
```

L'app fonctionne **sans Supabase** en mode local (localStorage). Pour activer la persistance cloud, configure Supabase ci-dessous.

## Configuration Supabase (optionnel)

1. Crée un projet sur [supabase.com](https://supabase.com)
2. Va dans **SQL Editor** et exécute le fichier `supabase/schema.sql`
3. Copie l'URL et la clé anonyme dans `.env` :

```
VITE_SUPABASE_URL=https://ton-projet.supabase.co
VITE_SUPABASE_ANON_KEY=ta-cle-anonyme
```

4. Active **Email Auth** dans Authentication > Providers

## Stack technique

- **React 19** + TypeScript
- **Vite** (build + dev server)
- **Tailwind CSS v4** (styling)
- **Zustand** (state management)
- **Framer Motion** (animations)
- **Recharts** (graphiques)
- **Supabase** (auth + base de données, optionnel)
- **PWA** (installable sur mobile)

## Structure du projet

```
src/
  components/
    common/          Composants réutilisables (Button, Card, ProgressBar)
    dashboard/       Composants du dashboard (BudgetBar, TransactionForm...)
    gamification/    Composants de gamification (XPPopup, LevelBadge...)
    layout/          Navigation et layout
  pages/             Pages principales (Auth, Onboarding, Dashboard, Stats, Profile)
  stores/            Zustand stores (auth, budget, gamification)
  services/          Supabase client
  types/             Types TypeScript
  utils/             Utilitaires (formatage, dates)
```

## Scripts

```bash
npm run dev       # Serveur de développement
npm run build     # Build de production
npm run preview   # Preview du build
```
