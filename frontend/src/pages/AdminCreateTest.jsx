import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Clock3,
  Filter,
  GraduationCap,
  ListChecks,
  Plus,
  Save,
  Search,
} from 'lucide-react'
import { toast } from 'sonner'
import api from '../api'
import { Alert, Badge, Button, Card, Field, Input, PageHeader, Select, Skeleton, Textarea } from '../components/ui'
import { PageContainer } from '../components/extras'

export default function AdminCreateTest() {
  const navigate = useNavigate()
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [duration, setDuration] = useState('')
  const [typeFilter, setTypeFilter] = useState('')
  const [topicFilter, setTopicFilter] = useState('')
  const [questions, setQuestions] = useState([])
  const [selected, setSelected] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    const loadQuestions = async () => {
      setLoading(true)
      setError('')
      try {
        const params = { page: 1, limit: 100 }
        if (typeFilter) params.type = typeFilter
        if (topicFilter) params.topic = topicFilter
        const response = await api.get('/questions', { params })
        if (active) setQuestions(response.data.data.items || [])
      } catch (err) {
        if (active) setError(err.response?.data?.message || 'Could not load questions')
      } finally {
        if (active) setLoading(false)
      }
    }
    loadQuestions()
    return () => { active = false }
  }, [typeFilter, topicFilter])

  const toggleQuestion = (id) => {
    setSelected((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id]
    )
  }

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    if (!title.trim()) {
      setError('Title is required')
      return
    }
    const durationValue = Number(duration)
    if (!Number.isFinite(durationValue) || durationValue <= 0) {
      setError('Duration must be greater than 0')
      return
    }
    if (selected.length < 1) {
      setError('Select at least 1 question')
      return
    }
    setSaving(true)
    try {
      await api.post('/tests', {
        title: title.trim(),
        description,
        questions: selected,
        duration: durationValue,
      })
      toast.success('Test created successfully')
      navigate('/admin/tests')
    } catch (err) {
      setError(err.response?.data?.message || 'Could not create test')
    } finally {
      setSaving(false)
    }
  }

  return (
    <PageContainer>
      {/* Header */}
      <div className="border-b border-slate-200/80 pb-5">
        <Link
          to="/admin/tests"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-brand-600 transition mb-3"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to tests</span>
        </Link>
        <div className="flex items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              Create Practice Test
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Assemble questions into a timed assessment for students.
            </p>
          </div>
          <div className="hidden sm:flex items-center gap-2">
            <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-bold text-brand-700 border border-brand-200">
              {selected.length} questions chosen
            </span>
          </div>
        </div>
      </div>

      {error && <Alert tone="error" title="Creation Error">{error}</Alert>}

      <form onSubmit={submit} className="space-y-6 pb-20">
        {/* Step 1: Basics Card */}
        <Card className="p-6 sm:p-8 border border-slate-200/80 bg-white rounded-2xl shadow-xs">
          <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-brand-600">
              <ListChecks className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">Test Specifications</h2>
              <p className="text-xs text-slate-500">Title, time duration, and student instructions</p>
            </div>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <Field label="Test Title" error={error === 'Title is required' ? error : ''}>
              <Input
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="e.g. Data Structures & Algorithms Assessment 1"
                required
              />
            </Field>

            <Field label="Duration (Minutes)" error={error === 'Duration must be greater than 0' ? error : ''}>
              <Input
                type="number"
                min="1"
                step="1"
                value={duration}
                onChange={(event) => setDuration(event.target.value)}
                placeholder="30"
                required
              />
            </Field>
          </div>

          <div className="mt-4">
            <Field label="Description & Instructions">
              <Textarea
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="Guidelines, topic scope, and marking rules for students..."
                className="min-h-20"
              />
            </Field>
          </div>
        </Card>

        {/* Step 2: Select Questions Card */}
        <Card className="p-6 sm:p-8 border border-slate-200/80 bg-white rounded-2xl shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                <GraduationCap className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">Select Questions</h2>
                <p className="text-xs text-slate-500">Pick items from question bank to include in this test</p>
              </div>
            </div>

            <span className="inline-flex items-center rounded-lg bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700">
              Selected: <span className="text-brand-600 ml-1">{selected.length}</span>
            </span>
          </div>

          {/* Filters inside question picker */}
          <div className="mt-4 flex flex-wrap items-center gap-2.5">
            <Select
              value={typeFilter}
              onChange={(event) => setTypeFilter(event.target.value)}
              className="w-full sm:w-36"
            >
              <option value="">All Types</option>
              <option value="DSA">DSA</option>
              <option value="Aptitude">Aptitude</option>
              <option value="Interview">Interview</option>
            </Select>

            <div className="relative flex-1 min-w-[200px] max-w-sm">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input
                value={topicFilter}
                onChange={(event) => setTopicFilter(event.target.value)}
                placeholder="Search by topic..."
                className="pl-9"
              />
            </div>
          </div>

          {/* Question List */}
          <div className="mt-5">
            {loading ? (
              <div className="space-y-2">
                {[1, 2, 3, 4].map((item) => (
                  <Skeleton key={item} className="h-16 w-full rounded-xl" />
                ))}
              </div>
            ) : questions.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/50 p-8 text-center text-xs text-slate-500">
                No questions found matching your filter criteria.
              </div>
            ) : (
              <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
                {questions.map((q) => {
                  const isChecked = selected.includes(q._id)
                  return (
                    <label
                      key={q._id}
                      className={`flex items-start gap-3.5 rounded-xl border p-3.5 transition duration-150 cursor-pointer ${
                        isChecked
                          ? 'border-brand-500 bg-brand-50/50 ring-1 ring-brand-500/20'
                          : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50/60 bg-white'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => toggleQuestion(q._id)}
                        className="mt-1 h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500 cursor-pointer"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs sm:text-sm font-bold text-slate-900 leading-snug">
                          {q.title}
                        </p>
                        <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11px]">
                          <span className="font-semibold text-brand-700 bg-brand-50 px-2 py-0.5 rounded-md border border-brand-200">
                            {q.type}
                          </span>
                          <span className="font-medium text-slate-600">
                            Topic: {q.topic}
                          </span>
                          <span className="text-slate-400">•</span>
                          <span className="capitalize font-semibold text-slate-600">
                            {q.difficulty}
                          </span>
                        </div>
                      </div>
                    </label>
                  )
                })}
              </div>
            )}
          </div>
        </Card>

        {/* Submit Actions Bar */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <Link to="/admin/tests">
            <Button variant="secondary" size="lg" disabled={saving}>
              Cancel
            </Button>
          </Link>
          <Button
            type="submit"
            loading={saving}
            size="lg"
            className="font-bold shadow-md shadow-brand-500/20 px-8"
          >
            <Save className="h-4 w-4" />
            {saving ? 'Creating Test...' : 'Publish Test'}
          </Button>
        </div>
      </form>
    </PageContainer>
  )
}
