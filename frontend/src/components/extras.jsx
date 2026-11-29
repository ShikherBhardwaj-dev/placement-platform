import { Link } from 'react-router-dom'
import { BriefcaseBusiness, GraduationCap } from 'lucide-react'

export function HeroBanner({
  name,
  title,
  subtitle = 'Track your placement drives, prepare for upcoming assessments, and manage applications.',
  actions = [
    { label: 'Browse drives', to: '/student/drives', icon: BriefcaseBusiness, primary: true },
    { label: 'Practice tests', to: '/student/tests', icon: GraduationCap },
  ],
}) {
  const greeting = title || `Welcome, ${name || 'Student'}`

  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-brand-600 via-indigo-600 to-violet-600 p-6 text-white shadow-sm sm:p-8">
      {/* Decorative blurred circles (pure CSS) */}
      <div
        className="pointer-events-none absolute -right-12 -top-12 h-64 w-64 rounded-full bg-white/10 blur-2xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute bottom-[-40px] right-1/4 h-48 w-48 rounded-full bg-violet-400/20 blur-xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute left-1/3 top-[-20px] h-36 w-36 rounded-full bg-indigo-300/15 blur-lg"
        aria-hidden="true"
      />

      <div className="relative z-10 max-w-2xl">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          {greeting}
        </h1>
        <p className="mt-2 text-sm text-indigo-100 sm:text-base">
          {subtitle}
        </p>

        {actions && actions.length > 0 && (
          <div className="mt-6 flex flex-wrap items-center gap-3">
            {actions.map(({ label, to, icon: Icon, primary }) => (
              <Link
                key={label}
                to={to}
                className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition ${
                  primary
                    ? 'bg-white text-brand-700 shadow-sm hover:bg-slate-50'
                    : 'border border-white/20 bg-white/10 text-white backdrop-blur-xs hover:bg-white/20'
                }`}
              >
                {Icon && <Icon className="h-4 w-4" />}
                {label}
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export function StatCardLift({ children }) {
  return (
    <div className="rounded-xl transition hover:-translate-y-0.5 hover:shadow-md [&>div]:transition [&>div]:hover:shadow-md">
      {children}
    </div>
  )
}

const AVATAR_PALETTES = [
  { bg: 'bg-indigo-100', text: 'text-indigo-700' },
  { bg: 'bg-emerald-100', text: 'text-emerald-700' },
  { bg: 'bg-amber-100', text: 'text-amber-700' },
  { bg: 'bg-rose-100', text: 'text-rose-700' },
  { bg: 'bg-sky-100', text: 'text-sky-700' },
  { bg: 'bg-violet-100', text: 'text-violet-700' },
  { bg: 'bg-teal-100', text: 'text-teal-700' },
  { bg: 'bg-orange-100', text: 'text-orange-700' },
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
      className={`flex shrink-0 items-center justify-center rounded-xl font-semibold select-none ${palette.bg} ${palette.text} ${className}`}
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
          className="inline-flex items-center rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700"
        >
          {skill}
        </span>
      ))}
      {remaining > 0 && (
        <span className="inline-flex items-center rounded-full bg-slate-100 px-1.5 py-0.5 text-xs font-medium text-slate-500">
          +{remaining}
        </span>
      )}
    </div>
  )
}

export function MatchChip({ status, eligible }) {
  if (status === 'Applied') {
    return (
      <span className="inline-flex items-center rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-700 border border-blue-200">
        Applied
      </span>
    )
  }
  if (eligible === true) {
    return (
      <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700 border border-emerald-200">
        Eligible
      </span>
    )
  }
  if (eligible === false) {
    return (
      <span className="inline-flex items-center rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-medium text-rose-700 border border-rose-200">
        Not eligible
      </span>
    )
  }
  return null
}
