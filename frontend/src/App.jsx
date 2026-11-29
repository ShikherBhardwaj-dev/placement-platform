import { Navigate, NavLink, Route, Routes, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import {
  BriefcaseBusiness,
  Building2,
  ChevronRight,
  ClipboardCheck,
  ClipboardList,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  Shield,
  Sparkles,
  X,
} from 'lucide-react'
import Navbar from './components/Navbar'
import ProtectedRoute from './components/ProtectedRoute'
import { useAuth } from './context/AuthContext'
import { ThemeToggle } from './components/extras'
import Login from './pages/Login'
import Register from './pages/Register'
import StudentDashboard from './pages/StudentDashboard'
import AdminDashboard from './pages/AdminDashboard'
import NotFound from './pages/NotFound'
import Profile from './pages/Profile'
import Drives from './pages/Drives'
import DriveDetail from './pages/DriveDetail'
import Applications from './pages/Applications'
import StudentTests from './pages/StudentTests'
import TakeTest from './pages/TakeTest'
import TestResult from './pages/TestResult'
import StudentProgress from './pages/StudentProgress'
import AdminCompanies from './pages/AdminCompanies'
import AdminDrives from './pages/AdminDrives'
import AdminApplications from './pages/AdminApplications'
import AdminQuestions from './pages/AdminQuestions'
import AdminTests from './pages/AdminTests'
import AdminCreateTest from './pages/AdminCreateTest'

function DashboardLayout() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <Routes>
          <Route index element={<StudentDashboard />} />
          <Route path="profile" element={<Profile />} />
          <Route path="drives" element={<Drives />} />
          <Route path="drives/:id" element={<DriveDetail />} />
          <Route path="applications" element={<Applications />} />
          <Route path="tests" element={<StudentTests />} />
          <Route path="tests/:id/take" element={<TakeTest />} />
          <Route path="tests/:id/result" element={<TestResult />} />
          <Route path="progress" element={<StudentProgress />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </div>
  )
}

function AdminLayout() {
  const { logout, user } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  const sections = [
    {
      label: 'Overview',
      items: [
        ['Dashboard', '/admin', LayoutDashboard],
      ],
    },
    {
      label: 'Recruitment',
      items: [
        ['Companies', '/admin/companies', Building2],
        ['Drives', '/admin/drives', BriefcaseBusiness],
        ['Applications', '/admin/applications', ClipboardCheck],
      ],
    },
    {
      label: 'Assessments',
      items: [
        ['Questions', '/admin/questions', ClipboardList],
        ['Tests', '/admin/tests', GraduationCap],
      ],
    },
  ]

  const userInitial = user?.name?.trim()?.charAt(0)?.toUpperCase() || 'A'

  const sidebarContent = (
    <aside data-fixed-dark className="flex h-full w-64 flex-col bg-slate-950 text-slate-200 border-r border-slate-800/80 selection:bg-brand-500/20">
      {/* Brand Header */}
      <div className="flex h-16 items-center gap-3 border-b border-slate-800/80 px-5 bg-slate-950/70">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-brand-600 to-violet-600 text-white shadow-md shadow-brand-600/30">
          <Shield className="h-5 w-5" />
        </div>
        <div className="flex flex-col">
          <div className="flex items-center gap-1.5 leading-none">
            <span className="font-bold tracking-tight text-white">Placement</span>
            <span className="font-semibold text-brand-400">Portal</span>
          </div>
          <span className="text-[10px] text-slate-400 font-medium tracking-wider uppercase mt-0.5">Admin Console</span>
        </div>
      </div>

      {/* Nav Sections */}
      <nav className="flex-1 space-y-6 overflow-y-auto p-4 custom-scrollbar">
        {sections.map((section) => (
          <div key={section.label}>
            <p className="px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              {section.label}
            </p>
            <div className="space-y-1">
              {section.items.map(([label, to, Icon]) => (
                <NavLink
                  key={to}
                  to={to}
                  end={to === '/admin'}
                  onClick={() => setOpen(false)}
                  className={({ isActive }) =>
                    `group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-semibold transition-all duration-150 ${
                      isActive
                        ? 'bg-brand-600 text-white shadow-lg shadow-brand-600/25'
                        : 'text-slate-400 hover:bg-slate-900 hover:text-slate-100'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <Icon className={`h-4 w-4 shrink-0 transition-transform duration-150 ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-slate-200 group-hover:scale-105'}`} />
                      <span className="flex-1 truncate">{label}</span>
                      {isActive && <ChevronRight className="h-3.5 w-3.5 text-brand-200 opacity-80" />}
                    </>
                  )}
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>

      {/* Footer Profile & Logout */}
      <div className="border-t border-slate-800/80 p-3 bg-slate-950/80">
        {/* Theme Toggle */}
        <div className="mb-2 flex items-center justify-between px-1">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">Appearance</span>
          <ThemeToggle className="border-slate-700 bg-slate-900 text-slate-400 hover:bg-slate-800 hover:text-slate-200" />
        </div>
        <div className="mb-2 flex items-center gap-3 rounded-xl bg-slate-900/80 border border-slate-800/80 p-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-tr from-brand-600 to-violet-600 text-xs font-bold text-white shadow-xs">
            {userInitial}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-slate-200">{user?.name || 'Administrator'}</p>
            <div className="flex items-center gap-1 text-[10px] text-emerald-400 font-medium">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span>Admin Online</span>
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-800/80 bg-slate-900/40 px-3 py-2 text-xs font-semibold text-rose-400 transition hover:bg-rose-950/30 hover:border-rose-900/50 hover:text-rose-300 cursor-pointer"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span>Sign out</span>
        </button>
      </div>
    </aside>
  )

  return (
    <div className="min-h-screen lg:flex">
      {/* Desktop Sidebar */}
      <div className="hidden lg:block lg:fixed lg:inset-y-0 lg:left-0 z-40">
        {sidebarContent}
      </div>

      {/* Mobile Drawer */}
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs transition-opacity"
            onClick={() => setOpen(false)}
            aria-hidden="true"
          />
          <div className="relative flex h-full w-64 max-w-xs flex-col shadow-2xl animate-in slide-in-from-left duration-200">
            <button
              type="button"
              className="absolute right-2 top-3 rounded-xl p-2 text-slate-400 hover:text-white"
              onClick={() => setOpen(false)}
              aria-label="Close navigation"
            >
              <X className="h-5 w-5" />
            </button>
            {sidebarContent}
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="min-w-0 flex-1 lg:ml-64 flex flex-col">
        {/* Mobile Header */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200/80 dark:border-slate-700/60 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md px-4 sm:px-6 lg:hidden">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="rounded-xl border border-slate-200 dark:border-slate-700 p-2 text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
              aria-label="Open navigation"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-tr from-brand-600 to-violet-600 text-white shadow-xs">
                <Shield className="h-4 w-4" />
              </div>
              <span className="font-bold text-slate-900 text-sm">Admin Console</span>
            </div>
          </div>
          <ThemeToggle />
        </header>

        <main className="flex-1 mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <Routes>
            <Route index element={<AdminDashboard />} />
            <Route path="companies" element={<AdminCompanies />} />
            <Route path="drives" element={<AdminDrives />} />
            <Route path="applications" element={<AdminApplications />} />
            <Route path="questions" element={<AdminQuestions />} />
            <Route path="tests" element={<AdminTests />} />
            <Route path="tests/create" element={<AdminCreateTest />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
      </div>
    </div>
  )
}

function RootRedirect() {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  if (user.role === 'student') return <Navigate to="/student" replace />
  if (user.role === 'admin') return <Navigate to="/admin" replace />
  return <Navigate to="/login" replace />
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/" element={<RootRedirect />} />
      <Route path="/student/*" element={<ProtectedRoute role="student" />}>
        <Route path="*" element={<DashboardLayout />} />
      </Route>
      <Route path="/admin/*" element={<ProtectedRoute role="admin" />}>
        <Route path="*" element={<AdminLayout />} />
      </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}
