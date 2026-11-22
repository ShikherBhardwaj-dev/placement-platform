import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import api from '../api'
import { Alert, Badge, Button, Card, Field, Input, PageHeader, Skeleton } from '../components/ui'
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
      toast.success('Profile updated successfully')
    } catch (err) {
      setError(err.response?.data?.message || 'Could not update profile')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return (
    <div className="space-y-6">
      <PageHeader title="My Profile" description="Manage your placement details." />
      <Card className="p-6"><div className="grid gap-4 sm:grid-cols-2">{[1,2,3,4,5,6].map((item) => <Skeleton key={item} className="h-16 w-full" />)}</div></Card>
    </div>
  )

  const skillPreview = form.skills.split(',').map((skill) => skill.trim()).filter(Boolean)

  return (
    <div className="space-y-6">
      <PageHeader title="My Profile" description="Manage your placement details." />
      <form onSubmit={handleSubmit}>
        <Card className="overflow-hidden">
          <section className="p-5 sm:p-6">
            <h2 className="font-semibold text-slate-900">Personal information</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Field label="Name"><Input id="name" name="name" required maxLength="100" value={form.name} onChange={updateField} /></Field>
              <Field label="Phone"><Input id="phone" name="phone" value={form.phone} onChange={updateField} /></Field>
            </div>
          </section>
          <section className="border-t border-slate-200 p-5 sm:p-6">
            <h2 className="font-semibold text-slate-900">Academic details</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Field label="Branch"><Input id="branch" name="branch" value={form.branch} onChange={updateField} /></Field>
              <Field label="CGPA"><Input id="cgpa" name="cgpa" type="number" min="0" max="10" step="0.01" value={form.cgpa} onChange={updateField} /></Field>
              <Field label="Backlogs"><Input id="backlogs" name="backlogs" type="number" min="0" step="1" value={form.backlogs} onChange={updateField} /></Field>
              <Field label="Graduation year"><Input id="graduationYear" name="graduationYear" type="number" value={form.graduationYear} onChange={updateField} /></Field>
            </div>
          </section>
          <section className="border-t border-slate-200 p-5 sm:p-6">
            <h2 className="font-semibold text-slate-900">Skills</h2>
            <div className="mt-4">
              <Field label="Skills" hint="Separate skills with commas">
                <Input id="skills" name="skills" value={form.skills} onChange={updateField} placeholder="JavaScript, React" />
              </Field>
              {skillPreview.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {skillPreview.map((skill, index) => <Badge key={`${skill}-${index}`} tone="brand">{skill}</Badge>)}
                </div>
              )}
            </div>
          </section>
          <div className="border-t border-slate-200 p-5 sm:p-6">
            {error && <Alert tone="error" title="Could not save profile" className="mb-4">{error}</Alert>}
            {success && <Alert tone="success" title="Profile updated" className="mb-4">{success}</Alert>}
            <Button type="submit" loading={saving}>{saving ? 'Saving...' : 'Save profile'}</Button>
          </div>
        </Card>
      </form>
    </div>
  )
}
