export interface UnitDef {
  label: string
  symbol: string
  factor?: number
}

export function toCelsius(value: number, from: string): number {
  if (from === '°C') return value
  if (from === '°F') return ((value - 32) * 5) / 9
  if (from === 'K') return value - 273.15
  return value
}

export function fromCelsius(celsius: number, to: string): number {
  if (to === '°C') return celsius
  if (to === '°F') return (celsius * 9) / 5 + 32
  if (to === 'K') return celsius + 273.15
  return celsius
}

export function convertValue(
  value: number,
  fromUnit: UnitDef,
  toUnit: UnitDef,
  isLinear: boolean,
): number {
  if (isLinear) return (value * fromUnit.factor!) / toUnit.factor!
  return fromCelsius(toCelsius(value, fromUnit.symbol), toUnit.symbol)
}

export function formatDisplay(value: number): string {
  if (!isFinite(value)) return ''
  const abs = Math.abs(value)
  if (abs === 0) return '0'
  if (abs >= 0.001 && abs < 1e7) return parseFloat(value.toPrecision(7)).toString()
  const [mantissa, exp] = value.toExponential(5).split('e')
  return `${parseFloat(mantissa)}e${exp}`
}
