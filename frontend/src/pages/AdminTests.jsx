import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ChevronLeft,
  ChevronRight,
  Clock3,
  GraduationCap,
  ListChecks,
  Plus,
  Trash2,
} from 'lucide-react'
import { toast } from 'sonner'
import api from '../api'
import { Alert, Badge, Button, Card, EmptyState, Modal, PageHeader, Skeleton } from '../components/ui'
import { PageContainer } from '../components/extras'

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
      toast.success('Test deleted successfully')
    } catch (err) {
      setDeleteError(err.response?.data?.message || 'Could not delete test')
    } finally {
      setDeleting(false)
    }
  }

  const totalPages = Math.max(1, Math.ceil(data.total / data.limit))

  return (
    <PageContainer>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200/80 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              Practice Tests
            </h1>
            <span className="rounded-full bg-slate-100 text-slate-700 px-2.5 py-0.5 text-xs font-semibold border border-slate-200">
              {data.total} tests
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-500">
            Publish assessment tests for students to practice and track readiness.
          </p>
        </div>

        <Link to="/admin/tests/create">
          <Button className="shrink-0 font-semibold shadow-xs">
            <Plus className="h-4 w-4" />
            Create Test
          </Button>
        </Link>
      </div>

      {error && <Alert tone="error" title="Tests Error">{error}</Alert>}

      {loading ? (
        <Card className="overflow-hidden border border-slate-200/80 bg-white rounded-2xl shadow-xs">
          <div className="bg-slate-50 px-6 py-4 border-b border-slate-200/80">
            <Skeleton className="h-4 w-48" />
          </div>
          <div className="p-4 space-y-3">
            {[1, 2, 3, 4, 5].map((item) => (
              <Skeleton key={item} className="h-12 w-full rounded-xl" />
            ))}
          </div>
        </Card>
      ) : data.items.length === 0 ? (
        <EmptyState
          icon={ListChecks}
          title="No practice tests published"
          description="Create tests from your question bank so students can practice under timed conditions."
          action={
            <Link to="/admin/tests/create">
              <Button>
                <Plus className="h-4 w-4" />
                Create first test
              </Button>
            </Link>
          }
        />
      ) : (
        <>
          <Card className="overflow-hidden border border-slate-200/80 bg-white rounded-2xl shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50/80 border-b border-slate-200/80 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-6 py-3.5">Test Title</th>
                    <th className="px-6 py-3.5">Duration</th>
                    <th className="px-6 py-3.5">Questions</th>
                    <th className="px-6 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.items.map((test) => (
                    <tr
                      key={test._id}
                      className="transition duration-150 hover:bg-slate-50/70 group"
                    >
                      <td className="px-6 py-4">
                        <p className="font-bold text-slate-900 group-hover:text-brand-600 transition-colors">
                          {test.title}
                        </p>
                        {test.description && (
                          <p className="text-xs text-slate-500 line-clamp-1 max-w-md mt-0.5">
                            {test.description}
                          </p>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                          <Clock3 className="h-3.5 w-3.5 text-slate-400" />
                          {test.duration} mins
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="font-semibold text-slate-800 text-xs tabular-nums">
                          {test.totalMarks ?? '-'} questions
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            setDeleteError('')
                            setDeleteTarget(test)
                          }}
                          aria-label={`Delete ${test.title}`}
                          title="Delete test"
                          className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          {data.total > 0 && totalPages > 1 && (
            <div className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white px-5 py-3.5 shadow-xs">
              <Button
                variant="secondary"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((v) => v - 1)}
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Previous
              </Button>
              <span className="text-xs font-semibold text-slate-600 tabular-nums">
                Page {page} of {totalPages}
              </span>
              <Button
                variant="secondary"
                size="sm"
                disabled={page >= totalPages}
                onClick={() => setPage((v) => v + 1)}
              >
                Next
                <ChevronRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          )}
        </>
      )}

      {/* Delete Test Modal */}
      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => {
          if (!deleting) setDeleteTarget(null)
        }}
        title="Confirm Test Deletion"
        footer={
          <>
            <Button variant="secondary" disabled={deleting} onClick={() => setDeleteTarget(null)}>
              Cancel
            </Button>
            <Button variant="danger" loading={deleting} onClick={confirmDelete}>
              {deleting ? 'Deleting...' : 'Delete Test'}
            </Button>
          </>
        }
      >
        <p className="text-sm text-slate-700 leading-relaxed">
          Are you sure you want to delete <span className="font-bold text-slate-900">{deleteTarget?.title}</span>? Student test attempts associated with this test may no longer be accessible.
        </p>
        {deleteError && (
          <Alert tone="error" className="mt-4" title="Deletion failed">
            {deleteError}
          </Alert>
        )}
      </Modal>
    </PageContainer>
  )
}
