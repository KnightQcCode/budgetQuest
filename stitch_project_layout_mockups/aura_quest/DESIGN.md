# Design System Documentation: The Kinetic Atelier

## 1. Overview & Creative North Star
The visual identity of this design system is guided by a Creative North Star we call **"The Kinetic Atelier."** 

Unlike standard "SaaS-lite" interfaces that rely on rigid grids and boxed-in containers, this system is designed to feel like a high-end digital workshop. It bridges the gap between the high-energy world of gamification (16-22 age bracket) and the sophisticated, editorial clarity required by young professionals (23-30 age bracket). We achieve this through **intentional asymmetry**, **exaggerated typographic scales**, and **tonal layering** that replaces traditional structural lines with depth and light.

The goal is to move away from "cartoonish" tropes. We don't use thick strokes or bouncy animations; instead, we use "glass" surfaces, ambient glows, and precision-engineered micro-interactions that feel expensive and intentional.

---

## 2. Colors & Surface Philosophy

Our palette is a sophisticated mix of deep trust-based tones and vibrant, high-action accents. 

### The Palette
*   **Primary (`#110073`):** Our foundation of trust. Used for high-level branding and deep immersion.
*   **Secondary (`#831ada`):** The "Mystery" hue. Used for quest-states, discovery, and ludic (playful) elements.
*   **Tertiary (`#002416` to `#6ffbbe`):** The "Success" spectrum. Used for financial growth, completion, and XP progression.

### The "No-Line" Rule
**Explicit Instruction:** Do not use 1px solid borders for sectioning or containment. Traditional borders "trap" content and make a UI feel dated and cluttered. 
*   **Boundary Definition:** Define areas through background shifts. Place a `surface-container-low` section against a `surface` background to create a logical break.
*   **The Ghost Border Fallback:** If a border is essential for accessibility, use the `outline-variant` token at **15% opacity**. It should be felt, not seen.

### The Glass & Gradient Rule
To ensure the UI feels "premium," use Glassmorphism for floating elements (modals, floating navs, or hover cards). 
*   **Recipe:** Use a `surface-container-lowest` color with 70-80% opacity and a `20px` backdrop-blur. 
*   **Signature Textures:** Apply a subtle linear gradient (45 degrees) from `primary` to `primary-container` on major CTAs. This creates "visual soul" and prevents the flat, lifeless look of standard buttons.

---

## 3. Typography: The Editorial Edge

We use a dual-font strategy to balance character with utility.

*   **Display & Headlines (Plus Jakarta Sans):** This is our "Character" typeface. It’s modern, clean, but has a geometric personality that feels premium. Use `display-lg` for hero sections with tight tracking (-2%) to create an editorial, magazine-like impact.
*   **Body & Labels (Inter):** Our "Workhorse." Inter provides maximum legibility for data-heavy sections (XP stats, settings, descriptions).

**Hierarchy Principle:** 
Establish dominance through scale. A `display-md` headline should sit confidently above a `body-sm` description. Do not fear white space; "breathing room" is what separates a mature app from a cluttered one.

---

## 4. Elevation & Depth: Tonal Layering

We do not use depth to "lift" objects off the page; we use it to **organize the mind.**

*   **The Layering Principle:** 
    1.  **Level 0 (Base):** `surface` or `background`.
    2.  **Level 1 (Sections):** `surface-container-low`.
    3.  **Level 2 (Cards/Content):** `surface-container-lowest`.
    This "stacking" creates a soft, natural hierarchy that feels architectural rather than digital.

*   **Ambient Shadows:** 
    Shadows must never be black or grey. Use the `on-surface` color at 4% to 8% opacity with a large blur radius (32px to 64px). This mimics natural, ambient light diffusion. 

---

## 5. Components

### Buttons & Interaction
*   **Primary CTA:** Full rounded (`9999px`). Background is a gradient of `primary` to `primary-container`. Text is `on-primary`.
*   **Secondary CTA:** `surface-container-highest` background with `on-surface` text. No border.
*   **Ghost CTA:** No background. `primary` text. Use for low-emphasis actions.

### Gamified Progress (XP Bars)
*   **Track:** Use `surface-container-high`.
*   **Indicator:** Use a gradient of `tertiary-fixed` to `tertiary`. 
*   **Maturity Note:** Keep bars slim (4px to 8px height). Thick, chunky bars look cartoony; thin, glowing lines look like high-end performance telemetry.

### Cards & Containers
*   **Forbid Dividers:** Do not use lines to separate list items. Use 16px to 24px of vertical white space or a subtle shift to `surface-container-low` on hover.
*   **Rounding:** Use `xl` (1.5rem) for main content cards and `md` (0.75rem) for nested elements.

### Inputs
*   **Style:** Minimalist. Use `surface-container-low` as the fill. On focus, transition the background to `surface-container-lowest` and add a "Ghost Border" of `primary` at 20% opacity.

---

## 6. Do’s and Don’ts

### Do:
*   **Use Asymmetry:** Place a "Floating Badge" (`secondary`) slightly overlapping the edge of a card to break the "boxed" feel.
*   **Prioritize Type:** Let the typography scale do the heavy lifting of the hierarchy.
*   **Layer Surfaces:** Use the `surface-container` tiers to create depth without shadows.

### Don't:
*   **Don't use 100% Black:** Even for dark mode preparation, use `on-background` (`#111c2d`). Pure black kills the premium "glass" effect.
*   **Don't use Dividers:** If you feel the need for a line, increase your padding by 8px instead.
*   **Don't use Default Shadows:** If the shadow looks like a "drop shadow," it's too heavy. It should look like a "glow" or "ambience."
*   **Don't go "Full Cartoon":** Avoid bouncy icons or overly thick "friendly" strokes. Keep it sharp, geometric, and precise.