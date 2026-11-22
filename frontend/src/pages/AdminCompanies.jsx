import { useEffect, useState } from 'react'
import api from '../api'
import ErrorMessage from '../components/ErrorMessage'
import Loader from '../components/Loader'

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
  const [deleteError, setDeleteError] = useState('')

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
    } catch (err) {
      setFormError(err.response?.data?.message || 'Could not save company')
    } finally {
      setSaving(false)
    }
  }

  const deleteCompany = async (company) => {
    setDeleteError('')
    if (!window.confirm(`Delete ${company.name}?`)) return
    try {
      await api.delete(`/companies/${company._id}`)
      const response = await api.get('/companies', { params: { page, limit: 10, ...(appliedSearch ? { search: appliedSearch } : {}) } })
      setData(response.data.data)
    } catch (err) {
      setDeleteError(err.response?.data?.message || 'Could not delete company')
    }
  }

  const totalPages = Math.max(1, Math.ceil(data.total / data.limit))

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900">Companies</h1>
        <button type="button" onClick={openCreate} className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700">
          Add company
        </button>
      </div>

      <form onSubmit={submitSearch} className="mt-5 flex gap-2">
        <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search companies"
          className="w-full max-w-sm rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100" />
        <button type="submit" className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700">Search</button>
      </form>

      <div className="mt-6">
        <ErrorMessage message={error || deleteError} />
        {loading ? <Loader label="Loading companies..." /> : (
          <>
            {data.items.length === 0 ? (
              <p className="rounded-xl border border-slate-200 bg-white p-6 text-center text-slate-600">No companies found.</p>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                    <tr>
                      <th className="px-4 py-3 font-medium">Name</th>
                      <th className="px-4 py-3 font-medium">Industry</th>
                      <th className="px-4 py-3 font-medium">Website</th>
                      <th className="px-4 py-3 font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {data.items.map((company) => (
                      <tr key={company._id}>
                        <td className="px-4 py-3 font-medium text-slate-900">{company.name || '-'}</td>
                        <td className="px-4 py-3 text-slate-700">{company.industry || '-'}</td>
                        <td className="px-4 py-3 text-slate-700">{company.website || '-'}</td>
                        <td className="px-4 py-3">
                          <button type="button" onClick={() => openEdit(company)} className="mr-3 text-indigo-600 hover:text-indigo-800">Edit</button>
                          <button type="button" onClick={() => deleteCompany(company)} className="text-red-600 hover:text-red-800">Delete</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {data.total > 0 && (
              <div className="mt-6 flex items-center justify-between rounded-lg border border-slate-200 bg-white px-4 py-3">
                <button type="button" disabled={page <= 1} onClick={() => setPage((current) => current - 1)}
                  className="rounded-md border border-slate-300 px-3 py-1.5 text-sm disabled:cursor-not-allowed disabled:opacity-50">Previous</button>
                <span className="text-sm text-slate-600">Page {page} of {totalPages}</span>
                <button type="button" disabled={page >= totalPages} onClick={() => setPage((current) => current + 1)}
                  className="rounded-md border border-slate-300 px-3 py-1.5 text-sm disabled:cursor-not-allowed disabled:opacity-50">Next</button>
              </div>
            )}
          </>
        )}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl">
            <h2 className="text-lg font-semibold text-slate-900">{editing ? 'Edit company' : 'Add company'}</h2>
            <form onSubmit={submitForm} className="mt-4 space-y-4">
              {[
                ['name', 'Name', 'text'],
                ['industry', 'Industry', 'text'],
                ['website', 'Website', 'url'],
                ['logoUrl', 'Logo URL', 'url'],
              ].map(([key, label, type]) => (
                <label key={key} className="block text-sm font-medium text-slate-700">
                  {label}
                  <input type={type} value={form[key]} onChange={(event) => setForm({ ...form, [key]: event.target.value })}
                    className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100" />
                </label>
              ))}
              <label className="block text-sm font-medium text-slate-700">
                Description
                <textarea value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })}
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100" rows="3" />
              </label>
              <ErrorMessage message={formError} />
              <div className="flex justify-end gap-2">
                <button type="button" disabled={saving} onClick={() => setModalOpen(false)}
                  className="rounded-md border border-slate-300 px-4 py-2 text-sm text-slate-700">Cancel</button>
                <button type="submit" disabled={saving}
                  className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-50">
                  {saving ? 'Saving...' : 'Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
