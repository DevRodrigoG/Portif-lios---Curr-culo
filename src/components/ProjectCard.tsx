import { ArrowUpRight } from 'lucide-react'
import type { PublicProject } from '../lib/projects-store'
import { ProjectImage } from './ProjectImage'

export function ProjectCard({
  project,
  index,
}: {
  project: PublicProject
  index: number
}) {
  let host = ''
  try {
    host = new URL(project.url).hostname.replace(/^www\./, '')
  } catch {
    host = project.url
  }

  return (
    <a
      href={project.url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${project.title} — abre o projeto em uma nova aba`}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-navy transition duration-300 hover:-translate-y-1 hover:border-lime/60 hover:shadow-[0_24px_60px_-30px_rgb(212_242_90/0.45)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lime"
    >
      <div className="relative overflow-hidden">
        <ProjectImage
          imageKey={project.imageKey}
          alt={`Imagem do projeto ${project.title}`}
          width={800}
          height={500}
          className="aspect-[16/10] w-full transition duration-500 group-hover:scale-[1.04]"
        />
        <span className="absolute left-4 top-4 rounded-full bg-ink/80 px-3 py-1 font-mono text-xs text-lime backdrop-blur">
          {String(index + 1).padStart(2, '0')}
        </span>
        <span className="absolute right-4 top-4 grid size-10 translate-y-1 place-items-center rounded-full bg-lime text-ink opacity-0 transition duration-300 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:opacity-100">
          <ArrowUpRight className="size-5" aria-hidden />
        </span>
      </div>
      <div className="flex flex-1 flex-col p-6">
        <h3 className="font-display text-xl font-semibold leading-tight transition group-hover:text-lime">
          {project.title}
        </h3>
        {project.description && (
          <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted-foreground">
            {project.description}
          </p>
        )}
        {project.tags.length > 0 && (
          <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Tecnologias">
            {project.tags.map((tag) => (
              <li
                key={tag}
                className="rounded-full border border-cream/15 px-2.5 py-0.5 font-mono text-[11px] text-cream/80"
              >
                {tag}
              </li>
            ))}
          </ul>
        )}
        <span className="mt-auto flex items-center justify-between gap-3 pt-6 font-mono text-xs text-muted-foreground">
          <span className="truncate">{host}</span>
          <span className="shrink-0 text-lime">Ver projeto ↗</span>
        </span>
      </div>
    </a>
  )
}
