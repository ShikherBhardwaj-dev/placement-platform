import { useEffect, useState } from 'react'
import { Building2, Pencil, Plus, Search, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import api from '../api'
import { Alert, Button, Card, EmptyState, Field, Input, Modal, PageHeader, Skeleton, Textarea } from '../components/ui'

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
      toast.success(editing ? 'Company updated' : 'Company created')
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
      toast.success('Company deleted')
    } catch (err) {
      setDeleteError(err.response?.data?.message || 'Could not delete company')
    } finally {
      setDeleting(false)
    }
  }

  const totalPages = Math.max(1, Math.ceil(data.total / data.limit))

  return (
    <div className="space-y-6">
      <PageHeader title="Companies" description="Manage placement partner companies." actions={
        <Button onClick={openCreate}><Plus className="h-4 w-4" />Add company</Button>
      } />
      <form onSubmit={submitSearch} className="flex max-w-md gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search companies" className="pl-9" />
        </div>
        <Button type="submit">Search</Button>
      </form>
      {error && <Alert tone="error" title="Could not load companies">{error}</Alert>}
      {loading ? (
        <Card className="overflow-hidden">
          <div className="bg-slate-50 px-4 py-3"><Skeleton className="h-4 w-full" /></div>
          <div className="space-y-1 p-2">{[1,2,3,4,5].map((item) => <Skeleton key={item} className="h-12 w-full" />)}</div>
        </Card>
      ) : data.items.length === 0 ? (
        <EmptyState
          icon={Building2}
          title="No companies found"
          description="No companies match your search. Add a company to begin creating placement drives."
          action={<Button onClick={openCreate}><Plus className="h-4 w-4" />Add company</Button>}
        />
      ) : (
        <>
          <Card className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr><th className="px-4 py-3">Name</th><th className="px-4 py-3">Industry</th><th className="px-4 py-3">Website</th><th className="px-4 py-3 text-right">Actions</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.items.map((company) => (
                  <tr key={company._id} className="transition hover:bg-slate-50">
                    <td className="px-4 py-3 font-medium text-slate-900">{company.name || '-'}</td>
                    <td className="px-4 py-3 text-slate-700">{company.industry || '-'}</td>
                    <td className="px-4 py-3 text-slate-700">{company.website || '-'}</td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1">
                        <button type="button" onClick={() => openEdit(company)} aria-label={`Edit ${company.name}`} title="Edit" className="rounded-lg p-2 text-brand-600 transition hover:bg-brand-50"><Pencil className="h-4 w-4" /></button>
                        <button type="button" onClick={() => { setDeleteError(''); setDeleteTarget(company) }} aria-label={`Delete ${company.name}`} title="Delete" className="rounded-lg p-2 text-red-600 transition hover:bg-red-50"><Trash2 className="h-4 w-4" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
          {data.total > 0 && (
            <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-4 py-3">
              <Button variant="secondary" size="sm" disabled={page <= 1} onClick={() => setPage((value) => value - 1)}>Previous</Button>
              <span className="text-sm text-slate-600">Page {page} of {totalPages}</span>
              <Button variant="secondary" size="sm" disabled={page >= totalPages} onClick={() => setPage((value) => value + 1)}>Next</Button>
            </div>
          )}
        </>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit company' : 'Add company'} footer={
        <>
          <Button variant="secondary" disabled={saving} onClick={() => setModalOpen(false)}>Cancel</Button>
          <Button type="submit" form="company-form" loading={saving}>{saving ? 'Saving...' : 'Save'}</Button>
        </>
      }>
        <form id="company-form" onSubmit={submitForm} className="space-y-5">
          <section>
            <h3 className="font-semibold text-slate-900">Basics</h3>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Field label="Name" error={formError === 'Name is required' ? formError : ''}><Input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></Field>
              <Field label="Industry"><Input value={form.industry} onChange={(event) => setForm({ ...form, industry: event.target.value })} /></Field>
              <Field label="Website"><Input type="url" value={form.website} onChange={(event) => setForm({ ...form, website: event.target.value })} /></Field>
              <Field label="Logo URL"><Input type="url" value={form.logoUrl} onChange={(event) => setForm({ ...form, logoUrl: event.target.value })} /></Field>
            </div>
          </section>
          <section className="border-t border-slate-200 pt-5">
            <h3 className="font-semibold text-slate-900">Description</h3>
            <div className="mt-4"><Field label="Description"><Textarea value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} /></Field></div>
          </section>
          {formError && formError !== 'Name is required' && <Alert tone="error" title="Could not save company">{formError}</Alert>}
        </form>
      </Modal>

      <Modal open={Boolean(deleteTarget)} onClose={() => { if (!deleting) setDeleteTarget(null) }} title="Delete company" footer={
        <>
          <Button variant="secondary" disabled={deleting} onClick={() => setDeleteTarget(null)}>Cancel</Button>
          <Button variant="danger" loading={deleting} onClick={confirmDelete}>{deleting ? 'Deleting...' : 'Delete'}</Button>
        </>
      }>
        <p className="text-sm text-slate-700">Delete <span className="font-medium">{deleteTarget?.name}</span>? This action cannot be undone.</p>
        {deleteError && <Alert tone="error" className="mt-4" title="Could not delete company">{deleteError}</Alert>}
      </Modal>
    </div>
  )
}
