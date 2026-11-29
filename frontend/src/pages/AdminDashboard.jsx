import { useEffect, useState } from 'react'
import { BarChart3, ClipboardList, FlaskConical, FileCheck2 } from 'lucide-react'
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import api from '../api'
import { Alert, Card, EmptyState, PageHeader, Skeleton, StatCard } from '../components/ui'

export default function AdminDashboard() {
  const [stats, setStats] = useState(null)
  const [questionCount, setQuestionCount] = useState(0)
  const [testCount, setTestCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    const loadStats = async () => {
      setLoading(true)
      setError('')
      try {
        const [applicationsResponse, questionsResponse, testsResponse] = await Promise.all([
          api.get('/applications/stats'),
          api.get('/questions', { params: { limit: 1 } }),
          api.get('/tests', { params: { limit: 1 } }),
        ])
        if (active) {
          setStats(applicationsResponse.data.data)
          setQuestionCount(questionsResponse.data.data.total)
          setTestCount(testsResponse.data.data.total)
        }
      } catch (err) {
        if (active) setError(err.response?.data?.message || 'Could not load dashboard statistics')
      } finally {
        if (active) setLoading(false)
      }
    }
    loadStats()
    return () => { active = false }
  }, [])

  if (loading) return (
    <div className="space-y-6">
      <PageHeader title="Admin Dashboard" description="Placement and preparation overview." />
      <div className="grid gap-4 sm:grid-cols-3">
        {[1, 2, 3].map((item) => <Card key={item} className="p-5"><Skeleton className="h-12 w-full" /></Card>)}
      </div>
      <Card className="p-5"><Skeleton className="h-[260px] w-full" /></Card>
    </div>
  )

  const byStatus = stats?.byStatus || []
  const statusNames = ['Applied', 'Shortlisted', 'Interview', 'Selected', 'Rejected']
  const statusCounts = statusNames.map((name) => ({
    _id: name,
    count: byStatus.find((item) => item._id === name)?.count || 0,
  }))
  const perDrive = stats?.perDrive || []
  const total = statusCounts.reduce((sum, item) => sum + item.count, 0)
  const statusColors = {
    Applied: '#3b82f6',
    Shortlisted: '#d97706',
    Interview: '#9333ea',
    Selected: '#16a34a',
    Rejected: '#dc2626',
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Admin Dashboard" description="Placement and preparation overview." />
      {error && <Alert tone="error" title="Dashboard unavailable">{error}</Alert>}
      {stats && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl transition duration-200 hover:-translate-y-0.5 hover:shadow-md [&>div]:transition [&>div]:hover:shadow-md">
              <StatCard icon={FileCheck2} label="Total applications" value={total} tone="brand" />
            </div>
            <div className="rounded-xl transition duration-200 hover:-translate-y-0.5 hover:shadow-md [&>div]:transition [&>div]:hover:shadow-md">
              <StatCard icon={ClipboardList} label="Questions" value={questionCount} tone="amber" />
            </div>
            <div className="rounded-xl transition duration-200 hover:-translate-y-0.5 hover:shadow-md [&>div]:transition [&>div]:hover:shadow-md">
              <StatCard icon={FlaskConical} label="Tests" value={testCount} tone="green" />
            </div>
          </div>

          <Card className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-semibold text-slate-900">Applications by status</h2>
                <p className="mt-1 text-sm text-slate-500">Current application distribution</p>
              </div>
              <BarChart3 className="h-5 w-5 text-slate-400" />
            </div>
            {total === 0 ? (
              <div className="mt-5 flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-200 p-8 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                  <BarChart3 className="h-6 w-6" />
                </div>
                <p className="mt-3 text-sm font-medium text-slate-900">No application data yet</p>
                <p className="mt-1 text-xs text-slate-500">Applications by status will appear once students begin applying to drives.</p>
              </div>
            ) : (
              <div className="mt-5 h-[260px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={statusCounts} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                    <CartesianGrid stroke="#e2e8f0" vertical={false} />
                    <XAxis dataKey="_id" tick={{ fill: '#64748b', fontSize: 12 }} axisLine={false} tickLine={false} />
                    <YAxis allowDecimals={false} tick={{ fill: '#64748b', fontSize: 12 }} axisLine={false} tickLine={false} />
                    <Tooltip cursor={{ fill: '#f8fafc' }} />
                    <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                      {statusCounts.map((item) => <Cell key={item._id} fill={statusColors[item._id]} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </Card>

          <Card className="overflow-hidden">
            <h2 className="border-b border-slate-200 px-5 py-4 font-semibold text-slate-900">Applications per drive</h2>
            {perDrive.length === 0 ? (
              <div className="p-5">
                <EmptyState
                  icon={ClipboardList}
                  title="No drive applications yet"
                  description="Applications per drive will appear here as students apply."
                />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                    <tr><th className="px-4 py-3">Drive</th><th className="px-4 py-3 text-right">Applications</th></tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {perDrive.map((item) => (
                      <tr key={item._id} className="transition hover:bg-slate-50">
                        <td className="px-4 py-3 text-sm text-slate-700">{item.title || 'Unknown drive'}</td>
                        <td className="px-4 py-3 text-right text-sm font-semibold text-slate-900">{item.count}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </div>
      )}
    </div>
  )
}
