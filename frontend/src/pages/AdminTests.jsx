import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ListChecks, Plus, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import api from '../api'
import { Alert, Badge, Button, Card, EmptyState, Modal, PageHeader, Skeleton } from '../components/ui'

export default function AdminTests() {
  const [page, setPage] = useState(1)
  const [data, setData] = useState({ items: [], page: 1, limit: 10, total: 0 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleteError, setDeleteError] = useState('')
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    let active = true
    const loadTests = async () => {
      setLoading(true)
      setError('')
      try {
        const response = await api.get('/tests', { params: { page, limit: 10 } })
        if (active) setData(response.data.data)
      } catch (err) {
        if (active) setError(err.response?.data?.message || 'Could not load tests')
      } finally {
        if (active) setLoading(false)
      }
    }
    loadTests()
    return () => { active = false }
  }, [page])

  const confirmDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    setDeleteError('')
    try {
      await api.delete(`/tests/${deleteTarget._id}`)
      const response = await api.get('/tests', { params: { page, limit: 10 } })
      setData(response.data.data)
      setDeleteTarget(null)
      toast.success('Test deleted')
    } catch (err) {
      setDeleteError(err.response?.data?.message || 'Could not delete test')
    } finally {
      setDeleting(false)
    }
  }
  const totalPages = Math.max(1, Math.ceil(data.total / data.limit))

  return (
    <div className="space-y-6">
      <PageHeader title="Tests" description="Manage preparation tests." actions={<Link to="/admin/tests/create"><Button><Plus className="h-4 w-4" />Create test</Button></Link>} />
      {error && <Alert tone="error" title="Could not load tests">{error}</Alert>}
      {loading ? <Card className="overflow-hidden"><div className="bg-slate-50 px-4 py-3"><Skeleton className="h-4 w-full" /></div><div className="space-y-1 p-2">{[1,2,3,4,5].map((item) => <Skeleton key={item} className="h-12 w-full" />)}</div></Card> : data.items.length === 0 ? (
        <EmptyState
          icon={ListChecks}
          title="No tests found"
          description="No tests found. Create a test to start preparing students."
          action={<Link to="/admin/tests/create"><Button><Plus className="h-4 w-4" />Create test</Button></Link>}
        />
      ) : (
        <>
          <Card className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr><th className="px-4 py-3">Title</th><th className="px-4 py-3">Duration</th><th className="px-4 py-3">Questions</th><th className="px-4 py-3 text-right">Actions</th></tr></thead><tbody className="divide-y divide-slate-100">{data.items.map((test) => <tr key={test._id} className="transition hover:bg-slate-50"><td className="px-4 py-3 font-medium text-slate-900">{test.title}</td><td className="px-4 py-3"><Badge tone="slate">{test.duration} minutes</Badge></td><td className="px-4 py-3 text-slate-700">{test.totalMarks ?? '-'}</td><td className="px-4 py-3"><div className="flex justify-end"><button type="button" onClick={() => { setDeleteError(''); setDeleteTarget(test) }} aria-label={`Delete ${test.title}`} title="Delete" className="rounded-lg p-2 text-red-600 transition hover:bg-red-50"><Trash2 className="h-4 w-4" /></button></div></td></tr>)}</tbody></table></Card>
          {data.total > 0 && <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-4 py-3"><Button variant="secondary" size="sm" disabled={page <= 1} onClick={() => setPage((value) => value - 1)}>Previous</Button><span className="text-sm text-slate-600">Page {page} of {totalPages}</span><Button variant="secondary" size="sm" disabled={page >= totalPages} onClick={() => setPage((value) => value + 1)}>Next</Button></div>}
        </>
      )}
      <Modal open={Boolean(deleteTarget)} onClose={() => { if (!deleting) setDeleteTarget(null) }} title="Delete test" footer={<><Button variant="secondary" disabled={deleting} onClick={() => setDeleteTarget(null)}>Cancel</Button><Button variant="danger" loading={deleting} onClick={confirmDelete}>{deleting ? 'Deleting...' : 'Delete'}</Button></>}><p className="text-sm text-slate-700">Delete <span className="font-medium">{deleteTarget?.title}</span>? This action cannot be undone.</p>{deleteError && <Alert tone="error" className="mt-4" title="Could not delete test">{deleteError}</Alert>}</Modal>
    </div>
  )
}
