import Link from 'next/link'
import { ThemeToggle } from './components/ThemeToggle'

function AtomLogo({ size = 22 }: { size?: number }) {
  const c = size / 2
  const rx = c * 0.88
  const ry = c * 0.36
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} fill="none" aria-hidden>
      <circle cx={c} cy={c} r={c * 0.2} fill="currentColor" />
      <ellipse cx={c} cy={c} rx={rx} ry={ry} stroke="currentColor" strokeWidth="1.3" fill="none" opacity="0.5" />
      <ellipse cx={c} cy={c} rx={rx} ry={ry} stroke="currentColor" strokeWidth="1.3" fill="none" opacity="0.75"
        transform={`rotate(60 ${c} ${c})`} />
      <g style={{ transformOrigin: `${c}px ${c}px`, animation: 'orbit-spin 10s linear infinite' }}>
        <ellipse cx={c} cy={c} rx={rx} ry={ry} stroke="currentColor" strokeWidth="1.3" fill="none" />
      </g>
    </svg>
  )
}

const tools = [
  {
    href: '/molarity',
    title: 'Molarity Calculator',
    description: 'Calculate concentration, mass, or volume from any two known values',
    color: '#7c3aed',
    colorLight: '#ede9fe',
  },
  {
    href: '/molar-mass',
    title: 'Molar Mass Calculator',
    description: 'Enter a formula like Ca(OH)₂ to get MW, then convert g ↔ mol',
    color: '#0284c7',
    colorLight: '#e0f2fe',
  },
  {
    href: '/unit-conversions',
    title: 'Unit Conversions',
    description: 'Convert mass, volume, temperature, length, and pressure',
    color: '#10b981',
    colorLight: '#d1fae5',
  }
]

export default function Home() {
  return (
    <div className="dot-bg min-h-screen">
      <header className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm border-b border-slate-200 dark:border-slate-700 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-4 flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center text-white flex-shrink-0 shadow-sm">
            <AtomLogo size={22} />
          </div>
          <div className="flex-1">
            <span className="text-slate-900 dark:text-slate-100 font-semibold text-lg leading-none tracking-tight">ChemCalc</span>
            <p className="text-slate-400 dark:text-slate-500 text-xs mt-0.5">Chemistry Calculators</p>
          </div>
          <ThemeToggle />
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
        <div className="mb-10">
          <h1 className="text-4xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
            Chemistry,<br />calculated.
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-3 text-base max-w-sm">
            Precise tools for lab work, study, and research.
          </p>
        </div>

        <p className="text-xs font-semibold uppercase tracking-widest text-slate-400 dark:text-slate-500 mb-4">Calculators</p>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {tools.map((tool) => (
            <Link
              key={tool.href}
              href={tool.href}
              className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-5 hover:shadow-lg dark:hover:shadow-slate-900 transition-all group active:scale-95"
            >
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center mb-4 transition-all group-hover:scale-110"
                style={{ backgroundColor: tool.colorLight, color: tool.color }}
              >
                <AtomLogo size={26} />
              </div>
              <h2 className="font-semibold text-slate-900 dark:text-slate-100 mb-1">{tool.title}</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 leading-snug">{tool.description}</p>
              <div
                className="mt-4 text-xs font-medium flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity"
                style={{ color: tool.color }}
              >
                Open <span>→</span>
              </div>
            </Link>
          ))}
        </div>
      </main>
    </div>
  )
}
