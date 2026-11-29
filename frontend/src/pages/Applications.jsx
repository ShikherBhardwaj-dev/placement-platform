import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { BriefcaseBusiness, ClipboardList } from 'lucide-react'
import api from '../api'
import { Alert, Button, Card, EmptyState, PageHeader, Skeleton, StatusBadge } from '../components/ui'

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
    return Number.isNaN(date.getTime()) ? '-' : date.toLocaleDateString()
  }

  if (loading) return (
    <div className="space-y-6">
      <PageHeader title="My Applications" description="Track the status of every application." />
      <Card className="p-5 space-y-3">{[1,2,3].map((item) => <Skeleton key={item} className="h-12 w-full" />)}</Card>
    </div>
  )

  return (
    <div className="space-y-6">
      <PageHeader title="My Applications" description="Track the status of every application." />
        {error && <Alert tone="error" title="Could not load applications">{error}</Alert>}
        {applications.length === 0 ? (
          <EmptyState
            icon={ClipboardList}
            title="No applications yet"
            description="You have not applied to any drives yet. Explore open drives to start applying."
            action={
              <Link to="/student/drives">
                <Button>
                  <BriefcaseBusiness className="h-4 w-4" />
                  Browse drives
                </Button>
              </Link>
            }
          />
        ) : (
          <>
          <Card className="hidden overflow-x-auto md:block">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-medium">Drive</th>
                  <th className="px-4 py-3 font-medium">Location</th>
                  <th className="px-4 py-3 font-medium">Applied</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {applications.map((application) => (
                  <tr key={application._id} className="transition hover:bg-slate-50">
                    <td className="px-4 py-3 font-medium text-slate-900">{application.driveId?.title || '-'}</td>
                    <td className="px-4 py-3 text-slate-700">{application.driveId?.location || '-'}</td>
                    <td className="px-4 py-3 text-slate-700">{formatDate(application.appliedAt)}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={application.status || 'Applied'} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
          <div className="space-y-3 md:hidden">
            {applications.map((application) => (
              <Card key={application._id} className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-slate-900">{application.driveId?.title || '-'}</p>
                    <p className="mt-1 text-sm text-slate-500">{application.driveId?.location || '-'}</p>
                  </div>
                  <StatusBadge status={application.status || 'Applied'} />
                </div>
                <p className="mt-3 text-xs text-slate-500">Applied {formatDate(application.appliedAt)}</p>
              </Card>
            ))}
          </div>
          </>
        )}
    </div>
  )
}
