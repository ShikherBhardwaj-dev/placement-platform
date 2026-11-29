import { useEffect, useState } from 'react'
import {
  BookOpen,
  Briefcase,
  CheckCircle2,
  GraduationCap,
  Phone,
  Save,
  Sparkles,
  User,
} from 'lucide-react'
import { toast } from 'sonner'
import api from '../api'
import { Alert, Badge, Button, Card, Field, Input, PageHeader, Skeleton } from '../components/ui'
import { PageContainer } from '../components/extras'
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
  }, [user?.name])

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

  const skillChips = form.skills
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)

  if (loading) return (
    <PageContainer>
      <PageHeader
        title="Student Profile"
        description="Manage your contact details, academic credentials, and core competencies."
      />
      <Card className="p-6 space-y-4">
        {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-12 w-full rounded-xl" />)}
      </Card>
    </PageContainer>
  )

  return (
    <PageContainer>
      <div className="border-b border-slate-200/80 pb-5">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
          Student Profile
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Companies use this information to determine your eligibility for placement drives.
        </p>
      </div>

      {error && <Alert tone="error" title="Profile Error">{error}</Alert>}
      {success && <Alert tone="success" title="Saved">{success}</Alert>}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Section 1: Personal Info */}
        <Card className="p-6 sm:p-8 border border-slate-200/80 bg-white rounded-2xl shadow-xs">
          <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-brand-600">
              <User className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">Personal Details</h2>
              <p className="text-xs text-slate-500">Basic identification & contact info</p>
            </div>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <Field label="Full name" error={error === 'Name is required' ? error : ''}>
              <Input
                name="name"
                value={form.name}
                onChange={updateField}
                placeholder="Your full name"
                required
              />
            </Field>

            <Field label="Email address (read-only)">
              <Input
                value={user?.email || ''}
                disabled
                className="bg-slate-50 text-slate-500 cursor-not-allowed"
              />
            </Field>

            <Field label="Phone number">
              <Input
                name="phone"
                value={form.phone}
                onChange={updateField}
                placeholder="+91 98765 43210"
              />
            </Field>

            <Field label="Account Role">
              <div className="flex items-center h-10 px-3 rounded-lg border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-700 uppercase tracking-wide">
                {user?.role || 'Student'}
              </div>
            </Field>
          </div>
        </Card>

        {/* Section 2: Academic Info */}
        <Card className="p-6 sm:p-8 border border-slate-200/80 bg-white rounded-2xl shadow-xs">
          <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
              <GraduationCap className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">Academic Records</h2>
              <p className="text-xs text-slate-500">CGPA, active backlogs, and branch eligibility</p>
            </div>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Field label="Branch / Department">
              <Input
                name="branch"
                value={form.branch}
                onChange={updateField}
                placeholder="e.g. CSE, IT, ECE"
              />
            </Field>

            <Field label="CGPA (0.0 - 10.0)">
              <Input
                name="cgpa"
                type="number"
                step="0.01"
                min="0"
                max="10"
                value={form.cgpa}
                onChange={updateField}
                placeholder="8.50"
              />
            </Field>

            <Field label="Active backlogs">
              <Input
                name="backlogs"
                type="number"
                min="0"
                value={form.backlogs}
                onChange={updateField}
                placeholder="0"
              />
            </Field>

            <Field label="Graduation year">
              <Input
                name="graduationYear"
                type="number"
                value={form.graduationYear}
                onChange={updateField}
                placeholder="2026"
              />
            </Field>
          </div>
        </Card>

        {/* Section 3: Technical Skills */}
        <Card className="p-6 sm:p-8 border border-slate-200/80 bg-white rounded-2xl shadow-xs">
          <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">Skills & Tech Stack</h2>
              <p className="text-xs text-slate-500">Comma-separated skills used for drive matching</p>
            </div>
          </div>

          <div className="mt-5 space-y-3">
            <Field label="Skills list" hint="Enter skills separated by commas (e.g. JavaScript, React, Node.js, Python)">
              <Input
                name="skills"
                value={form.skills}
                onChange={updateField}
                placeholder="Python, React, SQL, DSA, Docker"
              />
            </Field>

            {skillChips.length > 0 && (
              <div className="pt-2">
                <p className="text-xs font-semibold text-slate-500 mb-2">Parsed Skills Preview:</p>
                <div className="flex flex-wrap gap-1.5">
                  {skillChips.map((s) => (
                    <span
                      key={s}
                      className="inline-flex items-center rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 border border-slate-200"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </Card>

        {/* Submit Bar */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <Button
            type="submit"
            loading={saving}
            size="lg"
            className="font-bold shadow-md shadow-brand-500/20 px-8"
          >
            <Save className="h-4 w-4" />
            {saving ? 'Saving changes...' : 'Save Profile'}
          </Button>
        </div>
      </form>
    </PageContainer>
  )
}
