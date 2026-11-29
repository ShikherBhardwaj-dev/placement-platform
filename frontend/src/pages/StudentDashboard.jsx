import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, BriefcaseBusiness, ClipboardList, Clock3, Gauge, GraduationCap, User } from 'lucide-react'
import api from '../api'
import { Alert, Badge, Card, EmptyState, Skeleton, StatCard } from '../components/ui'
import { HeroBanner, StatCardLift } from '../components/extras'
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
    ['Browse drives', 'Explore open opportunities', '/student/drives', BriefcaseBusiness],
    ['My applications', 'Track your application status', '/student/applications', ClipboardList],
    ['Practice tests', 'Take a preparation test', '/student/tests', GraduationCap],
    ['Update profile', 'Keep eligibility details current', '/student/profile', User],
  ]

  const formatDate = (value) => {
    const date = new Date(value)
    return Number.isNaN(date.getTime()) ? '-' : date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
  }

  const getDaysLeft = (value) => {
    if (!value) return null
    const deadline = new Date(value)
    if (Number.isNaN(deadline.getTime())) return null
    const now = new Date()
    return Math.ceil((new Date(deadline.toDateString()) - new Date(now.toDateString())) / 86400000)
  }

  return (
    <div className="space-y-6">
      <HeroBanner
        name={user?.name}
        subtitle="Track your placement drives, prepare for upcoming assessments, and manage applications."
      />

      <div className="grid gap-6 sm:grid-cols-3">
        {applicationsLoading ? (
          <Card className="p-5"><Skeleton className="h-16 w-full" /></Card>
        ) : applicationsError ? (
          <Alert tone="error" className="h-full" title="Applications unavailable">{applicationsError}</Alert>
        ) : (
          <StatCardLift>
            <StatCard icon={ClipboardList} label="Applications" value={applications.length} tone="brand" />
          </StatCardLift>
        )}

        {progressLoading ? (
          <>
            <Card className="p-5"><Skeleton className="h-16 w-full" /></Card>
            <Card className="p-5"><Skeleton className="h-16 w-full" /></Card>
          </>
        ) : progressError ? (
          <>
            <Alert tone="error" title="Progress unavailable">{progressError}</Alert>
            <Alert tone="error" title="Score unavailable">{progressError}</Alert>
          </>
        ) : (
          <>
            <StatCardLift>
              <StatCard icon={GraduationCap} label="Tests taken" value={progress?.testsTaken ?? 0} tone="green" />
            </StatCardLift>
            <StatCardLift>
              <StatCard icon={Gauge} label="Average score" value={`${progress?.averagePercent ?? 0}%`} tone="blue" />
            </StatCardLift>
          </>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(280px,.6fr)]">
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-semibold text-slate-900">Drives closing soon</h2>
              <p className="mt-1 text-sm text-slate-500">Open opportunities sorted by deadline</p>
            </div>
            <Clock3 className="h-5 w-5 text-slate-400" />
          </div>
          {drivesLoading ? (
            <div className="mt-5 space-y-3">
              {[1, 2, 3].map((item) => <Skeleton key={item} className="h-16 w-full" />)}
            </div>
          ) : drivesError ? (
            <Alert tone="error" className="mt-5" title="Could not load drives">{drivesError}</Alert>
          ) : drives.length === 0 ? (
            <EmptyState icon={BriefcaseBusiness} title="No open drives" description="There are no drives available right now." />
          ) : (
            <div className="mt-4 divide-y divide-slate-100">
              {drives.map((drive) => (
                (() => {
                  const days = getDaysLeft(drive.applicationDeadline)
                  const badgeTone = days !== null && days <= 3 ? 'red' : days !== null && days <= 7 ? 'amber' : 'slate'
                  const badgeText = days === 0 ? 'Closes today' : days === 1 ? '1 day left' : days !== null && days > 0 ? `${days} days left` : days !== null ? 'Deadline passed' : 'No deadline'
                  return (
                    <Link key={drive._id} to={`/student/drives/${drive._id}`}
                      className="flex items-center justify-between gap-4 py-3 first:pt-1 last:pb-0">
                      <div className="min-w-0">
                        <p className="truncate font-medium text-slate-900">{drive.title}</p>
                        <p className="mt-0.5 text-sm text-slate-500">{drive.companyId?.name || 'Unknown company'}</p>
                      </div>
                      <div className="shrink-0 text-right">
                        <Badge tone={badgeTone}>{badgeText}</Badge>
                        <p className="mt-1 text-xs text-slate-500">{formatDate(drive.applicationDeadline)}</p>
                      </div>
                    </Link>
                  )
                })()
              ))}
            </div>
          )}
        </Card>

        <Card className="p-5">
          <h2 className="font-semibold text-slate-900">Quick actions</h2>
          <div className="mt-4 space-y-2">
            {quickActions.map(([title, description, to, Icon]) => (
              <Link key={title} to={to}
                className="flex items-center gap-3 rounded-lg border border-slate-200 p-3 hover:border-brand-200 hover:bg-brand-50/40">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
                  <Icon className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-slate-900">{title}</p>
                  <p className="truncate text-xs text-slate-500">{description}</p>
                </div>
                <ArrowRight className="h-4 w-4 text-slate-400" />
              </Link>
            ))}
          </div>
        </Card>
      </div>
    </div>
  )
}
