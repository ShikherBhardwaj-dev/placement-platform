import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { BriefcaseBusiness, CheckCircle2, GraduationCap, ShieldCheck } from 'lucide-react'
import { Alert, Button, Card, Field, Input } from '../components/ui'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setLoading(true)
    try {
      const user = await login(email, password)
      navigate(user.role === 'admin' ? '/admin' : '/student', { replace: true })
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="grid min-h-screen bg-slate-50 lg:grid-cols-2">
      <section className="hidden flex-col justify-between bg-brand-700 p-10 text-white lg:flex lg:p-14">
        <Link to="/" className="flex items-center gap-3 font-semibold">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/10">
            <BriefcaseBusiness className="h-5 w-5" />
          </span>
          Placement Platform
        </Link>
        <div className="max-w-md">
          <h2 className="text-4xl font-semibold leading-tight">Build your career with clarity.</h2>
          <p className="mt-4 text-brand-100">Everything you need to discover opportunities and prepare for placements.</p>
          <div className="mt-8 space-y-4">
            {[
              [GraduationCap, 'Discover relevant placement drives'],
              [CheckCircle2, 'Track every application in one place'],
              [ShieldCheck, 'Practice tests and monitor progress'],
            ].map(([Icon, text]) => (
              <div key={text} className="flex items-center gap-3 text-sm">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10"><Icon className="h-4 w-4" /></span>
                {text}
              </div>
            ))}
          </div>
        </div>
        <p className="text-sm text-brand-100">Placement Platform</p>
      </section>
      <section className="flex items-center justify-center px-4 py-10 sm:px-6">
        <div className="w-full max-w-md">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600 text-white"><BriefcaseBusiness className="h-5 w-5" /></span>
            <span className="font-semibold text-slate-900">Placement Platform</span>
          </div>
          <Card className="p-6 sm:p-8">
            <h1 className="text-2xl font-semibold text-slate-900">Sign in</h1>
            <p className="mt-1 text-sm text-slate-500">Welcome back. Sign in to continue.</p>
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <Field label="Email">
                <Input id="email" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" />
              </Field>
              <Field label="Password">
                <Input id="password" type="password" required value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Enter your password" />
              </Field>
              {error && <Alert tone="error" title="Sign in failed">{error}</Alert>}
              <Button type="submit" loading={loading} className="w-full" size="lg">
                {loading ? 'Signing in...' : 'Sign in'}
              </Button>
            </form>
            <p className="mt-5 text-center text-sm text-slate-600">
              No account? <Link to="/register" className="font-medium text-brand-700 hover:text-brand-600">Register</Link>
            </p>
          </Card>
        </div>
      </section>
    </main>
  )
}
