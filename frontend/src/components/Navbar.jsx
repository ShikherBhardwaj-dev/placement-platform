import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { BarChart3, BriefcaseBusiness, ChevronDown, ClipboardList, LayoutDashboard, LogOut, Menu, User, X } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const handleLogout = () => {
    logout()
    setMenuOpen(false)
    setProfileOpen(false)
    navigate('/login', { replace: true })
  }
  const links = [
    ['Dashboard', '/student', LayoutDashboard],
    ['Drives', '/student/drives', BriefcaseBusiness],
    ['Applications', '/student/applications', ClipboardList],
    ['Tests', '/student/tests', ClipboardList],
    ['Progress', '/student/progress', BarChart3],
  ]

  return (
    <nav className="sticky top-0 z-40 border-b border-slate-200 bg-white">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/student" className="flex items-center gap-2 font-semibold text-slate-900">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600 text-white">
            <BriefcaseBusiness className="h-5 w-5" />
          </span>
          <span>Placement Platform</span>
        </Link>
        <div className="hidden items-center gap-1 md:flex">
          {links.map(([label, to, Icon]) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/student'}
              className={({ isActive }) => `flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium ${isActive ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'}`}
            >
              <Icon className="h-4 w-4" />
              {label}
            </NavLink>
          ))}
        </div>
        <div className="relative hidden md:block">
          {user?.name && (
            <button type="button" onClick={() => setProfileOpen((open) => !open)}
              className="flex items-center gap-2 rounded-lg border border-slate-200 px-2 py-1.5 text-sm text-slate-700 hover:bg-slate-50"
              aria-expanded={profileOpen}>
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-100 text-xs font-semibold text-brand-700">
                {user.name.trim().charAt(0).toUpperCase()}
              </span>
              <span className="max-w-28 truncate">{user.name}</span>
              <ChevronDown className="h-4 w-4" />
            </button>
          )}
          {profileOpen && (
            <div className="absolute right-0 mt-2 w-44 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg">
              <Link to="/student/profile" onClick={() => setProfileOpen(false)}
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-50">
                <User className="h-4 w-4" /> Profile
              </Link>
              <button type="button" onClick={handleLogout}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-red-600 hover:bg-red-50">
                <LogOut className="h-4 w-4" /> Logout
              </button>
            </div>
          )}
        </div>
        <button type="button" onClick={() => setMenuOpen((open) => !open)}
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 md:hidden"
          aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen}>
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>
      {menuOpen && (
        <div className="border-t border-slate-100 bg-white px-4 py-3 md:hidden">
          <div className="mx-auto max-w-6xl space-y-1">
            {links.map(([label, to, Icon]) => (
              <NavLink key={to} to={to} end={to === '/student'} onClick={() => setMenuOpen(false)}
                className={({ isActive }) => `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium ${isActive ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-slate-50'}`}>
                <Icon className="h-4 w-4" /> {label}
              </NavLink>
            ))}
            <Link to="/student/profile" onClick={() => setMenuOpen(false)}
              className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50">
              <User className="h-4 w-4" /> Profile
            </Link>
            <button type="button" onClick={handleLogout}
              className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50">
              <LogOut className="h-4 w-4" /> Logout
            </button>
          </div>
        </div>
      )}
    </nav>
  )
}
