import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  CalendarDays,
  BriefcaseBusiness,
  ChevronLeft,
  ChevronRight,
  Clock3,
  MapPin,
  Package,
  Search,
  Sparkles,
  X,
} from 'lucide-react'
import api from '../api'
import { Alert, Badge, Button, Card, EmptyState, Input, PageHeader, Skeleton } from '../components/ui'
import { CompanyAvatar, MatchChip, PageContainer, SkillTags } from '../components/extras'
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
    <PageContainer>
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200/80 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              Open Placement Drives
            </h1>
            <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-700 border border-brand-200">
              {data.total || 0} active
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-500">
            Explore verified campus recruitment opportunities and apply based on your eligibility.
          </p>
        </div>

        {/* Search Toolbar */}
        <form onSubmit={submitSearch} className="flex items-center gap-2 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by job title or keyword..."
              className="pl-9 pr-8"
            />
            {search && (
              <button
                type="button"
                onClick={() => {
                  setSearch('')
                  setAppliedSearch('')
                  setPage(1)
                }}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
          <Button type="submit" size="md" className="shrink-0 font-semibold shadow-xs">
            Search
          </Button>
        </form>
      </div>

      {error && <Alert tone="error" title="Could not load drives">{error}</Alert>}

      {loading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((item) => (
            <Card key={item} className="p-6 space-y-4">
              <div className="flex items-start gap-3">
                <Skeleton className="h-12 w-12 rounded-xl shrink-0" />
                <div className="space-y-2 flex-1">
                  <Skeleton className="h-3.5 w-24" />
                  <Skeleton className="h-5 w-44" />
                </div>
              </div>
              <Skeleton className="h-4 w-3/4" />
              <div className="flex gap-2">
                <Skeleton className="h-6 w-16 rounded-md" />
                <Skeleton className="h-6 w-20 rounded-md" />
              </div>
              <Skeleton className="h-9 w-full rounded-xl pt-2" />
            </Card>
          ))}
        </div>
      ) : (
        <>
          {data.items.length === 0 ? (
            <EmptyState
              icon={BriefcaseBusiness}
              title="No drives found"
              description={
                appliedSearch
                  ? `No open placement drives match "${appliedSearch}". Try searching for another role or clear filters.`
                  : 'There are no open placement drives available right now. Please check back soon!'
              }
              action={
                appliedSearch ? (
                  <Button
                    variant="secondary"
                    onClick={() => {
                      setSearch('')
                      setAppliedSearch('')
                      setPage(1)
                    }}
                  >
                    Clear search
                  </Button>
                ) : undefined
              }
            />
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {data.items.map((drive) => {
                const companyName = drive.companyId?.name || 'Company'
                const deadlineInfo = getDeadlineInfo(drive.applicationDeadline)
                const isApplied = appliedDriveIds.has(String(drive._id))
                const matchResult = profile ? computeMatch(drive, profile) : null

                return (
                  <Card
                    key={drive._id}
                    className="group flex flex-col justify-between p-5 sm:p-6 border border-slate-200/80 bg-white transition-all duration-200 hover:-translate-y-1 hover:border-brand-300 hover:shadow-lg hover:shadow-brand-900/5 rounded-2xl"
                  >
                    <div>
                      {/* Company & Role Header */}
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3 min-w-0">
                          <CompanyAvatar name={companyName} className="h-12 w-12 text-sm shadow-xs shrink-0" />
                          <div className="min-w-0">
                            <p className="truncate text-xs font-semibold text-slate-600 uppercase tracking-wide">
                              {companyName}
                            </p>
                            <Link to={`/student/drives/${drive._id}`}>
                              <h2 className="mt-0.5 text-base font-bold text-slate-900 group-hover:text-brand-600 line-clamp-1 transition-colors">
                                {drive.title}
                              </h2>
                            </Link>
                          </div>
                        </div>

                        {/* Status / Match Chip */}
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
                                  <p className="mt-1 text-[10px] font-medium text-amber-600">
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

                      {/* Package & Key Details */}
                      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-600">
                        {drive.package && (
                          <span className="inline-flex items-center gap-1.5 font-bold text-slate-800 bg-slate-50 px-2.5 py-1 rounded-md border border-slate-200/60">
                            <Package className="h-3.5 w-3.5 text-brand-600 shrink-0" />
                            <span>{drive.package}</span>
                          </span>
                        )}
                        {drive.location && (
                          <span className="inline-flex items-center gap-1.5 text-slate-600">
                            <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                            <span className="truncate">{drive.location}</span>
                          </span>
                        )}
                      </div>

                      {/* Skills Tags */}
                      {drive.eligibility?.requiredSkills?.length > 0 && (
                        <div className="mt-4 pt-3 border-t border-slate-100">
                          <SkillTags skills={drive.eligibility.requiredSkills} max={3} />
                        </div>
                      )}
                    </div>

                    {/* Footer: Deadline & Action */}
                    <div className="mt-5 pt-3.5 border-t border-slate-100 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1 text-[11px] text-slate-500">
                          <CalendarDays className="h-3 w-3 text-slate-400 shrink-0" />
                          <span className="truncate">{formatDate(drive.applicationDeadline)}</span>
                        </div>
                        {deadlineInfo.isClosingSoon && (
                          <div className="mt-1">
                            <Badge tone="amber" className="text-[10px] font-semibold py-0 px-2">
                              Closing soon
                            </Badge>
                          </div>
                        )}
                      </div>

                      <Link to={`/student/drives/${drive._id}`}>
                        <Button variant="secondary" size="sm" className="font-semibold text-xs shadow-2xs group-hover:bg-brand-50 group-hover:border-brand-200 group-hover:text-brand-700 transition">
                          View details
                        </Button>
                      </Link>
                    </div>
                  </Card>
                )
              })}
            </div>
          )}

          {/* Pagination */}
          {data.total > 0 && (
            <div className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white px-5 py-3.5 shadow-xs">
              <Button
                variant="secondary"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((current) => current - 1)}
                className="font-medium text-xs"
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
                onClick={() => setPage((current) => current + 1)}
                className="font-medium text-xs"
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
