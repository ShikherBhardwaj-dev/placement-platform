import { Link } from 'react-router-dom'
import { BriefcaseBusiness, CheckCircle2, ChevronRight, GraduationCap, XCircle } from 'lucide-react'
import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

export function PageContainer({ children, className = '' }) {
  return (
    <div className={`page-enter space-y-6 ${className}`}>
      {children}
    </div>
  )
}

export function HeroBanner({
  name,
  title,
  subtitle = 'Track your placement drives, prepare for upcoming assessments, and manage applications.',
  badge = 'Placement Season 2026',
  actions = [
    { label: 'Browse drives', to: '/student/drives', icon: BriefcaseBusiness, primary: true },
    { label: 'Practice tests', to: '/student/tests', icon: GraduationCap },
  ],
}) {
  const greeting = title || `Welcome back, ${name || 'Student'}`

  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-700 via-indigo-600 to-violet-700 p-6 sm:p-8 text-white shadow-lg shadow-indigo-950/10 border border-indigo-500/20">
      {/* Decorative background shapes */}
      <div
        className="pointer-events-none absolute -right-16 -top-16 h-72 w-72 rounded-full bg-white/10 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-16 right-1/4 h-56 w-56 rounded-full bg-violet-400/20 blur-2xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute left-1/2 top-0 h-40 w-40 rounded-full bg-indigo-300/10 blur-xl"
        aria-hidden="true"
      />

      <div className="relative z-10 max-w-2xl">
        {badge && (
          <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-indigo-100 backdrop-blur-md mb-4 border border-white/20">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
            {badge}
          </div>
        )}
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
          {greeting}
        </h1>
        <p className="mt-2 text-sm sm:text-base text-indigo-100/90 leading-relaxed max-w-xl">
          {subtitle}
        </p>

        {actions && actions.length > 0 && (
          <div className="mt-6 flex flex-wrap items-center gap-3">
            {actions.map(({ label, to, icon: Icon, primary }) => (
              <Link
                key={label}
                to={to}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition duration-150 ${primary
                    ? 'bg-white text-indigo-700 shadow-sm hover:bg-slate-50 hover:shadow active:scale-[0.98]'
                    : 'border border-white/25 bg-white/10 text-white backdrop-blur-md hover:bg-white/20 active:scale-[0.98]'
                  }`}
              >
                {Icon && <Icon className="h-4 w-4" />}
                {label}
                <ChevronRight className="h-3.5 w-3.5 opacity-70" />
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export function StatCardLift({ children, className = '' }) {
  return (
    <div className={`transition duration-180 hover:-translate-y-1 hover:shadow-md [&>div]:transition [&>div]:duration-180 [&>div]:hover:shadow-md [&>div]:hover:border-slate-300 ${className}`}>
      {children}
    </div>
  )
}

const AVATAR_PALETTES = [
  { bg: 'from-indigo-500 to-indigo-600', text: 'text-white' },
  { bg: 'from-emerald-500 to-teal-600', text: 'text-white' },
  { bg: 'from-amber-500 to-orange-600', text: 'text-white' },
  { bg: 'from-rose-500 to-pink-600', text: 'text-white' },
  { bg: 'from-blue-500 to-indigo-600', text: 'text-white' },
  { bg: 'from-purple-500 to-indigo-600', text: 'text-white' },
  { bg: 'from-teal-500 to-emerald-600', text: 'text-white' },
  { bg: 'from-violet-500 to-purple-600', text: 'text-white' },
]

function hashString(str = '') {
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i)
    hash |= 0
  }
  return Math.abs(hash)
}

function getInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '?'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[1][0]).toUpperCase()
}

export function CompanyAvatar({ name, className = 'h-11 w-11' }) {
  const palette = AVATAR_PALETTES[hashString(name) % AVATAR_PALETTES.length]
  const initials = getInitials(name)

  return (
    <div
      className={`flex shrink-0 items-center justify-center rounded-xl font-bold tracking-tight select-none bg-gradient-to-br shadow-xs ${palette.bg} ${palette.text} ${className}`}
      aria-hidden="true"
    >
      {initials}
    </div>
  )
}

export function SkillTags({ skills = [], max = 4 }) {
  if (!Array.isArray(skills) || skills.length === 0) return null
  const visible = skills.slice(0, max)
  const remaining = skills.length - max

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {visible.map((skill) => (
        <span
          key={skill}
          className="inline-flex items-center rounded-lg bg-slate-100/90 dark:bg-slate-700/60 px-2 py-0.5 text-xs font-medium text-slate-700 dark:text-slate-300 border border-slate-200/60 dark:border-slate-600/40"
        >
          {skill}
        </span>
      ))}
      {remaining > 0 && (
        <span className="inline-flex items-center rounded-lg bg-slate-50 dark:bg-slate-800/60 px-1.5 py-0.5 text-xs font-medium text-slate-500 dark:text-slate-400 border border-slate-200/50 dark:border-slate-600/30">
          +{remaining}
        </span>
      )}
    </div>
  )
}

export function MatchChip({ status, eligible, title }) {
  if (status === 'Applied') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 dark:bg-blue-950/40 px-2.5 py-0.5 text-xs font-semibold text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800/50">
        <span className="h-1.5 w-1.5 rounded-full bg-blue-500" />
        Applied
      </span>
    )
  }
  if (eligible === true) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 dark:bg-emerald-950/40 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/50">
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
        Eligible
      </span>
    )
  }
  if (eligible === false) {
    return (
      <span
        title={title}
        className="inline-flex items-center gap-1 rounded-full bg-rose-50 dark:bg-rose-950/40 px-2.5 py-0.5 text-xs font-semibold text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800/50"
      >
        <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
        Not eligible
      </span>
    )
  }
  return null
}

export function EligibilityCheckItem({ valid, label, value }) {
  return (
    <li className="flex items-center justify-between py-2 text-sm">
      <div className="flex items-center gap-2.5">
        {valid === true ? (
          <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
        ) : valid === false ? (
          <XCircle className="h-4 w-4 text-rose-500 shrink-0" />
        ) : (
          <span className="h-2 w-2 rounded-full bg-slate-300 dark:bg-slate-600 ml-1 shrink-0" />
        )}
        <span className="text-slate-600">{label}</span>
      </div>
      <span className="font-medium text-slate-900">{value}</span>
    </li>
  )
}

export function ThemeToggle({ className = "" }) {
  const [dark, setDark] = useState(() =>
    document.documentElement.classList.contains("dark")
  );
  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    try { localStorage.setItem("theme", dark ? "dark" : "light"); } catch { /* ignore */ }
  }, [dark]);

  return (
    <button
      type="button"
      onClick={() => setDark((d) => !d)}
      aria-label="Toggle dark mode"
      title={dark ? "Switch to light mode" : "Switch to dark mode"}
      className={`inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 transition hover:bg-slate-50 dark:hover:bg-slate-700 hover:text-slate-900 dark:hover:text-white ${className}`}
    >
      {dark ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  );
}