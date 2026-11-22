import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api'
import ErrorMessage from '../components/ErrorMessage'
import Loader from '../components/Loader'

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

  if (loading) return <Loader label="Loading tests..." />

  const totalPages = Math.max(1, Math.ceil(total / limit))

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900">Tests</h1>
      <div className="mt-6">
        <ErrorMessage message={error} />
        {tests.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-6 text-center">
            <p className="text-slate-600">No tests available.</p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {tests.map((test) => (
              <article key={test._id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <h2 className="text-lg font-semibold text-slate-900">{test.title}</h2>
                {test.description && <p className="mt-2 text-sm text-slate-600">{test.description}</p>}
                <div className="mt-4 flex gap-5 text-sm text-slate-700">
                  <span><strong>{test.duration}</strong> minutes</span>
                  <span><strong>{test.totalMarks || 0}</strong> questions</span>
                </div>
                <div className="mt-5 flex flex-wrap gap-3">
                  <Link
                    to={`/student/tests/${test._id}/take`}
                    className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
                  >
                    Start test
                  </Link>
                  <button
                    type="button"
                    onClick={() => toggleAttempts(test._id)}
                    className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                  >
                    {openAttempts[test._id] ? 'Hide past attempts' : 'Past attempts'}
                  </button>
                </div>

                {openAttempts[test._id] && (
                  <div className="mt-4 border-t border-slate-200 pt-4">
                    {attemptLoading[test._id] ? (
                      <Loader label="Loading attempts..." />
                    ) : (
                      <>
                        <ErrorMessage message={attemptErrors[test._id]} />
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
                                <li key={attempt._id} className="rounded-md bg-slate-50 px-3 py-2 text-sm text-slate-700">
                                  <span className="font-medium">{attempt.score}/{attempt.total}</span>
                                  <span className="ml-2">{percentage}%</span>
                                  <span className="ml-3 text-slate-500">{formatDate(attempt.submittedAt)}</span>
                                </li>
                              )
                            })}
                          </ul>
                        )}
                      </>
                    )}
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
        {tests.length > 0 && totalPages > 1 && (
          <div className="mt-6 flex items-center justify-center gap-3">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((value) => value - 1)}
              className="rounded-md border border-slate-300 px-3 py-1.5 text-sm disabled:opacity-40"
            >
              Previous
            </button>
            <span className="text-sm text-slate-600">Page {page} of {totalPages}</span>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((value) => value + 1)}
              className="rounded-md border border-slate-300 px-3 py-1.5 text-sm disabled:opacity-40"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
