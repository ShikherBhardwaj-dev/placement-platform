import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api'
import ErrorMessage from '../components/ErrorMessage'
import Loader from '../components/Loader'

export default function Drives() {
  const [search, setSearch] = useState('')
  const [appliedSearch, setAppliedSearch] = useState('')
  const [page, setPage] = useState(1)
  const [data, setData] = useState({ items: [], page: 1, limit: 9, total: 0 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    const loadDrives = async () => {
      setLoading(true)
      setError('')
      try {
        const params = { status: 'open', page, limit: 9 }
        if (appliedSearch) params.search = appliedSearch
        const response = await api.get('/drives', { params })
        if (active) setData(response.data.data)
      } catch (err) {
        if (active) setError(err.response?.data?.message || 'Could not load drives')
      } finally {
        if (active) setLoading(false)
      }
    }
    loadDrives()
    return () => { active = false }
  }, [page, appliedSearch])

  const submitSearch = (event) => {
    event.preventDefault()
    setPage(1)
    setAppliedSearch(search.trim())
  }

  const formatDate = (value) => {
    if (!value) return 'No deadline'
    const date = new Date(value)
    return Number.isNaN(date.getTime()) ? 'Invalid date' : date.toLocaleDateString()
  }

  const totalPages = Math.max(1, Math.ceil(data.total / data.limit))

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900">Open Drives</h1>
      <form onSubmit={submitSearch} className="mt-5 flex gap-2">
        <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search by title"
          className="w-full max-w-sm rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100" />
        <button type="submit" className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700">Search</button>
      </form>
      <div className="mt-6">
        <ErrorMessage message={error} />
        {loading ? <div className="mt-8"><Loader label="Loading drives..." /></div> : (
          <>
            {data.items.length === 0 ? (
              <p className="rounded-xl border border-slate-200 bg-white p-6 text-center text-slate-600">No open drives found.</p>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {data.items.map((drive) => (
                  <Link key={drive._id} to={`/student/drives/${drive._id}`}
                    className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm hover:border-indigo-300">
                    <h2 className="font-semibold text-slate-900">{drive.title}</h2>
                    <p className="mt-2 text-sm text-slate-600">{drive.companyId?.name || 'Unknown company'}</p>
                    {drive.package && <p className="mt-1 text-sm text-slate-700">Package: {drive.package}</p>}
                    {drive.location && <p className="mt-1 text-sm text-slate-700">Location: {drive.location}</p>}
                    <p className="mt-3 text-xs text-slate-500">Deadline: {formatDate(drive.applicationDeadline)}</p>
                  </Link>
                ))}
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
