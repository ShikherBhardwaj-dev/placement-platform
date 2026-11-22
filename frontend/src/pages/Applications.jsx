import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api'
import ErrorMessage from '../components/ErrorMessage'
import Loader from '../components/Loader'

const statusStyles = {
  Applied: 'border-blue-200 bg-blue-100 px-2.5 py-1 text-blue-700',
  Shortlisted: 'border-amber-200 bg-amber-100 px-2.5 py-1 text-amber-700',
  Interview: 'border-purple-200 bg-purple-100 px-2.5 py-1 text-purple-700',
  Selected: 'border-green-200 bg-green-100 px-2.5 py-1 text-green-700',
  Rejected: 'border-red-200 bg-red-100 px-2.5 py-1 text-red-700',
}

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

  if (loading) return <Loader label="Loading applications..." />

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900">My Applications</h1>
      <div className="mt-6">
        <ErrorMessage message={error} />
        {applications.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-6 text-center">
            <p className="text-slate-600">You have not applied to any drives yet.</p>
            <Link to="/student/drives" className="mt-4 inline-block rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700">
              Browse drives
            </Link>
          </div>
        ) : (
          <div className="w-full overflow-x-auto rounded-xl border border-slate-200 bg-white">
            <table className="w-full min-w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-4 py-3 font-medium">Drive</th>
                  <th className="px-4 py-3 font-medium">Location</th>
                  <th className="px-4 py-3 font-medium">Applied</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {applications.map((application) => (
                  <tr key={application._id}>
                    <td className="px-4 py-3 font-medium text-slate-900">{application.driveId?.title || '-'}</td>
                    <td className="px-4 py-3 text-slate-700">{application.driveId?.location || '-'}</td>
                    <td className="px-4 py-3 text-slate-700">{formatDate(application.appliedAt)}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-block rounded-full border px-2.5 py-1 text-xs font-medium ${statusStyles[application.status] || 'border-slate-200 bg-slate-50 text-slate-700'}`}>
                        {application.status || 'Applied'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
