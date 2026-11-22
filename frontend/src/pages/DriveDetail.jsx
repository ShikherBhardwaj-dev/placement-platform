import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, CalendarDays, CheckCircle2, MapPin, Package, ShieldCheck } from 'lucide-react'
import { toast } from 'sonner'
import api from '../api'
import { Alert, Button, Card, EmptyState, PageHeader, Skeleton } from '../components/ui'

export default function DriveDetail() {
  const { id } = useParams()
  const [drive, setDrive] = useState(null)
  const [eligibility, setEligibility] = useState(null)
  const [eligibilityWarning, setEligibilityWarning] = useState('')
  const [alreadyApplied, setAlreadyApplied] = useState(false)
  const [loading, setLoading] = useState(true)
  const [applying, setApplying] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    let active = true
    const loadDetails = async () => {
      setLoading(true)
      setError('')
      setSuccess('')
      setEligibilityWarning('')
      try {
        const driveResponse = await api.get(`/drives/${id}`)
        if (!active) return
        setDrive(driveResponse.data.data)

        const [eligibilityResult, applicationsResult] = await Promise.allSettled([
          api.get(`/drives/${id}/eligibility`),
          api.get('/applications/me'),
        ])
        if (!active) return

        if (eligibilityResult.status === 'fulfilled') {
          setEligibility(eligibilityResult.value.data.data)
        } else {
          setEligibility(null)
          setEligibilityWarning("Couldn't check eligibility right now")
        }

        if (applicationsResult.status === 'fulfilled') {
          const applications = applicationsResult.value.data.data || []
          setAlreadyApplied(applications.some((application) =>
            String(application.driveId?._id || application.driveId) === String(id)
          ))
        }
      } catch (err) {
        if (active) setError(err.response?.data?.message || 'Could not load drive details')
      } finally {
        if (active) setLoading(false)
      }
    }
    loadDetails()
    return () => { active = false }
  }, [id])

  const handleApply = async () => {
    setApplying(true)
    setError('')
    setSuccess('')
    try {
      await api.post(`/drives/${id}/apply`)
      setAlreadyApplied(true)
      setSuccess('Application submitted successfully')
      toast.success('Application submitted successfully')
    } catch (err) {
      const status = err.response?.status
      if (status === 400) {
        const reasons = err.response?.data?.reasons
        setError(Array.isArray(reasons) && reasons.length
          ? reasons.join(' ')
          : err.response?.data?.message || 'Could not apply')
      } else if (status === 409) {
        setAlreadyApplied(true)
        setError('Already applied')
      } else if (status === 502) {
        setError('Service temporarily unavailable, try again')
      } else {
        setError(err.response?.data?.message || 'Could not apply')
      }
    } finally {
      setApplying(false)
    }
  }

  if (loading) return (
    <div className="space-y-6">
      <PageHeader title="Drive details" />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(280px,.5fr)]">
        <Card className="p-6 space-y-4"><Skeleton className="h-8 w-1/2" /><Skeleton className="h-28 w-full" /></Card>
        <Card className="p-6"><Skeleton className="h-64 w-full" /></Card>
      </div>
    </div>
  )
  if (!drive) return <EmptyState title="Drive not found" description={error || 'This drive could not be found.'} />

  const rules = drive.eligibility || {}
  const canApply = eligibility?.eligible && !alreadyApplied && !eligibilityWarning

  const formatDate = (value) => {
    if (!value) return 'No deadline'
    const date = new Date(value)
    return Number.isNaN(date.getTime()) ? 'Invalid date' : date.toLocaleDateString()
  }

  return (
    <div className="space-y-6">
      <Link to="/student/drives" className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-brand-700">
        <ArrowLeft className="h-4 w-4" /> Back to drives
      </Link>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(280px,.5fr)]">
        <Card className="p-5 sm:p-6">
          <div className="flex items-start gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand-100 text-lg font-semibold text-brand-700">
              {(drive.companyId?.name || 'U').trim().charAt(0).toUpperCase()}
            </span>
            <div>
              <h1 className="text-2xl font-semibold text-slate-900">{drive.title}</h1>
              <p className="mt-1 text-slate-600">{drive.companyId?.name || 'Unknown company'}</p>
            </div>
          </div>
          {drive.description && (
            <section className="mt-6 border-t border-slate-200 pt-5">
              <h2 className="font-semibold text-slate-900">About the role</h2>
              <p className="mt-3 text-sm leading-6 text-slate-700">{drive.description}</p>
            </section>
          )}
          <section className="mt-6 border-t border-slate-200 pt-5">
            <h2 className="font-semibold text-slate-900">Details</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {drive.package && <div className="flex items-center gap-3 rounded-lg bg-slate-50 p-3 text-sm text-slate-700"><Package className="h-4 w-4 text-slate-500" /><span><span className="font-medium">Package:</span> {drive.package}</span></div>}
              {drive.location && <div className="flex items-center gap-3 rounded-lg bg-slate-50 p-3 text-sm text-slate-700"><MapPin className="h-4 w-4 text-slate-500" /><span><span className="font-medium">Location:</span> {drive.location}</span></div>}
              <div className="flex items-center gap-3 rounded-lg bg-slate-50 p-3 text-sm text-slate-700"><CalendarDays className="h-4 w-4 text-slate-500" /><span><span className="font-medium">Deadline:</span> {formatDate(drive.applicationDeadline)}</span></div>
            </div>
          </section>
        </Card>

        <Card className="h-fit p-5 lg:sticky lg:top-24">
          <div className="flex items-center gap-2"><ShieldCheck className="h-5 w-5 text-brand-600" /><h2 className="font-semibold text-slate-900">Eligibility</h2></div>
          <ul className="mt-4 space-y-3 text-sm text-slate-700">
            {rules.minCgpa != null && <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-slate-400" />Minimum CGPA: {rules.minCgpa}</li>}
            {rules.maxBacklogs != null && <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-slate-400" />Maximum backlogs: {rules.maxBacklogs}</li>}
            {Array.isArray(rules.branches) && rules.branches.length > 0 && <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-slate-400" />Branches: {rules.branches.join(', ')}</li>}
            {Array.isArray(rules.requiredSkills) && rules.requiredSkills.length > 0 && <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-slate-400" />Skills: {rules.requiredSkills.join(', ')}</li>}
          </ul>

          <div className="mt-5 border-t border-slate-200 pt-5">
            {eligibilityWarning ? (
              <Alert tone="warning" title="Eligibility check unavailable">{eligibilityWarning}</Alert>
            ) : eligibility?.eligible ? (
              <Alert tone="success" title="You are eligible">You can apply to this drive.</Alert>
            ) : (
              <Alert tone="warning" title="Eligibility result">
                {Array.isArray(eligibility?.reasons) && eligibility.reasons.length ? (
                  <ul className="mt-1 list-disc pl-5">{eligibility.reasons.map((reason, index) => <li key={`${reason}-${index}`}>{reason}</li>)}</ul>
                ) : 'Eligibility details are unavailable.'}
              </Alert>
            )}
          </div>

          <div className="mt-5 space-y-3">
          {error && <Alert tone="error" title="Could not apply">{error}</Alert>}
          {success && <Alert tone="success" title="Applied">{success}</Alert>}
          {alreadyApplied ? (
            <Button disabled className="w-full" variant="secondary">Already applied</Button>
          ) : (
            <Button type="button" loading={applying} disabled={!canApply} onClick={handleApply} className="w-full">
              {applying ? 'Applying...' : 'Apply'}
            </Button>
          )}
          </div>
        </Card>
      </div>
    </div>
  )
}
