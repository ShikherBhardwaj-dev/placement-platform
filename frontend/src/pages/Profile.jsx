import { useEffect, useState } from 'react'
import api from '../api'
import ErrorMessage from '../components/ErrorMessage'
import Loader from '../components/Loader'
import { useAuth } from '../context/AuthContext'

export default function Profile() {
  const { user } = useAuth()
  const [form, setForm] = useState({
    name: '',
    branch: '',
    cgpa: '',
    backlogs: '',
    graduationYear: '',
    phone: '',
    skills: '',
  })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    let active = true
    const loadProfile = async () => {
      setLoading(true)
      setError('')
      try {
        const { data } = await api.get('/users/me')
        if (!active) return
        const profile = data.data || {}
        setForm({
          name: (profile.name ?? user?.name ?? '').toString(),
          branch: profile.branch ?? '',
          cgpa: profile.cgpa ?? '',
          backlogs: profile.backlogs ?? '',
          graduationYear: profile.graduationYear ?? '',
          phone: profile.phone ?? '',
          skills: Array.isArray(profile.skills) ? profile.skills.join(', ') : '',
        })
      } catch (err) {
        if (active) setError(err.response?.data?.message || 'Could not load profile')
      } finally {
        if (active) setLoading(false)
      }
    }
    loadProfile()
    return () => { active = false }
  }, [])

  const updateField = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setSuccess('')

    const name = form.name.trim()
    if (!name) {
      setError('Name is required')
      return
    }
    if (name.length > 100) {
      setError('Name must be 100 characters or fewer')
      return
    }

    const cgpa = form.cgpa === '' ? undefined : Number(form.cgpa)
    const backlogs = form.backlogs === '' ? undefined : Number(form.backlogs)
    const graduationYear = form.graduationYear === '' ? undefined : Number(form.graduationYear)

    if (cgpa !== undefined && (!Number.isFinite(cgpa) || cgpa < 0 || cgpa > 10)) {
      setError('CGPA must be between 0 and 10')
      return
    }
    if (backlogs !== undefined && (!Number.isFinite(backlogs) || backlogs < 0)) {
      setError('Backlogs must be 0 or greater')
      return
    }

    const payload = {
      name,
      branch: form.branch,
      phone: form.phone,
      skills: form.skills.split(',').map((skill) => skill.trim()).filter(Boolean),
    }
    if (cgpa !== undefined) payload.cgpa = cgpa
    if (backlogs !== undefined) payload.backlogs = backlogs
    if (graduationYear !== undefined) payload.graduationYear = graduationYear

    setSaving(true)
    try {
      await api.put('/users/me', payload)
      setSuccess('Profile updated successfully')
    } catch (err) {
      setError(err.response?.data?.message || 'Could not update profile')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <Loader label="Loading profile..." />

  const inputClass = 'w-full rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100'

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-2xl font-bold text-slate-900">My Profile</h1>
      <form onSubmit={handleSubmit} className="mt-6 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="name" className="mb-1 block text-sm font-medium text-slate-700">Name</label>
            <input id="name" name="name" required maxLength="100" value={form.name} onChange={updateField} className={inputClass} />
          </div>
          <div>
            <label htmlFor="branch" className="mb-1 block text-sm font-medium text-slate-700">Branch</label>
            <input id="branch" name="branch" value={form.branch} onChange={updateField} className={inputClass} />
          </div>
          <div>
            <label htmlFor="cgpa" className="mb-1 block text-sm font-medium text-slate-700">CGPA</label>
            <input id="cgpa" name="cgpa" type="number" min="0" max="10" step="0.01" value={form.cgpa} onChange={updateField} className={inputClass} />
          </div>
          <div>
            <label htmlFor="backlogs" className="mb-1 block text-sm font-medium text-slate-700">Backlogs</label>
            <input id="backlogs" name="backlogs" type="number" min="0" step="1" value={form.backlogs} onChange={updateField} className={inputClass} />
          </div>
          <div>
            <label htmlFor="graduationYear" className="mb-1 block text-sm font-medium text-slate-700">Graduation year</label>
            <input id="graduationYear" name="graduationYear" type="number" value={form.graduationYear} onChange={updateField} className={inputClass} />
          </div>
          <div>
            <label htmlFor="phone" className="mb-1 block text-sm font-medium text-slate-700">Phone</label>
            <input id="phone" name="phone" value={form.phone} onChange={updateField} className={inputClass} />
          </div>
          <div>
            <label htmlFor="skills" className="mb-1 block text-sm font-medium text-slate-700">Skills</label>
            <input id="skills" name="skills" value={form.skills} onChange={updateField} placeholder="JavaScript, React"
              className={inputClass} />
          </div>
        </div>
        <div className="mt-5 space-y-3">
          <ErrorMessage message={error} />
          {success && <div className="rounded-md border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-700" role="status">{success}</div>}
          <button type="submit" disabled={saving}
            className="rounded-md bg-indigo-600 px-4 py-2 font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60">
            {saving ? 'Saving...' : 'Save profile'}
          </button>
        </div>
      </form>
    </div>
  )
}
