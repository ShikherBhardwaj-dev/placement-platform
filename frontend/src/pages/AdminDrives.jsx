import { useEffect, useState } from 'react'
import {
  BriefcaseBusiness,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Filter,
  MapPin,
  Package,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react'
import { toast } from 'sonner'
import api from '../api'
import { Alert, Badge, Button, Card, EmptyState, Field, Input, Modal, PageHeader, Select, Skeleton, Textarea } from '../components/ui'
import { CompanyAvatar, PageContainer } from '../components/extras'

const emptyForm = {
  companyId: '',
  title: '',
  description: '',
  package: '',
  location: '',
  applicationDeadline: '',
  status: 'open',
  minCgpa: '0',
  maxBacklogs: '0',
  branches: '',
  requiredSkills: '',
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

    const payload = {
      companyId: form.companyId,
      title: form.title.trim(),
      description: form.description.trim(),
      package: form.package.trim(),
      location: form.location.trim(),
      status: form.status,
      eligibility: {
        minCgpa: form.minCgpa === '' ? 0 : Number(form.minCgpa),
        maxBacklogs: form.maxBacklogs === '' ? 0 : Number(form.maxBacklogs),
        branches: form.branches.split(',').map((b) => b.trim()).filter(Boolean),
        requiredSkills: form.requiredSkills.split(',').map((s) => s.trim()).filter(Boolean),
      },
    }
    if (form.applicationDeadline) payload.applicationDeadline = form.applicationDeadline

    setSaving(true)
    try {
      if (editing) await api.put(`/drives/${editing._id}`, payload)
      else await api.post('/drives', payload)
      setModalOpen(false)
      const params = { page: 1, limit: 10, ...(appliedSearch ? { search: appliedSearch } : {}), ...(appliedStatus ? { status: appliedStatus } : {}) }
      const response = await api.get('/drives', { params })
      setData(response.data.data)
      toast.success(editing ? 'Drive updated successfully' : 'Drive created successfully')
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
      const params = { page, limit: 10, ...(appliedSearch ? { search: appliedSearch } : {}), ...(appliedStatus ? { status: appliedStatus } : {}) }
      const response = await api.get('/drives', { params })
      setData(response.data.data)
      setDeleteTarget(null)
      toast.success('Drive deleted successfully')
    } catch (err) {
      setDeleteError(err.response?.data?.message || 'Could not delete drive')
    } finally {
      setDeleting(false)
    }
  }

  const formatDate = (value) => {
    if (!value) return '-'
    const date = new Date(value)
    return Number.isNaN(date.getTime())
      ? '-'
      : date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
  }

  const totalPages = Math.max(1, Math.ceil(data.total / data.limit))

  return (
    <PageContainer>
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200/80 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              Placement Drives
            </h1>
            <span className="rounded-full bg-slate-100 text-slate-700 px-2.5 py-0.5 text-xs font-semibold border border-slate-200">
              {data.total} drives
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-500">
            Publish recruitment campaigns, configure eligibility thresholds, and track schedules.
          </p>
        </div>

        <Button onClick={openCreate} className="shrink-0 font-semibold shadow-xs">
          <Plus className="h-4 w-4" />
          Create Drive
        </Button>
      </div>

      {/* Filters Toolbar */}
      <form onSubmit={submitFilters} className="flex flex-wrap items-center gap-2.5">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search drives by title..."
            className="pl-9"
          />
        </div>
        <Select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
          className="w-36"
        >
          <option value="">All Statuses</option>
          <option value="open">Open</option>
          <option value="closed">Closed</option>
        </Select>
        <Button type="submit" variant="secondary" size="md" className="font-semibold text-xs shadow-2xs">
          Filter
        </Button>
      </form>

      {error && <Alert tone="error" title="Drives Error">{error}</Alert>}

      {loading ? (
        <Card className="overflow-hidden border border-slate-200/80 bg-white rounded-2xl shadow-xs">
          <div className="bg-slate-50 px-6 py-4 border-b border-slate-200/80">
            <Skeleton className="h-4 w-48" />
          </div>
          <div className="p-4 space-y-3">
            {[1, 2, 3, 4, 5].map((item) => (
              <Skeleton key={item} className="h-12 w-full rounded-xl" />
            ))}
          </div>
        </Card>
      ) : data.items.length === 0 ? (
        <EmptyState
          icon={BriefcaseBusiness}
          title="No placement drives found"
          description={
            appliedSearch || appliedStatus
              ? 'No drives match your selected filters. Reset filters or try another search.'
              : 'There are no placement drives created yet. Click below to publish your first drive.'
          }
          action={
            <Button onClick={openCreate}>
              <Plus className="h-4 w-4" />
              Create placement drive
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
                    <th className="px-6 py-3.5">Drive & Company</th>
                    <th className="px-6 py-3.5">Package</th>
                    <th className="px-6 py-3.5">Location</th>
                    <th className="px-6 py-3.5">Deadline</th>
                    <th className="px-6 py-3.5">Status</th>
                    <th className="px-6 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.items.map((drive) => {
                    const companyName = drive.companyId?.name || 'Company'
                    return (
                      <tr
                        key={drive._id}
                        className="transition duration-150 hover:bg-slate-50/70 group"
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <CompanyAvatar name={companyName} className="h-9 w-9 text-xs shadow-2xs" />
                            <div>
                              <p className="font-bold text-slate-900 group-hover:text-brand-600 transition-colors">
                                {drive.title}
                              </p>
                              <p className="text-xs text-slate-500 font-medium">{companyName}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="font-semibold text-slate-800 text-xs">
                            {drive.package || '-'}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-xs text-slate-600">
                          {drive.location || 'Multiple'}
                        </td>
                        <td className="px-6 py-4 text-xs text-slate-600 tabular-nums">
                          {formatDate(drive.applicationDeadline)}
                        </td>
                        <td className="px-6 py-4">
                          <Badge tone={drive.status === 'open' ? 'green' : 'slate'} className="font-semibold text-xs">
                            {drive.status}
                          </Badge>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              type="button"
                              onClick={() => openEdit(drive)}
                              aria-label={`Edit ${drive.title}`}
                              title="Edit drive"
                              className="rounded-lg p-2 text-slate-600 hover:bg-brand-50 hover:text-brand-600 transition cursor-pointer"
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setDeleteError('')
                                setDeleteTarget(drive)
                              }}
                              aria-label={`Delete ${drive.title}`}
                              title="Delete drive"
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

      {/* Create / Edit Drive Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Placement Drive' : 'Create Placement Drive'}
        size="lg"
        footer={
          <>
            <Button variant="secondary" disabled={saving} onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="drive-form" loading={saving} className="shadow-xs font-semibold">
              {saving ? 'Saving...' : editing ? 'Update Drive' : 'Publish Drive'}
            </Button>
          </>
        }
      >
        <form id="drive-form" onSubmit={submitForm} className="space-y-6">
          <section>
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-600 mb-3">
              Role & Company Details
            </h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Recruiting Company" error={formError === 'Company is required' ? formError : ''}>
                <Select
                  value={form.companyId}
                  onChange={(event) => setForm({ ...form, companyId: event.target.value })}
                  required
                >
                  <option value="">Select partner company...</option>
                  {companies.map((c) => (
                    <option key={c._id} value={c._id}>{c.name}</option>
                  ))}
                </Select>
              </Field>

              <Field label="Drive Title / Designation" error={formError === 'Title is required' ? formError : ''}>
                <Input
                  value={form.title}
                  onChange={(event) => setForm({ ...form, title: event.target.value })}
                  placeholder="e.g. Graduate Software Engineer"
                  required
                />
              </Field>

              <Field label="Package / CTC Offer">
                <Input
                  value={form.package}
                  onChange={(event) => setForm({ ...form, package: event.target.value })}
                  placeholder="e.g. 12 LPA"
                />
              </Field>

              <Field label="Job Location">
                <Input
                  value={form.location}
                  onChange={(event) => setForm({ ...form, location: event.target.value })}
                  placeholder="e.g. Bengaluru / Hybrid"
                />
              </Field>

              <Field label="Application Deadline">
                <Input
                  type="date"
                  value={form.applicationDeadline}
                  onChange={(event) => setForm({ ...form, applicationDeadline: event.target.value })}
                />
              </Field>

              <Field label="Status">
                <Select
                  value={form.status}
                  onChange={(event) => setForm({ ...form, status: event.target.value })}
                >
                  <option value="open">Open (Accepting applications)</option>
                  <option value="closed">Closed</option>
                </Select>
              </Field>
            </div>

            <div className="mt-4">
              <Field label="Job Description & Responsibilities">
                <Textarea
                  value={form.description}
                  onChange={(event) => setForm({ ...form, description: event.target.value })}
                  placeholder="Role overview, responsibilities, and interview process..."
                  className="min-h-24"
                />
              </Field>
            </div>
          </section>

          <section className="border-t border-slate-200/80 pt-5">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-600 mb-3">
              Eligibility Thresholds
            </h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Minimum CGPA (0.0 - 10.0)">
                <Input
                  type="number"
                  step="0.1"
                  min="0"
                  max="10"
                  value={form.minCgpa}
                  onChange={(event) => setForm({ ...form, minCgpa: event.target.value })}
                />
              </Field>

              <Field label="Maximum Allowed Backlogs">
                <Input
                  type="number"
                  min="0"
                  value={form.maxBacklogs}
                  onChange={(event) => setForm({ ...form, maxBacklogs: event.target.value })}
                />
              </Field>

              <Field label="Eligible Branches (comma-separated)">
                <Input
                  value={form.branches}
                  onChange={(event) => setForm({ ...form, branches: event.target.value })}
                  placeholder="CSE, IT, ECE"
                />
              </Field>

              <Field label="Required Skills (comma-separated)">
                <Input
                  value={form.requiredSkills}
                  onChange={(event) => setForm({ ...form, requiredSkills: event.target.value })}
                  placeholder="React, Node.js, Python, SQL"
                />
              </Field>
            </div>
          </section>

          {formError && !['Company is required', 'Title is required'].includes(formError) && (
            <Alert tone="error" title="Error Saving Drive">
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
        title="Confirm Drive Deletion"
        footer={
          <>
            <Button variant="secondary" disabled={deleting} onClick={() => setDeleteTarget(null)}>
              Cancel
            </Button>
            <Button variant="danger" loading={deleting} onClick={confirmDelete}>
              {deleting ? 'Deleting...' : 'Delete Drive'}
            </Button>
          </>
        }
      >
        <p className="text-sm text-slate-700 leading-relaxed">
          Are you sure you want to delete <span className="font-bold text-slate-900">{deleteTarget?.title}</span>? Existing student applications for this drive may also be removed.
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
