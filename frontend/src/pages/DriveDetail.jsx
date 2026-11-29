import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import {
  ArrowLeft,
  Building2,
  CalendarDays,
  CheckCircle2,
  Clock3,
  GraduationCap,
  Info,
  MapPin,
  Package,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Users,
  XCircle,
} from 'lucide-react'
import { toast } from 'sonner'
import api from '../api'
import { Alert, Badge, Button, Card, EmptyState, PageHeader, Skeleton } from '../components/ui'
import { CompanyAvatar, PageContainer, SkillTags } from '../components/extras'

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
    <PageContainer>
      <div className="flex items-center gap-2 text-sm text-slate-500">
        <ArrowLeft className="h-4 w-4" />
        <span>Back to drives</span>
      </div>
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8 space-y-6">
          <Card className="p-6 space-y-4">
            <div className="flex gap-4">
              <Skeleton className="h-16 w-16 rounded-2xl shrink-0" />
              <div className="space-y-2 flex-1">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-7 w-64" />
              </div>
            </div>
            <Skeleton className="h-32 w-full rounded-xl" />
          </Card>
        </div>
        <div className="lg:col-span-4">
          <Card className="p-6 space-y-4">
            <Skeleton className="h-6 w-32" />
            <Skeleton className="h-40 w-full rounded-xl" />
            <Skeleton className="h-10 w-full rounded-xl" />
          </Card>
        </div>
      </div>
    </PageContainer>
  )

  if (!drive) return (
    <EmptyState
      title="Drive not found"
      description={error || 'This placement drive could not be found or has been removed.'}
    />
  )

  const rules = drive.eligibility || {}
  const canApply = eligibility?.eligible && !alreadyApplied && !eligibilityWarning
  const companyName = drive.companyId?.name || 'Company'

  const formatDate = (value) => {
    if (!value) return 'No deadline'
    const date = new Date(value)
    return Number.isNaN(date.getTime())
      ? 'Invalid date'
      : date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
  }

  return (
    <PageContainer>
      {/* Navigation Breadcrumb */}
      <div>
        <Link
          to="/student/drives"
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-brand-600 transition group"
        >
          <ArrowLeft className="h-3.5 w-3.5 group-hover:-translate-x-0.5 transition-transform" />
          <span>Back to all drives</span>
        </Link>
      </div>

      {/* Main Two-Column Layout */}
      <div className="grid gap-6 lg:grid-cols-12 items-start">
        {/* Left Column: Details (8 cols) */}
        <div className="space-y-6 lg:col-span-8">
          {/* Hero Header Card */}
          <Card className="p-6 sm:p-8 border border-slate-200/80 rounded-2xl bg-white shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-start gap-5">
              <CompanyAvatar name={companyName} className="h-16 w-16 text-xl shadow-sm shrink-0" />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                    {companyName}
                  </span>
                  <Badge tone={drive.status === 'open' ? 'green' : 'slate'} className="font-semibold">
                    {drive.status === 'open' ? 'Active Drive' : 'Closed'}
                  </Badge>
                </div>
                <h1 className="mt-1.5 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                  {drive.title}
                </h1>

                {/* Key Facts Strip */}
                <div className="mt-5 grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {drive.package && (
                    <div className="rounded-xl bg-slate-50 border border-slate-100 p-3">
                      <p className="text-[11px] font-medium text-slate-500 flex items-center gap-1">
                        <Package className="h-3.5 w-3.5 text-brand-600" />
                        Package / CTC
                      </p>
                      <p className="mt-1 text-sm font-bold text-slate-900">{drive.package}</p>
                    </div>
                  )}

                  {drive.location && (
                    <div className="rounded-xl bg-slate-50 border border-slate-100 p-3">
                      <p className="text-[11px] font-medium text-slate-500 flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-slate-500" />
                        Location
                      </p>
                      <p className="mt-1 text-sm font-bold text-slate-900 truncate">{drive.location}</p>
                    </div>
                  )}

                  <div className="rounded-xl bg-slate-50 border border-slate-100 p-3 col-span-2 sm:col-span-1">
                    <p className="text-[11px] font-medium text-slate-500 flex items-center gap-1">
                      <CalendarDays className="h-3.5 w-3.5 text-amber-600" />
                      Deadline
                    </p>
                    <p className="mt-1 text-sm font-bold text-slate-900">{formatDate(drive.applicationDeadline)}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Description Section */}
            {drive.description && (
              <section className="mt-8 border-t border-slate-100 pt-6">
                <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Info className="h-4 w-4 text-brand-600" />
                  About the Role & Job Description
                </h2>
                <div className="mt-3.5 text-sm leading-relaxed text-slate-700 whitespace-pre-line bg-slate-50/50 p-4 rounded-xl border border-slate-100">
                  {drive.description}
                </div>
              </section>
            )}

            {/* Skills & Technologies */}
            {Array.isArray(rules.requiredSkills) && rules.requiredSkills.length > 0 && (
              <section className="mt-6 border-t border-slate-100 pt-6">
                <h2 className="text-sm font-bold text-slate-900 mb-3">Target Skills & Technologies</h2>
                <SkillTags skills={rules.requiredSkills} max={10} />
              </section>
            )}
          </Card>
        </div>

        {/* Right Column: Sticky Eligibility & Application Card (4 cols) */}
        <div className="lg:col-span-4 lg:sticky lg:top-24 space-y-4">
          <Card className="p-6 border border-slate-200/80 bg-white rounded-2xl shadow-sm">
            <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">Eligibility Criteria</h2>
                <p className="text-xs text-slate-500">Requirements set by recruiter</p>
              </div>
            </div>

            {/* Eligibility Checklist */}
            <div className="mt-4 divide-y divide-slate-100 text-sm">
              {rules.minCgpa != null && (
                <div className="flex items-center justify-between py-2.5">
                  <span className="text-slate-600 text-xs font-medium">Minimum CGPA</span>
                  <span className="font-semibold text-slate-900 text-xs tabular-nums">
                    {rules.minCgpa} / 10.0
                  </span>
                </div>
              )}
              {rules.maxBacklogs != null && (
                <div className="flex items-center justify-between py-2.5">
                  <span className="text-slate-600 text-xs font-medium">Max Active Backlogs</span>
                  <span className="font-semibold text-slate-900 text-xs tabular-nums">
                    {rules.maxBacklogs}
                  </span>
                </div>
              )}
              {Array.isArray(rules.branches) && rules.branches.length > 0 && (
                <div className="py-2.5">
                  <span className="text-slate-600 text-xs font-medium block mb-1">Eligible Branches</span>
                  <div className="flex flex-wrap gap-1">
                    {rules.branches.map((b) => (
                      <span key={b} className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                        {b}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Live Verification Status Box */}
            <div className="mt-5 pt-4 border-t border-slate-100">
              {eligibilityWarning ? (
                <Alert tone="warning" title="Eligibility Status Unavailable">
                  {eligibilityWarning}
                </Alert>
              ) : eligibility?.eligible ? (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 text-xs text-emerald-800 flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-emerald-900">You are eligible to apply</p>
                    <p className="mt-0.5 text-emerald-700">Your profile matches all academic and skill thresholds for this drive.</p>
                  </div>
                </div>
              ) : (
                <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 text-xs text-amber-900">
                  <div className="flex items-center gap-2 font-bold text-amber-900 mb-1">
                    <ShieldAlert className="h-4 w-4 text-amber-600" />
                    <span>Eligibility Criteria Not Met</span>
                  </div>
                  {Array.isArray(eligibility?.reasons) && eligibility.reasons.length ? (
                    <ul className="mt-1 space-y-1 list-disc pl-4 text-amber-800">
                      {eligibility.reasons.map((reason, index) => (
                        <li key={`${reason}-${index}`}>{reason}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-amber-800">Review your profile credentials to ensure eligibility.</p>
                  )}
                </div>
              )}
            </div>

            {/* Actions & Alerts */}
            <div className="mt-5 space-y-3">
              {error && <Alert tone="error" title="Submission Error">{error}</Alert>}
              {success && <Alert tone="success" title="Application Recorded">{success}</Alert>}

              {alreadyApplied ? (
                <div className="rounded-xl bg-blue-50 border border-blue-200 p-3 text-center">
                  <p className="text-xs font-bold text-blue-800">Application Submitted</p>
                  <p className="text-[11px] text-blue-600 mt-0.5">
                    Track updates under{' '}
                    <Link to="/student/applications" className="underline font-semibold">
                      My Applications
                    </Link>
                  </p>
                </div>
              ) : (
                <Button
                  type="button"
                  loading={applying}
                  disabled={!canApply}
                  onClick={handleApply}
                  className="w-full font-bold shadow-md shadow-brand-500/20 py-2.5"
                  size="lg"
                >
                  {applying ? 'Submitting Application...' : 'Apply for this drive'}
                </Button>
              )}
            </div>
          </Card>
        </div>
      </div>
    </PageContainer>
  )
}
