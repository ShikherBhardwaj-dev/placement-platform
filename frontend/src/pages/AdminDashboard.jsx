import { useEffect, useState } from 'react'
import api from '../api'
import ErrorMessage from '../components/ErrorMessage'
import Loader from '../components/Loader'

export default function AdminDashboard() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    const loadStats = async () => {
      setLoading(true)
      setError('')
      try {
        const response = await api.get('/applications/stats')
        if (active) setStats(response.data.data)
      } catch (err) {
        if (active) setError(err.response?.data?.message || 'Could not load dashboard statistics')
      } finally {
        if (active) setLoading(false)
      }
    }
    loadStats()
    return () => { active = false }
  }, [])

  if (loading) return <Loader label="Loading dashboard..." />

  const byStatus = stats?.byStatus || []
  const statusNames = ['Applied', 'Shortlisted', 'Interview', 'Selected', 'Rejected']
  const statusCounts = statusNames.map((name) => ({
    _id: name,
    count: byStatus.find((item) => item._id === name)?.count || 0,
  }))
  const perDrive = stats?.perDrive || []
  const total = statusCounts.reduce((sum, item) => sum + item.count, 0)

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900">Admin Dashboard</h1>
      <ErrorMessage message={error} />
      {stats && (
        <div className="mt-6 space-y-6">
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">Total applications</p>
            <p className="mt-1 text-3xl font-bold text-slate-900">{total}</p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="font-semibold text-slate-900">Applications by status</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {statusCounts.map((item) => (
                <div key={item._id} className="rounded-lg border border-slate-200 px-3 py-3">
                  <p className="text-sm text-slate-600">{item._id}</p>
                  <p className="mt-1 text-xl font-semibold text-slate-900">{item.count}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="font-semibold text-slate-900">Applications per drive</h2>
            {perDrive.length === 0 ? (
              <p className="mt-3 text-sm text-slate-600">No drive applications found.</p>
            ) : (
              <ul className="mt-3 divide-y divide-slate-100">
                {perDrive.map((item) => (
                  <li key={item._id} className="flex items-center justify-between py-3 text-sm">
                    <span className="text-slate-700">{item.title || 'Unknown drive'}</span>
                    <span className="font-semibold text-slate-900">{item.count}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
