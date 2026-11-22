import { Link, Navigate, useLocation } from 'react-router-dom'
import { Badge, Button, Card, PageHeader } from '../components/ui'

export default function TestResult() {
  const { state } = useLocation()
  const result = state?.result

  if (!result) return <Navigate to="/student/tests" replace />

  const percentage = result.total > 0
    ? Math.round((result.score / result.total) * 1000) / 10
    : 0
  const ringColor = percentage >= 70 ? '#16a34a' : percentage >= 40 ? '#d97706' : '#dc2626'
  const review = Array.isArray(result.review) ? result.review : []

  return (
    <div className="space-y-6">
      <PageHeader title="Test result" description={`${result.score} of ${result.total} questions answered correctly.`} />
      <Card className="flex flex-col items-center p-6 sm:flex-row sm:justify-center sm:gap-8">
        <div className="relative h-44 w-44">
          <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
            <circle cx="60" cy="60" r="52" fill="none" stroke="#e2e8f0" strokeWidth="10" />
            <circle cx="60" cy="60" r="52" fill="none" stroke={ringColor} strokeWidth="10" strokeLinecap="round"
              strokeDasharray={`${2 * Math.PI * 52}`} strokeDashoffset={`${2 * Math.PI * 52 * (1 - percentage / 100)}`} />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-3xl font-semibold text-slate-900">{percentage}%</span>
            <span className="mt-1 text-sm text-slate-500">Score</span>
          </div>
        </div>
        <div className="mt-4 text-center sm:mt-0 sm:text-left">
          <p className="text-sm text-slate-500">Final result</p>
          <p className="mt-1 text-2xl font-semibold text-slate-900">{result.score} / {result.total}</p>
          <Badge tone={percentage >= 70 ? 'green' : percentage >= 40 ? 'amber' : 'red'} className="mt-3">
            {percentage >= 70 ? 'Strong result' : percentage >= 40 ? 'Keep practicing' : 'Needs improvement'}
          </Badge>
        </div>
      </Card>

      <div className="mt-6 space-y-4">
        {review.map((item, index) => (
          <Card key={item.questionId || index} className={`border-l-4 p-5 ${item.correct ? 'border-l-green-500' : 'border-l-red-500'}`}>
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
          </Card>
        ))}
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <Link to="/student/tests"><Button variant="secondary">Back to tests</Button></Link>
        <Link to="/student/progress"><Button>View progress</Button></Link>
      </div>
    </div>
  )
}
