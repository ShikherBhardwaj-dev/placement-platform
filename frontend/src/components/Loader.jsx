export default function Loader({ label = 'Loading...' }) {
  return (
    <div className="flex items-center justify-center gap-2 text-sm text-slate-600" role="status">
      <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-300 border-t-indigo-600" />
      <span>{label}</span>
    </div>
  )
}
