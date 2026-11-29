import { useEffect, useState } from 'react'
import {
  Building2,
  ChevronLeft,
  ChevronRight,
  Globe,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react'
import { toast } from 'sonner'
import api from '../api'
import { Alert, Button, Card, EmptyState, Field, Input, Modal, PageHeader, Skeleton, Textarea } from '../components/ui'
import { CompanyAvatar, PageContainer } from '../components/extras'

const emptyForm = { name: '', industry: '', website: '', description: '', logoUrl: '' }

export default function AdminCompanies() {
  const [search, setSearch] = useState('')
  const [appliedSearch, setAppliedSearch] = useState('')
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
    const loadCompanies = async () => {
      setLoading(true)
      setError('')
      try {
        const params = { page, limit: 10 }
        if (appliedSearch) params.search = appliedSearch
        const response = await api.get('/companies', { params })
        if (active) setData(response.data.data)
      } catch (err) {
        if (active) setError(err.response?.data?.message || 'Could not load companies')
      } finally {
        if (active) setLoading(false)
      }
    }
    loadCompanies()
    return () => { active = false }
  }, [page, appliedSearch])

  const submitSearch = (event) => {
    event.preventDefault()
    setPage(1)
    setAppliedSearch(search.trim())
  }

  const openCreate = () => {
    setEditing(null)
    setForm(emptyForm)
    setFormError('')
    setModalOpen(true)
  }

  const openEdit = (company) => {
    setEditing(company)
    setForm({
      name: company.name || '',
      industry: company.industry || '',
      website: company.website || '',
      description: company.description || '',
      logoUrl: company.logoUrl || '',
    })
    setFormError('')
    setModalOpen(true)
  }

  const submitForm = async (event) => {
    event.preventDefault()
    setFormError('')
    if (!form.name.trim()) {
      setFormError('Name is required')
      return
    }
    setSaving(true)
    try {
      const payload = Object.fromEntries(Object.entries(form).map(([key, value]) => [key, value.trim()]))
      if (editing) await api.put(`/companies/${editing._id}`, payload)
      else await api.post('/companies', payload)
      setModalOpen(false)
      setPage(1)
      setAppliedSearch('')
      setSearch('')
      const response = await api.get('/companies', { params: { page: 1, limit: 10 } })
      setData(response.data.data)
      toast.success(editing ? 'Company updated successfully' : 'Company created successfully')
    } catch (err) {
      setFormError(err.response?.data?.message || 'Could not save company')
    } finally {
      setSaving(false)
    }
  }

  const confirmDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    setDeleteError('')
    try {
      await api.delete(`/companies/${deleteTarget._id}`)
      const response = await api.get('/companies', { params: { page, limit: 10, ...(appliedSearch ? { search: appliedSearch } : {}) } })
      setData(response.data.data)
      setDeleteTarget(null)
      toast.success('Company deleted successfully')
    } catch (err) {
      setDeleteError(err.response?.data?.message || 'Could not delete company')
    } finally {
      setDeleting(false)
    }
  }

  const totalPages = Math.max(1, Math.ceil(data.total / data.limit))

  return (
    <PageContainer>
      {/* Header with Title and Add CTA */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200/80 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              Partner Companies
            </h1>
            <span className="rounded-full bg-slate-100 text-slate-700 px-2.5 py-0.5 text-xs font-semibold border border-slate-200">
              {data.total} registered
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-500">
            Manage recruiting partners, company profiles, and placement associations.
          </p>
        </div>

        <Button onClick={openCreate} className="shrink-0 font-semibold shadow-xs">
          <Plus className="h-4 w-4" />
          Add Company
        </Button>
      </div>

      {/* Search Toolbar */}
      <div className="flex items-center justify-between gap-3">
        <form onSubmit={submitSearch} className="flex items-center gap-2 w-full max-w-md">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search companies by name..."
              className="pl-9 pr-8"
            />
            {search && (
              <button
                type="button"
                onClick={() => {
                  setSearch('')
                  setAppliedSearch('')
                  setPage(1)
                }}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
          <Button type="submit" size="md" variant="secondary" className="font-semibold text-xs shrink-0">
            Search
          </Button>
        </form>
      </div>

      {error && <Alert tone="error" title="Companies Error">{error}</Alert>}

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
          icon={Building2}
          title="No companies found"
          description={
            appliedSearch
              ? `No partner companies match "${appliedSearch}". Try a different search.`
              : 'No partner companies have been added yet. Add your first recruiting company to get started.'
          }
          action={
            <Button onClick={openCreate}>
              <Plus className="h-4 w-4" />
              Add partner company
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
                    <th className="px-6 py-3.5">Company</th>
                    <th className="px-6 py-3.5">Industry</th>
                    <th className="px-6 py-3.5">Website</th>
                    <th className="px-6 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.items.map((company) => (
                    <tr
                      key={company._id}
                      className="transition duration-150 hover:bg-slate-50/70 group"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <CompanyAvatar name={company.name} className="h-9 w-9 text-xs shadow-2xs" />
                          <div>
                            <p className="font-bold text-slate-900 group-hover:text-brand-600 transition-colors">
                              {company.name}
                            </p>
                            {company.description && (
                              <p className="text-xs text-slate-500 line-clamp-1 max-w-xs mt-0.5">
                                {company.description}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                          {company.industry || 'General Tech'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-xs text-slate-600">
                        {company.website ? (
                          <a
                            href={company.website.startsWith('http') ? company.website : `https://${company.website}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-brand-600 hover:text-brand-700 hover:underline"
                          >
                            <Globe className="h-3.5 w-3.5 text-slate-400" />
                            <span className="truncate max-w-40">{company.website.replace(/^https?:\/\//, '')}</span>
                          </a>
                        ) : (
                          <span className="text-slate-400">-</span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => openEdit(company)}
                            aria-label={`Edit ${company.name}`}
                            title="Edit company"
                            className="rounded-lg p-2 text-slate-600 hover:bg-brand-50 hover:text-brand-600 transition cursor-pointer"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setDeleteError('')
                              setDeleteTarget(company)
                            }}
                            aria-label={`Delete ${company.name}`}
                            title="Delete company"
                            className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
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

      {/* Add / Edit Company Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Company Profile' : 'Add New Partner Company'}
        footer={
          <>
            <Button variant="secondary" disabled={saving} onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="company-form" loading={saving} className="shadow-xs font-semibold">
              {saving ? 'Saving...' : editing ? 'Update Company' : 'Save Company'}
            </Button>
          </>
        }
      >
        <form id="company-form" onSubmit={submitForm} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Company Name" error={formError === 'Name is required' ? formError : ''}>
              <Input
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
                placeholder="Acme Technologies"
                required
              />
            </Field>
            <Field label="Industry Sector">
              <Input
                value={form.industry}
                onChange={(event) => setForm({ ...form, industry: event.target.value })}
                placeholder="Software, Fintech, Analytics"
              />
            </Field>
            <Field label="Website URL">
              <Input
                type="url"
                value={form.website}
                onChange={(event) => setForm({ ...form, website: event.target.value })}
                placeholder="https://company.com"
              />
            </Field>
            <Field label="Logo URL (Optional)">
              <Input
                type="url"
                value={form.logoUrl}
                onChange={(event) => setForm({ ...form, logoUrl: event.target.value })}
                placeholder="https://company.com/logo.png"
              />
            </Field>
          </div>

          <Field label="Company Overview / Description">
            <Textarea
              value={form.description}
              onChange={(event) => setForm({ ...form, description: event.target.value })}
              placeholder="Brief summary of company domain, headquarters, and campus recruitment profile..."
              className="min-h-24"
            />
          </Field>

          {formError && formError !== 'Name is required' && (
            <Alert tone="error" title="Save Error">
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
        title="Confirm Company Deletion"
        footer={
          <>
            <Button variant="secondary" disabled={deleting} onClick={() => setDeleteTarget(null)}>
              Cancel
            </Button>
            <Button variant="danger" loading={deleting} onClick={confirmDelete}>
              {deleting ? 'Deleting...' : 'Delete Company'}
            </Button>
          </>
        }
      >
        <p className="text-sm text-slate-700 leading-relaxed">
          Are you sure you want to permanently delete{' '}
          <span className="font-bold text-slate-900">{deleteTarget?.name}</span>? Any drives linked to this company may be affected. This action cannot be reversed.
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
