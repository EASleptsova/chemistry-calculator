// Base units: grams, liters, mol/L (M)

const MASS_FACTORS: Record<string, number> = {
  ng: 1e-9, µg: 1e-6, mg: 1e-3, g: 1, kg: 1e3,
}

const VOLUME_FACTORS: Record<string, number> = {
  nL: 1e-9, µL: 1e-6, mL: 1e-3, L: 1,
}

const CONC_FACTORS: Record<string, number> = {
  fM: 1e-15, pM: 1e-12, nM: 1e-9, µM: 1e-6, mM: 1e-3, M: 1,
}

export const MASS_UNITS  = Object.keys(MASS_FACTORS)
export const VOLUME_UNITS = Object.keys(VOLUME_FACTORS)
export const CONC_UNITS  = Object.keys(CONC_FACTORS)

export function toGrams(v: number, unit: string): number  { return v * MASS_FACTORS[unit] }
export function fromGrams(g: number, unit: string): number { return g / MASS_FACTORS[unit] }

export function toLiters(v: number, unit: string): number  { return v * VOLUME_FACTORS[unit] }
export function fromLiters(l: number, unit: string): number { return l / VOLUME_FACTORS[unit] }

export function toMolar(v: number, unit: string): number  { return v * CONC_FACTORS[unit] }
export function fromMolar(m: number, unit: string): number { return m / CONC_FACTORS[unit] }

// Core formula: C [M] = mass [g] / (MW [g/mol] × volume [L])
export function calcConc(massG: number, mw: number, volL: number): number {
  return massG / (mw * volL)
}
export function calcMass(concM: number, mw: number, volL: number): number {
  return concM * mw * volL
}
export function calcVolume(massG: number, concM: number, mw: number): number {
  return massG / (concM * mw)
}

export function formatResult(value: number): string {
  if (!isFinite(value) || value < 0) return ''
  if (value === 0) return '0'
  const abs = value
  if (abs >= 0.001 && abs < 1e7) return parseFloat(value.toPrecision(6)).toString()
  const [mantissa, exp] = value.toExponential(4).split('e')
  return `${parseFloat(mantissa)}e${exp}`
}
