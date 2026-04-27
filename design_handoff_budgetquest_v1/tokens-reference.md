# Tokens de référence — BudgetQuest v2

## Palette complète

```css
/* Primary */
--color-primary: #110073;
--color-primary-container: #2000b0;
--color-primary-soft: #3a25c4;

/* Secondary */
--color-secondary: #831ada;
--color-secondary-soft: #a855f7;

/* Tertiary (succès/gains) */
--color-tertiary: #002416;        /* deep green for dark bg */
--color-tertiary-fixed: #6ffbbe;  /* mint — rewards, XP, progress */
--color-tertiary-dim: #4edea3;
--color-tertiary-deep: #00b27b;

/* Amber (alertes budget — NOUVEAU rôle v2) */
--color-amber: #f59e0b;
--color-amber-soft: #fef3c7;

/* Danger */
--color-error: #ba1a1a;

/* Surfaces */
--color-background: #f4f3ff;
--color-surface: #ffffff;
--color-surface-low: #f0f3ff;
--color-surface-container: #e7eeff;

/* Ink */
--color-on-surface: #111c2d;
--color-on-surface-variant: #46464d;
--color-outline: #77767e;
```

## Gradients signatures

- **Hero CTA** : `linear-gradient(135deg, #110073, #831ada)`
- **Hero card dark** : `radial-gradient(circle at 50% 30%, #2000b0 0%, #110073 70%)`
- **Category: alimentation** : `linear-gradient(135deg, #ff7b47, #ff4d8f)`
- **Category: loisirs** : violet variant

## Typographie — échelle

| Usage | Font | Size | Weight | Letter-spacing |
|---|---|---|---|---|
| H1 display | Fraunces | 64–72px | 700 | -0.035em |
| H2 section | Fraunces | 38px | 600 | -0.025em |
| H3 card | Fraunces | 20–24px | 600 | -0.02em |
| Amount hero | Fraunces | 48–52px | 500 | -0.03em |
| Body | Inter | 13–14px | 400 | 0 |
| Button | Inter | 13–14px | 700 | 0 |
| Label mono | JetBrains Mono | 9–11px | 600 | 0.14em |
| Amount compact | JetBrains Mono | 14–18px | 600 | -0.02em |

## Italique (Fraunces)

Usage narratif uniquement : `<em>` pour les moments éditoriaux.
Couleur par défaut : `var(--color-secondary)`.

Exemples : "Bienvenue dans ta *quête*", "Tes *trésors*", "*Commence* ici",
"*Maître* de l'Épargne".
