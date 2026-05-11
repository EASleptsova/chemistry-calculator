# ChemCalc

A mobile-first chemistry calculator web app built with Next.js 16, React 19, and TypeScript. Designed for lab work, study, and research.

**Live tools:**
- **Molarity Calculator** — solve for concentration, mass, or volume given any two values; supports ng–kg, nL–L, fM–M
- **Molar Mass Calculator** — parse any chemical formula (e.g. `Ca(OH)₂`, `[Fe(CN)6]3-`) to get molecular weight, then convert g ↔ mol across unit scales
- **Unit Converter** — mass, volume, temperature, length, and pressure with 7-significant-figure precision

## Technical highlights

**Formula parser** (`app/molar-mass/utils.ts`) — stack-based recursive descent parser that handles arbitrarily nested parentheses and brackets, full 118-element periodic table with IUPAC 2021 atomic weights, and meaningful error messages for malformed input.

**No-flash dark mode** — theme is stored in a cookie and read server-side in `layout.tsx` before the first render. No hydration mismatch, no flash. Toggled client-side via `ThemeProvider` context.

**Clean separation of logic and UI** — each calculator has a `utils.ts` with pure functions and a `utils.test.ts` with Jest unit tests, fully decoupled from React.

## Stack

| | |
|---|---|
| Framework | Next.js 16.2 (App Router, Turbopack) |
| Language | TypeScript |
| Styling | Tailwind CSS v4 |
| Testing | Jest + ts-jest |
| Runtime | React 19 |

No component library. No database. No ORM.

## Run locally

```bash
npm install
npm run dev
```

```bash
npm test
```

![alt text](<screenshots/Screenshot 2026-05-08 at 16.53.45.png>)
![alt text](<screenshots/Screenshot 2026-05-08 at 16.54.42.png>)
![alt text](<screenshots/Screenshot 2026-05-08 at 16.55.12.png>)
![alt text](<screenshots/Screenshot 2026-05-08 at 16.55.49.png>)
![alt text](<screenshots/Screenshot 2026-05-08 at 16.56.14.png>)
![alt text](<screenshots/Screenshot 2026-05-08 at 16.56.54.png>)
![alt text](<screenshots/Screenshot 2026-05-08 at 16.57.17.png>)
![alt text](<screenshots/Screenshot 2026-05-08 at 16.57.42.png>)
