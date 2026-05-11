import { parseMolarMass, massToMol, molToMass } from './utils'

describe('parseMolarMass', () => {
  it('returns empty error for empty input', () => {
    expect(parseMolarMass('')).toEqual({ error: '' })
    expect(parseMolarMass('   ')).toEqual({ error: '' })
  })

  it('returns error for invalid formula', () => {
    expect(parseMolarMass('Xy')).toMatchObject({ error: expect.stringContaining('Unknown element') })
    expect(parseMolarMass('123')).toMatchObject({ error: expect.stringMatching(/.+/) })
    expect(parseMolarMass('H2O)')).toMatchObject({ error: expect.stringContaining('bracket') })
    expect(parseMolarMass('(H2O')).toMatchObject({ error: expect.stringContaining('bracket') })
  })

  it('rejects subscripts over 999999', () => {
    expect(parseMolarMass('U1000000')).toMatchObject({ error: expect.stringContaining('too large') })
    expect(parseMolarMass('H2(OH)1000000')).toMatchObject({ error: expect.stringContaining('too large') })
  })

  it('accepts Titin formula', () => {
    const result = parseMolarMass('C169719H270466N45688O52238S911') as { mw: number }
    expect(result.mw).toBeCloseTo(3816039, -2)  // ~3,816,039 g/mol (≈3816 kDa)
  })

  it('parses H2O', () => {
    const result = parseMolarMass('H2O') as { mw: number; elements: { symbol: string; count: number }[] }
    expect(result.mw).toBeCloseTo(18.015, 2)
    expect(result.elements).toHaveLength(2)
    expect(result.elements[0]).toMatchObject({ symbol: 'H', count: 2 })
    expect(result.elements[1]).toMatchObject({ symbol: 'O', count: 1 })
  })

  it('parses NaCl', () => {
    const result = parseMolarMass('NaCl') as { mw: number }
    expect(result.mw).toBeCloseTo(58.44, 1)
  })

  it('parses Ca(OH)2', () => {
    const result = parseMolarMass('Ca(OH)2') as { mw: number; elements: { symbol: string; count: number }[] }
    expect(result.mw).toBeCloseTo(74.093, 2)
    const o = result.elements.find(e => e.symbol === 'O')!
    const h = result.elements.find(e => e.symbol === 'H')!
    expect(o.count).toBe(2)
    expect(h.count).toBe(2)
  })

  it('parses Fe2(SO4)3', () => {
    const result = parseMolarMass('Fe2(SO4)3') as { mw: number; elements: { symbol: string; count: number }[] }
    expect(result.mw).toBeCloseTo(399.879, 1)
    const fe = result.elements.find(e => e.symbol === 'Fe')!
    const s  = result.elements.find(e => e.symbol === 'S')!
    const o  = result.elements.find(e => e.symbol === 'O')!
    expect(fe.count).toBe(2)
    expect(s.count).toBe(3)
    expect(o.count).toBe(12)
  })

  it('parses C6H12O6 (glucose)', () => {
    const result = parseMolarMass('C6H12O6') as { mw: number }
    expect(result.mw).toBeCloseTo(180.156, 1)
  })

  it('parses nested parentheses [Mg(H2O)6]Cl2', () => {
    const result = parseMolarMass('[Mg(H2O)6]Cl2') as { mw: number; elements: { symbol: string; count: number }[] }
    const mg = result.elements.find(e => e.symbol === 'Mg')!
    const h  = result.elements.find(e => e.symbol === 'H')!
    const o  = result.elements.find(e => e.symbol === 'O')!
    const cl = result.elements.find(e => e.symbol === 'Cl')!
    expect(mg.count).toBe(1)
    expect(h.count).toBe(12)
    expect(o.count).toBe(6)
    expect(cl.count).toBe(2)
  })

  it('computes correct contribution fractions', () => {
    const result = parseMolarMass('NaCl') as { elements: { symbol: string; contribution: number }[] }
    const total = result.elements.reduce((s, e) => s + e.contribution, 0)
    expect(total).toBeCloseTo(1, 5)
  })
})

describe('massToMol / molToMass', () => {
  const MW = 58.44  // NaCl

  it('converts 58.44 g → 1 mol', () => {
    expect(massToMol(58.44, 'g', MW, 'mol')).toBeCloseTo(1, 4)
  })

  it('converts 1 mol → 58.44 g', () => {
    expect(molToMass(1, 'mol', MW, 'g')).toBeCloseTo(58.44, 2)
  })

  it('converts 1000 mmol → 58.44 g', () => {
    expect(molToMass(1000, 'mmol', MW, 'g')).toBeCloseTo(58.44, 2)
  })

  it('converts 58440 mg → 1 mol', () => {
    expect(massToMol(58440, 'mg', MW, 'mol')).toBeCloseTo(1, 3)
  })
})
