import { useEffect, useState } from 'react'
import { HelpCircle, Pencil, Plus, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import api from '../api'
import { Alert, Badge, Button, Card, EmptyState, Field, Input, Modal, PageHeader, Select, Skeleton, Textarea } from '../components/ui'

const emptyForm = { title: '', type: 'DSA', difficulty: 'easy', topic: '', explanation: '', options: ['', ''], correctAnswer: '' }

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
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleteError, setDeleteError] = useState('')
  const [deleting, setDeleting] = useState(false)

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
  const openCreate = () => { setEditing(null); setForm({ ...emptyForm, options: ['', ''] }); setFormError(''); setModalOpen(true) }
  const openEdit = (question) => {
    setEditing(question)
    setForm({ title: question.title || '', type: question.type || 'DSA', difficulty: question.difficulty || 'easy', topic: question.topic || '', explanation: question.explanation || '', options: Array.isArray(question.options) ? [...question.options] : ['', ''], correctAnswer: question.correctAnswer || '' })
    setFormError('')
    setModalOpen(true)
  }
  const updateOption = (index, value) => {
    setForm((current) => {
      const options = [...current.options]
      const previous = options[index]
      options[index] = value
      return { ...current, options, correctAnswer: current.correctAnswer === previous ? (options.includes(value) ? value : '') : current.correctAnswer }
    })
  }
  const removeOption = (index) => {
    setForm((current) => {
      if (current.options.length <= 2) return current
      const removed = current.options[index]
      const options = current.options.filter((_, optionIndex) => optionIndex !== index)
      return { ...current, options, correctAnswer: current.correctAnswer === removed ? '' : current.correctAnswer }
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
    const payload = { title: form.title.trim(), type: form.type, difficulty: form.difficulty, topic: form.topic.trim(), explanation: form.explanation, options, correctAnswer: form.correctAnswer }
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
      toast.success(editing ? 'Question updated' : 'Question created')
    } catch (err) {
      setFormError(err.response?.data?.message || 'Could not save question')
    } finally {
      setSaving(false)
    }
  }
  const confirmDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    setDeleteError('')
    try {
      await api.delete(`/questions/${deleteTarget._id}`)
      const params = { page, limit: 10 }
      if (appliedType) params.type = appliedType
      if (appliedDifficulty) params.difficulty = appliedDifficulty
      if (appliedTopic) params.topic = appliedTopic
      const response = await api.get('/questions', { params })
      setData(response.data.data)
      setDeleteTarget(null)
      toast.success('Question deleted')
    } catch (err) {
      setDeleteError(err.response?.data?.message || 'Could not delete question')
    } finally {
      setDeleting(false)
    }
  }
  const totalPages = Math.max(1, Math.ceil(data.total / data.limit))

  return (
    <div className="space-y-6">
      <PageHeader title="Questions" description="Manage the preparation question bank." actions={<Button onClick={openCreate}><Plus className="h-4 w-4" />Add question</Button>} />
      <form onSubmit={submitFilters} className="flex flex-wrap gap-2">
        <Select value={typeFilter} onChange={(event) => setTypeFilter(event.target.value)} className="w-full sm:w-40"><option value="">All types</option><option value="DSA">DSA</option><option value="Aptitude">Aptitude</option><option value="Interview">Interview</option></Select>
        <Select value={difficultyFilter} onChange={(event) => setDifficultyFilter(event.target.value)} className="w-full sm:w-44"><option value="">All difficulties</option><option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option></Select>
        <Input value={topic} onChange={(event) => setTopic(event.target.value)} placeholder="Topic" className="w-full sm:max-w-xs" />
        <Button type="submit">Filter</Button>
      </form>
      {error && <Alert tone="error" title="Could not load questions">{error}</Alert>}
      {loading ? <Card className="overflow-hidden"><div className="bg-slate-50 px-4 py-3"><Skeleton className="h-4 w-full" /></div><div className="space-y-1 p-2">{[1,2,3,4,5].map((item) => <Skeleton key={item} className="h-12 w-full" />)}</div></Card> : data.items.length === 0 ? (
        <EmptyState
          icon={HelpCircle}
          title="No questions found"
          description="No questions match the current filters. Add a question to grow the bank."
          action={<Button onClick={openCreate}><Plus className="h-4 w-4" />Add question</Button>}
        />
      ) : (
        <>
          <Card className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr><th className="px-4 py-3">Title</th><th className="px-4 py-3">Type</th><th className="px-4 py-3">Difficulty</th><th className="px-4 py-3">Topic</th><th className="px-4 py-3 text-right">Actions</th></tr></thead><tbody className="divide-y divide-slate-100">{data.items.map((question) => <tr key={question._id} className="transition hover:bg-slate-50"><td className="px-4 py-3 font-medium text-slate-900">{question.title}</td><td className="px-4 py-3"><Badge tone="brand">{question.type}</Badge></td><td className="px-4 py-3"><Badge tone={question.difficulty === 'easy' ? 'green' : question.difficulty === 'hard' ? 'red' : 'amber'}>{question.difficulty}</Badge></td><td className="px-4 py-3 text-slate-700">{question.topic}</td><td className="px-4 py-3"><div className="flex justify-end gap-1"><button type="button" onClick={() => openEdit(question)} aria-label={`Edit ${question.title}`} title="Edit" className="rounded-lg p-2 text-brand-600 transition hover:bg-brand-50"><Pencil className="h-4 w-4" /></button><button type="button" onClick={() => { setDeleteError(''); setDeleteTarget(question) }} aria-label={`Delete ${question.title}`} title="Delete" className="rounded-lg p-2 text-red-600 transition hover:bg-red-50"><Trash2 className="h-4 w-4" /></button></div></td></tr>)}</tbody></table></Card>
          {data.total > 0 && <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-4 py-3"><Button variant="secondary" size="sm" disabled={page <= 1} onClick={() => setPage((value) => value - 1)}>Previous</Button><span className="text-sm text-slate-600">Page {page} of {totalPages}</span><Button variant="secondary" size="sm" disabled={page >= totalPages} onClick={() => setPage((value) => value + 1)}>Next</Button></div>}
        </>
      )}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit question' : 'Add question'} size="lg" footer={<><Button variant="secondary" disabled={saving} onClick={() => setModalOpen(false)}>Cancel</Button><Button type="submit" form="question-form" loading={saving}>{saving ? 'Saving...' : 'Save'}</Button></>}>
        <form id="question-form" onSubmit={submitForm} className="space-y-5">
          <section><h3 className="font-semibold text-slate-900">Basics</h3><div className="mt-4 space-y-4"><Field label="Title" error={formError === 'Title is required' ? formError : ''}><Input value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} /></Field><div className="grid gap-4 sm:grid-cols-2"><Field label="Type"><Select value={form.type} onChange={(event) => setForm({ ...form, type: event.target.value })}><option value="DSA">DSA</option><option value="Aptitude">Aptitude</option><option value="Interview">Interview</option></Select></Field><Field label="Difficulty"><Select value={form.difficulty} onChange={(event) => setForm({ ...form, difficulty: event.target.value })}><option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option></Select></Field></div><Field label="Topic" error={formError === 'Topic is required' ? formError : ''}><Input value={form.topic} onChange={(event) => setForm({ ...form, topic: event.target.value })} /></Field></div></section>
          <section className="border-t border-slate-200 pt-5"><h3 className="font-semibold text-slate-900">Options</h3><div className="mt-4 space-y-2">{form.options.map((option, index) => <div key={index} className="flex items-center gap-2"><input type="radio" name="correctAnswer" checked={Boolean(option.trim()) && form.correctAnswer === option} onChange={() => setForm({ ...form, correctAnswer: option })} aria-label={`Mark option ${index + 1} as correct`} /><Input value={option} onChange={(event) => updateOption(index, event.target.value)} placeholder={`Option ${index + 1}`} /><button type="button" disabled={form.options.length <= 2} onClick={() => removeOption(index)} aria-label={`Remove option ${index + 1}`} title="Remove" className="rounded-lg p-2 text-red-600 hover:bg-red-50 disabled:opacity-40"><Trash2 className="h-4 w-4" /></button></div>)}</div><Button type="button" variant="secondary" size="sm" className="mt-3" onClick={() => setForm((current) => ({ ...current, options: [...current.options, ''] }))}><Plus className="h-4 w-4" />Add option</Button></section>
          <section className="border-t border-slate-200 pt-5"><h3 className="font-semibold text-slate-900">Explanation</h3><div className="mt-4"><Field label="Explanation"><Textarea value={form.explanation} onChange={(event) => setForm({ ...form, explanation: event.target.value })} /></Field></div></section>
          {formError && !['Title is required','Topic is required'].includes(formError) && <Alert tone="error" title="Could not save question">{formError}</Alert>}
        </form>
      </Modal>
      <Modal open={Boolean(deleteTarget)} onClose={() => { if (!deleting) setDeleteTarget(null) }} title="Delete question" footer={<><Button variant="secondary" disabled={deleting} onClick={() => setDeleteTarget(null)}>Cancel</Button><Button variant="danger" loading={deleting} onClick={confirmDelete}>{deleting ? 'Deleting...' : 'Delete'}</Button></>}><p className="text-sm text-slate-700">Delete <span className="font-medium">{deleteTarget?.title}</span>? This action cannot be undone.</p>{deleteError && <Alert tone="error" className="mt-4" title="Could not delete question">{deleteError}</Alert>}</Modal>
    </div>
  )
}
