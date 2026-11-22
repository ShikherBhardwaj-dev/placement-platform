import { Link, Navigate, useLocation } from 'react-router-dom'

export default function TestResult() {
  const { state } = useLocation()
  const result = state?.result

  if (!result) return <Navigate to="/student/tests" replace />

  const percentage = result.total > 0
    ? Math.round((result.score / result.total) * 1000) / 10
    : 0
  const scoreStyle = percentage >= 70
    ? 'border-green-200 bg-green-50 text-green-700'
    : percentage >= 40
      ? 'border-amber-200 bg-amber-50 text-amber-700'
      : 'border-red-200 bg-red-50 text-red-700'
  const review = Array.isArray(result.review) ? result.review : []

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900">Test result</h1>
      <div className={`mt-6 rounded-xl border p-6 ${scoreStyle}`}>
        <p className="text-sm font-medium">Score</p>
        <p className="mt-1 text-3xl font-bold">{result.score} / {result.total}</p>
        <p className="mt-1 text-lg font-semibold">{percentage}%</p>
      </div>

      <div className="mt-6 space-y-4">
        {review.map((item, index) => (
          <article key={item.questionId || index} className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-start justify-between gap-3">
              <h2 className="font-semibold text-slate-900">{item.title}</h2>
              <span className={`shrink-0 rounded-full border px-2.5 py-1 text-xs font-medium ${
                item.correct
                  ? 'border-green-200 bg-green-50 text-green-700'
                  : 'border-red-200 bg-red-50 text-red-700'
              }`}>
                {item.correct ? 'Correct' : 'Incorrect'}
              </span>
            </div>
            {item.topic && <p className="mt-1 text-sm text-slate-500">{item.topic}</p>}
            <div className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
              <p className="text-slate-700"><span className="font-medium">Your answer:</span> {item.selected || 'Not answered'}</p>
              <p className="text-slate-700"><span className="font-medium">Correct answer:</span> {item.correctAnswer}</p>
            </div>
            {item.explanation && <p className="mt-3 text-sm text-slate-600">{item.explanation}</p>}
          </article>
        ))}
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <Link to="/student/tests" className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
          Back to tests
        </Link>
        <Link to="/student/progress" className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700">
          View progress
        </Link>
      </div>
    </div>
  )
}
