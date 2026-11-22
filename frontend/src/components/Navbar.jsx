import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }
  const links = user?.role === 'admin'
    ? [
        ['Dashboard', '/admin'],
        ['Companies', '/admin/companies'],
        ['Drives', '/admin/drives'],
        ['Applications', '/admin/applications'],
        ['Questions', '/admin/questions'],
        ['Tests', '/admin/tests'],
      ]
    : [
        ['Dashboard', '/student'],
        ['Drives', '/student/drives'],
        ['My Applications', '/student/applications'],
        ['Tests', '/student/tests'],
        ['Progress', '/student/progress'],
        ['Profile', '/student/profile'],
      ]

  return (
    <nav className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <Link to={user?.role === 'admin' ? '/admin' : '/student'} className="font-semibold text-slate-900">
          Placement Platform
        </Link>
        <div className="flex items-center gap-2 text-sm sm:gap-4">
          <div className="hidden items-center gap-4 md:flex">
            {links.map(([label, to]) => (
              <Link key={to} to={to} className="text-slate-600 hover:text-indigo-600">{label}</Link>
            ))}
          </div>
          {user?.name && (
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-indigo-100 text-sm font-semibold text-indigo-700"
              title={user.name}>
              {user.name.trim().charAt(0).toUpperCase()}
            </span>
          )}
          <button type="button" onClick={handleLogout}
            className="rounded-md border border-slate-300 px-3 py-1.5 text-slate-700 hover:bg-slate-100">
            Logout
          </button>
        </div>
      </div>
    </nav>
  )
}
