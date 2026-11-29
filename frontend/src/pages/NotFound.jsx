import { Link } from 'react-router-dom'
import { ArrowLeft, Compass, Home } from 'lucide-react'
import { Button, Card } from '../components/ui'
import { PageContainer } from '../components/extras'

export default function NotFound() {
  return (
    <PageContainer className="flex min-h-[70vh] flex-col items-center justify-center text-center px-4">
      <div className="relative flex h-20 w-20 items-center justify-center rounded-3xl bg-indigo-50 text-brand-600 border border-indigo-100 shadow-sm mb-6">
        <Compass className="h-10 w-10 animate-pulse" />
      </div>

      <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-bold text-brand-700 border border-brand-200 uppercase tracking-wider mb-3">
        404 • Page Not Found
      </span>

      <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 max-w-md">
        We couldn't find the page you're looking for
      </h1>

      <p className="mt-3 max-w-md text-sm text-slate-500 leading-relaxed">
        The destination URL may have moved, expired, or been entered incorrectly.
      </p>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link to="/">
          <Button size="lg" className="font-semibold shadow-xs">
            <Home className="h-4 w-4" />
            Return to Dashboard
          </Button>
        </Link>
      </div>
    </PageContainer>
  )
}
