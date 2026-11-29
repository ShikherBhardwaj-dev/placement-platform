import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronDown, ChevronUp, Clock3, ListChecks } from 'lucide-react'
import api from '../api'
import { Alert, Badge, Button, Card, EmptyState, PageHeader, Skeleton } from '../components/ui'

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
    <div className="space-y-6">
      <PageHeader title="Tests" description="Practice and improve your placement readiness." />
      <div className="grid gap-4 sm:grid-cols-2">{[1,2,3,4].map((item) => <Card key={item} className="p-5"><Skeleton className="h-6 w-2/3" /><Skeleton className="mt-4 h-4 w-full" /><Skeleton className="mt-6 h-10 w-full" /></Card>)}</div>
    </div>
  )

  const totalPages = Math.max(1, Math.ceil(total / limit))

  return (
    <div className="space-y-6">
      <PageHeader title="Tests" description="Practice and improve your placement readiness." />
        {error && <Alert tone="error" title="Could not load tests">{error}</Alert>}
        {tests.length === 0 ? (
          <EmptyState
            icon={ListChecks}
            title="No tests available"
            description="There are no practice tests available right now. Please check back later."
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {tests.map((test) => (
              <Card key={test._id} className="p-5 transition duration-200 hover:-translate-y-0.5 hover:shadow-md">
                <h2 className="text-lg font-semibold text-slate-900">{test.title}</h2>
                {test.description && <p className="mt-2 text-sm text-slate-600">{test.description}</p>}
                <div className="mt-4 flex flex-wrap gap-2">
                  <Badge tone="slate"><Clock3 className="mr-1 h-3.5 w-3.5" />{test.duration} minutes</Badge>
                  <Badge tone="slate"><ListChecks className="mr-1 h-3.5 w-3.5" />{test.totalMarks || 0} questions</Badge>
                </div>
                <div className="mt-5 flex flex-wrap gap-3">
                  <Link to={`/student/tests/${test._id}/take`}><Button>Start test</Button></Link>
                  <Button
                    type="button"
                    onClick={() => toggleAttempts(test._id)}
                    variant="secondary"
                  >
                    {openAttempts[test._id] ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                    {openAttempts[test._id] ? 'Hide attempts' : 'Past attempts'}
                  </Button>
                </div>

                {openAttempts[test._id] && (
                  <div className="mt-4 border-t border-slate-200 pt-4">
                    {attemptLoading[test._id] ? (
                      <div className="space-y-2"><Skeleton className="h-12 w-full" /><Skeleton className="h-12 w-full" /></div>
                    ) : (
                      <>
                        {attemptErrors[test._id] && <Alert tone="error" title="Could not load attempts">{attemptErrors[test._id]}</Alert>}
                        {!attemptErrors[test._id] && (attemptData[test._id]?.length || 0) === 0 && (
                          <p className="text-sm text-slate-600">No attempts yet.</p>
                        )}
                        {attemptData[test._id]?.length > 0 && (
                          <ul className="space-y-2">
                            {attemptData[test._id].map((attempt) => {
                              const percentage = attempt.total > 0
                                ? Math.round((attempt.score / attempt.total) * 1000) / 10
                                : 0
                              return (
                                <li key={attempt._id} className="flex items-center justify-between gap-3 rounded-lg bg-slate-50 px-3 py-3 text-sm text-slate-700 transition hover:bg-slate-100/70">
                                  <span><span className="font-medium">{attempt.score}/{attempt.total}</span><span className="ml-3 text-slate-500">{formatDate(attempt.submittedAt)}</span></span>
                                  <Badge tone={percentage >= 70 ? 'green' : percentage >= 40 ? 'amber' : 'red'}>{percentage}%</Badge>
                                </li>
                              )
                            })}
                          </ul>
                        )}
                      </>
                    )}
                  </div>
                )}
              </Card>
            ))}
          </div>
        )}
        {tests.length > 0 && totalPages > 1 && (
          <div className="mt-6 flex items-center justify-center gap-3">
            <Button variant="secondary" size="sm" disabled={page <= 1} onClick={() => setPage((value) => value - 1)}>Previous</Button>
            <span className="text-sm text-slate-600">Page {page} of {totalPages}</span>
            <Button variant="secondary" size="sm" disabled={page >= totalPages} onClick={() => setPage((value) => value + 1)}>Next</Button>
          </div>
        )}
    </div>
  )
}
