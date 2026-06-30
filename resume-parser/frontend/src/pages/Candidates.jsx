import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { LuSearch, LuSlidersHorizontal, LuDownload, LuUsers, LuTrash2 } from 'react-icons/lu'
import { useCandidates, useDeleteCandidate } from '../hooks/useCandidates'
import { useDebouncedValue } from '../hooks/useDebouncedValue'
import PageHeader from '../components/PageHeader'
import { Card, Badge, Skeleton, Button, Input, EmptyState } from '../components/ui'
import { StatusBadge } from './Dashboard'
import api from '../services/api'
import toast from 'react-hot-toast'

const PAGE_SIZE = 10

export default function Candidates() {
  const [filters, setFilters] = useState({ name: '', skill: '', degree: '', city: '', min_experience: '' })
  const [page, setPage] = useState(1)
  const debounced = useDebouncedValue(filters, 350)
  const [showFilters, setShowFilters] = useState(false)
  const deleteMutation = useDeleteCandidate()

  const params = useMemo(() => {
    const p = { page, per_page: PAGE_SIZE }
    Object.entries(debounced).forEach(([k, v]) => { if (v) p[k] = v })
    return p
  }, [debounced, page])

  const { data, isLoading, isFetching } = useCandidates(params)

  const updateFilter = (key, value) => {
    setPage(1)
    setFilters((f) => ({ ...f, [key]: value }))
  }

  const exportAs = async (format) => {
    try {
      const res = await api.get(`/export/${format}`, { responseType: 'blob' })
      const url = window.URL.createObjectURL(new Blob([res.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `candidates.${format === 'excel' ? 'xlsx' : format}`)
      document.body.appendChild(link)
      link.click()
      link.remove()
    } catch {
      toast.error(`Could not export ${format.toUpperCase()}.`)
    }
  }

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete ${name || 'this candidate'}? This can't be undone.`)) return
    try {
      await deleteMutation.mutateAsync(id)
      toast.success('Candidate deleted.')
    } catch {
      toast.error('Could not delete candidate.')
    }
  }

  return (
    <div>
      <PageHeader
        eyebrow="Pipeline"
        title="Candidates"
        description={data ? `${data.total} candidate${data.total === 1 ? '' : 's'} in your database.` : 'Loading…'}
        action={
          <div className="flex gap-2">
            <Button variant="secondary" size="sm" onClick={() => exportAs('csv')}><LuDownload size={14} /> CSV</Button>
            <Button variant="secondary" size="sm" onClick={() => exportAs('excel')}><LuDownload size={14} /> Excel</Button>
            <Button variant="secondary" size="sm" onClick={() => exportAs('pdf')}><LuDownload size={14} /> PDF</Button>
          </div>
        }
      />

      <div className="space-y-4 px-6 py-6 sm:px-8">
        <Card className="p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <LuSearch className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-muted)]" size={16} />
              <input
                placeholder="Search by name…"
                value={filters.name}
                onChange={(e) => updateFilter('name', e.target.value)}
                className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-2)] py-2.5 pl-9 pr-3 text-sm focus-ring focus:border-[var(--color-indigo)]"
              />
            </div>
            <Button variant="secondary" size="sm" onClick={() => setShowFilters((s) => !s)}>
              <LuSlidersHorizontal size={14} /> Filters
            </Button>
          </div>
          {showFilters && (
            <div className="mt-4 grid grid-cols-1 gap-3 border-t border-[var(--color-border)] pt-4 sm:grid-cols-2 lg:grid-cols-4">
              <Input placeholder="e.g. Python" label="Skill" value={filters.skill} onChange={(e) => updateFilter('skill', e.target.value)} />
              <Input placeholder="e.g. B.Tech" label="Degree" value={filters.degree} onChange={(e) => updateFilter('degree', e.target.value)} />
              <Input placeholder="e.g. Austin" label="City" value={filters.city} onChange={(e) => updateFilter('city', e.target.value)} />
              <Input placeholder="e.g. 2" type="number" min="0" label="Min. years experience" value={filters.min_experience} onChange={(e) => updateFilter('min_experience', e.target.value)} />
            </div>
          )}
        </Card>

        <Card>
          {isLoading ? (
            <div className="space-y-2 p-4">
              {[...Array(6)].map((_, i) => <Skeleton key={i} className="h-14 w-full" />)}
            </div>
          ) : data.items.length === 0 ? (
            <EmptyState icon={LuUsers} title="No candidates match" description="Try widening your search or filters, or upload a fresh batch of resumes." />
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-[var(--color-border)] text-xs text-[var(--color-muted)]">
                      <th className="px-4 py-3 font-medium">Candidate</th>
                      <th className="px-4 py-3 font-medium">Category</th>
                      <th className="px-4 py-3 font-medium">Skills</th>
                      <th className="px-4 py-3 font-medium">Experience</th>
                      <th className="px-4 py-3 font-medium">Score</th>
                      <th className="px-4 py-3 font-medium">Status</th>
                      <th className="px-4 py-3 font-medium"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.items.map((c) => (
                      <tr key={c.id} className="border-b border-[var(--color-border)] last:border-0 hover:bg-[var(--color-surface-2)]/50">
                        <td className="px-4 py-3.5">
                          <Link to={`/candidates/${c.id}`} className="font-medium hover:text-[var(--color-indigo)]">{c.full_name || 'Unnamed candidate'}</Link>
                          <p className="font-mono text-[11px] text-[var(--color-muted)]">{c.email || '—'}</p>
                        </td>
                        <td className="px-4 py-3.5"><Badge tone="indigo">{c.category || 'Unclassified'}</Badge></td>
                        <td className="px-4 py-3.5">
                          <div className="flex max-w-xs flex-wrap gap-1">
                            {c.skills.slice(0, 3).map((s) => <Badge key={s}>{s}</Badge>)}
                            {c.skills.length > 3 && <Badge>+{c.skills.length - 3}</Badge>}
                          </div>
                        </td>
                        <td className="px-4 py-3.5 text-[var(--color-muted)]">{c.total_experience_years ?? 0} yrs</td>
                        <td className="px-4 py-3.5 font-mono">{Math.round(c.resume_score ?? 0)}</td>
                        <td className="px-4 py-3.5"><StatusBadge status={c.status} /></td>
                        <td className="px-4 py-3.5 text-right">
                          <button onClick={() => handleDelete(c.id, c.full_name)} className="rounded-lg p-1.5 text-[var(--color-muted)] hover:bg-[var(--color-rose)]/15 hover:text-[var(--color-rose)]" aria-label="Delete candidate">
                            <LuTrash2 size={15} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex items-center justify-between border-t border-[var(--color-border)] px-4 py-3">
                <p className="text-xs text-[var(--color-muted)]">
                  Page {data.page} of {data.pages} {isFetching && '· updating…'}
                </p>
                <div className="flex gap-2">
                  <Button variant="secondary" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Previous</Button>
                  <Button variant="secondary" size="sm" disabled={page >= data.pages} onClick={() => setPage((p) => p + 1)}>Next</Button>
                </div>
              </div>
            </>
          )}
        </Card>
      </div>
    </div>
  )
}
