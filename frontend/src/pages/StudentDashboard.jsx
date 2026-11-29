import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  BarChart3,
  BriefcaseBusiness,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  Clock3,
  ExternalLink,
  Gauge,
  GraduationCap,
  Sparkles,
  TrendingUp,
  User,
} from 'lucide-react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import api from '../api'
import { Alert, Badge, Button, Card, EmptyState, Skeleton, StatCard, StatusBadge } from '../components/ui'
import { CompanyAvatar, HeroBanner, PageContainer, StatCardLift } from '../components/extras'
import { useAuth } from '../context/AuthContext'

export default function StudentDashboard() {
  const { user } = useAuth()
  const [applications, setApplications] = useState([])
  const [applicationsLoading, setApplicationsLoading] = useState(true)
  const [applicationsError, setApplicationsError] = useState('')
  const [progress, setProgress] = useState(null)
  const [progressLoading, setProgressLoading] = useState(true)
  const [progressError, setProgressError] = useState('')
  const [drives, setDrives] = useState([])
  const [drivesLoading, setDrivesLoading] = useState(true)
  const [drivesError, setDrivesError] = useState('')

  useEffect(() => {
    let active = true
    const loadApplications = async () => {
      setApplicationsLoading(true)
      setApplicationsError('')
      try {
        const response = await api.get('/applications/me')
        if (active) setApplications(response.data.data || [])
      } catch (err) {
        if (active) setApplicationsError(err.response?.data?.message || 'Could not load applications')
      } finally {
        if (active) setApplicationsLoading(false)
      }
    }
    loadApplications()
    return () => { active = false }
  }, [])

  useEffect(() => {
    let active = true
    const loadProgress = async () => {
      setProgressLoading(true)
      setProgressError('')
      try {
        const response = await api.get('/progress/me')
        if (active) setProgress(response.data.data)
      } catch (err) {
        if (active) setProgressError(err.response?.data?.message || 'Could not load progress')
      } finally {
        if (active) setProgressLoading(false)
      }
    }
    loadProgress()
    return () => { active = false }
  }, [])

  useEffect(() => {
    let active = true
    const loadDrives = async () => {
      setDrivesLoading(true)
      setDrivesError('')
      try {
        const response = await api.get('/drives', { params: { status: 'open' } })
        const items = response.data.data?.items || response.data.data || []
        if (active) {
          setDrives(items
            .filter((drive) => drive.applicationDeadline)
            .sort((a, b) => new Date(a.applicationDeadline) - new Date(b.applicationDeadline))
            .slice(0, 4))
        }
      } catch (err) {
        if (active) setDrivesError(err.response?.data?.message || 'Could not load drives')
      } finally {
        if (active) setDrivesLoading(false)
      }
    }
    loadDrives()
    return () => { active = false }
  }, [])

  const quickActions = [
    ['Browse open drives', 'Explore matching companies & packages', '/student/drives', BriefcaseBusiness],
    ['My applications', 'Track recruitment stages & status', '/student/applications', ClipboardList],
    ['Practice tests', 'Timed DSA & Aptitude assessments', '/student/tests', GraduationCap],
    ['Update profile', 'Sync CGPA, backlogs, and skills', '/student/profile', User],
  ]

  const formatDate = (value) => {
    const date = new Date(value)
    return Number.isNaN(date.getTime())
      ? '-'
      : date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
  }

  const getDaysLeft = (value) => {
    if (!value) return null
    const deadline = new Date(value)
    if (Number.isNaN(deadline.getTime())) return null
    const now = new Date()
    return Math.ceil((new Date(deadline.toDateString()) - new Date(now.toDateString())) / 86400000)
  }

  const recentApps = applications.slice(0, 4)
  const topics = Array.isArray(progress?.topics) ? progress.topics : []

  return (
    <PageContainer>
      {/* 1. Gradient Hero Banner */}
      <HeroBanner
        name={user?.name}
        subtitle="Track upcoming recruitment drives, prepare for online rounds, and monitor your placement progress."
        actions={[
          { label: 'Browse drives', to: '/student/drives', icon: BriefcaseBusiness, primary: true },
          { label: 'Practice tests', to: '/student/tests', icon: GraduationCap },
        ]}
      />

      {/* 2. Row of 4 StatCards with icons */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {applicationsLoading ? (
          <Card className="p-5"><Skeleton className="h-16 w-full" /></Card>
        ) : applicationsError ? (
          <Alert tone="error" title="Applications">{applicationsError}</Alert>
        ) : (
          <StatCardLift>
            <StatCard
              icon={ClipboardList}
              label="Applications"
              value={applications.length}
              tone="brand"
            />
          </StatCardLift>
        )}

        {drivesLoading ? (
          <Card className="p-5"><Skeleton className="h-16 w-full" /></Card>
        ) : drivesError ? (
          <Alert tone="error" title="Drives">{drivesError}</Alert>
        ) : (
          <StatCardLift>
            <StatCard
              icon={BriefcaseBusiness}
              label="Open drives"
              value={drives.length}
              tone="amber"
            />
          </StatCardLift>
        )}

        {progressLoading ? (
          <Card className="p-5"><Skeleton className="h-16 w-full" /></Card>
        ) : progressError ? (
          <Alert tone="error" title="Tests">{progressError}</Alert>
        ) : (
          <StatCardLift>
            <StatCard
              icon={GraduationCap}
              label="Tests taken"
              value={progress?.testsTaken ?? 0}
              tone="green"
            />
          </StatCardLift>
        )}

        {progressLoading ? (
          <Card className="p-5"><Skeleton className="h-16 w-full" /></Card>
        ) : progressError ? (
          <Alert tone="error" title="Average">{progressError}</Alert>
        ) : (
          <StatCardLift>
            <StatCard
              icon={Gauge}
              label="Average score"
              value={`${progress?.averagePercent ?? 0}%`}
              tone="blue"
            />
          </StatCardLift>
        )}
      </div>

      {/* 3. Main Dashboard Content Grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Column: Drives closing soon & Recent Applications */}
        <div className="space-y-6 lg:col-span-8">
          {/* Drives closing soon */}
          <Card className="p-5 sm:p-6 border border-slate-200/80 shadow-xs">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
                  <Clock3 className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-slate-900">Recommended & Upcoming Drives</h2>
                  <p className="text-xs text-slate-500">Active opportunities sorted by application deadline</p>
                </div>
              </div>
              <Link
                to="/student/drives"
                className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-700 transition"
              >
                <span>View all</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {drivesLoading ? (
              <div className="mt-4 space-y-3">
                {[1, 2, 3].map((item) => (
                  <Skeleton key={item} className="h-18 w-full rounded-xl" />
                ))}
              </div>
            ) : drivesError ? (
              <Alert tone="error" className="mt-4" title="Could not load drives">{drivesError}</Alert>
            ) : drives.length === 0 ? (
              <div className="py-6">
                <EmptyState
                  icon={BriefcaseBusiness}
                  title="No active drives right now"
                  description="When companies announce placement rounds, they will appear right here."
                />
              </div>
            ) : (
              <div className="mt-4 divide-y divide-slate-100">
                {drives.map((drive) => {
                  const companyName = drive.companyId?.name || 'Company'
                  const days = getDaysLeft(drive.applicationDeadline)
                  const isClosingSoon = days !== null && days <= 3 && days >= 0
                  const badgeTone = isClosingSoon ? 'red' : days !== null && days <= 7 ? 'amber' : 'slate'
                  const badgeText = days === 0 ? 'Closes today' : days === 1 ? '1 day left' : days !== null && days > 0 ? `${days} days left` : 'Deadline passed'

                  return (
                    <Link
                      key={drive._id}
                      to={`/student/drives/${drive._id}`}
                      className="group flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3.5 px-3 -mx-3 rounded-xl transition hover:bg-slate-50/80"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <CompanyAvatar name={companyName} className="h-11 w-11 shadow-xs" />
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-slate-900 text-sm group-hover:text-brand-600 transition-colors">
                            {drive.title}
                          </p>
                          <div className="flex items-center gap-2 mt-0.5 text-xs text-slate-500">
                            <span className="font-medium text-slate-600 truncate">{companyName}</span>
                            {drive.package && (
                              <>
                                <span className="text-slate-300">•</span>
                                <span className="font-semibold text-slate-700">{drive.package}</span>
                              </>
                            )}
                            {drive.location && (
                              <>
                                <span className="text-slate-300">•</span>
                                <span className="truncate">{drive.location}</span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0 pt-1 sm:pt-0">
                        <div className="text-left sm:text-right">
                          <Badge tone={badgeTone}>{badgeText}</Badge>
                          <p className="mt-1 text-[11px] text-slate-400">
                            Due {formatDate(drive.applicationDeadline)}
                          </p>
                        </div>
                        <div className="hidden sm:flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-400 group-hover:border-brand-200 group-hover:bg-brand-50 group-hover:text-brand-600 transition">
                          <ArrowRight className="h-4 w-4" />
                        </div>
                      </div>
                    </Link>
                  )
                })}
              </div>
            )}
          </Card>

          {/* Recent Applications List */}
          <Card className="p-5 sm:p-6 border border-slate-200/80 shadow-xs">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-brand-600">
                  <ClipboardList className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-slate-900">Recent Applications</h2>
                  <p className="text-xs text-slate-500">Your most recent drive submissions</p>
                </div>
              </div>
              <Link
                to="/student/applications"
                className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-700 transition"
              >
                <span>View all</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {applicationsLoading ? (
              <div className="mt-4 space-y-3">
                {[1, 2, 3].map((item) => (
                  <Skeleton key={item} className="h-14 w-full rounded-xl" />
                ))}
              </div>
            ) : applicationsError ? (
              <Alert tone="error" className="mt-4" title="Could not load applications">{applicationsError}</Alert>
            ) : recentApps.length === 0 ? (
              <div className="py-6">
                <EmptyState
                  icon={ClipboardList}
                  title="No applications submitted yet"
                  description="Apply to open drives to monitor status, test invitations, and interview updates here."
                  action={
                    <Link to="/student/drives">
                      <Button size="sm">
                        <BriefcaseBusiness className="h-4 w-4" />
                        Explore open drives
                      </Button>
                    </Link>
                  }
                />
              </div>
            ) : (
              <div className="mt-4 divide-y divide-slate-100">
                {recentApps.map((app) => (
                  <div
                    key={app._id}
                    className="flex items-center justify-between gap-3 py-3 first:pt-1 last:pb-1"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-900 text-sm truncate">
                        {app.driveId?.title || 'Drive'}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Applied on {formatDate(app.appliedAt)}
                      </p>
                    </div>
                    <div className="shrink-0">
                      <StatusBadge status={app.status || 'Applied'} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        {/* Right Column: Progress Card & Quick Actions */}
        <div className="space-y-6 lg:col-span-4">
          {/* Progress Chart in a card */}
          <Card className="p-5 sm:p-6 border border-slate-200/80 shadow-xs">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                  <TrendingUp className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-slate-900">Preparation Progress</h2>
                  <p className="text-[11px] text-slate-500">Skill readiness overview</p>
                </div>
              </div>
              <Link
                to="/student/progress"
                className="text-xs font-semibold text-brand-600 hover:text-brand-700 transition"
              >
                Details
              </Link>
            </div>

            {progressLoading ? (
              <Skeleton className="mt-4 h-48 w-full rounded-xl" />
            ) : progressError ? (
              <Alert tone="error" className="mt-4" title="Progress">{progressError}</Alert>
            ) : (!progress || progress.testsTaken === 0 || topics.length === 0) ? (
              <div className="mt-4 flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/50 p-6 text-center">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-white shadow-xs text-slate-400 border border-slate-200">
                  <BarChart3 className="h-5 w-5" />
                </div>
                <p className="mt-3 text-xs font-semibold text-slate-800">No test data yet</p>
                <p className="mt-1 text-[11px] text-slate-500 max-w-xs leading-normal">
                  Take a quick practice test to unlock your skill score and topic breakdown.
                </p>
                <Link to="/student/tests" className="mt-4">
                  <Button size="sm" variant="secondary" className="text-xs font-semibold">
                    <GraduationCap className="h-3.5 w-3.5" />
                    Take a test
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                <div className="h-44 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={topics.slice(0, 4)} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                      <CartesianGrid stroke="#f1f5f9" vertical={false} />
                      <XAxis dataKey="topic" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                      <YAxis domain={[0, 100]} tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
                      <Tooltip />
                      <Bar dataKey="accuracy" fill="#4f46e5" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <div className="rounded-xl bg-slate-50 p-3 text-center border border-slate-100">
                  <p className="text-xs text-slate-500">Overall Accuracy Rate</p>
                  <p className="text-lg font-bold text-slate-900 mt-0.5">{progress.averagePercent}%</p>
                </div>
              </div>
            )}
          </Card>

          {/* Quick Actions Card */}
          <Card className="p-5 sm:p-6 border border-slate-200/80 shadow-xs">
            <h2 className="text-sm font-semibold text-slate-900 pb-3 border-b border-slate-100">
              Quick Shortcuts
            </h2>
            <div className="mt-3.5 space-y-2">
              {quickActions.map(([title, desc, to, Icon]) => (
                <Link
                  key={title}
                  to={to}
                  className="group flex items-center gap-3 rounded-xl border border-slate-200/80 bg-white p-3 hover:border-brand-300 hover:bg-brand-50/30 hover:shadow-xs transition duration-150"
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100/80 text-slate-600 group-hover:bg-brand-600 group-hover:text-white transition duration-150">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-slate-900 group-hover:text-brand-700 transition">
                      {title}
                    </p>
                    <p className="truncate text-[11px] text-slate-500">{desc}</p>
                  </div>
                  <ChevronRight className="h-4 w-4 text-slate-400 group-hover:text-brand-600 group-hover:translate-x-0.5 transition" />
                </Link>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </PageContainer>
  )
}
