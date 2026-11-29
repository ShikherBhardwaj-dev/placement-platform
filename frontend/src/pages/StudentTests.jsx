import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clock3,
  GraduationCap,
  History,
  ListChecks,
  Play,
  Sparkles,
} from 'lucide-react'
import api from '../api'
import { Alert, Badge, Button, Card, EmptyState, PageHeader, Skeleton } from '../components/ui'
import { PageContainer } from '../components/extras'

export default function StudentTests() {
  const [tests, setTests] = useState([])
  const [page, setPage] = useState(1)
  const [limit] = useState(10)
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [openAttempts, setOpenAttempts] = useState({})
  const [attemptData, setAttemptData] = useState({})
  const [attemptLoading, setAttemptLoading] = useState({})
  const [attemptErrors, setAttemptErrors] = useState({})

  useEffect(() => {
    let active = true
    const loadTests = async () => {
      setLoading(true)
      setError('')
      try {
        const response = await api.get('/tests', { params: { page, limit } })
        if (!active) return
        const data = response.data.data || {}
        setTests(Array.isArray(data.items) ? data.items : [])
        setTotal(data.total || 0)
      } catch (err) {
        if (active) setError(err.response?.data?.message || 'Could not load tests')
      } finally {
        if (active) setLoading(false)
      }
    }
    loadTests()
    return () => { active = false }
  }, [page, limit])

  const toggleAttempts = async (testId) => {
    const isOpen = openAttempts[testId]
    setOpenAttempts((current) => ({ ...current, [testId]: !isOpen }))
    if (isOpen || attemptData[testId]) return

    setAttemptLoading((current) => ({ ...current, [testId]: true }))
    setAttemptErrors((current) => ({ ...current, [testId]: '' }))
    try {
      const response = await api.get(`/tests/${testId}/attempts`)
      setAttemptData((current) => ({
        ...current,
        [testId]: Array.isArray(response.data.data) ? response.data.data : [],
      }))
    } catch (err) {
      setAttemptErrors((current) => ({
        ...current,
        [testId]: err.response?.data?.message || 'Could not load attempts',
      }))
    } finally {
      setAttemptLoading((current) => ({ ...current, [testId]: false }))
    }
  }

  const formatDate = (value) => {
    if (!value) return '-'
    const date = new Date(value)
    return Number.isNaN(date.getTime()) ? '-' : date.toLocaleString()
  }

  if (loading) return (
    <PageContainer>
      <PageHeader
        title="Practice & Assessment Tests"
        description="Prepare for online placement rounds with timed topic-based tests."
      />
      <div className="grid gap-5 sm:grid-cols-2">
        {[1, 2, 3, 4].map((item) => (
          <Card key={item} className="p-6 space-y-4">
            <Skeleton className="h-6 w-3/4 rounded-lg" />
            <Skeleton className="h-12 w-full rounded-lg" />
            <div className="flex gap-2">
              <Skeleton className="h-6 w-20 rounded-md" />
              <Skeleton className="h-6 w-24 rounded-md" />
            </div>
            <Skeleton className="h-10 w-full rounded-xl pt-2" />
          </Card>
        ))}
      </div>
    </PageContainer>
  )

  const totalPages = Math.max(1, Math.ceil(total / limit))

  return (
    <PageContainer>
      <div className="border-b border-slate-200/80 pb-5">
        <div className="flex items-center gap-2">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Practice & Assessment Tests
          </h1>
          <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-700 border border-brand-200">
            {total} available
          </span>
        </div>
        <p className="mt-1 text-sm text-slate-500">
          Hone your DSA, Aptitude, and technical problem-solving skills under timed test conditions.
        </p>
      </div>

      {error && <Alert tone="error" title="Could not load tests">{error}</Alert>}

      {tests.length === 0 ? (
        <EmptyState
          icon={ListChecks}
          title="No tests available"
          description="There are no practice tests published yet. Check back soon for upcoming assessments."
        />
      ) : (
        <>
          <div className="grid gap-5 sm:grid-cols-2">
            {tests.map((test) => {
              const isOpen = openAttempts[test._id]
              const attempts = attemptData[test._id] || []
              const isAttemptLoading = attemptLoading[test._id]
              const attemptError = attemptErrors[test._id]

              return (
                <Card
                  key={test._id}
                  className="p-6 border border-slate-200/80 bg-white rounded-2xl shadow-xs hover:border-slate-300 transition duration-150 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h2 className="text-lg font-bold text-slate-900 line-clamp-1">
                          {test.title}
                        </h2>
                        {test.description && (
                          <p className="mt-1.5 text-xs text-slate-600 line-clamp-2 leading-relaxed">
                            {test.description}
                          </p>
                        )}
                      </div>
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                        <GraduationCap className="h-5 w-5" />
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap gap-2 text-xs">
                      <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 font-semibold text-slate-700 border border-slate-200/60">
                        <Clock3 className="h-3.5 w-3.5 text-slate-400" />
                        {test.duration} minutes
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 font-semibold text-slate-700 border border-slate-200/60">
                        <ListChecks className="h-3.5 w-3.5 text-slate-400" />
                        {test.totalMarks || 0} questions
                      </span>
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t border-slate-100">
                    <div className="flex items-center gap-3">
                      <Link to={`/student/tests/${test._id}/take`} className="flex-1">
                        <Button className="w-full font-semibold shadow-xs">
                          <Play className="h-3.5 w-3.5 fill-current" />
                          Start test
                        </Button>
                      </Link>
                      <Button
                        variant="secondary"
                        onClick={() => toggleAttempts(test._id)}
                        className="text-xs font-semibold"
                      >
                        <History className="h-3.5 w-3.5" />
                        {isOpen ? 'Hide history' : 'Past attempts'}
                        {isOpen ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                      </Button>
                    </div>

                    {/* Attempts Dropdown */}
                    {isOpen && (
                      <div className="mt-4 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 text-xs animate-in fade-in duration-150">
                        <p className="font-bold text-slate-800 mb-2">Previous Submissions</p>
                        {isAttemptLoading ? (
                          <Skeleton className="h-10 w-full rounded-lg" />
                        ) : attemptError ? (
                          <p className="text-rose-600">{attemptError}</p>
                        ) : attempts.length === 0 ? (
                          <p className="text-slate-500 italic">No previous attempts recorded.</p>
                        ) : (
                          <div className="space-y-2">
                            {attempts.map((att, idx) => (
                              <div
                                key={att._id || idx}
                                className="flex items-center justify-between rounded-lg bg-white p-2.5 border border-slate-200/60 shadow-2xs"
                              >
                                <div>
                                  <span className="font-semibold text-slate-800">
                                    Score: {att.score} / {att.total}
                                  </span>
                                  <span className="text-slate-400 ml-2 font-mono text-[10px]">
                                    ({Math.round((att.score / (att.total || 1)) * 100)}%)
                                  </span>
                                </div>
                                <span className="text-[11px] text-slate-500 tabular-nums">
                                  {formatDate(att.createdAt)}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </Card>
              )
            })}
          </div>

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
