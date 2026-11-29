import { useEffect, useState } from 'react'
import { ClipboardList } from 'lucide-react'
import api from '../api'
import { Alert, Badge, Button, Card, EmptyState, PageHeader, Select, Skeleton, StatusBadge } from '../components/ui'

const applicationStatuses = ['Applied', 'Shortlisted', 'Interview', 'Selected', 'Rejected']

const statusStyles = {
  Applied: 'border-blue-200 bg-blue-50 text-blue-700',
  Shortlisted: 'border-amber-200 bg-amber-50 text-amber-700',
  Interview: 'border-purple-200 bg-purple-50 text-purple-700',
  Selected: 'border-green-200 bg-green-50 text-green-700',
  Rejected: 'border-red-200 bg-red-50 text-red-700',
}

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
    setData((current) => ({ ...current, items: current.items.map((item) => item._id === application._id ? { ...item, status: nextStatus } : item) }))
    try {
      await api.put(`/applications/${application._id}/status`, { status: nextStatus })
    } catch (err) {
      setError(err.response?.data?.message || 'Could not update application status')
      setData((current) => ({ ...current, items: current.items.map((item) => item._id === application._id ? { ...item, status: previousStatus } : item) }))
    } finally {
      setUpdatingId('')
    }
  }

  const formatDate = (value) => {
    if (!value) return '-'
    const date = new Date(value)
    return Number.isNaN(date.getTime()) ? '-' : date.toLocaleDateString()
  }
  const totalPages = Math.max(1, Math.ceil(data.total / data.limit))

  return (
    <div className="space-y-6">
      <PageHeader title="Applications" description="Review applicants and update application status." />
      <form onSubmit={submitFilters} className="flex flex-wrap gap-2">
        <Select value={driveFilter} onChange={(event) => setDriveFilter(event.target.value)} className="w-full sm:w-56"><option value="">All drives</option>{drives.map((drive) => <option key={drive._id} value={drive._id}>{drive.title}</option>)}</Select>
        <Select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="w-full sm:w-44"><option value="">All statuses</option>{applicationStatuses.map((status) => <option key={status} value={status}>{status}</option>)}</Select>
        <Button type="submit">Filter</Button>
      </form>
      {error && <Alert tone="error" title="Could not load applications">{error}</Alert>}
      {loading ? (
        <Card className="overflow-hidden"><div className="bg-slate-50 px-4 py-3"><Skeleton className="h-4 w-full" /></div><div className="space-y-1 p-2">{[1,2,3,4,5].map((item) => <Skeleton key={item} className="h-16 w-full" />)}</div></Card>
      ) : data.items.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="No applications found"
          description="No student applications match the current filters."
        />
      ) : (
        <>
          <Card className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr><th className="px-4 py-3">Applicant</th><th className="px-4 py-3">Branch</th><th className="px-4 py-3">CGPA</th><th className="px-4 py-3">Skills</th><th className="px-4 py-3">Drive</th><th className="px-4 py-3">Applied</th><th className="px-4 py-3">Status</th></tr></thead>
              <tbody className="divide-y divide-slate-100">
                {data.items.map((application) => (
                  <tr key={application._id} className="transition hover:bg-slate-50">
                    <td className="px-4 py-3"><div className="flex items-center gap-2"><StatusBadge status={application.status || 'Applied'} /><span className="font-medium text-slate-900">{application.applicant?.name || 'Unknown applicant'}</span></div></td>
                    <td className="px-4 py-3 text-slate-700">{application.applicant?.branch || '-'}</td>
                    <td className="px-4 py-3 text-slate-700">{application.applicant?.cgpa ?? '-'}</td>
                    <td className="max-w-xs px-4 py-3">{Array.isArray(application.applicant?.skills) && application.applicant.skills.length > 0 ? <div className="flex flex-wrap gap-1">{application.applicant.skills.map((skill) => <Badge key={skill} tone="slate">{skill}</Badge>)}</div> : '-'}</td>
                    <td className="px-4 py-3 text-slate-700">{application.driveId?.title || '-'}</td>
                    <td className="px-4 py-3 text-slate-700">{formatDate(application.appliedAt)}</td>
                    <td className="px-4 py-3"><Select aria-label="Application status" value={application.status} disabled={updatingId === application._id} onChange={(event) => changeStatus(application, event.target.value)} className={`h-8 rounded-full px-2.5 py-1 text-xs font-medium transition ${statusStyles[application.status] || ''}`}>{applicationStatuses.map((status) => <option key={status} value={status}>{status}</option>)}</Select></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
          {data.total > 0 && <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-4 py-3"><Button variant="secondary" size="sm" disabled={page <= 1} onClick={() => setPage((value) => value - 1)}>Previous</Button><span className="text-sm text-slate-600">Page {page} of {totalPages}</span><Button variant="secondary" size="sm" disabled={page >= totalPages} onClick={() => setPage((value) => value + 1)}>Next</Button></div>}
        </>
      )}
    </div>
  )
}
