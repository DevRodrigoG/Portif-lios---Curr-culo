import { useState } from 'react'
import {
  ArrowDown,
  ArrowUp,
  ExternalLink,
  FolderOpen,
  Loader2,
  Pencil,
  Trash2,
} from 'lucide-react'
import type { PublicProject } from '@/lib/projects-store'
import { ProjectImage } from '../ProjectImage'

export function ProjectList({
  projects,
  editingId,
  onEdit,
  onDelete,
  onMove,
}: {
  projects: PublicProject[]
  editingId: number | null
  onEdit: (project: PublicProject) => void
  onDelete: (project: PublicProject) => Promise<void>
  onMove: (project: PublicProject, direction: 'up' | 'down') => Promise<void>
}) {
  const [confirming, setConfirming] = useState<number | null>(null)
  const [busy, setBusy] = useState<number | null>(null)

  async function run(id: number, action: () => Promise<void>) {
    setBusy(id)
    try {
      await action()
    } finally {
      setBusy(null)
      setConfirming(null)
    }
  }

  if (projects.length === 0) {
    return (
      <div className="grid place-items-center rounded-3xl border border-dashed border-cream/20 px-6 py-20 text-center">
        <span className="grid size-14 place-items-center rounded-full bg-navy-2 text-lime">
          <FolderOpen className="size-6" aria-hidden />
        </span>
        <p className="mt-4 font-display text-xl font-semibold">
          Nenhum projeto ainda
        </p>
        <p className="mt-1 max-w-xs text-sm text-muted-foreground">
          Use o formulário para adicionar o primeiro. Ele aparece na hora no seu
          portfólio.
        </p>
      </div>
    )
  }

  return (
    <ol className="space-y-3">
      {projects.map((project, index) => {
        const isBusy = busy === project.id
        return (
          <li
            key={project.id}
            className={`flex flex-col gap-4 rounded-2xl border bg-navy p-3 transition sm:flex-row sm:items-center ${
              editingId === project.id
                ? 'border-lime/70 ring-2 ring-lime/20'
                : 'border-border'
            }`}
          >
            <div className="flex min-w-0 flex-1 items-center gap-4">
              <span className="w-6 shrink-0 text-center font-mono text-xs text-muted-foreground">
                {String(index + 1).padStart(2, '0')}
              </span>
              <ProjectImage
                imageKey={project.imageKey}
                alt=""
                width={192}
                height={120}
                className="aspect-[16/10] w-24 shrink-0 rounded-lg"
              />
              <div className="min-w-0">
                <h3 className="truncate font-semibold">{project.title}</h3>
                <a
                  href={project.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-0.5 flex items-center gap-1 truncate font-mono text-xs text-muted-foreground hover:text-lime"
                >
                  <ExternalLink className="size-3 shrink-0" aria-hidden />
                  <span className="truncate">{project.url}</span>
                </a>
              </div>
            </div>

            {confirming === project.id ? (
              <div className="flex items-center gap-2 sm:pr-1">
                <span className="text-sm text-destructive-foreground">
                  Excluir?
                </span>
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => run(project.id, () => onDelete(project))}
                  className="btn !bg-destructive !px-3.5 !py-1.5 text-xs text-ink"
                >
                  {isBusy && <Loader2 className="size-3.5 animate-spin" />}
                  Sim, excluir
                </button>
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => setConfirming(null)}
                  className="btn btn-ghost !px-3.5 !py-1.5 text-xs"
                >
                  Não
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-1 sm:pr-1">
                <IconButton
                  label={`Mover ${project.title} para cima`}
                  disabled={index === 0 || isBusy}
                  onClick={() => run(project.id, () => onMove(project, 'up'))}
                >
                  <ArrowUp className="size-4" />
                </IconButton>
                <IconButton
                  label={`Mover ${project.title} para baixo`}
                  disabled={index === projects.length - 1 || isBusy}
                  onClick={() => run(project.id, () => onMove(project, 'down'))}
                >
                  <ArrowDown className="size-4" />
                </IconButton>
                <IconButton
                  label={`Editar ${project.title}`}
                  disabled={isBusy}
                  onClick={() => onEdit(project)}
                >
                  <Pencil className="size-4" />
                </IconButton>
                <IconButton
                  label={`Excluir ${project.title}`}
                  disabled={isBusy}
                  danger
                  onClick={() => setConfirming(project.id)}
                >
                  {isBusy ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <Trash2 className="size-4" />
                  )}
                </IconButton>
              </div>
            )}
          </li>
        )
      })}
    </ol>
  )
}

function IconButton({
  label,
  danger,
  children,
  ...props
}: {
  label: string
  danger?: boolean
} & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={`grid size-9 place-items-center rounded-full border border-transparent text-cream/70 transition hover:border-cream/20 disabled:opacity-30 disabled:hover:border-transparent ${
        danger ? 'hover:text-destructive-foreground' : 'hover:text-lime'
      }`}
      {...props}
    >
      {children}
    </button>
  )
}
