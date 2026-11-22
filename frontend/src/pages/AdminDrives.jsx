import { useEffect, useState } from 'react'
import api from '../api'
import ErrorMessage from '../components/ErrorMessage'
import Loader from '../components/Loader'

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
    const deadline = drive.applicationDeadline
      ? new Date(drive.applicationDeadline)
      : null
    setForm({
      companyId: typeof drive.companyId === 'object' ? drive.companyId?._id || '' : drive.companyId || '',
      title: drive.title || '',
      description: drive.description || '',
      package: drive.package || '',
      location: drive.location || '',
      applicationDeadline: deadline && !Number.isNaN(deadline.getTime())
        ? deadline.toISOString().slice(0, 10)
        : '',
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
    if (!form.companyId) {
      setFormError('Company is required')
      return
    }
    if (!form.title.trim()) {
      setFormError('Title is required')
      return
    }
    if (!form.applicationDeadline || Number.isNaN(new Date(form.applicationDeadline).getTime())) {
      setFormError('Valid application deadline is required')
      return
    }
    const minCgpa = Number(form.minCgpa)
    const maxBacklogs = Number(form.maxBacklogs)
    if (!Number.isFinite(minCgpa) || minCgpa < 0 || minCgpa > 10) {
      setFormError('minCgpa must be a number between 0 and 10')
      return
    }
    if (!Number.isFinite(maxBacklogs) || maxBacklogs < 0) {
      setFormError('maxBacklogs must be a non-negative number')
      return
    }

    const commaArray = (value) => value.split(',').map((item) => item.trim()).filter(Boolean)
    const payload = {
      companyId: form.companyId,
      title: form.title.trim(),
      description: form.description.trim(),
      package: form.package.trim(),
      location: form.location.trim(),
      applicationDeadline: form.applicationDeadline,
      status: form.status,
      eligibility: {
        minCgpa,
        maxBacklogs,
        branches: commaArray(form.branches),
        requiredSkills: commaArray(form.requiredSkills),
      },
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
    } catch (err) {
      setFormError(err.response?.data?.message || 'Could not save drive')
    } finally {
      setSaving(false)
    }
  }

  const deleteDrive = async (drive) => {
    if (!window.confirm(`Delete ${drive.title}?`)) return
    try {
      await api.delete(`/drives/${drive._id}`)
      const params = { page, limit: 10 }
      if (appliedSearch) params.search = appliedSearch
      if (appliedStatus) params.status = appliedStatus
      const response = await api.get('/drives', { params })
      setData(response.data.data)
    } catch (err) {
      setError(err.response?.data?.message || 'Could not delete drive')
    }
  }

  const formatDate = (value) => {
    if (!value) return '-'
    const date = new Date(value)
    return Number.isNaN(date.getTime()) ? '-' : date.toLocaleDateString()
  }

  const totalPages = Math.max(1, Math.ceil(data.total / data.limit))

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900">Drives</h1>
        <button type="button" onClick={openCreate} className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700">
          Add drive
        </button>
      </div>

      <form onSubmit={submitFilters} className="mt-5 flex flex-wrap gap-2">
        <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search drives"
          className="w-full max-w-sm rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100" />
        <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}
          className="rounded-md border border-slate-300 px-3 py-2">
          <option value="">All statuses</option>
          <option value="open">Open</option>
          <option value="closed">Closed</option>
        </select>
        <button type="submit" className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700">Filter</button>
      </form>

      <div className="mt-6">
        <ErrorMessage message={error} />
        {loading ? <Loader label="Loading drives..." /> : (
          <>
            {data.items.length === 0 ? (
              <p className="rounded-xl border border-slate-200 bg-white p-6 text-center text-slate-600">No drives found.</p>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                    <tr>
                      <th className="px-4 py-3 font-medium">Title</th>
                      <th className="px-4 py-3 font-medium">Company</th>
                      <th className="px-4 py-3 font-medium">Package</th>
                      <th className="px-4 py-3 font-medium">Deadline</th>
                      <th className="px-4 py-3 font-medium">Status</th>
                      <th className="px-4 py-3 font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {data.items.map((drive) => (
                      <tr key={drive._id}>
                        <td className="px-4 py-3 font-medium text-slate-900">{drive.title || '-'}</td>
                        <td className="px-4 py-3 text-slate-700">{drive.companyId?.name || '-'}</td>
                        <td className="px-4 py-3 text-slate-700">{drive.package || '-'}</td>
                        <td className="px-4 py-3 text-slate-700">{formatDate(drive.applicationDeadline)}</td>
                        <td className="px-4 py-3 text-slate-700">{drive.status || '-'}</td>
                        <td className="px-4 py-3">
                          <button type="button" onClick={() => openEdit(drive)} className="mr-3 text-indigo-600 hover:text-indigo-800">Edit</button>
                          <button type="button" onClick={() => deleteDrive(drive)} className="text-red-600 hover:text-red-800">Delete</button>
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
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white p-6 shadow-xl">
            <h2 className="text-lg font-semibold text-slate-900">{editing ? 'Edit drive' : 'Add drive'}</h2>
            <form onSubmit={submitForm} className="mt-4 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="text-sm font-medium text-slate-700">
                  Company
                  <select value={form.companyId} onChange={(event) => setForm({ ...form, companyId: event.target.value })}
                    className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2">
                    <option value="">Select a company</option>
                    {companies.map((company) => <option key={company._id} value={company._id}>{company.name}</option>)}
                  </select>
                </label>
                <label className="text-sm font-medium text-slate-700">
                  Status
                  <select value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })}
                    className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2">
                    <option value="open">Open</option>
                    <option value="closed">Closed</option>
                  </select>
                </label>
              </div>
              {[
                ['title', 'Title', 'text'],
                ['package', 'Package', 'text'],
                ['location', 'Location', 'text'],
                ['applicationDeadline', 'Application deadline', 'date'],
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
              <fieldset className="rounded-lg border border-slate-200 p-4">
                <legend className="px-2 text-sm font-semibold text-slate-900">Eligibility</legend>
                <div className="grid gap-4 sm:grid-cols-2">
                  {[
                    ['minCgpa', 'Minimum CGPA', 'number'],
                    ['maxBacklogs', 'Maximum backlogs', 'number'],
                    ['branches', 'Branches (comma-separated)', 'text'],
                    ['requiredSkills', 'Required skills (comma-separated)', 'text'],
                  ].map(([key, label, type]) => (
                    <label key={key} className="text-sm font-medium text-slate-700">
                      {label}
                      <input type={type} min={key === 'minCgpa' ? '0' : key === 'maxBacklogs' ? '0' : undefined}
                        max={key === 'minCgpa' ? '10' : undefined} step={key === 'minCgpa' ? '0.1' : '1'}
                        value={form[key]} onChange={(event) => setForm({ ...form, [key]: event.target.value })}
                        className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100" />
                    </label>
                  ))}
                </div>
              </fieldset>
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
