import { createFileRoute } from '@tanstack/react-router'
import {
  ArrowDown,
  ArrowUpRight,
  Briefcase,
  Download,
  GraduationCap,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from 'lucide-react'
import { Linkedin } from '../components/LinkedinIcon'
import { SiteHeader } from '../components/SiteHeader'
import { ProjectCard } from '../components/ProjectCard'
import { getPublicProjects } from '../lib/projects.functions'
import { education, experiences, pageMeta, site } from '../lib/site'

export const Route = createFileRoute('/')({
  loader: () => getPublicProjects(),
  head: () => pageMeta('Portfólio', site.description),
  component: PortfolioHome,
})

function SectionLabel({ index, children }: { index: string; children: string }) {
  return (
    <p className="flex items-center gap-3 font-mono text-xs uppercase tracking-[0.2em] text-lime">
      <span className="text-cream/40">{index}</span>
      <span className="h-px w-8 bg-lime/50" aria-hidden />
      {children}
    </p>
  )
}

function PortfolioHome() {
  const { projects, failed } = Route.useLoaderData()

  return (
    <div id="topo">
      <SiteHeader />
      <Hero />
      <SkillsMarquee />
      <About />

      <section
        id="projetos"
        aria-labelledby="projetos-titulo"
        className="mx-auto max-w-6xl px-5 py-24 md:py-32"
      >
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <SectionLabel index="02">Projetos</SectionLabel>
            <h2
              id="projetos-titulo"
              className="mt-4 font-display text-4xl font-extrabold leading-[0.95] tracking-tight md:text-6xl"
            >
              Coisas que <span className="text-outline">construí</span>
            </h2>
          </div>
          <p className="max-w-sm text-muted-foreground">
            Clique em um projeto para conhecê-lo por completo — ele abre em uma
            nova aba.
          </p>
        </div>

        {failed ? (
          <p
            role="alert"
            className="mt-12 rounded-2xl border border-destructive/40 bg-destructive/10 p-6 text-destructive-foreground"
          >
            Não foi possível carregar os projetos agora. Atualize a página em
            instantes.
          </p>
        ) : projects.length === 0 ? (
          <div className="mt-12 grid place-items-center rounded-2xl border border-dashed border-cream/20 px-6 py-20 text-center">
            <p className="font-display text-2xl font-semibold">
              Novos projetos em breve
            </p>
            <p className="mt-2 max-w-md text-muted-foreground">
              Estou preparando a vitrine dos meus trabalhos. Enquanto isso, veja
              minha experiência abaixo ou fale comigo.
            </p>
          </div>
        ) : (
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((project, index) => (
              <ProjectCard key={project.id} project={project} index={index} />
            ))}
          </div>
        )}
      </section>

      <ExperienceSection />
      <EducationSection />
      <ContactSection />
      <Footer />
    </div>
  )
}

function Hero() {
  const current = experiences.find((job) => job.current)
  return (
    <section className="grid-lines relative overflow-hidden pt-28 md:pt-32">
      <div
        aria-hidden
        className="pointer-events-none absolute -right-40 top-10 size-[520px] rounded-full bg-lime/10 blur-[120px]"
      />
      <div className="mx-auto grid max-w-6xl items-end gap-10 px-5 pb-16 md:grid-cols-[1.35fr_1fr] md:pb-24">
        <div>
          {current && (
            <p
              className="rise inline-flex items-center gap-2.5 rounded-full border border-cream/15 bg-ink/60 px-3.5 py-1.5 font-mono text-xs text-cream/80"
              style={{ animationDelay: '0.05s' }}
            >
              <span className="pulse-dot size-2 rounded-full bg-lime" />
              Atualmente: {current.role.replace(' (Terceirizado)', '')} ·{' '}
              {current.allocation?.replace('alocado na ', '')}
            </p>
          )}
          <h1
            className="rise mt-6 font-display text-[clamp(3rem,9vw,7.5rem)] font-extrabold leading-[0.88] tracking-tight"
            style={{ animationDelay: '0.15s' }}
          >
            Rodrigo
            <br />
            <span className="text-lime">Muniz</span>
            <span className="text-outline"> Filho</span>
          </h1>
          <p
            className="rise mt-6 max-w-xl text-lg leading-relaxed text-cream/75"
            style={{ animationDelay: '0.3s' }}
          >
            <strong className="font-semibold text-cream">{site.role}</strong> e{' '}
            {site.headline.toLowerCase()} em Olinda/PE. Crio, mantenho e
            otimizo sistemas web com PHP, JavaScript e MySQL — do levantamento de
            requisitos ao suporte a quem usa.
          </p>
          <div
            className="rise mt-9 flex flex-wrap gap-3"
            style={{ animationDelay: '0.45s' }}
          >
            <a href="#projetos" className="btn btn-primary">
              Ver projetos
              <ArrowDown className="size-4" aria-hidden />
            </a>
            <a href={site.resumePdf} download className="btn btn-ghost">
              <Download className="size-4" aria-hidden />
              Baixar currículo
            </a>
            <a
              href={site.contact.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-ghost"
            >
              <Linkedin className="size-4" aria-hidden />
              LinkedIn
            </a>
          </div>
        </div>

        <div
          className="rise relative mx-auto w-full max-w-[360px] md:ml-auto"
          style={{ animationDelay: '0.25s' }}
        >
          <div
            aria-hidden
            className="absolute inset-0 translate-x-4 translate-y-4 rounded-[2rem] border-2 border-lime"
          />
          <div className="relative overflow-hidden rounded-[2rem] bg-navy-2">
            <img
              src={`/.netlify/images?url=${encodeURIComponent(site.photo)}&w=720&h=860&fit=cover&position=top&fm=webp&q=80`}
              onError={(event) => {
                if (!event.currentTarget.src.endsWith(site.photo))
                  event.currentTarget.src = site.photo
              }}
              alt={`Foto de ${site.name}`}
              width={720}
              height={860}
              className="aspect-[36/43] w-full object-cover object-top"
              fetchPriority="high"
            />
          </div>
          <div className="absolute -bottom-5 -left-5 rounded-2xl border border-border bg-ink/90 px-4 py-3 shadow-xl backdrop-blur">
            <p className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
              Formação
            </p>
            <p className="font-display text-sm font-semibold">
              Análise e Desenv. de Sistemas
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}

function SkillsMarquee() {
  const items = [...site.hardSkills, ...site.softSkills.slice(0, 4)]
  const row = [...items, ...items]
  return (
    <div
      className="overflow-hidden border-y border-border bg-lime py-4 text-ink"
      aria-hidden
    >
      <div className="marquee-track flex w-max gap-10 whitespace-nowrap">
        {row.map((skill, index) => (
          <span
            key={`${skill}-${index}`}
            className="flex items-center gap-10 font-display text-2xl font-extrabold uppercase tracking-tight"
          >
            {skill}
            <span className="text-ink/40">✦</span>
          </span>
        ))}
      </div>
    </div>
  )
}

function About() {
  const facts = [
    { label: 'Localização', value: site.contact.location },
    { label: 'Graduação', value: 'ADS — UNOPAR (2025)' },
    {
      label: 'Idiomas',
      value: site.languages.map((l) => `${l.name} (${l.level})`).join(', '),
    },
  ]
  return (
    <section
      id="sobre"
      aria-labelledby="sobre-titulo"
      className="mx-auto max-w-6xl px-5 py-24 md:py-32"
    >
      <div className="grid gap-14 md:grid-cols-[1fr_1.5fr]">
        <div>
          <SectionLabel index="01">Perfil</SectionLabel>
          <h2
            id="sobre-titulo"
            className="mt-4 font-display text-4xl font-extrabold leading-[0.95] tracking-tight md:text-5xl"
          >
            Código que resolve problemas reais.
          </h2>
          <dl className="mt-10 divide-y divide-border border-y border-border">
            {facts.map((fact) => (
              <div key={fact.label} className="flex justify-between gap-4 py-3.5">
                <dt className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
                  {fact.label}
                </dt>
                <dd className="text-right text-sm">{fact.value}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div>
          <p className="text-lg leading-relaxed text-cream/80 md:text-xl">
            {site.summary}
          </p>
          <div className="mt-12 grid gap-8 sm:grid-cols-2">
            <div>
              <h3 className="font-mono text-xs uppercase tracking-[0.2em] text-lime">
                Hard skills
              </h3>
              <ul className="mt-4 flex flex-wrap gap-2">
                {site.hardSkills.map((skill) => (
                  <li
                    key={skill}
                    className="rounded-lg border border-lime/30 bg-lime/5 px-3 py-1.5 text-sm font-medium"
                  >
                    {skill}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="font-mono text-xs uppercase tracking-[0.2em] text-lime">
                Soft skills
              </h3>
              <ul className="mt-4 flex flex-wrap gap-2">
                {site.softSkills.map((skill) => (
                  <li
                    key={skill}
                    className="rounded-lg border border-cream/15 px-3 py-1.5 text-sm text-cream/80"
                  >
                    {skill}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function ExperienceSection() {
  return (
    <section
      id="experiencia"
      aria-labelledby="experiencia-titulo"
      className="border-t border-border bg-navy/60"
    >
      <div className="mx-auto max-w-6xl px-5 py-24 md:py-32">
        <SectionLabel index="03">Experiência</SectionLabel>
        <h2
          id="experiencia-titulo"
          className="mt-4 font-display text-4xl font-extrabold leading-[0.95] tracking-tight md:text-6xl"
        >
          Trajetória profissional
        </h2>
        <ol className="relative mt-14 space-y-6 md:ml-4 md:border-l md:border-cream/15 md:pl-10">
          {experiences.map((job) => (
            <li key={`${job.role}-${job.period}`} className="relative">
              <span
                aria-hidden
                className={`absolute -left-[49px] top-8 hidden size-4 rounded-full border-2 md:block ${
                  job.current
                    ? 'pulse-dot border-lime bg-lime'
                    : 'border-cream/40 bg-ink'
                }`}
              />
              <article className="rounded-2xl border border-border bg-ink/70 p-6 md:p-8">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                  <div>
                    <h3 className="font-display text-2xl font-semibold">
                      {job.role}
                    </h3>
                    <p className="mt-1 flex items-center gap-2 text-sm text-muted-foreground">
                      <Briefcase className="size-4" aria-hidden />
                      {job.company}
                      {job.allocation ? ` · ${job.allocation}` : ''}
                    </p>
                  </div>
                  <p
                    className={`shrink-0 rounded-full px-3 py-1 font-mono text-xs ${
                      job.current
                        ? 'bg-lime text-ink'
                        : 'border border-cream/15 text-cream/70'
                    }`}
                  >
                    {job.period}
                  </p>
                </div>
                <ul className="mt-6 grid gap-x-8 gap-y-2.5 text-sm leading-relaxed text-cream/75 lg:grid-cols-2">
                  {job.highlights.map((item) => (
                    <li key={item} className="flex gap-3">
                      <span className="mt-2 size-1.5 shrink-0 rounded-full bg-lime" aria-hidden />
                      {item}
                    </li>
                  ))}
                </ul>
              </article>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

function EducationSection() {
  const [degree, ...courses] = education
  return (
    <section
      id="formacao"
      aria-labelledby="formacao-titulo"
      className="mx-auto max-w-6xl px-5 py-24 md:py-32"
    >
      <SectionLabel index="04">Formação</SectionLabel>
      <h2
        id="formacao-titulo"
        className="mt-4 font-display text-4xl font-extrabold leading-[0.95] tracking-tight md:text-6xl"
      >
        Formação e certificações
      </h2>
      <div className="mt-14 grid gap-6 lg:grid-cols-[1.1fr_1fr]">
        <article className="relative overflow-hidden rounded-2xl bg-lime p-8 text-ink md:p-10">
          <GraduationCap
            className="absolute -bottom-6 -right-6 size-40 opacity-15"
            aria-hidden
          />
          <p className="font-mono text-xs uppercase tracking-[0.2em]">
            Graduação · {degree.period}
          </p>
          <h3 className="mt-5 font-display text-3xl font-extrabold leading-tight md:text-4xl">
            {degree.title}
          </h3>
          <p className="mt-4 font-semibold">{degree.institution}</p>
        </article>
        <ul className="divide-y divide-border rounded-2xl border border-border">
          {courses.map((course) => (
            <li
              key={course.title}
              className="flex items-center justify-between gap-4 p-5 transition hover:bg-navy"
            >
              <div>
                <h3 className="font-medium">{course.title}</h3>
                <p className="mt-0.5 text-sm text-muted-foreground">
                  {course.institution}
                </p>
              </div>
              <span className="shrink-0 font-mono text-xs text-lime">
                {course.period}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function ContactSection() {
  const channels = [
    {
      icon: Mail,
      label: 'E-mail',
      value: site.contact.email,
      href: `mailto:${site.contact.email}`,
    },
    {
      icon: MessageCircle,
      label: 'WhatsApp',
      value: site.contact.phone,
      href: site.contact.whatsappHref,
      external: true,
    },
    {
      icon: Linkedin,
      label: 'LinkedIn',
      value: 'rodrigogmunizfilho',
      href: site.contact.linkedin,
      external: true,
    },
    {
      icon: Phone,
      label: 'Telefone',
      value: site.contact.phone,
      href: site.contact.phoneHref,
    },
  ]
  return (
    <section
      id="contato"
      aria-labelledby="contato-titulo"
      className="grid-lines border-t border-border"
    >
      <div className="mx-auto max-w-6xl px-5 py-24 md:py-32">
        <SectionLabel index="05">Contato</SectionLabel>
        <h2
          id="contato-titulo"
          className="mt-4 max-w-3xl font-display text-5xl font-extrabold leading-[0.9] tracking-tight md:text-7xl"
        >
          Vamos construir algo <span className="text-lime">juntos?</span>
        </h2>
        <p className="mt-6 flex items-center gap-2 text-muted-foreground">
          <MapPin className="size-4" aria-hidden />
          {site.contact.location} · disponível para novas oportunidades
        </p>
        <ul className="mt-12 grid gap-4 sm:grid-cols-2">
          {channels.map(({ icon: Icon, ...channel }) => (
            <li key={channel.label}>
              <a
                href={channel.href}
                {...(channel.external
                  ? { target: '_blank', rel: 'noopener noreferrer' }
                  : {})}
                className="group flex items-center gap-5 rounded-2xl border border-border bg-ink/70 p-5 transition hover:border-lime/60"
              >
                <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-navy-2 text-lime transition group-hover:bg-lime group-hover:text-ink">
                  <Icon className="size-5" aria-hidden />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-mono text-xs uppercase tracking-wider text-muted-foreground">
                    {channel.label}
                  </span>
                  <span className="block truncate font-medium">
                    {channel.value}
                  </span>
                </span>
                <ArrowUpRight
                  className="size-5 shrink-0 text-cream/40 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-lime"
                  aria-hidden
                />
              </a>
            </li>
          ))}
        </ul>
        <p className="mt-8 text-sm text-muted-foreground">
          Referências profissionais disponíveis mediante solicitação.
        </p>
      </div>
    </section>
  )
}

function Footer() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-5 py-8 text-sm text-muted-foreground sm:flex-row">
        <p>
          © {new Date().getFullYear()} {site.name}
        </p>
        <p className="font-mono text-xs">
          {site.role} · Olinda/PE
        </p>
      </div>
    </footer>
  )
}
