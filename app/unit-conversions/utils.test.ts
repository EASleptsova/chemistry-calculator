import { toCelsius, fromCelsius, convertValue, formatDisplay } from './utils'

const g  = { label: 'Gram',      symbol: 'g',  factor: 1 }
const kg = { label: 'Kilogram',  symbol: 'kg', factor: 1e3 }
const mg = { label: 'Milligram', symbol: 'mg', factor: 1e-3 }
const lb = { label: 'Pound',     symbol: 'lb', factor: 453.59237 }

describe('toCelsius', () => {
  it('°C is identity', () => expect(toCelsius(100, '°C')).toBe(100))
  it('°F → °C: 32°F = 0°C', () => expect(toCelsius(32, '°F')).toBeCloseTo(0))
  it('°F → °C: 212°F = 100°C', () => expect(toCelsius(212, '°F')).toBeCloseTo(100))
  it('K → °C: 273.15K = 0°C', () => expect(toCelsius(273.15, 'K')).toBeCloseTo(0))
})

describe('fromCelsius', () => {
  it('°C is identity', () => expect(fromCelsius(0, '°C')).toBe(0))
  it('°C → °F: 0°C = 32°F', () => expect(fromCelsius(0, '°F')).toBeCloseTo(32))
  it('°C → K: 0°C = 273.15K', () => expect(fromCelsius(0, 'K')).toBeCloseTo(273.15))
})

describe('convertValue — linear', () => {
  it('1 kg = 1000 g', () => expect(convertValue(1, kg, g, true)).toBeCloseTo(1000))
  it('1 g = 0.001 kg', () => expect(convertValue(1, g, kg, true)).toBeCloseTo(0.001))
  it('1 mg = 1e-6 kg', () => expect(convertValue(1, mg, kg, true)).toBeCloseTo(1e-6))
  it('1 lb ≈ 453.59 g', () => expect(convertValue(1, lb, g, true)).toBeCloseTo(453.59, 1))
  it('same unit = same value', () => expect(convertValue(5, g, g, true)).toBe(5))
})

describe('convertValue — temperature', () => {
  const C = { label: 'Celsius',    symbol: '°C' }
  const F = { label: 'Fahrenheit', symbol: '°F' }
  const K = { label: 'Kelvin',     symbol: 'K' }

  it('100°C = 212°F', () => expect(convertValue(100, C, F, false)).toBeCloseTo(212))
  it('0°C = 273.15K', () => expect(convertValue(0, C, K, false)).toBeCloseTo(273.15))
  it('-40°C = -40°F', () => expect(convertValue(-40, C, F, false)).toBeCloseTo(-40))
})

describe('formatDisplay', () => {
  it('zero', () => expect(formatDisplay(0)).toBe('0'))
  it('integer in range', () => expect(formatDisplay(1000)).toBe('1000'))
  it('small decimal', () => expect(formatDisplay(0.001)).toBe('0.001'))
  it('strips trailing zeros in sci notation', () => expect(formatDisplay(1e-6)).toBe('1e-6'))
  it('preserves significant digits', () => expect(formatDisplay(1.23456789e-6)).toBe('1.23457e-6'))
  it('large number uses sci notation', () => expect(formatDisplay(1e9)).toBe('1e+9'))
  it('non-finite returns empty', () => expect(formatDisplay(Infinity)).toBe(''))
})
