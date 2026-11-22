import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { MapPin, Package, Search } from 'lucide-react'
import api from '../api'
import { Alert, Badge, Button, Card, EmptyState, Input, PageHeader, Skeleton } from '../components/ui'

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

  const getDeadlineBadge = (value) => {
    if (!value) return { tone: 'slate', text: 'No deadline' }
    const deadline = new Date(value)
    if (Number.isNaN(deadline.getTime())) return { tone: 'slate', text: 'Invalid date' }
    const now = new Date()
    const days = Math.ceil((new Date(deadline.toDateString()) - new Date(now.toDateString())) / 86400000)
    if (days < 0) return { tone: 'red', text: `${Math.abs(days)} day${Math.abs(days) === 1 ? '' : 's'} overdue` }
    if (days === 0) return { tone: 'red', text: 'Closes today' }
    if (days <= 7) return { tone: 'amber', text: `${days} day${days === 1 ? '' : 's'} left` }
    return { tone: 'slate', text: `${days} days left` }
  }

  const totalPages = Math.max(1, Math.ceil(data.total / data.limit))

  return (
    <div className="space-y-6">
      <PageHeader title="Open Drives" description="Explore opportunities and find your next role." />
      <form onSubmit={submitSearch} className="flex max-w-md gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search by title" className="pl-9" />
        </div>
        <Button type="submit">Search</Button>
      </form>
      {error && <Alert tone="error" title="Could not load drives">{error}</Alert>}
      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((item) => (
            <Card key={item} className="p-5"><Skeleton className="h-10 w-10 rounded-full" /><Skeleton className="mt-4 h-5 w-3/4" /><Skeleton className="mt-3 h-4 w-1/2" /><Skeleton className="mt-6 h-8 w-full" /></Card>
          ))}
        </div>
      ) : (
          <>
            {data.items.length === 0 ? (
              <EmptyState title="No drives found" description={appliedSearch ? `No open drives match "${appliedSearch}".` : 'There are no open drives right now.'} />
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {data.items.map((drive) => (
                  (() => {
                    const deadline = getDeadlineBadge(drive.applicationDeadline)
                    const companyName = drive.companyId?.name || 'Unknown company'
                    return (
                  <Link key={drive._id} to={`/student/drives/${drive._id}`}
                    className="group rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-brand-300 hover:shadow-md">
                    <div className="flex items-start justify-between gap-3">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-100 text-base font-semibold text-brand-700">
                        {companyName.trim().charAt(0).toUpperCase()}
                      </span>
                      <Badge tone={deadline.tone}>{deadline.text}</Badge>
                    </div>
                    <h2 className="mt-4 font-semibold text-slate-900 group-hover:text-brand-700">{drive.title}</h2>
                    <p className="mt-1 text-sm text-slate-600">{companyName}</p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {drive.package && <Badge tone="slate"><Package className="mr-1 h-3.5 w-3.5" />{drive.package}</Badge>}
                      {drive.location && <Badge tone="slate"><MapPin className="mr-1 h-3.5 w-3.5" />{drive.location}</Badge>}
                    </div>
                    <p className="mt-4 text-xs text-slate-500">Deadline: {formatDate(drive.applicationDeadline)}</p>
                  </Link>
                    )
                  })()
                ))}
              </div>
            )}
            {data.total > 0 && (
              <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-4 py-3">
                <Button variant="secondary" size="sm" disabled={page <= 1} onClick={() => setPage((current) => current - 1)}>Previous</Button>
                <span className="text-sm text-slate-600">Page {page} of {totalPages}</span>
                <Button variant="secondary" size="sm" disabled={page >= totalPages} onClick={() => setPage((current) => current + 1)}>Next</Button>
              </div>
            )}
          </>
      )}
    </div>
  )
}
