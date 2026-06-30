import { useCallback, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import {
  LuCloudUpload, LuFile, LuX, LuCheck, LuTriangleAlert, LuCopy, LuLoaderCircle,
} from 'react-icons/lu'
import api from '../services/api'
import PageHeader from '../components/PageHeader'
import { Card, Button } from '../components/ui'

const ACCEPTED = ['.pdf', '.doc', '.docx']
const MAX_SIZE = 10 * 1024 * 1024

export default function Upload() {
  const navigate = useNavigate()
  const inputRef = useRef(null)
  const [queue, setQueue] = useState([]) // { file, status: pending|uploading|success|failed|duplicate, error }
  const [dragOver, setDragOver] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const addFiles = useCallback((fileList) => {
    const incoming = Array.from(fileList).map((file) => {
      const ext = '.' + file.name.split('.').pop().toLowerCase()
      let error = null
      if (!ACCEPTED.includes(ext)) error = 'Unsupported format'
      else if (file.size > MAX_SIZE) error = 'Exceeds 10 MB limit'
      return { file, status: error ? 'failed' : 'pending', error }
    })
    setQueue((q) => [...q, ...incoming])
  }, [])

  const onDrop = (e) => {
    e.preventDefault()
    setDragOver(false)
    addFiles(e.dataTransfer.files)
  }

  const removeAt = (idx) => setQueue((q) => q.filter((_, i) => i !== idx))

  const submit = async () => {
    const validItems = queue.filter((q) => q.status === 'pending')
    if (validItems.length === 0) return
    setSubmitting(true)
    setQueue((q) => q.map((item) => (item.status === 'pending' ? { ...item, status: 'uploading' } : item)))

    const formData = new FormData()
    validItems.forEach((item) => formData.append('resumes', item.file))

    try {
      const { data } = await api.post('/resume/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      const byName = new Map(data.results.map((r) => [r.filename, r]))
      setQueue((q) =>
        q.map((item) => {
          if (item.status !== 'uploading') return item
          const res = byName.get(item.file.name)
          if (!res) return item
          return { ...item, status: res.status, error: res.error, candidateId: res.candidate_id }
        }),
      )
      const successCount = data.results.filter((r) => r.status === 'success').length
      if (successCount > 0) toast.success(`${successCount} resume(s) parsed successfully.`)
      const failCount = data.results.length - successCount
      if (failCount > 0) toast.error(`${failCount} resume(s) need attention.`)
    } catch (err) {
      toast.error(err.response?.data?.error || 'Upload failed.')
      setQueue((q) => q.map((item) => (item.status === 'uploading' ? { ...item, status: 'failed', error: 'Network error' } : item)))
    } finally {
      setSubmitting(false)
    }
  }

  const pendingCount = queue.filter((q) => q.status === 'pending').length

  return (
    <div>
      <PageHeader eyebrow="Resumes" title="Upload resumes" description="Drop in PDF, DOC, or DOCX files — up to 10 MB each." />

      <div className="mx-auto max-w-3xl space-y-6 px-6 py-6 sm:px-8">
        <div
          onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
          onDragLeave={() => setDragOver(false)}
          onDrop={onDrop}
          onClick={() => inputRef.current?.click()}
          className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-16 text-center transition-colors ${
            dragOver ? 'border-[var(--color-indigo)] bg-[var(--color-indigo)]/5' : 'border-[var(--color-border)] hover:border-[var(--color-indigo)]/50'
          }`}
        >
          <input
            ref={inputRef}
            type="file"
            multiple
            accept={ACCEPTED.join(',')}
            className="hidden"
            onChange={(e) => { addFiles(e.target.files); e.target.value = '' }}
          />
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[var(--color-indigo)]/15 text-[var(--color-indigo)]">
            <LuCloudUpload size={26} />
          </div>
          <p className="font-display text-base font-semibold">Drag & drop resumes here</p>
          <p className="mt-1.5 text-sm text-[var(--color-muted)]">or click to browse — PDF, DOC, DOCX, max 10 MB each</p>
        </div>

        {queue.length > 0 && (
          <Card className="divide-y divide-[var(--color-border)]">
            {queue.map((item, idx) => (
              <FileRow key={idx} item={item} onRemove={() => removeAt(idx)} onView={() => item.candidateId && navigate(`/candidates/${item.candidateId}`)} />
            ))}
          </Card>
        )}

        {queue.length > 0 && (
          <div className="flex items-center justify-between">
            <button onClick={() => setQueue([])} className="text-sm text-[var(--color-muted)] hover:text-[var(--color-text)]">
              Clear all
            </button>
            <Button onClick={submit} disabled={pendingCount === 0 || submitting}>
              {submitting && <LuLoaderCircle className="animate-spin" size={16} />}
              Parse {pendingCount > 0 ? `${pendingCount} resume${pendingCount > 1 ? 's' : ''}` : 'resumes'}
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}

function FileRow({ item, onRemove, onView }) {
  const { file, status, error } = item
  const sizeKb = (file.size / 1024).toFixed(0)

  const statusUi = {
    pending: { icon: LuFile, color: 'var(--color-muted)', label: `${sizeKb} KB` },
    uploading: { icon: LuLoaderCircle, color: 'var(--color-indigo)', label: 'Parsing…', spin: true },
    success: { icon: LuCheck, color: 'var(--color-emerald)', label: 'Parsed' },
    failed: { icon: LuTriangleAlert, color: 'var(--color-rose)', label: error || 'Failed' },
    duplicate: { icon: LuCopy, color: 'var(--color-amber)', label: error || 'Duplicate' },
  }[status]

  const Icon = statusUi.icon

  return (
    <div className="flex items-center gap-3 px-4 py-3.5">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--color-surface-2)]">
        <LuFile size={16} className="text-[var(--color-muted)]" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{file.name}</p>
        <p className="flex items-center gap-1.5 text-xs" style={{ color: statusUi.color }}>
          <Icon size={12} className={statusUi.spin ? 'animate-spin' : ''} />
          {statusUi.label}
        </p>
      </div>
      {status === 'success' && (
        <button onClick={onView} className="shrink-0 text-xs font-medium text-[var(--color-indigo)] hover:underline">View</button>
      )}
      {status !== 'uploading' && (
        <button onClick={onRemove} className="shrink-0 rounded-lg p-1.5 text-[var(--color-muted)] hover:bg-[var(--color-surface-2)] hover:text-[var(--color-text)]" aria-label="Remove">
          <LuX size={15} />
        </button>
      )}
    </div>
  )
}
