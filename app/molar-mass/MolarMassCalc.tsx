'use client'

import { useState, useRef, useEffect } from 'react'
import Link from 'next/link'
import { useTheme } from '../providers/ThemeProvider'
import { ThemeToggle } from '../components/ThemeToggle'
import {
  parseMolarMass, ParseSuccess,
  MASS_UNITS, AMOUNT_UNITS,
  massToMol, molToMass,
  formatMW, formatConv,
} from './utils'

const COLOR = {
  pill: '#0284c7',
  rowBg: '#f0f9ff', rowBorder: '#bae6fd', labelText: '#0369a1',
  darkRowBg: '#082f49', darkLabelText: '#7dd3fc', darkRowBorder: '#0c4a6e',
}

function AtomLogo({ size = 20 }: { size?: number }) {
  const c = size / 2; const rx = c * 0.88; const ry = c * 0.36
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} fill="none" aria-hidden>
      <circle cx={c} cy={c} r={c * 0.2} fill="currentColor" />
      <ellipse cx={c} cy={c} rx={rx} ry={ry} stroke="currentColor" strokeWidth="1.2" fill="none" opacity="0.5" />
      <ellipse cx={c} cy={c} rx={rx} ry={ry} stroke="currentColor" strokeWidth="1.2" fill="none" opacity="0.75" transform={`rotate(60 ${c} ${c})`} />
      <g style={{ transformOrigin: `${c}px ${c}px`, animation: 'orbit-spin 10s linear infinite' }}>
        <ellipse cx={c} cy={c} rx={rx} ry={ry} stroke="currentColor" strokeWidth="1.2" fill="none" />
      </g>
    </svg>
  )
}

function UnitSelect({ units, value, onChange, isDark }: { units: string[], value: string, onChange: (u: string) => void, isDark: boolean }) {
  const [open, setOpen] = useState(false)
  const [pos, setPos] = useState({ top: 0, left: 0 })
  const btnRef = useRef<HTMLButtonElement>(null)

  const openDropdown = () => {
    if (btnRef.current) {
      const r = btnRef.current.getBoundingClientRect()
      setPos({ top: r.bottom + 4, left: r.left })
    }
    setOpen(true)
  }

  useEffect(() => {
    if (!open) return
    const close = (e: MouseEvent) => {
      if (btnRef.current && !btnRef.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [open])

  const borderColor = isDark ? '#475569' : '#e2e8f0'
  const bg = isDark ? '#1e293b' : '#f8fafc'
  const color = isDark ? '#f1f5f9' : '#374151'
  const hoverBg = isDark ? '#334155' : '#f1f5f9'

  return (
    <>
      <button
        ref={btnRef}
        type="button"
        onClick={open ? () => setOpen(false) : openDropdown}
        className="flex-shrink-0 w-16 px-1.5 py-2 rounded-lg text-xs border flex items-center justify-between gap-0.5 focus:outline-none"
        style={{ borderColor, backgroundColor: bg, color }}
      >
        <span className="font-mono truncate">{value}</span>
        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, opacity: 0.5 }}>
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>
      {open && (
        <div
          className="fixed z-50 rounded-lg border shadow-lg overflow-y-auto"
          style={{ top: pos.top, left: pos.left, width: 88, maxHeight: 200, borderColor, backgroundColor: isDark ? '#1e293b' : '#fff' }}
        >
          {units.map(u => (
            <button
              key={u}
              type="button"
              onMouseDown={() => { onChange(u); setOpen(false) }}
              className="w-full text-left px-3 py-2 text-xs font-mono"
              style={{ color, backgroundColor: u === value ? hoverBg : 'transparent' }}
              onMouseEnter={e => (e.currentTarget.style.backgroundColor = hoverBg)}
              onMouseLeave={e => (e.currentTarget.style.backgroundColor = u === value ? hoverBg : 'transparent')}
            >
              {u}
            </button>
          ))}
        </div>
      )}
    </>
  )
}

function ElementTable({ result, isDark }: { result: ParseSuccess; isDark: boolean }) {
  return (
    <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
      <div className="px-5 pt-4 pb-2">
        <p className="text-xs font-semibold uppercase tracking-widest text-slate-400 dark:text-slate-500">Composition</p>
      </div>
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-slate-100 dark:border-slate-700">
            {['Element', 'Count', 'Atomic mass', 'Mass fraction'].map(h => (
              <th key={h} className="px-4 py-2 text-left text-xs font-semibold text-slate-400 dark:text-slate-500">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {result.elements.map((el) => (
            <tr key={el.symbol} className="border-b border-slate-50 dark:border-slate-700/50 last:border-0">
              <td className="px-4 py-2.5 font-semibold" style={{ color: COLOR.pill }}>{el.symbol}</td>
              <td className="px-4 py-2.5 font-mono text-slate-700 dark:text-slate-200">{el.count}</td>
              <td className="px-4 py-2.5 font-mono text-slate-600 dark:text-slate-300">{el.atomicMass} g/mol</td>
              <td className="px-4 py-2.5">
                <div className="flex items-center gap-2">
                  <div className="flex-1 max-w-20 h-1.5 rounded-full bg-slate-100 dark:bg-slate-700 overflow-hidden">
                    <div className="h-full rounded-full" style={{ width: `${el.contribution * 100}%`, backgroundColor: COLOR.pill, opacity: 0.7 }} />
                  </div>
                  <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums w-12 text-right">
                    {(el.contribution * 100).toFixed(1)}%
                  </span>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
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
      type="button"
      onClick={handleCopy}
      disabled={!value}
      aria-label="Copy value"
      className="flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center transition-colors text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-0 disabled:pointer-events-none"
    >
      {copied ? (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="20 6 9 17 4 12" />
        </svg>
      ) : (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
          <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" />
        </svg>
      )}
    </button>
  )
}

function inputStyle(isDark: boolean) {
  return {
    borderColor: isDark ? '#475569' : '#e2e8f0',
    backgroundColor: isDark ? '#0f172a' : '#f8fafc',
    color: isDark ? '#f1f5f9' : '#1e293b',
  }
}

export default function MolarMassCalc() {
  const { theme } = useTheme()
  const isDark = theme === 'dark'

  const [formula, setFormula] = useState('')
  const [massVal, setMassVal] = useState('')
  const [massUnit, setMassUnit] = useState('g')
  const [amountVal, setAmountVal] = useState('')
  const [amountUnit, setAmountUnit] = useState('mmol')
  const [activeField, setActiveField] = useState<'mass' | 'amount'>('mass')

  const parseResult = parseMolarMass(formula)
  const parsed = 'mw' in parseResult ? parseResult : null
  const mw = parsed?.mw ?? null

  const hasError = 'error' in parseResult && parseResult.error !== ''

  // Computed conversion values
  const computedAmount = (() => {
    if (!mw || activeField !== 'mass') return ''
    const n = parseFloat(massVal)
    if (!massVal || isNaN(n) || n <= 0) return ''
    return formatConv(massToMol(n, massUnit, mw, amountUnit))
  })()

  const computedMass = (() => {
    if (!mw || activeField !== 'amount') return ''
    const n = parseFloat(amountVal)
    if (!amountVal || isNaN(n) || n <= 0) return ''
    return formatConv(molToMass(n, amountUnit, mw, massUnit))
  })()

  const massDisplay  = activeField === 'mass'   ? massVal   : computedMass
  const amountDisplay = activeField === 'amount' ? amountVal : computedAmount
  const massReadOnly  = activeField === 'amount'
  const amountReadOnly = activeField === 'mass'

  const hasMassResult  = massReadOnly  && computedMass !== ''
  const hasAmountResult = amountReadOnly && computedAmount !== ''

  function clearAll() {
    setFormula('')
    setMassVal('')
    setAmountVal('')
    setActiveField('mass')
  }

  const baseInput = 'flex-1 min-w-0 px-3 py-2 rounded-lg font-mono text-sm border focus:outline-none focus:ring-2'

  return (
    <div className="dot-bg min-h-screen">
      <header className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm border-b border-slate-200 dark:border-slate-700 sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 py-4 flex items-center gap-3">
          <Link href="/" className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors flex-shrink-0" aria-label="Back">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 18l-6-6 6-6" /></svg>
          </Link>
          <div className="w-9 h-9 rounded-xl flex items-center justify-center text-white flex-shrink-0 shadow-sm" style={{ background: `linear-gradient(135deg, ${COLOR.pill}cc, ${COLOR.pill})` }}>
            <AtomLogo size={20} />
          </div>
          <div className="flex-1">
            <span className="text-slate-900 dark:text-slate-100 font-semibold text-base leading-none">Molar Mass Calculator</span>
            <p className="text-slate-400 dark:text-slate-500 text-xs mt-0.5">ChemCalc</p>
          </div>
          <ThemeToggle />
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 sm:px-6 py-6 space-y-5">
        <p className="text-slate-400 dark:text-slate-500 text-sm">
          Enter a chemical formula to get its molar mass, then convert between mass and amount.
        </p>

        {/* Formula input */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm p-5">
          <label className="block text-xs font-semibold uppercase tracking-widest text-slate-400 dark:text-slate-500 mb-3">
            Chemical Formula
          </label>
          <div className="relative">
            <input
              type="text"
              value={formula}
              onChange={e => setFormula(e.target.value)}
              placeholder="e.g. NaCl, H2O, Ca(OH)2"
              spellCheck={false}
              autoCorrect="off"
              autoCapitalize="none"
              className="w-full px-4 py-3 pr-10 rounded-xl border font-mono text-base focus:outline-none focus:ring-2 dark:placeholder-slate-600"
              style={{
                ...inputStyle(isDark),
                borderColor: hasError ? '#f87171' : (isDark ? '#475569' : '#e2e8f0'),
              }}
            />
            {formula && (
              <button
                type="button"
                onClick={clearAll}
                aria-label="Clear"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-md flex items-center justify-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            )}
          </div>
          {hasError && (
            <p className="mt-2 text-xs text-red-400 font-mono">{'error' in parseResult ? parseResult.error : ''}</p>
          )}
        </div>

        {/* MW result */}
        {parsed && (
          <>
            <div className="bg-white dark:bg-slate-800 rounded-2xl border shadow-sm p-5" style={{ borderColor: isDark ? COLOR.darkRowBorder : COLOR.rowBorder, backgroundColor: isDark ? COLOR.darkRowBg : COLOR.rowBg }}>
              <p className="text-xs font-semibold uppercase tracking-widest mb-1" style={{ color: isDark ? COLOR.darkLabelText : COLOR.labelText }}>Molar Mass</p>
              <div className="flex items-center gap-1 mb-3">
                <p className="text-3xl font-bold font-mono" style={{ color: COLOR.pill }}>
                  {formatMW(parsed.mw)}
                  <span className="text-base font-normal text-slate-500 dark:text-slate-400 ml-2">g/mol</span>
                </p>
                <CopyButton value={formatMW(parsed.mw)} />
              </div>
              <p className="font-mono text-slate-500 dark:text-slate-400 text-xs break-all">{formula.trim()}</p>
            </div>

            <ElementTable result={parsed} isDark={isDark} />

            {/* g ↔ mol converter */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
              <div className="px-5 pt-4 pb-1">
                <p className="text-xs font-semibold uppercase tracking-widest text-slate-400 dark:text-slate-500">Convert</p>
              </div>

              {/* Mass row */}
              <div
                className="flex items-center gap-3 px-4 sm:px-5 py-3.5 border-b border-slate-100 dark:border-slate-700 transition-colors"
                style={hasMassResult ? { backgroundColor: isDark ? COLOR.darkRowBg : COLOR.rowBg } : undefined}
              >
                <div className="w-20 flex-shrink-0 text-sm font-semibold" style={{ color: hasMassResult ? (isDark ? COLOR.darkLabelText : COLOR.labelText) : isDark ? '#e2e8f0' : '#374151' }}>
                  Mass
                </div>
                <input
                  type="text"
                  inputMode="decimal"
                  value={massDisplay}
                  readOnly={massReadOnly}
                  onFocus={() => setActiveField('mass')}
                  onChange={e => setMassVal(e.target.value.replace(',', '.').replace(/[^0-9.eE+\-]/g, ''))}
                  placeholder=""
                  className={`${baseInput} transition-all`}
                  style={{
                    ...inputStyle(isDark),
                    borderColor: hasMassResult ? (isDark ? COLOR.darkRowBorder : COLOR.rowBorder) : (isDark ? '#475569' : '#e2e8f0'),
                    backgroundColor: isDark ? (hasMassResult ? 'transparent' : '#0f172a') : (hasMassResult ? '#fff' : '#f8fafc'),
                    fontWeight: hasMassResult ? 600 : 400,
                  }}
                />
                <UnitSelect units={MASS_UNITS} value={massUnit} onChange={setMassUnit} isDark={isDark} />
              </div>

              {/* Amount row */}
              <div
                className="flex items-center gap-3 px-4 sm:px-5 py-3.5 transition-colors"
                style={hasAmountResult ? { backgroundColor: isDark ? COLOR.darkRowBg : COLOR.rowBg } : undefined}
              >
                <div className="w-20 flex-shrink-0 text-sm font-semibold" style={{ color: hasAmountResult ? (isDark ? COLOR.darkLabelText : COLOR.labelText) : isDark ? '#e2e8f0' : '#374151' }}>
                  Amount
                </div>
                <input
                  type="text"
                  inputMode="decimal"
                  value={amountDisplay}
                  readOnly={amountReadOnly}
                  onFocus={() => setActiveField('amount')}
                  onChange={e => setAmountVal(e.target.value.replace(',', '.').replace(/[^0-9.eE+\-]/g, ''))}
                  placeholder=""
                  className={`${baseInput} transition-all`}
                  style={{
                    ...inputStyle(isDark),
                    borderColor: hasAmountResult ? (isDark ? COLOR.darkRowBorder : COLOR.rowBorder) : (isDark ? '#475569' : '#e2e8f0'),
                    backgroundColor: isDark ? (hasAmountResult ? 'transparent' : '#0f172a') : (hasAmountResult ? '#fff' : '#f8fafc'),
                    fontWeight: hasAmountResult ? 600 : 400,
                  }}
                />
                <UnitSelect units={AMOUNT_UNITS} value={amountUnit} onChange={setAmountUnit} isDark={isDark} />
              </div>
            </div>

            <p className="text-xs text-slate-400 dark:text-slate-600 text-center font-mono">
              n = m / MW
            </p>
          </>
        )}

        {/* Info card */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm p-5 space-y-4 text-sm text-slate-600 dark:text-slate-300">
          <div>
            <h2 className="font-semibold text-slate-800 dark:text-slate-100 mb-1">What this calculator does</h2>
            <p>Enter a molecular formula to get its molar mass (molecular weight). Then use the converter to switch between mass (g, mg…) and amount of substance (mol, mmol…).</p>
          </div>
          <div>
            <h2 className="font-semibold text-slate-800 dark:text-slate-100 mb-1">Formula syntax</h2>
            <p>Use element symbols with optional subscripts: <span className="font-mono">H2O</span>, <span className="font-mono">NaCl</span>, <span className="font-mono">Ca(OH)2</span>, <span className="font-mono">Fe2(SO4)3</span>. Both round <span className="font-mono">()</span> and square <span className="font-mono">[]</span> brackets are supported.</p>
          </div>
          <div>
            <h2 className="font-semibold text-slate-800 dark:text-slate-100 mb-1">Molar mass vs molecular weight</h2>
            <p>Molar mass is the mass of one mole of a substance (g/mol). It numerically equals the molecular weight in daltons (Da). For example, water (H₂O) has a molar mass of 18.015 g/mol.</p>
          </div>
          <div>
            <h2 className="font-semibold text-slate-800 dark:text-slate-100 mb-1">Largest known protein: Titin</h2>
            <p>Titin (connectin) is the largest known protein, responsible for the passive elasticity of muscle. Its molecular formula — <span className="font-mono">C₁₆₉₇₁₉H₂₇₀₄₆₆N₄₅₆₈₈O₅₂₂₃₈S₉₁₁</span> — gives a molar mass of ~3,816,039 g/mol (≈ 3,816 kDa). A single molecule contains over 538,000 atoms.</p>
          </div>
        </div>
      </main>
    </div>
  )
}
