import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function StudentDashboard() {
  const { user } = useAuth()
  const cards = [
    ['Drives', 'View placement drives', '/student/drives'],
    ['My Applications', 'Track application statuses', '/student/applications'],
    ['Tests', 'Practice aptitude and DSA', '/student/tests'],
    ['Progress', 'Review your preparation progress', '/student/progress'],
    ['Profile', 'Update your student profile', '/student/profile'],
  ]
  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900">Welcome, {user?.name || 'Student'}</h1>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map(([title, description, to]) => (
          <Link key={title} to={to} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm hover:border-indigo-300">
            <h2 className="font-semibold text-slate-900">{title}</h2>
            <p className="mt-2 text-sm text-slate-600">{description}</p>
          </Link>
        ))}
      </div>
    </div>
  )
}
