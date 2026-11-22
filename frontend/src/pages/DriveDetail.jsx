import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import api from '../api'
import ErrorMessage from '../components/ErrorMessage'
import Loader from '../components/Loader'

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

  if (loading) return <Loader label="Loading drive..." />
  if (!drive) return <ErrorMessage message={error || 'Drive not found'} />

  const rules = drive.eligibility || {}
  const canApply = eligibility?.eligible && !alreadyApplied && !eligibilityWarning

  const formatDate = (value) => {
    if (!value) return 'No deadline'
    const date = new Date(value)
    return Number.isNaN(date.getTime()) ? 'Invalid date' : date.toLocaleDateString()
  }

  return (
    <div>
      <Link to="/student/drives" className="text-sm font-medium text-indigo-600 hover:text-indigo-700">
        Back to drives
      </Link>
      <div className="mt-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-bold text-slate-900">{drive.title}</h1>
        <p className="mt-2 text-slate-600">{drive.companyId?.name || 'Unknown company'}</p>
        {drive.description && <p className="mt-4 text-slate-700">{drive.description}</p>}
        <div className="mt-5 grid gap-3 text-sm text-slate-700 sm:grid-cols-2">
          {drive.package && <p><span className="font-medium">Package:</span> {drive.package}</p>}
          {drive.location && <p><span className="font-medium">Location:</span> {drive.location}</p>}
          <p><span className="font-medium">Deadline:</span> {formatDate(drive.applicationDeadline)}</p>
        </div>

        <div className="mt-6 border-t border-slate-200 pt-5">
          <h2 className="font-semibold text-slate-900">Eligibility rules</h2>
          <div className="mt-3 grid gap-2 text-sm text-slate-700 sm:grid-cols-2">
            {rules.minCgpa != null && <p>Minimum CGPA: {rules.minCgpa}</p>}
            {rules.maxBacklogs != null && <p>Maximum backlogs: {rules.maxBacklogs}</p>}
            {Array.isArray(rules.branches) && rules.branches.length > 0 && <p>Branches: {rules.branches.join(', ')}</p>}
            {Array.isArray(rules.requiredSkills) && rules.requiredSkills.length > 0 && <p>Required skills: {rules.requiredSkills.join(', ')}</p>}
          </div>
        </div>

        <div className="mt-6 border-t border-slate-200 pt-5">
          <h2 className="font-semibold text-slate-900">Eligibility result</h2>
          {eligibilityWarning ? (
            <p className="mt-2 rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
              {eligibilityWarning}
            </p>
          ) : eligibility?.eligible ? (
            <p className="mt-2 rounded-md border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-700">
              You are eligible to apply.
            </p>
          ) : (
            <div className="mt-2 rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
              {Array.isArray(eligibility?.reasons) && eligibility.reasons.length ? (
                <ul className="list-disc pl-5">
                  {eligibility.reasons.map((reason, index) => <li key={`${reason}-${index}`}>{reason}</li>)}
                </ul>
              ) : (
                <p>Eligibility details are unavailable.</p>
              )}
            </div>
          )}
        </div>

        <div className="mt-6 space-y-3">
          <ErrorMessage message={error} />
          {success && <div className="rounded-md border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-700" role="status">{success}</div>}
          {alreadyApplied ? (
            <button type="button" disabled className="rounded-md bg-slate-200 px-4 py-2 font-medium text-slate-600">
              Already applied
            </button>
          ) : (
            <button type="button" disabled={!canApply || applying} onClick={handleApply}
              className="rounded-md bg-indigo-600 px-4 py-2 font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60">
              {applying ? 'Applying...' : 'Apply'}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
