import { useEffect, useState } from 'react'
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Filter,
  GraduationCap,
  Loader2,
  Mail,
  User,
} from 'lucide-react'
import api from '../api'
import { Alert, Badge, Button, Card, EmptyState, PageHeader, Select, Skeleton, StatusBadge } from '../components/ui'
import { PageContainer } from '../components/extras'

const applicationStatuses = ['Applied', 'Shortlisted', 'Interview', 'Selected', 'Rejected']

export default function AdminApplications() {
  const [driveFilter, setDriveFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [appliedDrive, setAppliedDrive] = useState('')
  const [appliedStatus, setAppliedStatus] = useState('')
  const [drives, setDrives] = useState([])
  const [page, setPage] = useState(1)
  const [data, setData] = useState({ items: [], page: 1, limit: 10, total: 0 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [updatingId, setUpdatingId] = useState('')

  useEffect(() => {
    let active = true
    const loadDrives = async () => {
      try {
        const response = await api.get('/drives', { params: { page: 1, limit: 100 } })
        if (active) setDrives(response.data.data.items || [])
      } catch (err) {
        if (active) setError(err.response?.data?.message || 'Could not load drives')
      }
    }
    loadDrives()
    return () => { active = false }
  }, [])

  useEffect(() => {
    let active = true
    const loadApplications = async () => {
      setLoading(true)
      setError('')
      try {
        const params = { page, limit: 10 }
        if (appliedDrive) params.driveId = appliedDrive
        if (appliedStatus) params.status = appliedStatus
        const response = await api.get('/applications', { params })
        if (active) setData(response.data.data)
      } catch (err) {
        if (active) setError(err.response?.data?.message || 'Could not load applications')
      } finally {
        if (active) setLoading(false)
      }
    }
    loadApplications()
    return () => { active = false }
  }, [page, appliedDrive, appliedStatus])

  const submitFilters = (event) => {
    event.preventDefault()
    setPage(1)
    setAppliedDrive(driveFilter)
    setAppliedStatus(statusFilter)
  }

  const changeStatus = async (application, nextStatus) => {
    const previousStatus = application.status
    setUpdatingId(application._id)
    setError('')
    setData((current) => ({
      ...current,
      items: current.items.map((item) =>
        item._id === application._id ? { ...item, status: nextStatus } : item
      ),
    }))
    try {
      await api.put(`/applications/${application._id}/status`, { status: nextStatus })
    } catch (err) {
      setError(err.response?.data?.message || 'Could not update application status')
      setData((current) => ({
        ...current,
        items: current.items.map((item) =>
          item._id === application._id ? { ...item, status: previousStatus } : item
        ),
      }))
    } finally {
      setUpdatingId('')
    }
  }

  const formatDate = (value) => {
    if (!value) return '-'
    const date = new Date(value)
    return Number.isNaN(date.getTime())
      ? '-'
      : date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
  }

  const totalPages = Math.max(1, Math.ceil(data.total / data.limit))

  return (
    <PageContainer>
      {/* Header */}
      <div className="border-b border-slate-200/80 pb-5">
        <div className="flex items-center gap-2">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Application Pipeline
          </h1>
          <span className="rounded-full bg-slate-100 text-slate-700 px-2.5 py-0.5 text-xs font-semibold border border-slate-200">
            {data.total} applicants
          </span>
        </div>
        <p className="mt-1 text-sm text-slate-500">
          Review candidates, update recruitment pipeline stages, and manage interview advancement.
        </p>
      </div>

      {/* Filters Bar */}
      <form onSubmit={submitFilters} className="flex flex-wrap items-center gap-2.5">
        <Select
          value={driveFilter}
          onChange={(event) => setDriveFilter(event.target.value)}
          className="w-full sm:w-60"
        >
          <option value="">All placement drives</option>
          {drives.map((drive) => (
            <option key={drive._id} value={drive._id}>{drive.title}</option>
          ))}
        </Select>

        <Select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
          className="w-full sm:w-44"
        >
          <option value="">All statuses</option>
          {applicationStatuses.map((status) => (
            <option key={status} value={status}>{status}</option>
          ))}
        </Select>

        <Button type="submit" variant="secondary" size="md" className="font-semibold text-xs shadow-2xs">
          Apply Filters
        </Button>
      </form>

      {error && <Alert tone="error" title="Pipeline Error">{error}</Alert>}

      {loading ? (
        <Card className="overflow-hidden border border-slate-200/80 bg-white rounded-2xl shadow-xs">
          <div className="bg-slate-50 px-6 py-4 border-b border-slate-200/80">
            <Skeleton className="h-4 w-48" />
          </div>
          <div className="p-4 space-y-3">
            {[1, 2, 3, 4, 5].map((item) => (
              <Skeleton key={item} className="h-14 w-full rounded-xl" />
            ))}
          </div>
        </Card>
      ) : data.items.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="No applications found"
          description={
            appliedDrive || appliedStatus
              ? 'No student applications match the selected drive or status filter. Try resetting filters.'
              : 'No applications have been submitted by students yet.'
          }
        />
      ) : (
        <>
          <Card className="overflow-hidden border border-slate-200/80 bg-white rounded-2xl shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50/80 border-b border-slate-200/80 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-6 py-3.5">Candidate</th>
                    <th className="px-6 py-3.5">Drive / Position</th>
                    <th className="px-6 py-3.5">Applied Date</th>
                    <th className="px-6 py-3.5">Current Status</th>
                    <th className="px-6 py-3.5 text-right">Update Stage</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.items.map((application) => {
                    const isUpdating = updatingId === application._id
                    const studentName = application.studentId?.name || 'Student'
                    const studentEmail = application.studentId?.email || ''

                    return (
                      <tr
                        key={application._id}
                        className="transition duration-150 hover:bg-slate-50/70 group"
                      >
                        <td className="px-6 py-4">
                          <div>
                            <p className="font-bold text-slate-900 group-hover:text-brand-600 transition-colors">
                              {studentName}
                            </p>
                            {studentEmail && (
                              <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                                <Mail className="h-3 w-3 text-slate-400" />
                                {studentEmail}
                              </p>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4 font-semibold text-slate-800 text-xs">
                          {application.driveId?.title || 'Unknown Drive'}
                        </td>
                        <td className="px-6 py-4 text-xs text-slate-600 tabular-nums">
                          {formatDate(application.appliedAt)}
                        </td>
                        <td className="px-6 py-4">
                          <StatusBadge status={application.status || 'Applied'} />
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="inline-flex items-center gap-2">
                            {isUpdating && <Loader2 className="h-4 w-4 animate-spin text-brand-600" />}
                            <select
                              value={application.status || 'Applied'}
                              disabled={isUpdating}
                              onChange={(event) => changeStatus(application, event.target.value)}
                              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 shadow-2xs focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500 cursor-pointer disabled:opacity-50"
                            >
                              {applicationStatuses.map((st) => (
                                <option key={st} value={st}>{st}</option>
                              ))}
                            </select>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </Card>

          {data.total > 0 && totalPages > 1 && (
            <div className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white px-5 py-3.5 shadow-xs">
              <Button
                variant="secondary"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((v) => v - 1)}
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Previous
              </Button>
              <span className="text-xs font-semibold text-slate-600 tabular-nums">
                Page {page} of {totalPages}
              </span>
              <Button
                variant="secondary"
                size="sm"
                disabled={page >= totalPages}
                onClick={() => setPage((v) => v + 1)}
              >
                Next
                <ChevronRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          )}
        </>
      )}
    </PageContainer>
  )
}
