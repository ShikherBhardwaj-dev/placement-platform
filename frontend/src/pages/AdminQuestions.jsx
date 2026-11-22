import { useEffect, useState } from 'react'
import api from '../api'
import ErrorMessage from '../components/ErrorMessage'
import Loader from '../components/Loader'

const emptyForm = {
  title: '',
  type: 'DSA',
  difficulty: 'easy',
  topic: '',
  explanation: '',
  options: ['', ''],
  correctAnswer: '',
}

export default function AdminQuestions() {
  const [typeFilter, setTypeFilter] = useState('')
  const [difficultyFilter, setDifficultyFilter] = useState('')
  const [topic, setTopic] = useState('')
  const [appliedTopic, setAppliedTopic] = useState('')
  const [appliedType, setAppliedType] = useState('')
  const [appliedDifficulty, setAppliedDifficulty] = useState('')
  const [page, setPage] = useState(1)
  const [data, setData] = useState({ items: [], page: 1, limit: 10, total: 0 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    let active = true
    const loadQuestions = async () => {
      setLoading(true)
      setError('')
      try {
        const params = { page, limit: 10 }
        if (appliedType) params.type = appliedType
        if (appliedDifficulty) params.difficulty = appliedDifficulty
        if (appliedTopic) params.topic = appliedTopic
        const response = await api.get('/questions', { params })
        if (active) setData(response.data.data)
      } catch (err) {
        if (active) setError(err.response?.data?.message || 'Could not load questions')
      } finally {
        if (active) setLoading(false)
      }
    }
    loadQuestions()
    return () => { active = false }
  }, [page, appliedType, appliedDifficulty, appliedTopic])

  const submitFilters = (event) => {
    event.preventDefault()
    setPage(1)
    setAppliedType(typeFilter)
    setAppliedDifficulty(difficultyFilter)
    setAppliedTopic(topic.trim())
  }

  const openCreate = () => {
    setEditing(null)
    setForm({ ...emptyForm, options: ['', ''] })
    setFormError('')
    setModalOpen(true)
  }

  const openEdit = (question) => {
    setEditing(question)
    setForm({
      title: question.title || '',
      type: question.type || 'DSA',
      difficulty: question.difficulty || 'easy',
      topic: question.topic || '',
      explanation: question.explanation || '',
      options: Array.isArray(question.options) ? [...question.options] : ['', ''],
      correctAnswer: question.correctAnswer || '',
    })
    setFormError('')
    setModalOpen(true)
  }

  const updateOption = (index, value) => {
    setForm((current) => {
      const options = [...current.options]
      const previous = options[index]
      options[index] = value
      return {
        ...current,
        options,
        correctAnswer: current.correctAnswer === previous ? (options.includes(value) ? value : '') : current.correctAnswer,
      }
    })
  }

  const removeOption = (index) => {
    setForm((current) => {
      if (current.options.length <= 2) return current
      const removed = current.options[index]
      const options = current.options.filter((_, optionIndex) => optionIndex !== index)
      return {
        ...current,
        options,
        correctAnswer: current.correctAnswer === removed ? '' : current.correctAnswer,
      }
    })
  }

  const submitForm = async (event) => {
    event.preventDefault()
    setFormError('')
    if (!form.title.trim()) return setFormError('Title is required')
    if (!form.topic.trim()) return setFormError('Topic is required')

    const options = form.options.map((option) => option.trim())
    if (options.length < 2) return setFormError('At least 2 options are required')
    if (options.some((option) => !option)) return setFormError('Options cannot be empty')
    if (new Set(options).size !== options.length) return setFormError('Options must be unique')
    if (!options.includes(form.correctAnswer)) return setFormError('Select a correct answer from the options')

    const payload = {
      title: form.title.trim(),
      type: form.type,
      difficulty: form.difficulty,
      topic: form.topic.trim(),
      explanation: form.explanation,
      options,
      correctAnswer: form.correctAnswer,
    }
    setSaving(true)
    try {
      if (editing) await api.put(`/questions/${editing._id}`, payload)
      else await api.post('/questions', payload)
      setModalOpen(false)
      setPage(1)
      const params = { page: 1, limit: 10 }
      if (appliedType) params.type = appliedType
      if (appliedDifficulty) params.difficulty = appliedDifficulty
      if (appliedTopic) params.topic = appliedTopic
      const response = await api.get('/questions', { params })
      setData(response.data.data)
    } catch (err) {
      setFormError(err.response?.data?.message || 'Could not save question')
    } finally {
      setSaving(false)
    }
  }

  const deleteQuestion = async (question) => {
    if (!window.confirm(`Delete ${question.title}?`)) return
    try {
      await api.delete(`/questions/${question._id}`)
      const params = { page, limit: 10 }
      if (appliedType) params.type = appliedType
      if (appliedDifficulty) params.difficulty = appliedDifficulty
      if (appliedTopic) params.topic = appliedTopic
      const response = await api.get('/questions', { params })
      setData(response.data.data)
    } catch (err) {
      setError(err.response?.data?.message || 'Could not delete question')
    }
  }

  const totalPages = Math.max(1, Math.ceil(data.total / data.limit))

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900">Questions</h1>
        <button type="button" onClick={openCreate} className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700">Add question</button>
      </div>

      <form onSubmit={submitFilters} className="mt-5 flex flex-wrap gap-2">
        <select value={typeFilter} onChange={(event) => setTypeFilter(event.target.value)} className="rounded-md border border-slate-300 px-3 py-2">
          <option value="">All types</option>
          <option value="DSA">DSA</option>
          <option value="Aptitude">Aptitude</option>
          <option value="Interview">Interview</option>
        </select>
        <select value={difficultyFilter} onChange={(event) => setDifficultyFilter(event.target.value)} className="rounded-md border border-slate-300 px-3 py-2">
          <option value="">All difficulties</option>
          <option value="easy">Easy</option>
          <option value="medium">Medium</option>
          <option value="hard">Hard</option>
        </select>
        <input value={topic} onChange={(event) => setTopic(event.target.value)} placeholder="Topic"
          className="w-full max-w-xs rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100" />
        <button type="submit" className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700">Filter</button>
      </form>

      <div className="mt-6">
        <ErrorMessage message={error} />
        {loading ? <Loader label="Loading questions..." /> : (
          <>
            {data.items.length === 0 ? (
              <p className="rounded-xl border border-slate-200 bg-white p-6 text-center text-slate-600">No questions found.</p>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                    <tr>
                      <th className="px-4 py-3 font-medium">Title</th>
                      <th className="px-4 py-3 font-medium">Type</th>
                      <th className="px-4 py-3 font-medium">Difficulty</th>
                      <th className="px-4 py-3 font-medium">Topic</th>
                      <th className="px-4 py-3 font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {data.items.map((question) => (
                      <tr key={question._id}>
                        <td className="px-4 py-3 font-medium text-slate-900">{question.title}</td>
                        <td className="px-4 py-3 text-slate-700">{question.type}</td>
                        <td className="px-4 py-3 text-slate-700">{question.difficulty}</td>
                        <td className="px-4 py-3 text-slate-700">{question.topic}</td>
                        <td className="px-4 py-3">
                          <button type="button" onClick={() => openEdit(question)} className="mr-3 text-indigo-600 hover:text-indigo-800">Edit</button>
                          <button type="button" onClick={() => deleteQuestion(question)} className="text-red-600 hover:text-red-800">Delete</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {data.total > 0 && (
              <div className="mt-6 flex items-center justify-between rounded-lg border border-slate-200 bg-white px-4 py-3">
                <button type="button" disabled={page <= 1} onClick={() => setPage((current) => current - 1)} className="rounded-md border border-slate-300 px-3 py-1.5 text-sm disabled:opacity-50">Previous</button>
                <span className="text-sm text-slate-600">Page {page} of {totalPages}</span>
                <button type="button" disabled={page >= totalPages} onClick={() => setPage((current) => current + 1)} className="rounded-md border border-slate-300 px-3 py-1.5 text-sm disabled:opacity-50">Next</button>
              </div>
            )}
          </>
        )}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white p-6 shadow-xl">
            <h2 className="text-lg font-semibold text-slate-900">{editing ? 'Edit question' : 'Add question'}</h2>
            <form onSubmit={submitForm} className="mt-4 space-y-4">
              <label className="block text-sm font-medium text-slate-700">Title
                <input value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2" />
              </label>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="text-sm font-medium text-slate-700">Type
                  <select value={form.type} onChange={(event) => setForm({ ...form, type: event.target.value })} className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2">
                    <option value="DSA">DSA</option>
                    <option value="Aptitude">Aptitude</option>
                    <option value="Interview">Interview</option>
                  </select>
                </label>
                <label className="text-sm font-medium text-slate-700">Difficulty
                  <select value={form.difficulty} onChange={(event) => setForm({ ...form, difficulty: event.target.value })} className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2">
                    <option value="easy">Easy</option>
                    <option value="medium">Medium</option>
                    <option value="hard">Hard</option>
                  </select>
                </label>
              </div>
              <label className="block text-sm font-medium text-slate-700">Topic
                <input value={form.topic} onChange={(event) => setForm({ ...form, topic: event.target.value })} className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2" />
              </label>
              <label className="block text-sm font-medium text-slate-700">Explanation
                <textarea value={form.explanation} onChange={(event) => setForm({ ...form, explanation: event.target.value })} rows="3" className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2" />
              </label>
              <fieldset className="rounded-lg border border-slate-200 p-4">
                <legend className="px-2 text-sm font-semibold text-slate-900">Options</legend>
                <div className="space-y-2">
                  {form.options.map((option, index) => (
                    <div key={index} className="flex gap-2">
                      <input value={option} onChange={(event) => updateOption(index, event.target.value)} placeholder={`Option ${index + 1}`} className="w-full rounded-md border border-slate-300 px-3 py-2" />
                      <button type="button" disabled={form.options.length <= 2} onClick={() => removeOption(index)} className="rounded-md border border-slate-300 px-3 py-2 text-red-600 disabled:opacity-50">Remove</button>
                    </div>
                  ))}
                </div>
                <button type="button" onClick={() => setForm((current) => ({ ...current, options: [...current.options, ''] }))} className="mt-3 rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-700">Add option</button>
              </fieldset>
              <label className="block text-sm font-medium text-slate-700">Correct answer
                <select value={form.correctAnswer} onChange={(event) => setForm({ ...form, correctAnswer: event.target.value })} className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2">
                  <option value="">Select the correct option</option>
                  {form.options.map((option, index) => option.trim() && <option key={index} value={option}>{option}</option>)}
                </select>
              </label>
              <ErrorMessage message={formError} />
              <div className="flex justify-end gap-2">
                <button type="button" disabled={saving} onClick={() => setModalOpen(false)} className="rounded-md border border-slate-300 px-4 py-2 text-sm text-slate-700">Cancel</button>
                <button type="submit" disabled={saving} className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-50">{saving ? 'Saving...' : 'Save'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
