import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api'
import ErrorMessage from '../components/ErrorMessage'
import Loader from '../components/Loader'

export default function StudentProgress() {
  const [progress, setProgress] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    const loadProgress = async () => {
      setLoading(true)
      setError('')
      try {
        const response = await api.get('/progress/me')
        if (active) setProgress(response.data.data)
      } catch (err) {
        if (active) setError(err.response?.data?.message || 'Could not load progress')
      } finally {
        if (active) setLoading(false)
      }
    }
    loadProgress()
    return () => { active = false }
  }, [])

  if (loading) return <Loader label="Loading progress..." />

  const topics = Array.isArray(progress?.topics) ? progress.topics : []

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900">My Progress</h1>
      <ErrorMessage message={error} />

      {progress?.testsTaken === 0 ? (
        <div className="mt-6 rounded-xl border border-slate-200 bg-white p-6 text-center">
          <p className="text-slate-600">You have not taken any tests yet.</p>
          <Link to="/student/tests" className="mt-4 inline-block rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700">
            Browse tests
          </Link>
        </div>
      ) : (
        progress && (
          <>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-200 bg-white p-5">
                <p className="text-sm text-slate-600">Tests taken</p>
                <p className="mt-1 text-3xl font-bold text-slate-900">{progress.testsTaken}</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-5">
                <p className="text-sm text-slate-600">Average percent</p>
                <p className="mt-1 text-3xl font-bold text-slate-900">{progress.averagePercent}%</p>
              </div>
            </div>

            <div className="mt-6 space-y-4 rounded-xl border border-slate-200 bg-white p-5">
              {topics.length === 0 ? (
                <p className="text-sm text-slate-600">No topic progress available.</p>
              ) : (
                topics.map((topic) => (
                  <div key={topic.topic}>
                    <div className="mb-2 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-slate-900">{topic.topic}</span>
                        {topic.accuracy < 50 && (
                          <span className="rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700">
                            Needs work
                          </span>
                        )}
                      </div>
                      <span className="text-sm text-slate-600">{topic.correct}/{topic.attempted}</span>
                    </div>
                    <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-indigo-600"
                        style={{ width: `${Math.max(0, Math.min(100, topic.accuracy))}%` }}
                      />
                    </div>
                  </div>
                ))
              )}
            </div>
          </>
        )
      )}
    </div>
  )
}
