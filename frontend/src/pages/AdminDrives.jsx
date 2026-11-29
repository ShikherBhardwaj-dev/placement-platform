import { useEffect, useState } from 'react'
import { BriefcaseBusiness, Pencil, Plus, Search, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import api from '../api'
import { Alert, Badge, Button, Card, EmptyState, Field, Input, Modal, PageHeader, Select, Skeleton, Textarea } from '../components/ui'

const emptyForm = {
  companyId: '', title: '', description: '', package: '', location: '', applicationDeadline: '', status: 'open',
  minCgpa: '0', maxBacklogs: '0', branches: '', requiredSkills: '',
}

export default function AdminDrives() {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [appliedSearch, setAppliedSearch] = useState('')
  const [appliedStatus, setAppliedStatus] = useState('')
  const [page, setPage] = useState(1)
  const [data, setData] = useState({ items: [], page: 1, limit: 10, total: 0 })
  const [companies, setCompanies] = useState([])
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
    const loadCompanies = async () => {
      try {
        const response = await api.get('/companies', { params: { page: 1, limit: 100 } })
        if (active) setCompanies(response.data.data.items || [])
      } catch (err) {
        if (active) setError(err.response?.data?.message || 'Could not load companies')
      }
    }
    loadCompanies()
    return () => { active = false }
  }, [])

  useEffect(() => {
    let active = true
    const loadDrives = async () => {
      setLoading(true)
      setError('')
      try {
        const params = { page, limit: 10 }
        if (appliedSearch) params.search = appliedSearch
        if (appliedStatus) params.status = appliedStatus
        const response = await api.get('/drives', { params })
        if (active) setData(response.data.data)
      } catch (err) {
        if (active) setError(err.response?.data?.message || 'Could not load drives')
      } finally {
        if (active) setLoading(false)
      }
    }
    loadDrives()
    return () => { active = false }
  }, [page, appliedSearch, appliedStatus])

  const submitFilters = (event) => {
    event.preventDefault()
    setPage(1)
    setAppliedSearch(search.trim())
    setAppliedStatus(statusFilter)
  }

  const openCreate = () => {
    setEditing(null)
    setForm(emptyForm)
    setFormError('')
    setModalOpen(true)
  }

  const openEdit = (drive) => {
    setEditing(drive)
    const deadline = drive.applicationDeadline ? new Date(drive.applicationDeadline) : null
    setForm({
      companyId: typeof drive.companyId === 'object' ? drive.companyId?._id || '' : drive.companyId || '',
      title: drive.title || '',
      description: drive.description || '',
      package: drive.package || '',
      location: drive.location || '',
      applicationDeadline: deadline && !Number.isNaN(deadline.getTime()) ? deadline.toISOString().slice(0, 10) : '',
      status: drive.status || 'open',
      minCgpa: String(drive.eligibility?.minCgpa ?? 0),
      maxBacklogs: String(drive.eligibility?.maxBacklogs ?? 0),
      branches: (drive.eligibility?.branches || []).join(', '),
      requiredSkills: (drive.eligibility?.requiredSkills || []).join(', '),
    })
    setFormError('')
    setModalOpen(true)
  }

  const submitForm = async (event) => {
    event.preventDefault()
    setFormError('')
    if (!form.companyId) return setFormError('Company is required')
    if (!form.title.trim()) return setFormError('Title is required')
    if (!form.applicationDeadline || Number.isNaN(new Date(form.applicationDeadline).getTime())) return setFormError('Valid application deadline is required')
    const minCgpa = Number(form.minCgpa)
    const maxBacklogs = Number(form.maxBacklogs)
    if (!Number.isFinite(minCgpa) || minCgpa < 0 || minCgpa > 10) return setFormError('minCgpa must be a number between 0 and 10')
    if (!Number.isFinite(maxBacklogs) || maxBacklogs < 0) return setFormError('maxBacklogs must be a non-negative number')
    const commaArray = (value) => value.split(',').map((item) => item.trim()).filter(Boolean)
    const payload = {
      companyId: form.companyId, title: form.title.trim(), description: form.description.trim(), package: form.package.trim(),
      location: form.location.trim(), applicationDeadline: form.applicationDeadline, status: form.status,
      eligibility: { minCgpa, maxBacklogs, branches: commaArray(form.branches), requiredSkills: commaArray(form.requiredSkills) },
    }
    setSaving(true)
    try {
      if (editing) await api.put(`/drives/${editing._id}`, payload)
      else await api.post('/drives', payload)
      setModalOpen(false)
      setPage(1)
      const params = { page: 1, limit: 10 }
      if (appliedSearch) params.search = appliedSearch
      if (appliedStatus) params.status = appliedStatus
      const response = await api.get('/drives', { params })
      setData(response.data.data)
      toast.success(editing ? 'Drive updated' : 'Drive created')
    } catch (err) {
      setFormError(err.response?.data?.message || 'Could not save drive')
    } finally {
      setSaving(false)
    }
  }

  const confirmDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    setDeleteError('')
    try {
      await api.delete(`/drives/${deleteTarget._id}`)
      const params = { page, limit: 10 }
      if (appliedSearch) params.search = appliedSearch
      if (appliedStatus) params.status = appliedStatus
      const response = await api.get('/drives', { params })
      setData(response.data.data)
      setDeleteTarget(null)
      toast.success('Drive deleted')
    } catch (err) {
      setDeleteError(err.response?.data?.message || 'Could not delete drive')
    } finally {
      setDeleting(false)
    }
  }

  const formatDate = (value) => {
    if (!value) return '-'
    const date = new Date(value)
    return Number.isNaN(date.getTime()) ? '-' : date.toLocaleDateString()
  }
  const totalPages = Math.max(1, Math.ceil(data.total / data.limit))

  return (
    <div className="space-y-6">
      <PageHeader title="Drives" description="Manage placement drives and eligibility." actions={<Button onClick={openCreate}><Plus className="h-4 w-4" />Add drive</Button>} />
      <form onSubmit={submitFilters} className="flex flex-wrap items-center gap-2">
        <div className="relative w-full sm:max-w-xs">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search drives" className="pl-9" />
        </div>
        <Select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="w-full sm:w-40">
          <option value="">All statuses</option><option value="open">Open</option><option value="closed">Closed</option>
        </Select>
        <Button type="submit">Filter</Button>
      </form>
      {error && <Alert tone="error" title="Could not load drives">{error}</Alert>}
      {loading ? (
        <Card className="overflow-hidden"><div className="bg-slate-50 px-4 py-3"><Skeleton className="h-4 w-full" /></div><div className="space-y-1 p-2">{[1,2,3,4,5].map((item) => <Skeleton key={item} className="h-12 w-full" />)}</div></Card>
      ) : data.items.length === 0 ? (
        <EmptyState
          icon={BriefcaseBusiness}
          title="No drives found"
          description="No drives match the current filters. Create a drive to get started."
          action={<Button onClick={openCreate}><Plus className="h-4 w-4" />Add drive</Button>}
        />
      ) : (
        <>
          <Card className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr><th className="px-4 py-3">Title</th><th className="px-4 py-3">Company</th><th className="px-4 py-3">Package</th><th className="px-4 py-3">Deadline</th><th className="px-4 py-3">Status</th><th className="px-4 py-3 text-right">Actions</th></tr></thead>
              <tbody className="divide-y divide-slate-100">
                {data.items.map((drive) => (
                  <tr key={drive._id} className="transition hover:bg-slate-50">
                    <td className="px-4 py-3 font-medium text-slate-900">{drive.title || '-'}</td><td className="px-4 py-3 text-slate-700">{drive.companyId?.name || '-'}</td><td className="px-4 py-3 text-slate-700">{drive.package || '-'}</td><td className="px-4 py-3 text-slate-700">{formatDate(drive.applicationDeadline)}</td>
                    <td className="px-4 py-3"><Badge tone={drive.status === 'open' ? 'green' : 'slate'}>{drive.status || '-'}</Badge></td>
                    <td className="px-4 py-3"><div className="flex justify-end gap-1"><button type="button" onClick={() => openEdit(drive)} aria-label={`Edit ${drive.title}`} title="Edit" className="rounded-lg p-2 text-brand-600 transition hover:bg-brand-50"><Pencil className="h-4 w-4" /></button><button type="button" onClick={() => { setDeleteError(''); setDeleteTarget(drive) }} aria-label={`Delete ${drive.title}`} title="Delete" className="rounded-lg p-2 text-red-600 transition hover:bg-red-50"><Trash2 className="h-4 w-4" /></button></div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
          {data.total > 0 && <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-4 py-3"><Button variant="secondary" size="sm" disabled={page <= 1} onClick={() => setPage((value) => value - 1)}>Previous</Button><span className="text-sm text-slate-600">Page {page} of {totalPages}</span><Button variant="secondary" size="sm" disabled={page >= totalPages} onClick={() => setPage((value) => value + 1)}>Next</Button></div>}
        </>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit drive' : 'Add drive'} size="lg" footer={<><Button variant="secondary" disabled={saving} onClick={() => setModalOpen(false)}>Cancel</Button><Button type="submit" form="drive-form" loading={saving}>{saving ? 'Saving...' : 'Save'}</Button></>}>
        <form id="drive-form" onSubmit={submitForm} className="space-y-5">
          <section><h3 className="font-semibold text-slate-900">Basics</h3><div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field label="Company" error={formError === 'Company is required' ? formError : ''}><Select value={form.companyId} onChange={(event) => setForm({ ...form, companyId: event.target.value })}><option value="">Select a company</option>{companies.map((company) => <option key={company._id} value={company._id}>{company.name}</option>)}</Select></Field>
            <Field label="Status"><Select value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })}><option value="open">Open</option><option value="closed">Closed</option></Select></Field>
            <Field label="Title" error={formError === 'Title is required' ? formError : ''}><Input value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} /></Field>
            <Field label="Application deadline" error={formError === 'Valid application deadline is required' ? formError : ''}><Input type="date" value={form.applicationDeadline} onChange={(event) => setForm({ ...form, applicationDeadline: event.target.value })} /></Field>
            <Field label="Package"><Input value={form.package} onChange={(event) => setForm({ ...form, package: event.target.value })} /></Field>
            <Field label="Location"><Input value={form.location} onChange={(event) => setForm({ ...form, location: event.target.value })} /></Field>
          </div></section>
          <section className="border-t border-slate-200 pt-5"><h3 className="font-semibold text-slate-900">Description</h3><div className="mt-4"><Field label="Description"><Textarea value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} /></Field></div></section>
          <section className="border-t border-slate-200 pt-5"><h3 className="font-semibold text-slate-900">Eligibility</h3><div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field label="Minimum CGPA" error={formError === 'minCgpa must be a number between 0 and 10' ? formError : ''}><Input type="number" min="0" max="10" step="0.1" value={form.minCgpa} onChange={(event) => setForm({ ...form, minCgpa: event.target.value })} /></Field>
            <Field label="Maximum backlogs" error={formError === 'maxBacklogs must be a non-negative number' ? formError : ''}><Input type="number" min="0" step="1" value={form.maxBacklogs} onChange={(event) => setForm({ ...form, maxBacklogs: event.target.value })} /></Field>
            <Field label="Branches" hint="Comma-separated"><Input value={form.branches} onChange={(event) => setForm({ ...form, branches: event.target.value })} /></Field>
            <Field label="Required skills" hint="Comma-separated"><Input value={form.requiredSkills} onChange={(event) => setForm({ ...form, requiredSkills: event.target.value })} /></Field>
          </div></section>
          {formError && !['Company is required','Title is required','Valid application deadline is required','minCgpa must be a number between 0 and 10','maxBacklogs must be a non-negative number'].includes(formError) && <Alert tone="error" title="Could not save drive">{formError}</Alert>}
        </form>
      </Modal>

      <Modal open={Boolean(deleteTarget)} onClose={() => { if (!deleting) setDeleteTarget(null) }} title="Delete drive" footer={<><Button variant="secondary" disabled={deleting} onClick={() => setDeleteTarget(null)}>Cancel</Button><Button variant="danger" loading={deleting} onClick={confirmDelete}>{deleting ? 'Deleting...' : 'Delete'}</Button></>}>
        <p className="text-sm text-slate-700">Delete <span className="font-medium">{deleteTarget?.title}</span>? This action cannot be undone.</p>
        {deleteError && <Alert tone="error" className="mt-4" title="Could not delete drive">{deleteError}</Alert>}
      </Modal>
    </div>
  )
}
