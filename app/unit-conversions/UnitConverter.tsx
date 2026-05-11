'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useTheme } from '../providers/ThemeProvider'
import { ThemeToggle } from '../components/ThemeToggle'
import { type UnitDef, convertValue, formatDisplay } from './utils'

type CategoryId = 'mass' | 'volume' | 'temperature' | 'length' | 'pressure'

interface CategoryDef {
  id: CategoryId
  label: string
  units: UnitDef[]
  isLinear: boolean
}

const COLORS: Record<CategoryId, {
  pill: string
  rowBg: string; rowBorder: string; labelText: string; ring: string
  darkRowBg: string; darkLabelText: string; darkRowBorder: string
}> = {
  mass:        { pill: '#3b82f6', rowBg: '#eff6ff', rowBorder: '#bfdbfe', labelText: '#1d4ed8', ring: 'rgba(59,130,246,0.3)',  darkRowBg: '#172554', darkLabelText: '#93c5fd', darkRowBorder: '#1e3a8a' },
  volume:      { pill: '#0891b2', rowBg: '#ecfeff', rowBorder: '#a5f3fc', labelText: '#0e7490', ring: 'rgba(8,145,178,0.3)',   darkRowBg: '#083344', darkLabelText: '#67e8f9', darkRowBorder: '#0e7490' },
  temperature: { pill: '#ea580c', rowBg: '#fff7ed', rowBorder: '#fed7aa', labelText: '#9a3412', ring: 'rgba(234,88,12,0.3)',   darkRowBg: '#431407', darkLabelText: '#fdba74', darkRowBorder: '#9a3412' },
  length:      { pill: '#7c3aed', rowBg: '#f5f3ff', rowBorder: '#ddd6fe', labelText: '#5b21b6', ring: 'rgba(124,58,237,0.3)', darkRowBg: '#2e1065', darkLabelText: '#c4b5fd', darkRowBorder: '#4c1d95' },
  pressure:    { pill: '#db2777', rowBg: '#fdf2f8', rowBorder: '#fbcfe8', labelText: '#9d174d', ring: 'rgba(219,39,119,0.3)', darkRowBg: '#500724', darkLabelText: '#f9a8d4', darkRowBorder: '#831843' },
}

const CATEGORIES: CategoryDef[] = [
  {
    id: 'mass', label: 'Mass', isLinear: true,
    units: [
      { label: 'Nanogram',    symbol: 'ng',    factor: 1e-9 },
      { label: 'Microgram',   symbol: 'µg',    factor: 1e-6 },
      { label: 'Milligram',   symbol: 'mg',    factor: 1e-3 },
      { label: 'Gram',        symbol: 'g',     factor: 1 },
      { label: 'Kilogram',    symbol: 'kg',    factor: 1e3 },
      { label: 'Metric ton',  symbol: 't',     factor: 1e6 },
      { label: 'Pound',       symbol: 'lb',    factor: 453.59237 },
      { label: 'Ounce',       symbol: 'oz',    factor: 28.349523 },
    ],
  },
  {
    id: 'volume', label: 'Volume', isLinear: true,
    units: [
      { label: 'Nanoliter',   symbol: 'nL',    factor: 1e-6 },
      { label: 'Microliter',  symbol: 'µL',    factor: 1e-3 },
      { label: 'Milliliter',  symbol: 'mL',    factor: 1 },
      { label: 'Centiliter',  symbol: 'cL',    factor: 10 },
      { label: 'Deciliter',   symbol: 'dL',    factor: 100 },
      { label: 'Liter',       symbol: 'L',     factor: 1e3 },
      { label: 'Cubic meter', symbol: 'm³',    factor: 1e6 },
      { label: 'Fl. oz (US)', symbol: 'fl oz', factor: 29.5735 },
      { label: 'Pint (US)',   symbol: 'pt',    factor: 473.176 },
      { label: 'Gallon (US)', symbol: 'gal',   factor: 3785.41 },
    ],
  },
  {
    id: 'temperature', label: 'Temperature', isLinear: false,
    units: [
      { label: 'Celsius',    symbol: '°C' },
      { label: 'Fahrenheit', symbol: '°F' },
      { label: 'Kelvin',     symbol: 'K' },
    ],
  },
  {
    id: 'length', label: 'Length', isLinear: true,
    units: [
      { label: 'Nanometer',  symbol: 'nm',  factor: 1e-9 },
      { label: 'Micrometer', symbol: 'µm',  factor: 1e-6 },
      { label: 'Millimeter', symbol: 'mm',  factor: 1e-3 },
      { label: 'Centimeter', symbol: 'cm',  factor: 1e-2 },
      { label: 'Meter',      symbol: 'm',   factor: 1 },
      { label: 'Kilometer',  symbol: 'km',  factor: 1e3 },
      { label: 'Inch',       symbol: 'in',  factor: 0.0254 },
      { label: 'Foot',       symbol: 'ft',  factor: 0.3048 },
      { label: 'Yard',       symbol: 'yd',  factor: 0.9144 },
    ],
  },
  {
    id: 'pressure', label: 'Pressure', isLinear: true,
    units: [
      { label: 'Pascal',      symbol: 'Pa',   factor: 1 },
      { label: 'Kilopascal',  symbol: 'kPa',  factor: 1e3 },
      { label: 'Megapascal',  symbol: 'MPa',  factor: 1e6 },
      { label: 'Bar',         symbol: 'bar',  factor: 1e5 },
      { label: 'Atmosphere',  symbol: 'atm',  factor: 101325 },
      { label: 'mmHg / Torr', symbol: 'mmHg', factor: 133.322 },
      { label: 'PSI',         symbol: 'psi',  factor: 6894.76 },
    ],
  },
]


function AtomLogo({ size = 20 }: { size?: number }) {
  const c = size / 2
  const rx = c * 0.88
  const ry = c * 0.36
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} fill="none" aria-hidden>
      <circle cx={c} cy={c} r={c * 0.2} fill="currentColor" />
      <ellipse cx={c} cy={c} rx={rx} ry={ry} stroke="currentColor" strokeWidth="1.2" fill="none" opacity="0.5" />
      <ellipse cx={c} cy={c} rx={rx} ry={ry} stroke="currentColor" strokeWidth="1.2" fill="none" opacity="0.75"
        transform={`rotate(60 ${c} ${c})`} />
      <g style={{ transformOrigin: `${c}px ${c}px`, animation: 'orbit-spin 10s linear infinite' }}>
        <ellipse cx={c} cy={c} rx={rx} ry={ry} stroke="currentColor" strokeWidth="1.2" fill="none" />
      </g>
    </svg>
  )
}

function CopyButton({ value }: { value: string }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = () => {
    if (!value) return
    navigator.clipboard.writeText(value)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  return (
    <button
      onClick={handleCopy}
      disabled={!value}
      aria-label="Copy value"
      className="flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center transition-colors text-slate-300 dark:text-slate-600 hover:text-slate-500 dark:hover:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-0 disabled:pointer-events-none"
    >
      {copied ? (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="20 6 9 17 4 12" />
        </svg>
      ) : (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="9" y="9" width="13" height="13" rx="2" />
          <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
        </svg>
      )}
    </button>
  )
}

export default function UnitConverter() {
  const { theme } = useTheme()
  const isDark = theme === 'dark'

  const [activeCategory, setActiveCategory] = useState<CategoryId>('mass')
  const [sourceSymbol, setSourceSymbol] = useState<string>('g')
  const [sourceValue, setSourceValue] = useState<string>('')

  const category = CATEGORIES.find((c) => c.id === activeCategory)!
  const color = COLORS[activeCategory]

  const handleCategoryChange = (id: CategoryId) => {
    const cat = CATEGORIES.find((c) => c.id === id)!
    setActiveCategory(id)
    setSourceSymbol(cat.units[0].symbol)
    setSourceValue('')
  }

  const getFieldValue = (unit: UnitDef): string => {
    if (unit.symbol === sourceSymbol) return sourceValue
    const num = parseFloat(sourceValue)
    if (sourceValue === '' || isNaN(num)) return ''
    const fromUnit = category.units.find((u) => u.symbol === sourceSymbol)!
    return formatDisplay(convertValue(num, fromUnit, unit, category.isLinear))
  }

  const hasValue = sourceValue !== '' && !isNaN(parseFloat(sourceValue))

  return (
    <div className="dot-bg min-h-screen">
      <header className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm border-b border-slate-200 dark:border-slate-700 sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 py-4 flex items-center gap-3">
          <Link
            href="/"
            className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors flex-shrink-0"
            aria-label="Back to calculators"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </Link>
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center text-white flex-shrink-0 shadow-sm transition-all duration-300"
            style={{ background: `linear-gradient(135deg, ${color.pill}cc, ${color.pill})` }}
          >
            <AtomLogo size={20} />
          </div>
          <div className="flex-1">
            <span className="text-slate-900 dark:text-slate-100 font-semibold text-base leading-none">Unit Conversions</span>
            <p className="text-slate-400 dark:text-slate-500 text-xs mt-0.5">ChemCalc</p>
          </div>
          <ThemeToggle />
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 sm:px-6 py-6 space-y-5">
        <div className="flex items-center justify-between">
          <p className="text-slate-400 dark:text-slate-500 text-sm">Type in any field to convert</p>
          {hasValue && (
            <button
              onClick={() => setSourceValue('')}
              className="text-sm text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
            >
              Clear
            </button>
          )}
        </div>

        {/* Category tabs */}
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => {
            const isActive = activeCategory === cat.id
            const c = COLORS[cat.id]
            return (
              <button
                key={cat.id}
                onClick={() => handleCategoryChange(cat.id)}
                className="px-4 py-2 rounded-full text-sm font-medium transition-all border"
                style={
                  isActive
                    ? { backgroundColor: c.pill, color: '#fff', borderColor: c.pill }
                    : isDark
                      ? { backgroundColor: 'transparent', color: '#94a3b8', borderColor: '#334155' }
                      : { backgroundColor: '#fff', color: '#475569', borderColor: '#e2e8f0' }
                }
              >
                {cat.label}
              </button>
            )
          })}
        </div>

        {/* All unit fields */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
          {category.units.map((unit, i) => {
            const isSource = unit.symbol === sourceSymbol
            const displayValue = getFieldValue(unit)
            const isLast = i === category.units.length - 1
            const highlight = isSource && hasValue

            const rowBg = highlight ? (isDark ? color.darkRowBg : color.rowBg) : undefined
            const labelColor = highlight ? (isDark ? color.darkLabelText : color.labelText) : undefined
            const inputBorderColor = highlight ? (isDark ? color.darkRowBorder : color.rowBorder) : undefined

            return (
              <div
                key={unit.symbol}
                className={['flex items-center gap-3 px-4 sm:px-5 py-3.5 transition-colors', !isLast ? 'border-b border-slate-100 dark:border-slate-700' : ''].join(' ')}
                style={rowBg ? { backgroundColor: rowBg } : undefined}
              >
                <div className="w-24 flex-shrink-0">
                  <div
                    className="text-sm font-semibold transition-colors"
                    style={{ color: labelColor ?? (isDark ? '#e2e8f0' : '#374151') }}
                  >
                    {unit.symbol}
                  </div>
                  <div className="text-xs text-slate-400 dark:text-slate-500 mt-0.5 leading-tight">{unit.label}</div>
                </div>

                <input
                  type="text"
                  inputMode="decimal"
                  value={displayValue}
                  onChange={(e) => {
                    const val = e.target.value.replace(',', '.').replace(/[^0-9.eE+\-]/g, '')
                    setSourceSymbol(unit.symbol)
                    setSourceValue(val)
                  }}
                  onFocus={() => {
                    if (unit.symbol !== sourceSymbol && displayValue !== '') {
                      setSourceSymbol(unit.symbol)
                      setSourceValue(displayValue)
                    }
                  }}
                  placeholder=""
                  className="flex-1 min-w-0 px-3 py-2 rounded-lg font-mono text-sm border transition-all focus:outline-none focus:ring-2 dark:placeholder-slate-600"
                  style={{
                    borderColor: inputBorderColor ?? (isDark ? '#475569' : '#e2e8f0'),
                    backgroundColor: isDark ? (highlight ? 'transparent' : '#0f172a') : (highlight ? '#fff' : '#f8fafc'),
                    color: isDark ? '#f1f5f9' : '#1e293b',
                    fontWeight: highlight ? 600 : 400,
                  }}
                />

                <CopyButton value={displayValue} />
              </div>
            )
          })}
        </div>

        <CategoryInfo id={activeCategory} />
      </main>
    </div>
  )
}

const CATEGORY_INFO: Record<CategoryId, { sections: { title: string; body: string }[] }> = {
  mass: {
    sections: [
      { title: 'SI base unit', body: 'The kilogram (kg) is the SI base unit of mass. Most lab balances read in grams (g) or milligrams (mg). For very small quantities, micrograms (µg) and nanograms (ng) are common in analytical and biological work.' },
      { title: 'Lab context', body: 'When preparing solutions, reagent amounts are typically specified in milligrams or grams. Always note whether a protocol refers to mass or moles — they are not interchangeable without the molecular weight.' },
      { title: 'Imperial units', body: 'Pounds (lb) and ounces (oz) appear in bulk chemical purchasing and some older protocols. 1 lb = 453.59 g, 1 oz = 28.35 g.' },
    ],
  },
  volume: {
    sections: [
      { title: 'SI unit', body: 'The litre (L) is the practical SI unit for volume. In the lab, millilitres (mL) are used for most liquid transfers; microlitres (µL) are standard for PCR, ELISA, and other small-scale assays.' },
      { title: 'Measuring accurately', body: 'Use volumetric glassware (flasks, pipettes) for precision. Graduated cylinders are less accurate. Micropipettes cover 0.1 µL to 1000 µL depending on model. Always calibrate before critical work.' },
      { title: 'Note on fl oz and gallons', body: 'US fluid ounces and gallons appear on reagent packaging from North American suppliers. 1 gallon = 3785.41 mL, 1 fl oz = 29.57 mL. UK imperial volumes differ — always check which system a supplier uses.' },
    ],
  },
  temperature: {
    sections: [
      { title: 'Three scales', body: 'Celsius (°C) is used in most scientific and lab contexts. Fahrenheit (°F) appears in some US protocols and equipment manuals. Kelvin (K) is the SI base unit and is used in thermodynamic calculations — it starts at absolute zero (0 K = −273.15 °C).' },
      { title: 'Key reference points', body: 'Water freezes at 0 °C (32 °F, 273.15 K) and boils at 100 °C (212 °F, 373.15 K) at standard pressure. Body temperature is ~37 °C. Common lab incubators run at 37 °C; cold rooms at 4 °C; freezers at −20 °C or −80 °C.' },
      { title: 'Conversion formulas', body: '°F = (°C × 9/5) + 32 · °C = (°F − 32) × 5/9 · K = °C + 273.15' },
    ],
  },
  length: {
    sections: [
      { title: 'SI unit', body: 'The metre (m) is the SI base unit. In chemistry and biology, nanometres (nm) describe molecular bonds and wavelengths of light. Micrometres (µm) describe cell sizes. Millimetres and centimetres are used for lab equipment dimensions.' },
      { title: 'Molecular scale', body: 'A typical covalent bond is 0.1–0.3 nm. A small molecule is 0.5–2 nm. A protein is 2–10 nm. A bacterial cell is ~1–10 µm. Knowing the scale helps when reading microscopy or crystallography data.' },
      { title: 'Imperial units', body: 'Inches and feet appear in equipment specs from US manufacturers. 1 inch = 25.4 mm exactly. Tubing, column sizes, and gel dimensions are sometimes given in inches in catalogue listings.' },
    ],
  },
  pressure: {
    sections: [
      { title: 'SI unit', body: 'The pascal (Pa) is the SI unit of pressure (1 Pa = 1 N/m²). Kilopascals (kPa) and megapascals (MPa) are more practical at lab scale. Standard atmospheric pressure is 101.325 kPa = 1 atm.' },
      { title: 'Lab and clinical use', body: 'Chromatography systems (HPLC) report column pressure in bar or MPa. Gas cylinders use bar or PSI. Blood pressure and vacuum systems often use mmHg (also called Torr). 1 mmHg ≈ 133 Pa.' },
      { title: 'Atmosphere vs bar', body: '1 atm = 101,325 Pa; 1 bar = 100,000 Pa. They are close but not equal. Gas solubility and autoclave protocols often specify atm; many European instruments use bar.' },
    ],
  },
}

function CategoryInfo({ id }: { id: CategoryId }) {
  const info = CATEGORY_INFO[id]
  return (
    <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm p-5 space-y-4 text-sm text-slate-600 dark:text-slate-300">
      {info.sections.map(s => (
        <div key={s.title}>
          <h2 className="font-semibold text-slate-800 dark:text-slate-100 mb-1">{s.title}</h2>
          <p>{s.body}</p>
        </div>
      ))}
    </div>
  )
}
