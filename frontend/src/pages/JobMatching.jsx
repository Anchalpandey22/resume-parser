import { useState } from 'react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { LuTarget, LuLoaderCircle } from 'react-icons/lu'
import api from '../services/api'
import PageHeader from '../components/PageHeader'
import { Card, Button, Badge, EmptyState, CircularScore } from '../components/ui'

export default function JobMatching() {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [loading, setLoading] = useState(false)
  const [ranking, setRanking] = useState(null)

  const runMatch = async (e) => {
    e.preventDefault()
    if (!description.trim()) return
    setLoading(true)
    setRanking(null)
    try {
      const { data } = await api.post('/job/match', { title: title || 'Untitled position', job_description: description, top_n: 20 })
      setRanking(data.ranking)
      if (data.ranking.length === 0) toast('No candidates in the database yet.')
    } catch {
      toast.error('Could not run the match.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <PageHeader eyebrow="Match" title="Job matching" description="Paste a job description to rank every candidate against it." />

      <div className="space-y-6 px-6 py-6 sm:px-8">
        <Card className="p-5">
          <form onSubmit={runMatch} className="space-y-4">
            <input
              placeholder="Position title (optional)"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-2)] px-3.5 py-2.5 text-sm focus-ring focus:border-[var(--color-indigo)]"
            />
            <textarea
              required
              rows={8}
              placeholder="Paste the full job description here…"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full resize-none rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-2)] px-3.5 py-2.5 text-sm focus-ring focus:border-[var(--color-indigo)]"
            />
            <Button type="submit" disabled={loading}>
              {loading ? <LuLoaderCircle className="animate-spin" size={16} /> : <LuTarget size={16} />}
              Rank candidates
            </Button>
          </form>
        </Card>

        {ranking && (
          ranking.length === 0 ? (
            <EmptyState icon={LuTarget} title="No candidates to rank" description="Upload resumes first, then come back to match them against this role." />
          ) : (
            <div className="space-y-3">
              {ranking.map((r, idx) => (
                <Card key={r.candidate_id} className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
                  <div className="flex items-center gap-4 sm:w-16 sm:shrink-0">
                    <span className="font-mono text-xs text-[var(--color-muted)]">#{idx + 1}</span>
                    <CircularScore value={r.match_percentage} size={64} stroke={6} color="var(--color-indigo)" />
                  </div>
                  <div className="flex-1">
                    <Link to={`/candidates/${r.candidate_id}`} className="font-display text-base font-semibold hover:text-[var(--color-indigo)]">
                      {r.full_name || 'Unnamed candidate'}
                    </Link>
                    <p className="font-mono text-xs text-[var(--color-muted)]">{r.email}</p>
                    <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <p className="mb-1.5 font-mono text-[10px] uppercase tracking-widest text-[var(--color-muted)]">Matching skills</p>
                        <div className="flex flex-wrap gap-1">
                          {r.matching_skills.length === 0
                            ? <span className="text-xs text-[var(--color-muted)]">None</span>
                            : r.matching_skills.map((s) => <Badge key={s} tone="emerald">{s}</Badge>)}
                        </div>
                      </div>
                      <div>
                        <p className="mb-1.5 font-mono text-[10px] uppercase tracking-widest text-[var(--color-muted)]">Missing skills</p>
                        <div className="flex flex-wrap gap-1">
                          {r.missing_skills.length === 0
                            ? <span className="text-xs text-[var(--color-muted)]">None</span>
                            : r.missing_skills.map((s) => <Badge key={s} tone="rose">{s}</Badge>)}
                        </div>
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )
        )}
      </div>
    </div>
  )
}
