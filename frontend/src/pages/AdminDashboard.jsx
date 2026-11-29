import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  BarChart3,
  BriefcaseBusiness,
  Building2,
  ChevronRight,
  ClipboardCheck,
  ClipboardList,
  FileCheck2,
  FlaskConical,
  GraduationCap,
  Plus,
  Shield,
  TrendingUp,
  Users,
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
    <PageContainer>
      <PageHeader
        title="Admin Control Center"
        description="Comprehensive placement statistics and assessment bank overview."
      />
      <div className="grid gap-4 sm:grid-cols-3">
        {[1, 2, 3].map((item) => (
          <Card key={item} className="p-6"><Skeleton className="h-16 w-full" /></Card>
        ))}
      </div>
      <Card className="p-6"><Skeleton className="h-72 w-full rounded-xl" /></Card>
    </PageContainer>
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
    Shortlisted: '#f59e0b',
    Interview: '#8b5cf6',
    Selected: '#10b981',
    Rejected: '#f43f5e',
  }

  return (
    <PageContainer>
      {/* Page Header with Quick Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200/80 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              Admin Overview
            </h1>
            <span className="rounded-full bg-slate-900 text-white px-2.5 py-0.5 text-xs font-semibold">
              Live Metrics
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-500">
            Real-time pipeline monitoring, applicant status distributions, and assessment readiness.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link to="/admin/drives">
            <Button size="sm" variant="secondary" className="font-semibold text-xs shadow-2xs">
              <BriefcaseBusiness className="h-3.5 w-3.5" />
              Manage Drives
            </Button>
          </Link>
          <Link to="/admin/tests/create">
            <Button size="sm" className="font-semibold text-xs shadow-xs">
              <Plus className="h-3.5 w-3.5" />
              New Test
            </Button>
          </Link>
        </div>
      </div>

      {error && <Alert tone="error" title="Dashboard Error">{error}</Alert>}

      {stats && (
        <div className="space-y-6">
          {/* 3 Overview StatCards */}
          <div className="grid gap-4 sm:grid-cols-3">
            <StatCardLift>
              <StatCard
                icon={FileCheck2}
                label="Total applications received"
                value={total}
                tone="brand"
              />
            </StatCardLift>
            <StatCardLift>
              <StatCard
                icon={ClipboardList}
                label="Question bank items"
                value={questionCount}
                tone="amber"
              />
            </StatCardLift>
            <StatCardLift>
              <StatCard
                icon={FlaskConical}
                label="Active practice tests"
                value={testCount}
                tone="green"
              />
            </StatCardLift>
          </div>

          {/* Applications by Status Chart */}
          <Card className="p-6 sm:p-8 border border-slate-200/80 bg-white rounded-2xl shadow-xs">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-brand-600">
                  <BarChart3 className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900">Application Funnel by Stage</h2>
                  <p className="text-xs text-slate-500">Distribution across recruitment pipeline statuses</p>
                </div>
              </div>

              <div className="hidden sm:flex items-center gap-3 text-xs text-slate-500 font-medium">
                {statusNames.map((s) => (
                  <span key={s} className="flex items-center gap-1.5">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: statusColors[s] }}
                    />
                    {s}
                  </span>
                ))}
              </div>
            </div>

            {total === 0 ? (
              <div className="mt-8 flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 p-8 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                  <BarChart3 className="h-6 w-6" />
                </div>
                <p className="mt-3 text-sm font-semibold text-slate-900">No application submissions logged</p>
                <p className="mt-1 text-xs text-slate-500 max-w-sm">Status bars will populate automatically once students submit applications to open drives.</p>
              </div>
            ) : (
              <div className="mt-6 h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={statusCounts} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid stroke="#f1f5f9" vertical={false} />
                    <XAxis
                      dataKey="_id"
                      tick={{ fill: '#475569', fontSize: 12, fontWeight: 500 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      allowDecimals={false}
                      tick={{ fill: '#64748b', fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      formatter={(val) => [val, 'Applicants']}
                      contentStyle={{
                        backgroundColor: '#ffffff',
                        borderRadius: '0.75rem',
                        border: '1px solid #e2e8f0',
                        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)',
                      }}
                    />
                    <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                      {statusCounts.map((item) => (
                        <Cell key={item._id} fill={statusColors[item._id]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </Card>

          {/* Applications Per Drive Breakdown Table */}
          <Card className="overflow-hidden border border-slate-200/80 bg-white rounded-2xl shadow-xs">
            <div className="flex items-center justify-between border-b border-slate-200/80 px-6 py-4 bg-slate-50/50">
              <div className="flex items-center gap-2">
                <BriefcaseBusiness className="h-4 w-4 text-slate-500" />
                <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wide">
                  Drive Recruitment Volume
                </h2>
              </div>
              <span className="text-xs font-semibold text-slate-500">
                {perDrive.length} Active Drives
              </span>
            </div>

            {perDrive.length === 0 ? (
              <div className="p-8">
                <EmptyState
                  icon={ClipboardList}
                  title="No drive applications recorded yet"
                  description="When students begin applying to drives, applicant counts per drive will appear here."
                />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50/80 border-b border-slate-200/80 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <tr>
                      <th className="px-6 py-3.5">Placement Drive</th>
                      <th className="px-6 py-3.5 text-right">Applicants</th>
                      <th className="px-6 py-3.5 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {perDrive.map((item) => (
                      <tr key={item._id} className="transition duration-150 hover:bg-slate-50/70 group">
                        <td className="px-6 py-4 font-semibold text-slate-900">
                          {item.title || 'Untitled drive'}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <span className="inline-flex items-center rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700 tabular-nums border border-indigo-200">
                            {item.count} applicants
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <Link
                            to="/admin/applications"
                            className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-700 transition"
                          >
                            <span>View applicants</span>
                            <ChevronRight className="h-3.5 w-3.5" />
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </div>
      )}
    </PageContainer>
  )
}
