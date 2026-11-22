import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { BarChart3, GraduationCap, Gauge } from 'lucide-react'
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import api from '../api'
import { Alert, Badge, Card, EmptyState, PageHeader, Skeleton, StatCard } from '../components/ui'

export default function StudentProgress() {
  const [progress, setProgress] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    const loadProgress = async () => {
      setLoading(true)
      setError('')
      try {
        const response = await api.get('/progress/me')
        if (active) setProgress(response.data.data)
      } catch (err) {
        if (active) setError(err.response?.data?.message || 'Could not load progress')
      } finally {
        if (active) setLoading(false)
      }
    }
    loadProgress()
    return () => { active = false }
  }, [])

  if (loading) return (
    <div className="space-y-6">
      <PageHeader title="My Progress" description="Review test performance and topic accuracy." />
      <div className="grid gap-4 sm:grid-cols-2">{[1,2].map((item) => <Card key={item} className="p-5"><Skeleton className="h-12 w-full" /></Card>)}</div>
      <Card className="p-5"><Skeleton className="h-72 w-full" /></Card>
    </div>
  )

  const topics = Array.isArray(progress?.topics) ? progress.topics : []

  return (
    <div className="space-y-6">
      <PageHeader title="My Progress" description="Review test performance and topic accuracy." />
      {error && <Alert tone="error" title="Could not load progress">{error}</Alert>}

      {progress?.testsTaken === 0 ? (
        <EmptyState title="No test progress" description="You have not taken any tests yet."
          action={<Link to="/student/tests" className="inline-flex h-10 items-center rounded-lg bg-brand-600 px-4 text-sm font-medium text-white hover:bg-brand-700">Browse tests</Link>} />
      ) : (
        progress && (
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              <StatCard icon={GraduationCap} label="Tests taken" value={progress.testsTaken} tone="brand" />
              <StatCard icon={Gauge} label="Average percent" value={`${progress.averagePercent}%`} tone="green" />
            </div>

            <div className="grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(260px,.5fr)]">
              <Card className="p-5">
                <div className="flex items-center justify-between">
                  <div><h2 className="font-semibold text-slate-900">Topic accuracy</h2><p className="mt-1 text-sm text-slate-500">Accuracy across attempted topics</p></div>
                  <BarChart3 className="h-5 w-5 text-slate-400" />
                </div>
                {topics.length === 0 ? (
                  <p className="mt-5 text-sm text-slate-500">No topic progress available.</p>
                ) : (
                  <div className="mt-5 h-72">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={topics} layout="vertical" margin={{ top: 0, right: 20, left: 20, bottom: 0 }}>
                        <CartesianGrid stroke="#e2e8f0" horizontal={false} />
                        <XAxis type="number" domain={[0, 100]} tick={{ fill: '#64748b', fontSize: 12 }} axisLine={false} tickLine={false} />
                        <YAxis type="category" dataKey="topic" width={90} tick={{ fill: '#64748b', fontSize: 12 }} axisLine={false} tickLine={false} />
                        <Tooltip />
                        <Bar dataKey="accuracy" fill="#4f46e5" radius={[0, 6, 6, 0]}>
                          {topics.map((topic) => (
                            <Cell key={topic.topic} fill={topic.accuracy < 50 ? '#dc2626' : '#4f46e5'} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </Card>

              <Card className="p-5">
                <h2 className="font-semibold text-slate-900">Focus areas</h2>
                {topics.length === 0 ? (
                  <p className="mt-3 text-sm text-slate-500">No weak topics yet.</p>
                ) : (
                  <ul className="mt-3 divide-y divide-slate-100">
                    {[...topics].sort((a, b) => a.accuracy - b.accuracy).slice(0, 5).map((topic) => (
                      <li key={topic.topic} className="flex items-center justify-between gap-3 py-3">
                        <span className="text-sm text-slate-700">{topic.topic}</span>
                        <Badge tone={topic.accuracy < 50 ? 'red' : 'amber'}>{topic.accuracy}%</Badge>
                      </li>
                    ))}
                  </ul>
                )}
              </Card>
            </div>
          </>
        )
      )}
    </div>
  )
}
