import { useEffect, useState } from 'react'
import api from '../api'
import ErrorMessage from '../components/ErrorMessage'
import Loader from '../components/Loader'

const applicationStatuses = ['Applied', 'Shortlisted', 'Interview', 'Selected', 'Rejected']

const statusStyles = {
  Applied: 'border-blue-200 bg-blue-100 text-blue-700',
  Shortlisted: 'border-amber-200 bg-amber-100 text-amber-700',
  Interview: 'border-purple-200 bg-purple-100 text-purple-700',
  Selected: 'border-green-200 bg-green-100 text-green-700',
  Rejected: 'border-red-200 bg-red-100 text-red-700',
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
    setData((current) => ({
      ...current,
      items: current.items.map((item) => item._id === application._id ? { ...item, status: nextStatus } : item),
    }))
    try {
      await api.put(`/applications/${application._id}/status`, { status: nextStatus })
    } catch (err) {
      setError(err.response?.data?.message || 'Could not update application status')
      setData((current) => ({
        ...current,
        items: current.items.map((item) => item._id === application._id ? { ...item, status: previousStatus } : item),
      }))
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
    <div>
      <h1 className="text-2xl font-bold text-slate-900">Applications</h1>

      <form onSubmit={submitFilters} className="mt-5 flex flex-wrap gap-2">
        <select value={driveFilter} onChange={(event) => setDriveFilter(event.target.value)}
          className="rounded-md border border-slate-300 px-3 py-2">
          <option value="">All drives</option>
          {drives.map((drive) => <option key={drive._id} value={drive._id}>{drive.title}</option>)}
        </select>
        <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}
          className="rounded-md border border-slate-300 px-3 py-2">
          <option value="">All statuses</option>
          {applicationStatuses.map((status) => <option key={status} value={status}>{status}</option>)}
        </select>
        <button type="submit" className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700">Filter</button>
      </form>

      <div className="mt-6">
        <ErrorMessage message={error} />
        {loading ? <Loader label="Loading applications..." /> : (
          <>
            {data.items.length === 0 ? (
              <p className="rounded-xl border border-slate-200 bg-white p-6 text-center text-slate-600">No applications found.</p>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                    <tr>
                      <th className="px-4 py-3 font-medium">Applicant</th>
                      <th className="px-4 py-3 font-medium">Branch</th>
                      <th className="px-4 py-3 font-medium">CGPA</th>
                      <th className="px-4 py-3 font-medium">Skills</th>
                      <th className="px-4 py-3 font-medium">Drive</th>
                      <th className="px-4 py-3 font-medium">Applied</th>
                      <th className="px-4 py-3 font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {data.items.map((application) => (
                      <tr key={application._id}>
                        <td className="px-4 py-3 font-medium text-slate-900">{application.applicant?.name || 'Unknown applicant'}</td>
                        <td className="px-4 py-3 text-slate-700">{application.applicant?.branch || '-'}</td>
                        <td className="px-4 py-3 text-slate-700">{application.applicant?.cgpa ?? '-'}</td>
                        <td className="max-w-xs px-4 py-3 text-slate-700">
                          {Array.isArray(application.applicant?.skills) && application.applicant.skills.length > 0
                            ? application.applicant.skills.join(', ')
                            : '-'}
                        </td>
                        <td className="px-4 py-3 text-slate-700">{application.driveId?.title || '-'}</td>
                        <td className="px-4 py-3 text-slate-700">{formatDate(application.appliedAt)}</td>
                        <td className="px-4 py-3">
                          <select
                            value={application.status}
                            disabled={updatingId === application._id}
                            onChange={(event) => changeStatus(application, event.target.value)}
                            className={`rounded-full border px-2.5 py-1 text-xs font-medium ${statusStyles[application.status] || 'border-slate-200 bg-slate-50 text-slate-700'}`}
                          >
                            {applicationStatuses.map((status) => <option key={status} value={status}>{status}</option>)}
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {data.total > 0 && (
              <div className="mt-6 flex items-center justify-between rounded-lg border border-slate-200 bg-white px-4 py-3">
                <button type="button" disabled={page <= 1} onClick={() => setPage((current) => current - 1)}
                  className="rounded-md border border-slate-300 px-3 py-1.5 text-sm disabled:cursor-not-allowed disabled:opacity-50">Previous</button>
                <span className="text-sm text-slate-600">Page {page} of {totalPages}</span>
                <button type="button" disabled={page >= totalPages} onClick={() => setPage((current) => current + 1)}
                  className="rounded-md border border-slate-300 px-3 py-1.5 text-sm disabled:cursor-not-allowed disabled:opacity-50">Next</button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
