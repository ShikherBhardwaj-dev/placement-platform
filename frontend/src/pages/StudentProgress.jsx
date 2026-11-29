import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  BarChart3,
  CheckCircle2,
  ChevronRight,
  Gauge,
  GraduationCap,
  Sparkles,
  Target,
  TrendingUp,
} from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import api from '../api'
import { Alert, Badge, Button, Card, EmptyState, PageHeader, Skeleton, StatCard } from '../components/ui'
import { PageContainer, StatCardLift } from '../components/extras'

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
    <PageContainer>
      <PageHeader
        title="My Preparation Progress"
        description="Comprehensive analytics of your test attempts and topic accuracy."
      />
      <div className="grid gap-4 sm:grid-cols-2">
        {[1, 2].map((item) => (
          <Card key={item} className="p-6"><Skeleton className="h-16 w-full" /></Card>
        ))}
      </div>
      <Card className="p-6"><Skeleton className="h-80 w-full rounded-xl" /></Card>
    </PageContainer>
  )

  const topics = Array.isArray(progress?.topics) ? progress.topics : []

  return (
    <PageContainer>
      <div className="border-b border-slate-200/80 pb-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Preparation Analytics
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Track your assessment scores, identify strength areas, and target topics needing practice.
          </p>
        </div>
        <Link to="/student/tests">
          <Button size="md" className="shrink-0 font-semibold shadow-xs">
            <GraduationCap className="h-4 w-4" />
            Practice tests
          </Button>
        </Link>
      </div>

      {error && <Alert tone="error" title="Could not load progress">{error}</Alert>}

      {progress?.testsTaken === 0 ? (
        <EmptyState
          icon={BarChart3}
          title="No assessment history yet"
          description="Take your first practice test to unlock your readiness score, accuracy by topic, and personalized performance charts."
          action={
            <Link to="/student/tests">
              <Button>
                <GraduationCap className="h-4 w-4" />
                Browse available tests
              </Button>
            </Link>
          }
        />
      ) : (
        progress && (
          <>
            {/* Top Stat Cards */}
            <div className="grid gap-4 sm:grid-cols-3">
              <StatCardLift>
                <StatCard
                  icon={GraduationCap}
                  label="Total tests completed"
                  value={progress.testsTaken}
                  tone="brand"
                />
              </StatCardLift>
              <StatCardLift>
                <StatCard
                  icon={Gauge}
                  label="Average accuracy rate"
                  value={`${progress.averagePercent}%`}
                  tone="green"
                />
              </StatCardLift>
              <StatCardLift>
                <StatCard
                  icon={Target}
                  label="Topics evaluated"
                  value={topics.length}
                  tone="blue"
                />
              </StatCardLift>
            </div>

            {/* Topic Accuracy Breakdown Chart */}
            <div className="grid gap-6 lg:grid-cols-12 items-start">
              <Card className="p-6 sm:p-8 border border-slate-200/80 bg-white rounded-2xl shadow-xs lg:col-span-8">
                <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-brand-600">
                      <TrendingUp className="h-4 w-4" />
                    </div>
                    <div>
                      <h2 className="text-base font-bold text-slate-900">Topic-Wise Accuracy</h2>
                      <p className="text-xs text-slate-500">Percentage of questions answered correctly per subject</p>
                    </div>
                  </div>
                </div>

                {topics.length === 0 ? (
                  <div className="mt-8 flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 p-8 text-center">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                      <BarChart3 className="h-6 w-6" />
                    </div>
                    <p className="mt-3 text-sm font-semibold text-slate-900">Topic breakdown pending</p>
                    <p className="mt-1 text-xs text-slate-500 max-w-sm">Complete practice tests covering multiple topics to see comparative accuracy.</p>
                  </div>
                ) : (
                  <div className="mt-6 h-80 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={topics}
                        layout="vertical"
                        margin={{ top: 5, right: 25, left: 25, bottom: 5 }}
                      >
                        <CartesianGrid stroke="#f1f5f9" horizontal={false} />
                        <XAxis
                          type="number"
                          domain={[0, 100]}
                          tick={{ fill: '#64748b', fontSize: 11 }}
                          axisLine={false}
                          tickLine={false}
                          unit="%"
                        />
                        <YAxis
                          type="category"
                          dataKey="topic"
                          width={110}
                          tick={{ fill: '#334155', fontSize: 12, fontWeight: 500 }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <Tooltip
                          formatter={(val) => [`${val}%`, 'Accuracy']}
                          contentStyle={{
                            backgroundColor: '#ffffff',
                            borderRadius: '0.75rem',
                            border: '1px solid #e2e8f0',
                            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)',
                          }}
                        />
                        <Bar dataKey="accuracy" radius={[0, 6, 6, 0]}>
                          {topics.map((t, idx) => (
                            <Cell
                              key={`cell-${idx}`}
                              fill={t.accuracy >= 70 ? '#10b981' : t.accuracy >= 40 ? '#6366f1' : '#f59e0b'}
                            />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </Card>

              {/* Insights & Recommendations sidebar */}
              <div className="space-y-4 lg:col-span-4">
                <Card className="p-6 border border-slate-200/80 bg-white rounded-2xl shadow-xs">
                  <h3 className="text-sm font-bold text-slate-900 pb-3 border-b border-slate-100 flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-brand-600" />
                    Preparation Insights
                  </h3>
                  <div className="mt-4 space-y-3">
                    {topics.map((t) => (
                      <div
                        key={t.topic}
                        className="flex items-center justify-between rounded-xl p-3 border border-slate-100 bg-slate-50/60"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-slate-800 truncate">{t.topic}</p>
                          <p className="text-[10px] text-slate-500 mt-0.5">
                            {t.attempts || 1} attempts logged
                          </p>
                        </div>
                        <span
                          className={`text-xs font-bold tabular-nums px-2 py-0.5 rounded-md ${
                            t.accuracy >= 70
                              ? 'bg-emerald-100 text-emerald-800'
                              : t.accuracy >= 40
                              ? 'bg-indigo-100 text-indigo-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {t.accuracy}%
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="mt-5 pt-4 border-t border-slate-100">
                    <Link to="/student/tests" className="block">
                      <Button variant="secondary" size="sm" className="w-full text-xs font-semibold">
                        Continue Practicing
                      </Button>
                    </Link>
                  </div>
                </Card>
              </div>
            </div>
          </>
        )
      )}
    </PageContainer>
  )
}
