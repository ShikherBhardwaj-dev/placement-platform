import { Construction } from 'lucide-react'
import { PageContainer } from '../components/extras'

export default function ComingSoon({ title }) {
  return (
    <PageContainer>
      <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
        {/* Icon */}
        <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-violet-600 shadow-lg shadow-brand-500/30">
          <Construction className="h-10 w-10 text-white" />
        </div>

        {/* Badge */}
        <span className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
          <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
          Coming Soon
        </span>

        {/* Title */}
        <h1 className="text-3xl font-semibold tracking-tight text-slate-900">
          {title}
        </h1>
        <p className="mt-3 max-w-sm text-sm text-slate-500">
          We're working hard to bring this feature to you. Check back soon!
        </p>

        {/* Decorative rule */}
        <div className="mt-8 h-px w-24 rounded-full bg-gradient-to-r from-transparent via-slate-300 to-transparent" />
      </div>
    </PageContainer>
  )
}
