import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  BriefcaseBusiness,
  CheckCircle2,
  GraduationCap,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
  User,
} from 'lucide-react'
import { Alert, Button, Card, Field, Input } from '../components/ui'
import { useAuth } from '../context/AuthContext'
import { ThemeToggle } from '../components/extras'

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    if (password.length < 6) {
      setError('Password must be at least 6 characters')
      return
    }
    setLoading(true)
    try {
      const user = await register(name, email, password)
      navigate(user.role === 'admin' ? '/admin' : '/student', { replace: true })
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="relative grid min-h-screen bg-slate-50/70 dark:bg-slate-950 lg:grid-cols-12 page-enter">
      {/* Theme Toggle — top-right corner */}
      <div className="absolute right-4 top-4 z-50">
        <ThemeToggle />
      </div>
      {/* Left Brand Panel */}
      <section className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-indigo-800 via-indigo-700 to-violet-900 p-10 text-white lg:col-span-5 lg:flex xl:col-span-6 xl:p-14">
        {/* Decorative background shapes */}
        <div
          className="pointer-events-none absolute -left-20 -top-20 h-96 w-96 rounded-full bg-white/10 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-24 -right-12 h-96 w-96 rounded-full bg-violet-400/20 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute left-1/3 top-1/2 h-64 w-64 -translate-y-1/2 rounded-full bg-indigo-400/15 blur-2xl"
          aria-hidden="true"
        />

        {/* Brand header */}
        <div className="relative z-10">
          <Link to="/" className="inline-flex items-center gap-3 font-bold text-white group">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 backdrop-blur-md border border-white/20 shadow-md group-hover:scale-105 transition-transform duration-200">
              <BriefcaseBusiness className="h-5 w-5 text-white" />
            </div>
            <div className="flex flex-col">
              <span className="text-lg leading-tight tracking-tight">Placement Portal</span>
              <span className="text-[11px] font-medium text-indigo-200">Campus Career Hub</span>
            </div>
          </Link>
        </div>

        {/* Middle Value Proposition */}
        <div className="relative z-10 max-w-lg my-auto py-12">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1 text-xs font-semibold text-indigo-100 backdrop-blur-md mb-6 border border-white/20 shadow-xs">
            <Sparkles className="h-3.5 w-3.5 text-indigo-300" />
            Start Your Journey Today
          </div>
          <h2 className="text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl">
            Prepare, apply, and unlock your full potential.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-indigo-100/90 font-normal">
            Join your campus placement platform to stay eligible, get discovered by recruiting companies, and track your progress in real-time.
          </p>

          <div className="mt-8 space-y-3.5">
            {[
              {
                icon: GraduationCap,
                title: 'Instant Profile Eligibility',
                desc: 'Auto-verify against company criteria based on branch & CGPA',
              },
              {
                icon: CheckCircle2,
                title: 'Structured Assessment Track',
                desc: 'DSA, Aptitude, and Interview rounds with timer simulations',
              },
              {
                icon: ShieldCheck,
                title: 'Comprehensive Feedback',
                desc: 'Detailed breakdown of strong areas and topics needing focus',
              },
            ].map(({ icon: Icon, title, desc }) => (
              <div
                key={title}
                className="flex items-start gap-3.5 rounded-2xl bg-white/10 p-3.5 backdrop-blur-md border border-white/15 shadow-xs transition hover:bg-white/15"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/15 text-white">
                  <Icon className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">{title}</p>
                  <p className="text-xs text-indigo-200/90 mt-0.5">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom footer notice */}
        <div className="relative z-10 flex items-center justify-between text-xs text-indigo-200/80 pt-6 border-t border-white/10">
          <span>Official student registration portal</span>
          <span>Fast setup</span>
        </div>
      </section>

      {/* Right Form Panel */}
      <section className="flex items-center justify-center px-4 py-12 sm:px-6 lg:col-span-7 xl:col-span-6 dark:bg-slate-950">
        <div className="w-full max-w-md">
          {/* Mobile brand header */}
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-brand-600 to-violet-600 text-white shadow-md">
              <BriefcaseBusiness className="h-5 w-5" />
            </div>
            <div>
              <p className="font-bold text-slate-900 text-base">Placement Portal</p>
              <p className="text-xs text-slate-500">Student & Admin Gateway</p>
            </div>
          </div>

          <Card className="p-7 sm:p-9 shadow-xl shadow-slate-200/60 border border-slate-200/80 rounded-2xl bg-white">
            <div className="mb-6">
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">Create account</h1>
              <p className="mt-1 text-sm text-slate-500">
                Register with your college credentials to get started.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <Field label="Full name">
                <div className="relative">
                  <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <Input
                    id="name"
                    required
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    placeholder="Jane Doe"
                    className="pl-9"
                  />
                </div>
              </Field>

              <Field label="Email address">
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <Input
                    id="email"
                    type="email"
                    required
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="student@college.edu"
                    className="pl-9"
                  />
                </div>
              </Field>

              <Field label="Password" hint="Must be at least 6 characters">
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <Input
                    id="password"
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="Create a secure password"
                    className="pl-9"
                  />
                </div>
              </Field>

              {error && (
                <Alert tone="error" title="Registration failed">
                  {error}
                </Alert>
              )}

              <Button
                type="submit"
                loading={loading}
                className="w-full mt-2 font-semibold shadow-md shadow-brand-500/20"
                size="lg"
              >
                {loading ? 'Creating account...' : 'Create account'}
                {!loading && <ArrowRight className="h-4 w-4" />}
              </Button>
            </form>

            <div className="mt-6 border-t border-slate-100 pt-5 text-center">
              <p className="text-sm text-slate-600">
                Already registered?{' '}
                <Link
                  to="/login"
                  className="font-semibold text-brand-600 hover:text-brand-700 transition underline-offset-4 hover:underline"
                >
                  Sign in
                </Link>
              </p>
            </div>
          </Card>
        </div>
      </section>
    </main>
  )
}
