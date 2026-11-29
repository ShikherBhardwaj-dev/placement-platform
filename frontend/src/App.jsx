import { Navigate, NavLink, Route, Routes, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { BriefcaseBusiness, Building2, ClipboardCheck, ClipboardList, LayoutDashboard, LogOut, Menu } from 'lucide-react'
import Navbar from './components/Navbar'
import ProtectedRoute from './components/ProtectedRoute'
import { useAuth } from './context/AuthContext'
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
    <div className="min-h-screen">
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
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
        ['Tests', '/admin/tests', ClipboardCheck],
      ],
    },
  ]
  const sidebar = (
    <aside className="flex h-full w-64 flex-col border-r border-slate-800 bg-slate-900 text-slate-100">
      <div className="flex h-16 items-center border-b border-slate-800 px-5">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600 text-white shadow-sm">
          <BriefcaseBusiness className="h-5 w-5" />
        </div>
        <div className="ml-3">
          <p className="font-semibold text-white">Placement Platform</p>
          <p className="text-xs text-slate-400">Admin console</p>
        </div>
      </div>
      <nav className="flex-1 space-y-4 overflow-y-auto p-3">
        {sections.map((section) => (
          <div key={section.label}>
            <p className="px-3 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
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
                    `relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                      isActive
                        ? 'bg-brand-600 text-white shadow-sm'
                        : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      {isActive && (
                        <span
                          className="absolute -left-3 top-1.5 bottom-1.5 w-1 rounded-r-full bg-brand-400"
                          aria-hidden="true"
                        />
                      )}
                      <Icon className="h-5 w-5 shrink-0" />
                      <span>{label}</span>
                    </>
                  )}
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>
      <div className="mt-auto border-t border-slate-800 p-3">
        <div className="mb-2 flex items-center gap-3 rounded-lg px-3 py-2">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-600 text-xs font-semibold text-white">
            {user?.name?.trim()?.charAt(0)?.toUpperCase() || 'A'}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-slate-200">{user?.name || 'Administrator'}</p>
            <p className="text-xs text-slate-400 capitalize">{user?.role || 'Admin'}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-red-400 transition hover:bg-red-500/10 hover:text-red-300"
        >
          <LogOut className="h-5 w-5" /> Logout
        </button>
      </div>
    </aside>
  )
  return (
    <div className="min-h-screen lg:flex">
      <div className="hidden lg:block lg:fixed lg:inset-y-0 lg:left-0">{sidebar}</div>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button type="button" className="absolute inset-0 bg-slate-900/40" onClick={() => setOpen(false)} aria-label="Close navigation" />
          <div className="relative h-full w-64">{sidebar}</div>
        </div>
      )}
      <div className="min-w-0 flex-1 lg:ml-64">
        <header className="sticky top-0 z-30 flex h-16 items-center border-b border-slate-200 bg-white px-4 lg:hidden">
          <button type="button" onClick={() => setOpen(true)} className="rounded-lg p-2 text-slate-600 hover:bg-slate-100" aria-label="Open navigation">
            <Menu className="h-5 w-5" />
          </button>
          <span className="ml-2 font-semibold text-slate-900">Placement Platform</span>
        </header>
        <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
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
