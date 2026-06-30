import { useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import {
  LuArrowLeft, LuDownload, LuPencil, LuTrash2, LuMail, LuPhone, LuMapPin,
  LuLinkedin, LuGithub, LuGlobe, LuSave, LuX, LuGraduationCap, LuBriefcase,
  LuFolderGit2, LuAward, LuLanguages,
} from 'react-icons/lu'
import { useCandidate, useUpdateCandidate, useDeleteCandidate } from '../hooks/useCandidates'
import PageHeader from '../components/PageHeader'
import { Card, Badge, Button, Skeleton, CircularScore, Input } from '../components/ui'
import { StatusBadge } from './Dashboard'
import api from '../services/api'

const STATUS_OPTIONS = ['new', 'reviewed', 'shortlisted', 'rejected']

export default function CandidateDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { data: candidate, isLoading } = useCandidate(id)
  const updateMutation = useUpdateCandidate(id)
  const deleteMutation = useDeleteCandidate()
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState(null)

  const startEdit = () => {
    setForm({
      full_name: candidate.full_name || '',
      email: candidate.email || '',
      phone: candidate.phone || '',
      city: candidate.city || '',
      current_company: candidate.current_company || '',
      status: candidate.status || 'new',
    })
    setEditing(true)
  }

  const save = async () => {
    try {
      await updateMutation.mutateAsync(form)
      toast.success('Candidate updated.')
      setEditing(false)
    } catch {
      toast.error('Could not save changes.')
    }
  }

  const handleDelete = async () => {
    if (!window.confirm('Delete this candidate permanently?')) return
    await deleteMutation.mutateAsync(Number(id))
    toast.success('Candidate deleted.')
    navigate('/candidates')
  }

  const downloadResume = () => {
    window.open(`${api.defaults.baseURL}/candidates/${id}/resume`, '_blank')
  }

  if (isLoading || !candidate) {
    return (
      <div className="space-y-4 p-8">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-64 w-full" />
      </div>
    )
  }

  return (
    <div>
      <div className="flex items-center gap-2 px-6 pt-6 sm:px-8">
        <Link to="/candidates" className="flex items-center gap-1 text-sm text-[var(--color-muted)] hover:text-[var(--color-text)]">
          <LuArrowLeft size={15} /> Back to candidates
        </Link>
      </div>

      <PageHeader
        eyebrow={candidate.category || 'Unclassified'}
        title={candidate.full_name || 'Unnamed candidate'}
        description={candidate.summary}
        action={
          <div className="flex gap-2">
            <Button variant="secondary" size="sm" onClick={downloadResume}><LuDownload size={14} /> Resume</Button>
            {!editing && <Button variant="secondary" size="sm" onClick={startEdit}><LuPencil size={14} /> Edit</Button>}
            <Button variant="danger" size="sm" onClick={handleDelete}><LuTrash2 size={14} /> Delete</Button>
          </div>
        }
      />

      <div className="grid grid-cols-1 gap-5 px-6 py-6 sm:px-8 lg:grid-cols-3">
        {/* Left column: contact + scores */}
        <div className="space-y-5 lg:col-span-1">
          <Card className="p-5">
            {editing ? (
              <div className="space-y-3">
                <Input label="Full name" value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} />
                <Input label="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                <Input label="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                <Input label="City" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
                <Input label="Current company" value={form.current_company} onChange={(e) => setForm({ ...form, current_company: e.target.value })} />
                <label className="block">
                  <span className="mb-1.5 block text-sm font-medium">Status</span>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                    className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-2)] px-3.5 py-2.5 text-sm capitalize focus-ring"
                  >
                    {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </label>
                <div className="flex gap-2 pt-1">
                  <Button size="sm" onClick={save}><LuSave size={14} /> Save</Button>
                  <Button size="sm" variant="secondary" onClick={() => setEditing(false)}><LuX size={14} /> Cancel</Button>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="mb-2 flex items-center gap-2">
                  <StatusBadge status={candidate.status} />
                </div>
                <ContactRow icon={LuMail} value={candidate.email} href={candidate.email && `mailto:${candidate.email}`} />
                <ContactRow icon={LuPhone} value={candidate.phone} />
                <ContactRow icon={LuMapPin} value={candidate.city} />
                <ContactRow icon={LuLinkedin} value={candidate.linkedin} href={candidate.linkedin && `https://${candidate.linkedin.replace(/^https?:\/\//, '')}`} />
                <ContactRow icon={LuGithub} value={candidate.github} href={candidate.github && `https://${candidate.github.replace(/^https?:\/\//, '')}`} />
                <ContactRow icon={LuGlobe} value={candidate.portfolio} href={candidate.portfolio && `https://${candidate.portfolio.replace(/^https?:\/\//, '')}`} />
              </div>
            )}
          </Card>

          <Card className="flex items-center justify-around p-5">
            <CircularScore value={candidate.resume_score} color="var(--color-indigo)" label="Resume" />
            <CircularScore value={candidate.ats_score} color="var(--color-emerald)" label="ATS" />
          </Card>

          {(candidate.ats_missing_sections?.length > 0 || candidate.ats_missing_keywords?.length > 0) && (
            <Card className="p-5">
              <h3 className="font-display text-sm font-semibold">ATS recommendations</h3>
              {candidate.ats_recommendations?.filter(Boolean).map((r, i) => (
                <p key={i} className="mt-2 text-sm text-[var(--color-muted)]">{r}</p>
              ))}
            </Card>
          )}

          {candidate.languages?.length > 0 && (
            <Card className="p-5">
              <h3 className="mb-3 flex items-center gap-2 font-display text-sm font-semibold"><LuLanguages size={15} /> Languages</h3>
              <div className="flex flex-wrap gap-1.5">
                {candidate.languages.map((l) => <Badge key={l}>{l}</Badge>)}
              </div>
            </Card>
          )}
        </div>

        {/* Right column: skills + sections */}
        <div className="space-y-5 lg:col-span-2">
          <Card className="p-5">
            <h3 className="mb-3 font-display text-sm font-semibold">Skills</h3>
            <div className="flex flex-wrap gap-1.5">
              {candidate.skills.length === 0 ? (
                <p className="text-sm text-[var(--color-muted)]">No skills detected.</p>
              ) : (
                candidate.skills.map((s) => <Badge key={s} tone="indigo">{s}</Badge>)
              )}
            </div>
          </Card>

          <Section icon={LuBriefcase} title="Experience">
            {candidate.experience.length === 0 ? <EmptyNote text="No experience entries detected." /> : candidate.experience.map((e) => (
              <div key={e.id} className="border-b border-[var(--color-border)] py-3 last:border-0">
                <p className="font-medium">{e.position || 'Role'} {e.company && <span className="text-[var(--color-muted)]">· {e.company}</span>}</p>
                <p className="font-mono text-xs text-[var(--color-muted)]">
                  {e.start_date || '—'} – {e.is_current ? 'Present' : e.end_date || '—'}
                </p>
              </div>
            ))}
          </Section>

          <Section icon={LuGraduationCap} title="Education">
            {candidate.education.length === 0 ? <EmptyNote text="No education entries detected." /> : candidate.education.map((e) => (
              <div key={e.id} className="border-b border-[var(--color-border)] py-3 last:border-0">
                <p className="font-medium">{e.degree || 'Degree'} {e.college && <span className="text-[var(--color-muted)]">· {e.college}</span>}</p>
                <p className="font-mono text-xs text-[var(--color-muted)]">
                  {[e.cgpa && `CGPA ${e.cgpa}`, e.percentage, e.passing_year].filter(Boolean).join(' · ') || '—'}
                </p>
              </div>
            ))}
          </Section>

          <Section icon={LuFolderGit2} title="Projects">
            {candidate.projects.length === 0 ? <EmptyNote text="No projects detected." /> : candidate.projects.map((p) => (
              <div key={p.id} className="border-b border-[var(--color-border)] py-3 last:border-0">
                <p className="font-medium">{p.name}</p>
                {p.technologies && <p className="text-xs text-[var(--color-muted)]">{p.technologies}</p>}
                {p.description && <p className="mt-1 text-sm text-[var(--color-muted)]">{p.description}</p>}
              </div>
            ))}
          </Section>

          <Section icon={LuAward} title="Certifications">
            {candidate.certifications.length === 0 ? <EmptyNote text="No certifications detected." /> : candidate.certifications.map((c) => (
              <div key={c.id} className="border-b border-[var(--color-border)] py-3 last:border-0">
                <p className="font-medium">{c.name}</p>
                <p className="font-mono text-xs text-[var(--color-muted)]">{[c.organization, c.issue_date].filter(Boolean).join(' · ') || '—'}</p>
              </div>
            ))}
          </Section>
        </div>
      </div>
    </div>
  )
}

function ContactRow({ icon: Icon, value, href }) {
  if (!value) return null
  const content = (
    <span className="flex items-center gap-2.5 truncate text-sm">
      <Icon size={15} className="shrink-0 text-[var(--color-muted)]" /> <span className="truncate">{value}</span>
    </span>
  )
  return href ? <a href={href} target="_blank" rel="noreferrer" className="block hover:text-[var(--color-indigo)]">{content}</a> : <div>{content}</div>
}

function Section({ icon: Icon, title, children }) {
  return (
    <Card className="p-5">
      <h3 className="mb-1 flex items-center gap-2 font-display text-sm font-semibold"><Icon size={15} /> {title}</h3>
      <div>{children}</div>
    </Card>
  )
}

function EmptyNote({ text }) {
  return <p className="py-3 text-sm text-[var(--color-muted)]">{text}</p>
}
