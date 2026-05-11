'use client'

import { useState, useRef, useEffect } from 'react'
import Link from 'next/link'
import { useTheme } from '../providers/ThemeProvider'
import { ThemeToggle } from '../components/ThemeToggle'
import { MASS_UNITS, VOLUME_UNITS, CONC_UNITS, toLiters, fromGrams, toMolar, calcMass, formatResult } from './utils'

const COLOR = { pill: '#7c3aed', rowBg: '#f5f3ff', rowBorder: '#ddd6fe', labelText: '#5b21b6', darkRowBg: '#2e1065', darkLabelText: '#c4b5fd', darkRowBorder: '#4c1d95' }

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

// ── Concentration scale ──────────────────────────────────────────────────────

const LOG_MIN = -9  // 1 nM
const LOG_MAX = 1   // 10 M

function scaleX(m: number, barX: number, barW: number) {
  const t = (Math.log10(Math.max(1e-9, Math.min(10, m))) - LOG_MIN) / (LOG_MAX - LOG_MIN)
  return barX + t * barW
}

const REFS = [
  { m: 1e-8,  label: 'drug targets' },
  { m: 1e-5,  label: 'enzyme substrates' },
  { m: 0.154, label: 'physiological saline' },
]

const TICKS = [
  { m: 1e-9, label: '1 nM' },
  { m: 1e-6, label: '1 µM' },
  { m: 1e-3, label: '1 mM' },
  { m: 1,    label: '1 M' },
  { m: 10,   label: '10 M' },
]

function formatConcM(m: number): string {
  if (m >= 1)       return `${+m.toPrecision(3)} M`
  if (m >= 1e-3)    return `${+(m * 1e3).toPrecision(3)} mM`
  if (m >= 1e-6)    return `${+(m * 1e6).toPrecision(3)} µM`
  if (m >= 1e-9)    return `${+(m * 1e9).toPrecision(3)} nM`
  return `${m.toExponential(2)} M`
}

function ConcentrationScale({ concM, isDark }: { concM: number; isDark: boolean }) {
  const BX = 30, BY = 44, BW = 440, BH = 10
  const tickColor = isDark ? '#475569' : '#94a3b8'
  const tickLabel = isDark ? '#64748b' : '#94a3b8'
  const refColor  = isDark ? '#a78bfa' : '#7c3aed'
  const gradStart = isDark ? '#1e1b4b' : '#ede9fe'
  const markerFill = isDark ? '#1e293b' : '#ffffff'

  const mx = scaleX(concM, BX, BW)
  const inRange = concM >= 1e-9 && concM <= 10

  return (
    <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm p-5">
      <p className="text-xs font-semibold uppercase tracking-widest text-slate-400 dark:text-slate-500 mb-3">Concentration scale</p>
      <svg width="100%" viewBox="0 0 500 90" style={{ display: 'block', overflow: 'visible' }}>
        <defs>
          <linearGradient id="cscale-grad" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0%" stopColor={gradStart} />
            <stop offset="100%" stopColor="#7c3aed" />
          </linearGradient>
          {inRange && (
            <filter id="glow">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
          )}
        </defs>

        {/* Bar */}
        <rect x={BX} y={BY} width={BW} height={BH} rx={5} fill="url(#cscale-grad)" />

        {/* Reference pins above bar */}
        {REFS.map((r) => {
          const rx = scaleX(r.m, BX, BW)
          const anchor = rx < BX + 80 ? 'start' : rx > BX + BW - 80 ? 'end' : 'middle'
          return (
            <g key={r.label}>
              <line x1={rx} y1={BY - 2} x2={rx} y2={BY - 16} stroke={refColor} strokeWidth={1} strokeDasharray="2,2" opacity={0.6} />
              <text x={rx} y={BY - 20} textAnchor={anchor} fontSize={8.5} fill={refColor} opacity={0.9} fontFamily="system-ui,sans-serif">{r.label}</text>
            </g>
          )
        })}

        {/* Tick marks below bar */}
        {TICKS.map((t) => {
          const tx = scaleX(t.m, BX, BW)
          const anchor = tx < BX + 20 ? 'start' : tx > BX + BW - 20 ? 'end' : 'middle'
          return (
            <g key={t.label}>
              <line x1={tx} y1={BY + BH} x2={tx} y2={BY + BH + 5} stroke={tickColor} strokeWidth={1} />
              <text x={tx} y={BY + BH + 16} textAnchor={anchor} fontSize={9} fill={tickLabel} fontFamily="'Geist Mono',monospace">{t.label}</text>
            </g>
          )
        })}

        {/* Current value marker */}
        {inRange && (
          <g filter="url(#glow)">
            <circle cx={mx} cy={BY + BH / 2} r={9} fill={markerFill} stroke="#7c3aed" strokeWidth={2.5} />
            <circle cx={mx} cy={BY + BH / 2} r={3} fill="#7c3aed" />
          </g>
        )}
      </svg>

      {inRange && (
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-mono text-center">
          {formatConcM(concM)}
        </p>
      )}
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────

function inputStyle(isDark: boolean) {
  return {
    borderColor: isDark ? '#475569' : '#e2e8f0',
    backgroundColor: isDark ? '#0f172a' : '#f8fafc',
    color: isDark ? '#f1f5f9' : '#1e293b',
  }
}

function UnitSelect({ units, value, onChange, isDark }: { units: string[], value: string, onChange: (u: string) => void, isDark: boolean }) {
  const [open, setOpen] = useState(false)
  const [pos, setPos] = useState({ top: 0, left: 0, width: 0 })
  const btnRef = useRef<HTMLButtonElement>(null)

  const openDropdown = () => {
    if (btnRef.current) {
      const r = btnRef.current.getBoundingClientRect()
      setPos({ top: r.bottom + 4, left: r.left, width: r.width })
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
        className="flex-shrink-0 w-14 px-1.5 py-2 rounded-lg text-xs border flex items-center justify-between gap-0.5 focus:outline-none"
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
          style={{ top: pos.top, left: pos.left, width: 80, maxHeight: 200, borderColor, backgroundColor: isDark ? '#1e293b' : '#fff' }}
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

export default function MolarityCalc() {
  const { theme } = useTheme()
  const isDark = theme === 'dark'

  const [mw, setMw]       = useState('')
  const [conc, setConc]   = useState('')
  const [concUnit, setConcUnit]     = useState('M')
  const [volume, setVolume]         = useState('')
  const [volumeUnit, setVolumeUnit] = useState('mL')
  const [massUnit, setMassUnit]     = useState('g')

  function computeMass(): string {
    const mwNum   = parseFloat(mw)
    const concNum = parseFloat(conc)
    const volNum  = parseFloat(volume)
    if (!mwNum || mwNum <= 0 || isNaN(concNum) || isNaN(volNum)) return ''
    const concM = toMolar(concNum, concUnit)
    const volL  = toLiters(volNum, volumeUnit)
    const massG = calcMass(concM, mwNum, volL)
    return formatResult(fromGrams(massG, massUnit))
  }

  const massResult = computeMass()
  const hasResult  = massResult !== ''

  const concNum = parseFloat(conc)
  const concM   = !isNaN(concNum) && concNum > 0 ? toMolar(concNum, concUnit) : null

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
            <span className="text-slate-900 dark:text-slate-100 font-semibold text-base leading-none">Molarity Calculator</span>
            <p className="text-slate-400 dark:text-slate-500 text-xs mt-0.5">ChemCalc</p>
          </div>
          <ThemeToggle />
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 sm:px-6 py-6 space-y-5">
        <p className="text-slate-400 dark:text-slate-500 text-sm">
          Enter MW, concentration, and volume to calculate mass.
        </p>

        {/* Molecular Weight */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm p-5">
          <label className="block text-xs font-semibold uppercase tracking-widest text-slate-400 dark:text-slate-500 mb-3">
            Molecular Weight
          </label>
          <div className="flex items-center gap-3">
            <input
              type="text"
              inputMode="decimal"
              value={mw}
              onChange={e => setMw(e.target.value.replace(',', '.').replace(/[^0-9.eE+\-]/g, ''))}
              placeholder="e.g. 58.44"
              className={`flex-1 px-3 py-2.5 rounded-xl border font-mono text-sm focus:outline-none focus:ring-2 dark:placeholder-slate-600`}
              style={inputStyle(isDark)}
            />
            <span className="text-sm font-medium text-slate-500 dark:text-slate-400 flex-shrink-0">g / mol</span>
          </div>
        </div>

        {/* Inputs: Concentration + Volume */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
          {/* Concentration */}
          <div className="flex items-center gap-3 px-4 sm:px-5 py-3.5 border-b border-slate-100 dark:border-slate-700">
            <div className="w-24 flex-shrink-0 text-sm font-semibold text-slate-700 dark:text-slate-200">
              Concentration
            </div>
            <input
              type="text"
              inputMode="decimal"
              value={conc}
              onChange={e => setConc(e.target.value.replace(',', '.').replace(/[^0-9.eE+\-]/g, ''))}
              placeholder=""
              className={`${baseInput}`}
              style={inputStyle(isDark)}
            />
            <UnitSelect units={CONC_UNITS} value={concUnit} onChange={setConcUnit} isDark={isDark} />
          </div>

          {/* Volume */}
          <div className="flex items-center gap-3 px-4 sm:px-5 py-3.5 border-b border-slate-100 dark:border-slate-700">
            <div className="w-24 flex-shrink-0 text-sm font-semibold text-slate-700 dark:text-slate-200">
              Volume
            </div>
            <input
              type="text"
              inputMode="decimal"
              value={volume}
              onChange={e => setVolume(e.target.value.replace(',', '.').replace(/[^0-9.eE+\-]/g, ''))}
              placeholder=""
              className={`${baseInput}`}
              style={inputStyle(isDark)}
            />
            <UnitSelect units={VOLUME_UNITS} value={volumeUnit} onChange={setVolumeUnit} isDark={isDark} />
          </div>

          {/* Mass — output */}
          <div
            className="flex items-center gap-3 px-4 sm:px-5 py-3.5 transition-colors"
            style={hasResult ? { backgroundColor: isDark ? COLOR.darkRowBg : COLOR.rowBg } : undefined}
          >
            <div className="w-24 flex-shrink-0">
              <div className="text-sm font-semibold" style={{ color: hasResult ? (isDark ? COLOR.darkLabelText : COLOR.labelText) : isDark ? '#e2e8f0' : '#374151' }}>
                Mass
              </div>
            </div>
            <input
              type="text"
              value={massResult}
              readOnly
              placeholder=""
              className="flex-1 min-w-0 px-3 py-2 rounded-lg font-mono text-sm border transition-all focus:outline-none"
              style={{
                borderColor: hasResult ? (isDark ? COLOR.darkRowBorder : COLOR.rowBorder) : (isDark ? '#475569' : '#e2e8f0'),
                backgroundColor: isDark ? (hasResult ? 'transparent' : '#0f172a') : (hasResult ? '#fff' : '#f8fafc'),
                color: isDark ? '#f1f5f9' : '#1e293b',
                fontWeight: hasResult ? 600 : 400,
              }}
            />
            <UnitSelect units={MASS_UNITS} value={massUnit} onChange={setMassUnit} isDark={isDark} />
          </div>
        </div>

        <p className="text-xs text-slate-400 dark:text-slate-600 text-center font-mono">
          mass = C × MW × V
        </p>

        {concM !== null && <ConcentrationScale concM={concM} isDark={isDark} />}

        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm p-5 space-y-4 text-sm text-slate-600 dark:text-slate-300">
          <div>
            <h2 className="font-semibold text-slate-800 dark:text-slate-100 mb-1">What this calculator does</h2>
            <p>Given a target concentration and solution volume, it tells you how much solid compound to weigh out. Useful when preparing stock solutions or diluting to a working concentration.</p>
          </div>
          <div>
            <h2 className="font-semibold text-slate-800 dark:text-slate-100 mb-1">Molecular weight (MW)</h2>
            <p>The molar mass of your compound in g/mol. You can find this on the reagent label, datasheet, or by summing atomic weights from the molecular formula. For example, NaCl is 58.44 g/mol.</p>
          </div>
          <div>
            <h2 className="font-semibold text-slate-800 dark:text-slate-100 mb-1">Concentration</h2>
            <p>The desired molarity of your solution. 1 M means 1 mole of solute per litre of solution. For biological work, millimolar (mM) or micromolar (µM) ranges are common.</p>
          </div>
          <div>
            <h2 className="font-semibold text-slate-800 dark:text-slate-100 mb-1">Volume</h2>
            <p>The final volume of solution you want to prepare, not the volume of solvent added. Dissolve the calculated mass in a small amount of solvent, then bring up to the target volume.</p>
          </div>
        </div>
      </main>
    </div>
  )
}
