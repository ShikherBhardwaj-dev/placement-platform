import { Link, Navigate, useLocation } from 'react-router-dom'
import {
  ArrowLeft,
  BarChart3,
  CheckCircle2,
  ChevronRight,
  GraduationCap,
  RotateCcw,
  Sparkles,
  Trophy,
  XCircle,
} from 'lucide-react'
import { Badge, Button, Card, PageHeader } from '../components/ui'
import { PageContainer } from '../components/extras'

export default function TestResult() {
  const { state } = useLocation()
  const result = state?.result

  if (!result) return <Navigate to="/student/tests" replace />

  const percentage = result.total > 0
    ? Math.round((result.score / result.total) * 1000) / 10
    : 0
  const ringColor = percentage >= 70 ? '#10b981' : percentage >= 40 ? '#f59e0b' : '#f43f5e'
  const review = Array.isArray(result.review) ? result.review : []
  const correctCount = review.filter((r) => r.correct).length
  const incorrectCount = review.length - correctCount

  return (
    <PageContainer>
      {/* Page Header */}
      <div className="border-b border-slate-200/80 pb-5">
        <Link
          to="/student/tests"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-brand-600 transition mb-3"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to practice tests</span>
        </Link>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
          Assessment Performance Summary
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Detailed evaluation of your answers, accuracy rate, and question-by-question breakdown.
        </p>
      </div>

      {/* Hero Score Card */}
      <Card className="p-8 border border-slate-200/80 bg-white rounded-2xl shadow-xs">
        <div className="flex flex-col items-center justify-center sm:flex-row sm:gap-12 text-center sm:text-left">
          {/* Circular Score Gauge */}
          <div className="relative h-48 w-48 shrink-0">
            <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
              <circle
                cx="60"
                cy="60"
                r="50"
                fill="none"
                stroke="#f1f5f9"
                strokeWidth="10"
              />
              <circle
                cx="60"
                cy="60"
                r="50"
                fill="none"
                stroke={ringColor}
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={`${2 * Math.PI * 50}`}
                strokeDashoffset={`${2 * Math.PI * 50 * (1 - percentage / 100)}`}
                className="transition-all duration-1000 ease-out"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-4xl font-extrabold tracking-tight text-slate-900 tabular-nums">
                {percentage}%
              </span>
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider mt-0.5">
                Accuracy
              </span>
            </div>
          </div>

          {/* Score Details */}
          <div className="mt-6 sm:mt-0 flex flex-col justify-center">
            <div className="inline-flex items-center justify-center sm:justify-start gap-1.5 mb-2">
              <Trophy className="h-4 w-4 text-amber-500" />
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wide">
                Final Result
              </span>
            </div>
            <p className="text-3xl sm:text-4xl font-extrabold text-slate-900 tabular-nums">
              {result.score} <span className="text-xl text-slate-400 font-semibold">/ {result.total}</span>
            </p>

            <div className="mt-3 flex flex-wrap items-center justify-center sm:justify-start gap-2">
              <Badge
                tone={percentage >= 70 ? 'green' : percentage >= 40 ? 'amber' : 'red'}
                className="text-xs font-bold py-1 px-3"
              >
                {percentage >= 70 ? 'Strong Performance' : percentage >= 40 ? 'Good Effort' : 'Needs Practice'}
              </Badge>
              <span className="text-xs text-slate-500 font-medium">
                {correctCount} correct • {incorrectCount} incorrect
              </span>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/student/tests">
                <Button variant="secondary" size="sm" className="font-semibold text-xs">
                  <RotateCcw className="h-3.5 w-3.5" />
                  Try another test
                </Button>
              </Link>
              <Link to="/student/progress">
                <Button size="sm" className="font-semibold text-xs shadow-xs">
                  <BarChart3 className="h-3.5 w-3.5" />
                  View overall progress
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </Card>

      {/* Question Review Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">
            Question-by-Question Review
          </h2>
          <span className="text-xs font-semibold text-slate-500">
            {review.length} Questions
          </span>
        </div>

        <div className="space-y-3.5">
          {review.map((item, index) => {
            const isCorrect = item.correct
            return (
              <Card
                key={item.questionId || index}
                className={`p-5 sm:p-6 rounded-2xl border transition ${
                  isCorrect
                    ? 'border-emerald-200/80 bg-white'
                    : 'border-rose-200/80 bg-white'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-xs font-bold text-slate-700 mt-0.5">
                      {index + 1}
                    </span>
                    <div>
                      <h3 className="font-bold text-slate-900 text-sm sm:text-base">
                        {item.title}
                      </h3>
                      {item.topic && (
                        <span className="inline-block mt-1 text-[11px] font-semibold text-slate-500 uppercase tracking-wide">
                          {item.topic}
                        </span>
                      )}
                    </div>
                  </div>

                  <span
                    className={`shrink-0 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold border ${
                      isCorrect
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                        : 'border-rose-200 bg-rose-50 text-rose-700'
                    }`}
                  >
                    {isCorrect ? (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5" /> Correct
                      </>
                    ) : (
                      <>
                        <XCircle className="h-3.5 w-3.5" /> Incorrect
                      </>
                    )}
                  </span>
                </div>

                {/* Answers Comparison */}
                <div className="mt-4 grid gap-3 rounded-xl bg-slate-50/70 p-3.5 sm:grid-cols-2 text-xs border border-slate-100">
                  <div>
                    <span className="text-slate-500 font-medium">Your answer:</span>
                    <p className={`mt-0.5 font-bold ${isCorrect ? 'text-emerald-700' : 'text-rose-700'}`}>
                      {item.selected || 'Not answered'}
                    </p>
                  </div>
                  <div>
                    <span className="text-slate-500 font-medium">Correct answer:</span>
                    <p className="mt-0.5 font-bold text-emerald-800">
                      {item.correctAnswer}
                    </p>
                  </div>
                </div>

                {/* Explanation */}
                {item.explanation && (
                  <div className="mt-3 text-xs leading-relaxed text-slate-600 bg-indigo-50/40 p-3 rounded-xl border border-indigo-100/60">
                    <span className="font-bold text-indigo-900 mr-1">Explanation:</span>
                    {item.explanation}
                  </div>
                )}
              </Card>
            )
          })}
        </div>
      </div>
    </PageContainer>
  )
}
