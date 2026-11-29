import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import {
  BarChart3,
  BriefcaseBusiness,
  ChevronDown,
  ClipboardList,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  Sparkles,
  User,
  X,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { ThemeToggle } from './extras'

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const dropdownRef = useRef(null)

  const handleLogout = () => {
    logout()
    setMenuOpen(false)
    setProfileOpen(false)
    navigate('/login', { replace: true })
  }

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setProfileOpen(false)
      }
    }
    if (profileOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [profileOpen])

  const links = [
    ['Dashboard', '/student', LayoutDashboard],
    ['Drives', '/student/drives', BriefcaseBusiness],
    ['Applications', '/student/applications', ClipboardList],
    ['Tests', '/student/tests', GraduationCap],
    ['Progress', '/student/progress', BarChart3],
  ]

  const initial = user?.name?.trim()?.charAt(0)?.toUpperCase() || 'S'

  return (
    <nav className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/80 dark:border-slate-700/60 dark:bg-slate-900/80 backdrop-blur-md transition-all">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand / Logo */}
        <Link to="/student" className="group flex items-center gap-3 font-semibold text-slate-900 transition">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-brand-600 to-violet-600 text-white shadow-md shadow-brand-500/20 group-hover:scale-105 transition-transform duration-200">
            <BriefcaseBusiness className="h-5 w-5" />
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-1.5 leading-none">
              <span className="font-bold tracking-tight text-slate-900">Placement</span>
              <span className="font-semibold text-brand-600">Portal</span>
            </div>
            <span className="text-[10px] text-slate-600 font-medium tracking-wider uppercase mt-0.5">Student Hub</span>
          </div>
        </Link>

        {/* Desktop Nav Links */}
        <div className="hidden items-center gap-1 md:flex bg-slate-100/70 p-1 rounded-xl border border-slate-200/60">
          {links.map(([label, to, Icon]) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/student'}
              className={({ isActive }) =>
                `flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-all duration-150 ${
                  isActive
                    ? 'bg-white text-brand-700 shadow-xs border border-slate-200/60'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
                }`
              }
            >
              <Icon className="h-3.5 w-3.5" />
              {label}
            </NavLink>
          ))}
        </div>

        {/* Desktop right: ThemeToggle + User Dropdown */}
        <div className="relative hidden md:flex items-center gap-2" ref={dropdownRef}>
          <ThemeToggle />
          {user && (
            <button
              type="button"
              onClick={() => setProfileOpen((open) => !open)}
              className="flex items-center gap-2.5 rounded-xl border border-slate-200/80 bg-white/60 pl-2 pr-3 py-1.5 text-sm font-medium text-slate-700 shadow-xs hover:bg-slate-50 hover:border-slate-300 transition duration-150 cursor-pointer"
              aria-expanded={profileOpen}
            >
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-brand-500 to-indigo-600 text-xs font-bold text-white shadow-xs">
                {initial}
              </div>
              <div className="flex flex-col text-left">
                <span className="max-w-28 truncate text-xs font-semibold text-slate-800 leading-tight">
                  {user.name}
                </span>
                <span className="text-[10px] text-slate-600 font-medium capitalize leading-tight">
                  {user.role || 'Student'}
                </span>
              </div>
              <ChevronDown
                className={`h-3.5 w-3.5 text-slate-400 transition-transform duration-200 ${
                  profileOpen ? 'rotate-180' : ''
                }`}
              />
            </button>
          )}

          {profileOpen && (
            <div className="absolute right-0 mt-2 w-56 rounded-2xl border border-slate-200/90 dark:border-slate-700 bg-white dark:bg-slate-900 p-2 shadow-xl shadow-slate-900/5 animate-in fade-in zoom-in-95 duration-150 z-50">
              <div className="border-b border-slate-100 dark:border-slate-700/60 px-3 py-2.5 mb-1">
                <p className="text-xs font-semibold text-slate-900 truncate">{user?.name}</p>
                <p className="text-[11px] text-slate-600 truncate">{user?.email}</p>
                <div className="mt-1.5 inline-flex items-center gap-1 rounded-md bg-brand-50 px-2 py-0.5 text-[10px] font-semibold text-brand-700">
                  <Sparkles className="h-3 w-3" />
                  Student Account
                </div>
              </div>
              <Link
                to="/student/profile"
                onClick={() => setProfileOpen(false)}
                className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100/80 transition"
              >
                <User className="h-4 w-4 text-slate-400" />
                <span>My Profile</span>
              </Link>
              <div className="my-1 border-t border-slate-100 dark:border-slate-700/60" />
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 transition cursor-pointer"
              >
                <LogOut className="h-4 w-4 text-rose-500" />
                <span>Sign out</span>
              </button>
            </div>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          className="rounded-xl border border-slate-200/80 p-2 text-slate-600 hover:bg-slate-100 md:hidden transition"
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {menuOpen && (
        <div className="border-t border-slate-200/80 dark:border-slate-700/60 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md px-4 py-4 md:hidden shadow-lg animate-in slide-in-from-top-2 duration-150">
          <div className="flex items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-700/60 pb-3 mb-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-indigo-600 text-sm font-bold text-white shadow-xs">
                {initial}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-slate-900">{user?.name}</p>
                <p className="truncate text-xs text-slate-500">{user?.email}</p>
              </div>
            </div>
            <ThemeToggle />
          </div>
          <div className="space-y-1">
            {links.map(([label, to, Icon]) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/student'}
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                    isActive
                      ? 'bg-brand-50 text-brand-700 font-semibold'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`
                }
              >
                <Icon className="h-4 w-4" />
                {label}
              </NavLink>
            ))}
            <Link
              to="/student/profile"
              onClick={() => setMenuOpen(false)}
              className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition"
            >
              <User className="h-4 w-4" />
              Profile
            </Link>
            <div className="pt-2">
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-rose-600 hover:bg-rose-50 transition cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
                Sign out
              </button>
            </div>
          </div>
        </div>
      )}
    </nav>
  )
}
