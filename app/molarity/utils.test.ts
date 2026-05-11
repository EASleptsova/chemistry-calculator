import {
  toGrams, fromGrams, toLiters, fromLiters, toMolar, fromMolar,
  calcConc, calcMass, calcVolume, formatResult,
} from './utils'

describe('unit conversions', () => {
  it('1 kg = 1000 g',  () => expect(toGrams(1, 'kg')).toBe(1000))
  it('1 mg = 0.001 g', () => expect(toGrams(1, 'mg')).toBeCloseTo(0.001))
  it('fromGrams round-trips', () => expect(fromGrams(toGrams(5, 'mg'), 'mg')).toBeCloseTo(5))

  it('1 mL = 0.001 L', () => expect(toLiters(1, 'mL')).toBeCloseTo(0.001))
  it('1 µL = 1e-6 L',  () => expect(toLiters(1, 'µL')).toBeCloseTo(1e-6))
  it('fromLiters round-trips', () => expect(fromLiters(toLiters(250, 'mL'), 'mL')).toBeCloseTo(250))

  it('1 mM = 0.001 M', () => expect(toMolar(1, 'mM')).toBeCloseTo(0.001))
  it('1 µM = 1e-6 M',  () => expect(toMolar(1, 'µM')).toBeCloseTo(1e-6))
  it('fromMolar round-trips', () => expect(fromMolar(toMolar(50, 'µM'), 'µM')).toBeCloseTo(50))
})

describe('calcConc', () => {
  // C = mass / (MW × volume)
  // 1 g / (100 g/mol × 0.1 L) = 0.1 M
  it('basic', () => expect(calcConc(1, 100, 0.1)).toBeCloseTo(0.1))
  // 0.001 g / (58.44 g/mol × 0.001 L) ≈ 0.01712 M  (1 mg NaCl in 1 mL)
  it('mg scale', () => expect(calcConc(0.001, 58.44, 0.001)).toBeCloseTo(0.01712, 4))
})

describe('calcMass', () => {
  // mass = C × MW × volume
  it('basic', () => expect(calcMass(0.1, 100, 0.1)).toBeCloseTo(1))
  it('inverse of calcConc', () => {
    const massG = calcMass(0.05, 342.3, 0.5)
    expect(calcConc(massG, 342.3, 0.5)).toBeCloseTo(0.05)
  })
})

describe('calcVolume', () => {
  // volume = mass / (C × MW)
  it('basic', () => expect(calcVolume(1, 0.1, 100)).toBeCloseTo(0.1))
  it('inverse of calcConc', () => {
    const volL = calcVolume(0.5, 0.25, 180.16)
    expect(calcConc(0.5, 180.16, volL)).toBeCloseTo(0.25)
  })
})

describe('formatResult', () => {
  it('zero', () => expect(formatResult(0)).toBe('0'))
  it('normal range', () => expect(formatResult(1.5)).toBe('1.5'))
  it('sci notation strips zeros', () => expect(formatResult(1e-9)).toBe('1e-9'))
  it('negative returns empty', () => expect(formatResult(-1)).toBe(''))
  it('Infinity returns empty', () => expect(formatResult(Infinity)).toBe(''))
})
