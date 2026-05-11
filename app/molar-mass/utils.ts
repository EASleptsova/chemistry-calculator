// Standard atomic weights (IUPAC 2021, g/mol)
export const ELEMENTS: Record<string, number> = {
  H: 1.008,   He: 4.003,
  Li: 6.941,  Be: 9.012,  B: 10.81,  C: 12.011, N: 14.007, O: 15.999, F: 18.998, Ne: 20.180,
  Na: 22.990, Mg: 24.305, Al: 26.982, Si: 28.086, P: 30.974, S: 32.060, Cl: 35.450, Ar: 39.948,
  K: 39.098,  Ca: 40.078, Sc: 44.956, Ti: 47.867, V: 50.942, Cr: 51.996, Mn: 54.938, Fe: 55.845,
  Co: 58.933, Ni: 58.693, Cu: 63.546, Zn: 65.38,  Ga: 69.723, Ge: 72.630, As: 74.922, Se: 78.971,
  Br: 79.904, Kr: 83.798, Rb: 85.468, Sr: 87.62,  Y: 88.906,  Zr: 91.224, Nb: 92.906, Mo: 95.950,
  Tc: 97.000, Ru: 101.07, Rh: 102.906, Pd: 106.42, Ag: 107.868, Cd: 112.411, In: 114.818, Sn: 118.710,
  Sb: 121.760, Te: 127.600, I: 126.904, Xe: 131.293,
  Cs: 132.905, Ba: 137.327, La: 138.905, Ce: 140.116, Pr: 140.908, Nd: 144.242,
  Pm: 145.000, Sm: 150.360, Eu: 151.964, Gd: 157.250, Tb: 158.925, Dy: 162.500,
  Ho: 164.930, Er: 167.259, Tm: 168.934, Yb: 173.045, Lu: 174.967,
  Hf: 178.490, Ta: 180.948, W: 183.840, Re: 186.207, Os: 190.230, Ir: 192.217,
  Pt: 195.084, Au: 196.967, Hg: 200.592, Tl: 204.380, Pb: 207.200, Bi: 208.980,
  Po: 209.000, At: 210.000, Rn: 222.000, Fr: 223.000, Ra: 226.000, Ac: 227.000,
  Th: 232.038, Pa: 231.036, U: 238.029,  Np: 237.000, Pu: 244.000, Am: 243.000,
  Cm: 247.000, Bk: 247.000, Cf: 251.000, Es: 252.000, Fm: 257.000, Md: 258.000,
  No: 259.000, Lr: 262.000, Rf: 267.000, Db: 268.000, Sg: 271.000, Bh: 272.000,
  Hs: 270.000, Mt: 278.000, Ds: 281.000, Rg: 282.000, Cn: 285.000, Nh: 286.000,
  Fl: 289.000, Mc: 290.000, Lv: 293.000, Ts: 294.000, Og: 294.000,
}

export interface ParsedElement {
  symbol: string
  count: number
  atomicMass: number
  contribution: number  // mass fraction 0–1
}

export interface ParseSuccess {
  elements: ParsedElement[]
  mw: number
}

export type ParseResult = ParseSuccess | { error: string }

const MAX_SUBSCRIPT = 999999

// Stack-based parser; supports ( ), [ ], and nested groups.
// Returns an error string on failure, or the element count map on success.
function parseGroups(formula: string): Map<string, number> | string {
  const stack: Map<string, number>[] = [new Map()]
  let i = 0

  while (i < formula.length) {
    const ch = formula[i]

    if (ch === '(' || ch === '[') {
      stack.push(new Map())
      i++
    } else if (ch === ')' || ch === ']') {
      i++
      let numStr = ''
      while (i < formula.length && formula[i] >= '0' && formula[i] <= '9') numStr += formula[i++]
      const mult = numStr ? parseInt(numStr, 10) : 1
      if (mult > MAX_SUBSCRIPT) return `Subscript ${mult} is too large (max ${MAX_SUBSCRIPT})`
      const top = stack.pop()
      if (!top || stack.length === 0) return 'Unmatched bracket'
      const cur = stack[stack.length - 1]
      for (const [el, cnt] of top) cur.set(el, (cur.get(el) ?? 0) + cnt * mult)
    } else if (ch >= 'A' && ch <= 'Z') {
      let sym = ch; i++
      while (i < formula.length && formula[i] >= 'a' && formula[i] <= 'z') sym += formula[i++]
      let numStr = ''
      while (i < formula.length && formula[i] >= '0' && formula[i] <= '9') numStr += formula[i++]
      const cnt = numStr ? parseInt(numStr, 10) : 1
      if (cnt > MAX_SUBSCRIPT) return `Subscript ${cnt} is too large (max ${MAX_SUBSCRIPT})`
      if (!(sym in ELEMENTS)) return `Unknown element: ${sym}`
      const cur = stack[stack.length - 1]
      cur.set(sym, (cur.get(sym) ?? 0) + cnt)
    } else {
      return `Unexpected character: ${ch}`
    }
  }

  if (stack.length !== 1) return 'Unmatched opening bracket'
  return stack[0]
}

export function parseMolarMass(formula: string): ParseResult {
  const trimmed = formula.trim()
  if (!trimmed) return { error: '' }

  const counts = parseGroups(trimmed)
  if (typeof counts === 'string') return { error: counts }
  if (counts.size === 0) return { error: 'Invalid formula' }

  let mw = 0
  const elements: ParsedElement[] = []
  for (const [symbol, count] of counts) {
    const atomicMass = ELEMENTS[symbol]
    const mass = atomicMass * count
    mw += mass
    elements.push({ symbol, count, atomicMass, contribution: 0 })
  }
  for (const el of elements) {
    el.contribution = (el.atomicMass * el.count) / mw
  }

  return { elements, mw }
}

// ── g ↔ mol conversion helpers ────────────────────────────────────────────────

const MASS_FACTORS: Record<string, number> = { µg: 1e-6, mg: 1e-3, g: 1, kg: 1e3 }
const AMOUNT_FACTORS: Record<string, number> = { nmol: 1e-9, µmol: 1e-6, mmol: 1e-3, mol: 1 }

export const MASS_UNITS   = Object.keys(MASS_FACTORS)
export const AMOUNT_UNITS = Object.keys(AMOUNT_FACTORS)

export function massToMol(mass: number, massUnit: string, mw: number, amountUnit: string): number {
  return (mass * MASS_FACTORS[massUnit]) / mw / AMOUNT_FACTORS[amountUnit]
}

export function molToMass(amount: number, amountUnit: string, mw: number, massUnit: string): number {
  return (amount * AMOUNT_FACTORS[amountUnit]) * mw / MASS_FACTORS[massUnit]
}

export function formatMW(mw: number): string {
  return parseFloat(mw.toPrecision(6)).toString()
}

export function formatConv(value: number): string {
  if (!isFinite(value) || value <= 0) return ''
  if (value >= 0.001 && value < 1e7) return parseFloat(value.toPrecision(6)).toString()
  const [m, e] = value.toExponential(4).split('e')
  return `${parseFloat(m)}e${e}`
}
