import { useEffect, useState } from 'react'
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Filter,
  HelpCircle,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react'
import { toast } from 'sonner'
import api from '../api'
import { Alert, Badge, Button, Card, EmptyState, Field, Input, Modal, PageHeader, Select, Skeleton, Textarea } from '../components/ui'
import { PageContainer } from '../components/extras'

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
        correctAnswer:
          current.correctAnswer === previous
            ? options.includes(value)
              ? value
              : ''
            : current.correctAnswer,
      }
    })
  }

  const addOption = () => {
    setForm((current) => ({ ...current, options: [...current.options, ''] }))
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
      toast.success(editing ? 'Question updated' : 'Question added')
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
      toast.success('Question deleted successfully')
    } catch (err) {
      setDeleteError(err.response?.data?.message || 'Could not delete question')
    } finally {
      setDeleting(false)
    }
  }

  const totalPages = Math.max(1, Math.ceil(data.total / data.limit))

  return (
    <PageContainer>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200/80 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              Question Bank
            </h1>
            <span className="rounded-full bg-slate-100 text-slate-700 px-2.5 py-0.5 text-xs font-semibold border border-slate-200">
              {data.total} items
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-500">
            Create, categorize, and maintain problem sets across DSA, Aptitude, and Interview rounds.
          </p>
        </div>

        <Button onClick={openCreate} className="shrink-0 font-semibold shadow-xs">
          <Plus className="h-4 w-4" />
          Add Question
        </Button>
      </div>

      {/* Filters Bar */}
      <form onSubmit={submitFilters} className="flex flex-wrap items-center gap-2.5">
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

        <Select
          value={difficultyFilter}
          onChange={(event) => setDifficultyFilter(event.target.value)}
          className="w-full sm:w-36"
        >
          <option value="">All Difficulties</option>
          <option value="easy">Easy</option>
          <option value="medium">Medium</option>
          <option value="hard">Hard</option>
        </Select>

        <div className="relative flex-1 min-w-[180px] max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            value={topic}
            onChange={(event) => setTopic(event.target.value)}
            placeholder="Filter by topic name..."
            className="pl-9"
          />
        </div>

        <Button type="submit" variant="secondary" size="md" className="font-semibold text-xs shadow-2xs">
          Filter
        </Button>
      </form>

      {error && <Alert tone="error" title="Questions Error">{error}</Alert>}

      {loading ? (
        <Card className="overflow-hidden border border-slate-200/80 bg-white rounded-2xl shadow-xs">
          <div className="bg-slate-50 px-6 py-4 border-b border-slate-200/80">
            <Skeleton className="h-4 w-48" />
          </div>
          <div className="p-4 space-y-3">
            {[1, 2, 3, 4, 5].map((item) => (
              <Skeleton key={item} className="h-14 w-full rounded-xl" />
            ))}
          </div>
        </Card>
      ) : data.items.length === 0 ? (
        <EmptyState
          icon={HelpCircle}
          title="No questions found"
          description={
            appliedType || appliedDifficulty || appliedTopic
              ? 'No questions match your current filters. Try resetting or broadening filters.'
              : 'The question bank is empty. Add your first question to build placement tests.'
          }
          action={
            <Button onClick={openCreate}>
              <Plus className="h-4 w-4" />
              Add first question
            </Button>
          }
        />
      ) : (
        <>
          <Card className="overflow-hidden border border-slate-200/80 bg-white rounded-2xl shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50/80 border-b border-slate-200/80 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-6 py-3.5">Question & Topic</th>
                    <th className="px-6 py-3.5">Type</th>
                    <th className="px-6 py-3.5">Difficulty</th>
                    <th className="px-6 py-3.5">Correct Answer</th>
                    <th className="px-6 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.items.map((q) => {
                    const diffTone =
                      q.difficulty === 'hard'
                        ? 'red'
                        : q.difficulty === 'medium'
                        ? 'amber'
                        : 'green'
                    return (
                      <tr
                        key={q._id}
                        className="transition duration-150 hover:bg-slate-50/70 group"
                      >
                        <td className="px-6 py-4">
                          <p className="font-bold text-slate-900 group-hover:text-brand-600 line-clamp-1 transition-colors">
                            {q.title}
                          </p>
                          <span className="inline-block mt-0.5 text-xs font-semibold text-slate-500">
                            {q.topic}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <Badge tone="brand" className="font-semibold text-xs">
                            {q.type}
                          </Badge>
                        </td>
                        <td className="px-6 py-4">
                          <Badge tone={diffTone} className="capitalize font-semibold text-xs">
                            {q.difficulty}
                          </Badge>
                        </td>
                        <td className="px-6 py-4">
                          <span className="font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-md text-xs border border-emerald-200/60 truncate max-w-xs inline-block">
                            {q.correctAnswer}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              type="button"
                              onClick={() => openEdit(q)}
                              aria-label={`Edit ${q.title}`}
                              title="Edit question"
                              className="rounded-lg p-2 text-slate-600 hover:bg-brand-50 hover:text-brand-600 transition cursor-pointer"
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setDeleteError('')
                                setDeleteTarget(q)
                              }}
                              aria-label={`Delete ${q.title}`}
                              title="Delete question"
                              className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition cursor-pointer"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </Card>

          {data.total > 0 && totalPages > 1 && (
            <div className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white px-5 py-3.5 shadow-xs">
              <Button
                variant="secondary"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((v) => v - 1)}
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Previous
              </Button>
              <span className="text-xs font-semibold text-slate-600 tabular-nums">
                Page {page} of {totalPages}
              </span>
              <Button
                variant="secondary"
                size="sm"
                disabled={page >= totalPages}
                onClick={() => setPage((v) => v + 1)}
              >
                Next
                <ChevronRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          )}
        </>
      )}

      {/* Create / Edit Question Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Question' : 'Add Question to Bank'}
        size="lg"
        footer={
          <>
            <Button variant="secondary" disabled={saving} onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="question-form" loading={saving} className="shadow-xs font-semibold">
              {saving ? 'Saving...' : editing ? 'Update Question' : 'Save Question'}
            </Button>
          </>
        }
      >
        <form id="question-form" onSubmit={submitForm} className="space-y-5">
          <Field label="Question Title / Problem Statement" error={formError === 'Title is required' ? formError : ''}>
            <Textarea
              value={form.title}
              onChange={(event) => setForm({ ...form, title: event.target.value })}
              placeholder="Enter the question prompt clearly..."
              className="min-h-20"
              required
            />
          </Field>

          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Category / Type">
              <Select
                value={form.type}
                onChange={(event) => setForm({ ...form, type: event.target.value })}
              >
                <option value="DSA">DSA</option>
                <option value="Aptitude">Aptitude</option>
                <option value="Interview">Interview</option>
              </Select>
            </Field>

            <Field label="Difficulty Level">
              <Select
                value={form.difficulty}
                onChange={(event) => setForm({ ...form, difficulty: event.target.value })}
              >
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </Select>
            </Field>

            <Field label="Specific Topic" error={formError === 'Topic is required' ? formError : ''}>
              <Input
                value={form.topic}
                onChange={(event) => setForm({ ...form, topic: event.target.value })}
                placeholder="e.g. Arrays, Probability"
                required
              />
            </Field>
          </div>

          {/* Options List */}
          <div className="border-t border-slate-200/80 pt-4">
            <div className="flex items-center justify-between mb-3">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-700">
                Answer Options (Radio selects the correct answer)
              </label>
              <button
                type="button"
                onClick={addOption}
                className="text-xs font-semibold text-brand-600 hover:text-brand-700 flex items-center gap-1"
              >
                <Plus className="h-3.5 w-3.5" /> Add option
              </button>
            </div>

            <div className="space-y-2.5">
              {form.options.map((option, idx) => (
                <div key={idx} className="flex items-center gap-2.5">
                  <input
                    type="radio"
                    name="correct-answer"
                    checked={form.correctAnswer === option && option !== ''}
                    onChange={() => setForm({ ...form, correctAnswer: option })}
                    className="h-4 w-4 text-brand-600 focus:ring-brand-500 cursor-pointer"
                    title="Mark as correct answer"
                  />
                  <Input
                    value={option}
                    onChange={(event) => updateOption(idx, event.target.value)}
                    placeholder={`Option ${String.fromCharCode(65 + idx)}`}
                    className="flex-1"
                  />
                  {form.options.length > 2 && (
                    <button
                      type="button"
                      onClick={() => removeOption(idx)}
                      className="rounded-lg p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                      title="Remove option"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <Field label="Answer Explanation / Solution Hint">
            <Textarea
              value={form.explanation}
              onChange={(event) => setForm({ ...form, explanation: event.target.value })}
              placeholder="Why this is the correct answer and relevant time/space complexity..."
              className="min-h-20"
            />
          </Field>

          {formError && !['Title is required', 'Topic is required'].includes(formError) && (
            <Alert tone="error" title="Validation Error">
              {formError}
            </Alert>
          )}
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => {
          if (!deleting) setDeleteTarget(null)
        }}
        title="Confirm Question Deletion"
        footer={
          <>
            <Button variant="secondary" disabled={deleting} onClick={() => setDeleteTarget(null)}>
              Cancel
            </Button>
            <Button variant="danger" loading={deleting} onClick={confirmDelete}>
              {deleting ? 'Deleting...' : 'Delete Question'}
            </Button>
          </>
        }
      >
        <p className="text-sm text-slate-700 leading-relaxed">
          Are you sure you want to delete <span className="font-bold text-slate-900">{deleteTarget?.title}</span>? Existing tests using this question may be impacted.
        </p>
        {deleteError && (
          <Alert tone="error" className="mt-4" title="Deletion failed">
            {deleteError}
          </Alert>
        )}
      </Modal>
    </PageContainer>
  )
}
