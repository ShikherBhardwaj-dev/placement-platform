import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search } from 'lucide-react'
import { toast } from 'sonner'
import api from '../api'
import { Alert, Badge, Button, Card, Field, Input, PageHeader, Select, Skeleton, Textarea } from '../components/ui'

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
    setSelected((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id])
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
      toast.success('Test created')
      navigate('/admin/tests')
    } catch (err) {
      setError(err.response?.data?.message || 'Could not create test')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Create test" description="Build a test from the question bank." />
      <form onSubmit={submit} className="pb-24">
        <Card className="overflow-hidden">
          <section className="p-5 sm:p-6">
            <h2 className="font-semibold text-slate-900">Basics</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Field label="Title" error={error === 'Title is required' ? error : ''}><Input value={title} onChange={(event) => setTitle(event.target.value)} /></Field>
              <Field label="Duration (minutes)" error={error === 'Duration must be greater than 0' ? error : ''}><Input type="number" min="0.01" step="1" value={duration} onChange={(event) => setDuration(event.target.value)} /></Field>
            </div>
            <div className="mt-4"><Field label="Description"><Textarea value={description} onChange={(event) => setDescription(event.target.value)} /></Field></div>
          </section>
          <section className="border-t border-slate-200 p-5 sm:p-6">
            <h2 className="font-semibold text-slate-900">Questions</h2>
            <div className="mt-4 flex flex-wrap gap-2">
              <Select value={typeFilter} onChange={(event) => setTypeFilter(event.target.value)} className="w-full sm:w-40"><option value="">All types</option><option value="DSA">DSA</option><option value="Aptitude">Aptitude</option><option value="Interview">Interview</option></Select>
              <div className="relative w-full sm:max-w-xs"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><Input value={topicFilter} onChange={(event) => setTopicFilter(event.target.value)} placeholder="Search topic" className="pl-9" /></div>
            </div>
            {loading ? <div className="mt-4 space-y-2">{[1,2,3].map((item) => <Skeleton key={item} className="h-14 w-full" />)}</div> : questions.length === 0 ? (
              <p className="mt-4 text-sm text-slate-500">No questions found.</p>
            ) : (
              <div className="mt-4 max-h-96 divide-y divide-slate-100 overflow-y-auto rounded-lg border border-slate-200">
                {questions.map((question) => (
                  <label key={question._id} className={`flex cursor-pointer items-start gap-3 px-4 py-3 text-sm ${selected.includes(question._id) ? 'bg-brand-50' : 'hover:bg-slate-50'}`}>
                    <input type="checkbox" checked={selected.includes(question._id)} onChange={() => toggleQuestion(question._id)} className="mt-1 accent-brand-600" />
                    <span><span className="block font-medium text-slate-900">{question.title}</span><span className="mt-1 inline-flex flex-wrap gap-1"><Badge tone="slate">{question.type}</Badge><Badge tone={question.difficulty === 'hard' ? 'red' : question.difficulty === 'medium' ? 'amber' : 'green'}>{question.difficulty}</Badge><Badge tone="slate">{question.topic}</Badge></span></span>
                  </label>
                ))}
              </div>
            )}
          </section>
          {error && error !== 'Title is required' && error !== 'Duration must be greater than 0' && <div className="p-5 sm:p-6"><Alert tone="error" title="Could not create test">{error}</Alert></div>}
        </Card>
        {error === 'Select at least 1 question' && <div className="mt-4"><Alert tone="error" title="Question selection required">{error}</Alert></div>}
        <div className="fixed bottom-0 left-0 right-0 z-30 border-t border-slate-200 bg-white/95 px-4 py-3 backdrop-blur lg:left-64">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
            <span className="font-medium text-slate-700">{selected.length} selected</span>
            <div className="flex gap-2"><Button type="button" variant="secondary" disabled={saving} onClick={() => navigate('/admin/tests')}>Cancel</Button><Button type="submit" loading={saving}>{saving ? 'Creating...' : 'Create test'}</Button></div>
          </div>
        </div>
      </form>
    </div>
  )
}
