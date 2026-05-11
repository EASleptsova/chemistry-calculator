@AGENTS.md

# ChemCalc — Project Context

## What this app is
A chemistry calculator web app for lab/study use. Mobile-first. Two tools live: Unit Conversions and Molarity Calculator. More calculators planned.

## Stack
- Next.js 16.2.4 (App Router, Turbopack by default) — read `node_modules/next/dist/docs/` before writing code
- React 19, TypeScript
- Tailwind CSS v4 — configured via `app/globals.css` (`@import "tailwindcss"` + `@config "../tailwind.config.js"`)
- Jest + ts-jest for unit tests (`*.test.ts` files alongside utils)
- No component library, no ORM, no database

## Dark mode
- Class-based: `.dark` on `<html>` activates dark styles
- Configured in `tailwind.config.js` as `darkMode: 'selector'`
- Theme stored in a **cookie** (`theme=dark`), read server-side in `layout.tsx` via `cookies()` — no flash on load
- `ThemeProvider` (`app/providers/ThemeProvider.tsx`) holds client state and toggles the cookie + class
- `ThemeToggle` button (`app/components/ThemeToggle.tsx`) is placed in every page header


## Routing & structure
```
app/
  layout.tsx              # reads theme cookie, wraps in ThemeProvider
  icon.svg                # favicon — atom logo on emerald/teal gradient
  page.tsx                # home — grid of calculator tool cards
  globals.css             # Tailwind import + @config + dot-bg + orbit animation
  providers/
    ThemeProvider.tsx     # 'use client' — theme context + cookie toggle
  components/
    ThemeToggle.tsx       # sun/moon button, uses useTheme()
  unit-conversions/
    page.tsx              # thin server wrapper
    UnitConverter.tsx     # 'use client' — all converter logic and UI
    utils.ts              # pure functions: convertValue, formatDisplay
    utils.test.ts         # Jest tests
  molarity/
    page.tsx              # thin server wrapper
    MolarityCalc.tsx      # 'use client' — molarity calculator logic and UI
    utils.ts              # pure functions: toGrams/fromGrams, toLiters, toMolar, calcMass, etc.
    utils.test.ts         # Jest tests
```


## tsconfig
- `"types": ["jest"]` is set so test files get `describe`/`it`/`expect` without import

