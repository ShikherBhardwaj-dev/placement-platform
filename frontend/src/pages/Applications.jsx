import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  BriefcaseBusiness,
  Calendar,
  ChevronRight,
  ClipboardList,
  ExternalLink,
  MapPin,
  Sparkles,
} from 'lucide-react'
import api from '../api'
import { Alert, Button, Card, EmptyState, PageHeader, Skeleton, StatusBadge } from '../components/ui'
import { PageContainer } from '../components/extras'

export default function Applications() {
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    const loadApplications = async () => {
      setLoading(true)
      setError('')
      try {
        const response = await api.get('/applications/me')
        if (active) setApplications(response.data.data || [])
      } catch (err) {
        if (active) setError(err.response?.data?.message || 'Could not load applications')
      } finally {
        if (active) setLoading(false)
      }
    }
    loadApplications()
    return () => { active = false }
  }, [])

  const formatDate = (value) => {
    if (!value) return '-'
    const date = new Date(value)
    return Number.isNaN(date.getTime())
      ? '-'
      : date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
  }

  if (loading) return (
    <PageContainer>
      <PageHeader
        title="My Applications"
        description="Track your active recruitment pipeline and review application statuses."
      />
      <Card className="p-6 space-y-4">
        {[1, 2, 3, 4].map((item) => (
          <Skeleton key={item} className="h-14 w-full rounded-xl" />
        ))}
      </Card>
    </PageContainer>
  )

  return (
    <PageContainer>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200/80 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              My Applications
            </h1>
            <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-700 border border-brand-200">
              {applications.length} submitted
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-500">
            Monitor the status of your drive submissions from review to interview and selection.
          </p>
        </div>

        <Link to="/student/drives">
          <Button size="md" className="shrink-0 font-semibold shadow-xs">
            <BriefcaseBusiness className="h-4 w-4" />
            Explore more drives
          </Button>
        </Link>
      </div>

      {error && <Alert tone="error" title="Could not load applications">{error}</Alert>}

      {applications.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="No applications yet"
          description="You haven't submitted any applications so far. Browse verified open drives to start applying."
          action={
            <Link to="/student/drives">
              <Button>
                <BriefcaseBusiness className="h-4 w-4" />
                Browse open drives
              </Button>
            </Link>
          }
        />
      ) : (
        <>
          {/* Desktop Clean Table View */}
          <Card className="hidden overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs md:block">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50/80 border-b border-slate-200/80 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-6 py-3.5">Drive / Role</th>
                  <th className="px-6 py-3.5">Location</th>
                  <th className="px-6 py-3.5">Applied Date</th>
                  <th className="px-6 py-3.5">Pipeline Status</th>
                  <th className="px-6 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {applications.map((application) => {
                  const driveId = application.driveId?._id || application.driveId
                  return (
                    <tr
                      key={application._id}
                      className="transition duration-150 hover:bg-slate-50/70 group"
                    >
                      <td className="px-6 py-4">
                        <div className="font-semibold text-slate-900 group-hover:text-brand-600 transition-colors">
                          {application.driveId?.title || 'Drive'}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-slate-600">
                        <div className="flex items-center gap-1.5 text-xs">
                          <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                          <span>{application.driveId?.location || 'Campus / Multiple'}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-slate-600 text-xs tabular-nums">
                        <div className="flex items-center gap-1.5">
                          <Calendar className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                          <span>{formatDate(application.appliedAt)}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <StatusBadge status={application.status || 'Applied'} />
                      </td>
                      <td className="px-6 py-4 text-right">
                        {driveId && (
                          <Link
                            to={`/student/drives/${driveId}`}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-700 transition"
                          >
                            <span>Details</span>
                            <ChevronRight className="h-3.5 w-3.5" />
                          </Link>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </Card>

          {/* Mobile Card List View */}
          <div className="space-y-3.5 md:hidden">
            {applications.map((application) => {
              const driveId = application.driveId?._id || application.driveId
              return (
                <Card
                  key={application._id}
                  className="p-5 border border-slate-200/80 bg-white rounded-2xl shadow-xs"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-bold text-slate-900 text-sm">
                        {application.driveId?.title || 'Drive'}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1">
                        <MapPin className="h-3 w-3 text-slate-400" />
                        {application.driveId?.location || 'Campus'}
                      </p>
                    </div>
                    <StatusBadge status={application.status || 'Applied'} />
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                    <span>Applied on {formatDate(application.appliedAt)}</span>
                    {driveId && (
                      <Link
                        to={`/student/drives/${driveId}`}
                        className="font-semibold text-brand-600 hover:text-brand-700 flex items-center gap-0.5"
                      >
                        <span>View</span>
                        <ChevronRight className="h-3.5 w-3.5" />
                      </Link>
                    )}
                  </div>
                </Card>
              )
            })}
          </div>
        </>
      )}
    </PageContainer>
  )
}
