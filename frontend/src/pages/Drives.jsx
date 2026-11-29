import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { CalendarDays, BriefcaseBusiness, MapPin, Package, Search } from 'lucide-react'
import api from '../api'
import { Alert, Badge, Button, Card, EmptyState, Input, PageHeader, Skeleton } from '../components/ui'
import { CompanyAvatar, MatchChip, SkillTags } from '../components/extras'
import { computeMatch } from '../utils/match'
import { useAuth } from '../context/AuthContext'

export default function Drives() {
  const { user } = useAuth()
  const [search, setSearch] = useState('')
  const [appliedSearch, setAppliedSearch] = useState('')
  const [page, setPage] = useState(1)
  const [data, setData] = useState({ items: [], page: 1, limit: 9, total: 0 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [profile, setProfile] = useState(null)
  const [appliedDriveIds, setAppliedDriveIds] = useState(() => new Set())

  useEffect(() => {
    if (user?.role !== 'student') return
    let active = true

    const loadUserData = async () => {
      try {
        const [profileRes, appsRes] = await Promise.allSettled([
          api.get('/users/me'),
          api.get('/applications/me', { params: { limit: 100 } }),
        ])
        if (!active) return

        if (profileRes.status === 'fulfilled') {
          setProfile(profileRes.value.data?.data || null)
        }
        if (appsRes.status === 'fulfilled') {
          const apps = appsRes.value.data?.data || []
          const ids = new Set(
            apps
              .map((app) => String(app.driveId?._id || app.driveId || ''))
              .filter(Boolean)
          )
          setAppliedDriveIds(ids)
        }
      } catch {
        // Keep page rendering normally without toast or error
      }
    }

    loadUserData()
    return () => {
      active = false
    }
  }, [user?.role])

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
    return Number.isNaN(date.getTime())
      ? 'Invalid date'
      : date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
  }

  const getDeadlineInfo = (value) => {
    if (!value) return { isClosingSoon: false }
    const deadline = new Date(value)
    if (Number.isNaN(deadline.getTime())) return { isClosingSoon: false }
    const now = new Date()
    const days = Math.ceil((new Date(deadline.toDateString()) - new Date(now.toDateString())) / 86400000)
    return {
      isClosingSoon: days >= 0 && days < 3,
    }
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
              <EmptyState
                icon={BriefcaseBusiness}
                title="No drives found"
                description={appliedSearch ? `No open drives match "${appliedSearch}".` : 'There are no open placement drives right now.'}
                action={appliedSearch ? <Button variant="secondary" onClick={() => { setSearch(''); setAppliedSearch(''); }}>Clear search</Button> : undefined}
              />
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {data.items.map((drive) => {
                  const companyName = drive.companyId?.name || 'Unknown company'
                  const deadlineInfo = getDeadlineInfo(drive.applicationDeadline)
                  const isApplied = appliedDriveIds.has(String(drive._id))
                  const matchResult = profile ? computeMatch(drive, profile) : null

                  return (
                    <Card
                      key={drive._id}
                      className="group flex flex-col justify-between p-5 transition duration-200 hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-md"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-start gap-3 min-w-0">
                            <CompanyAvatar name={companyName} className="h-11 w-11" />
                            <div className="min-w-0">
                              <p className="truncate text-xs font-medium text-slate-500">{companyName}</p>
                              <Link to={`/student/drives/${drive._id}`}>
                                <h2 className="mt-0.5 font-semibold text-slate-900 group-hover:text-brand-600 line-clamp-1 transition-colors">
                                  {drive.title}
                                </h2>
                              </Link>
                            </div>
                          </div>

                          <div className="shrink-0 flex flex-col items-end">
                            {drive.status === 'closed' ? (
                              <Badge tone="slate">Closed</Badge>
                            ) : isApplied ? (
                              <MatchChip status="Applied" />
                            ) : matchResult ? (
                              matchResult.eligible ? (
                                <div className="text-right">
                                  <MatchChip eligible={true} />
                                  {matchResult.missingSkills?.length > 0 && (
                                    <p className="mt-1 text-[11px] text-amber-600">
                                      Missing: {matchResult.missingSkills.join(', ')}
                                    </p>
                                  )}
                                </div>
                              ) : (
                                <MatchChip eligible={false} title={matchResult.reasons?.join('; ')} />
                              )
                            ) : null}
                          </div>
                        </div>

                        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-600">
                          {drive.package && (
                            <span className="inline-flex items-center gap-1.5">
                              <Package className="h-4 w-4 text-slate-400 shrink-0" />
                              <span className="font-medium text-slate-700">{drive.package}</span>
                            </span>
                          )}
                          {drive.location && (
                            <span className="inline-flex items-center gap-1.5">
                              <MapPin className="h-4 w-4 text-slate-400 shrink-0" />
                              <span>{drive.location}</span>
                            </span>
                          )}
                          <span className="inline-flex items-center gap-1.5">
                            <CalendarDays className="h-4 w-4 text-slate-400 shrink-0" />
                            <span>{formatDate(drive.applicationDeadline)}</span>
                          </span>
                          {deadlineInfo.isClosingSoon && (
                            <Badge tone="amber">Closing soon</Badge>
                          )}
                        </div>

                        {drive.eligibility?.requiredSkills?.length > 0 && (
                          <div className="mt-4">
                            <SkillTags skills={drive.eligibility.requiredSkills} max={4} />
                          </div>
                        )}
                      </div>

                      <div className="mt-5 pt-3 border-t border-slate-100">
                        <Link to={`/student/drives/${drive._id}`} className="block">
                          <Button variant="secondary" size="sm" className="w-full">
                            View details
                          </Button>
                        </Link>
                      </div>
                    </Card>
                  )
                })}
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
