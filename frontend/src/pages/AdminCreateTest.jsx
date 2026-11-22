import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api'
import ErrorMessage from '../components/ErrorMessage'
import Loader from '../components/Loader'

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
      navigate('/admin/tests')
    } catch (err) {
      setError(err.response?.data?.message || 'Could not create test')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900">Create test</h1>
      <form onSubmit={submit} className="mt-6 space-y-5 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-medium text-slate-700">Title
            <input value={title} onChange={(event) => setTitle(event.target.value)} className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2" />
          </label>
          <label className="text-sm font-medium text-slate-700">Duration (minutes)
            <input type="number" min="0.01" step="1" value={duration} onChange={(event) => setDuration(event.target.value)} className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2" />
          </label>
        </div>
        <label className="block text-sm font-medium text-slate-700">Description
          <textarea value={description} onChange={(event) => setDescription(event.target.value)} rows="3" className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2" />
        </label>

        <fieldset className="rounded-lg border border-slate-200 p-4">
          <legend className="px-2 text-sm font-semibold text-slate-900">Questions</legend>
          <div className="mb-4 flex flex-wrap gap-2">
            <select value={typeFilter} onChange={(event) => setTypeFilter(event.target.value)} className="rounded-md border border-slate-300 px-3 py-2">
              <option value="">All types</option>
              <option value="DSA">DSA</option>
              <option value="Aptitude">Aptitude</option>
              <option value="Interview">Interview</option>
            </select>
            <input value={topicFilter} onChange={(event) => setTopicFilter(event.target.value)} placeholder="Topic"
              className="w-full max-w-xs rounded-md border border-slate-300 px-3 py-2" />
          </div>
          <p className="mb-3 text-sm text-slate-600">{selected.length} selected</p>
          {loading ? <Loader label="Loading questions..." /> : (
            questions.length === 0 ? (
              <p className="text-sm text-slate-600">No questions found.</p>
            ) : (
              <div className="max-h-80 divide-y divide-slate-100 overflow-y-auto border-t border-slate-100">
                {questions.map((question) => (
                  <label key={question._id} className="flex items-start gap-3 py-3 text-sm">
                    <input type="checkbox" checked={selected.includes(question._id)} onChange={() => toggleQuestion(question._id)} className="mt-1" />
                    <span>
                      <span className="block font-medium text-slate-900">{question.title}</span>
                      <span className="text-slate-600">{question.type} - {question.difficulty} - {question.topic}</span>
                    </span>
                  </label>
                ))}
              </div>
            )
          )}
        </fieldset>

        <ErrorMessage message={error} />
        <div className="flex justify-end gap-2">
          <button type="button" disabled={saving} onClick={() => navigate('/admin/tests')} className="rounded-md border border-slate-300 px-4 py-2 text-sm text-slate-700">Cancel</button>
          <button type="submit" disabled={saving} className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-50">
            {saving ? 'Creating...' : 'Create test'}
          </button>
        </div>
      </form>
    </div>
  )
}
