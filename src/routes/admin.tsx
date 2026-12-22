import { useEffect, useState } from 'react'
import { createFileRoute, useRouter } from '@tanstack/react-router'
import { handleAuthCallback, logout } from '@netlify/identity'
import { CheckCircle2, ExternalLink, Loader2, LogOut } from 'lucide-react'
import {
  AuthMessage,
  AuthPanel,
  SetPasswordPanel,
  describeAuthError,
} from '@/components/admin/AuthPanel'
import { ProjectForm } from '@/components/admin/ProjectForm'
import { ProjectList } from '@/components/admin/ProjectList'
import {
  deleteProjectFn,
  getAdminState,
  moveProjectFn,
} from '@/lib/projects.functions'
import type { PublicProject } from '@/lib/projects-store'
import { site } from '@/lib/site'

export const Route = createFileRoute('/admin')({
  loader: () => getAdminState(),
  head: () => ({
    meta: [
      { title: `Painel administrativo | ${site.name}` },
      { name: 'robots', content: 'noindex, nofollow' },
    ],
  }),
  component: AdminPage,
})

const CALLBACK_KEYS = [
  'confirmation_token',
  'recovery_token',
  'invite_token',
  'email_change_token',
  'access_token',
]

type Callback =
  | { status: 'idle' }
  | { status: 'processing' }
  | { status: 'recovery' }
  | { status: 'invite'; token: string }
  | { status: 'error'; message: string }

function AdminPage() {
  const state = Route.useLoaderData()
  const router = useRouter()
  const [callback, setCallback] = useState<Callback>({ status: 'idle' })
  const [flash, setFlash] = useState<string | null>(null)

  useEffect(() => {
    const params = new URLSearchParams(window.location.hash.slice(1))
    if (!CALLBACK_KEYS.some((key) => params.has(key))) return
    setCallback({ status: 'processing' })
    handleAuthCallback()
      .then(async (result) => {
        window.history.replaceState(null, '', window.location.pathname)
        if (!result) return setCallback({ status: 'idle' })
        if (result.type === 'recovery') return setCallback({ status: 'recovery' })
        if (result.type === 'invite' && result.token)
          return setCallback({ status: 'invite', token: result.token })
        await router.invalidate()
        setCallback({ status: 'idle' })
        if (result.type === 'confirmation')
          setFlash('E-mail confirmado. Bem-vindo ao seu painel!')
      })
      .catch((error) => {
        window.history.replaceState(null, '', window.location.pathname)
        setCallback({
          status: 'error',
          message:
            describeAuthError(error) +
            ' O link pode ter expirado — solicite um novo.',
        })
      })
  }, [router])

  const refresh = () => router.invalidate()

  if (callback.status === 'processing') {
    return (
      <AuthMessage title="Verificando seu link…">
        <p className="flex items-center gap-2">
          <Loader2 className="size-4 animate-spin text-lime" aria-hidden />
          Só um instante.
        </p>
      </AuthMessage>
    )
  }

  if (callback.status === 'recovery' || callback.status === 'invite') {
    return (
      <SetPasswordPanel
        inviteToken={callback.status === 'invite' ? callback.token : undefined}
        onDone={async () => {
          await refresh()
          setCallback({ status: 'idle' })
          setFlash('Senha salva. Você está conectado.')
        }}
      />
    )
  }

  if (callback.status === 'error') {
    return (
      <AuthMessage title="Não foi possível validar o link">
        <p>{callback.message}</p>
        <button
          type="button"
          className="btn btn-primary w-full"
          onClick={() => setCallback({ status: 'idle' })}
        >
          Ir para o login
        </button>
      </AuthMessage>
    )
  }

  if (!state.user) return <AuthPanel onLoggedIn={refresh} />

  if (!state.isAdmin) {
    return (
      <AuthMessage title="Acesso restrito">
        <p>
          A conta <strong className="text-cream">{state.user.email}</strong> não
          tem permissão de administrador neste portfólio.
        </p>
        <button
          type="button"
          className="btn btn-ghost w-full"
          onClick={async () => {
            await logout().catch(() => undefined)
            await refresh()
          }}
        >
          <LogOut className="size-4" aria-hidden />
          Sair
        </button>
      </AuthMessage>
    )
  }

  return (
    <Dashboard
      email={state.user.email}
      projects={state.projects}
      flash={flash}
      setFlash={setFlash}
      refresh={refresh}
    />
  )
}

function Dashboard({
  email,
  projects,
  flash,
  setFlash,
  refresh,
}: {
  email: string
  projects: PublicProject[]
  flash: string | null
  setFlash: (message: string | null) => void
  refresh: () => Promise<void>
}) {
  const [editing, setEditing] = useState<PublicProject | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [signingOut, setSigningOut] = useState(false)

  useEffect(() => {
    if (!flash) return
    const timer = window.setTimeout(() => setFlash(null), 4000)
    return () => window.clearTimeout(timer)
  }, [flash, setFlash])

  async function handleDelete(project: PublicProject) {
    setError(null)
    try {
      await deleteProjectFn({ data: { id: project.id } })
      if (editing?.id === project.id) setEditing(null)
      await refresh()
      setFlash(`“${project.title}” foi excluído.`)
    } catch {
      setError('Não foi possível excluir o projeto. Tente novamente.')
    }
  }

  async function handleMove(project: PublicProject, direction: 'up' | 'down') {
    setError(null)
    try {
      await moveProjectFn({ data: { id: project.id, direction } })
      await refresh()
    } catch {
      setError('Não foi possível reordenar. Tente novamente.')
    }
  }

  return (
    <div className="min-h-dvh">
      <header className="sticky top-0 z-40 border-b border-border bg-ink/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="grid size-9 place-items-center rounded-lg bg-lime font-display text-sm font-extrabold text-ink">
              RM
            </span>
            <div className="leading-tight">
              <p className="font-display text-sm font-semibold">Painel do portfólio</p>
              <p className="hidden font-mono text-xs text-muted-foreground sm:block">
                {email}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-ghost !px-4 !py-2"
            >
              <ExternalLink className="size-4" aria-hidden />
              <span className="hidden sm:inline">Ver portfólio</span>
            </a>
            <button
              type="button"
              disabled={signingOut}
              onClick={async () => {
                setSigningOut(true)
                await logout().catch(() => undefined)
                await refresh()
                setSigningOut(false)
              }}
              className="btn btn-ghost !px-4 !py-2"
            >
              {signingOut ? (
                <Loader2 className="size-4 animate-spin" aria-hidden />
              ) : (
                <LogOut className="size-4" aria-hidden />
              )}
              <span className="hidden sm:inline">Sair</span>
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-5 py-10 md:py-14">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-lime">
              Olá, Rodrigo
            </p>
            <h1 className="mt-2 font-display text-4xl font-extrabold tracking-tight md:text-5xl">
              Seus projetos
            </h1>
          </div>
          <p className="font-mono text-sm text-muted-foreground">
            {projects.length}{' '}
            {projects.length === 1 ? 'projeto publicado' : 'projetos publicados'}
          </p>
        </div>

        <div aria-live="polite" className="mt-6 space-y-3">
          {flash && (
            <p className="flex items-center gap-2 rounded-xl border border-lime/40 bg-lime/10 px-4 py-3 text-sm">
              <CheckCircle2 className="size-4 text-lime" aria-hidden />
              {flash}
            </p>
          )}
          {error && (
            <p
              role="alert"
              className="rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive-foreground"
            >
              {error}
            </p>
          )}
        </div>

        <div className="mt-8 grid items-start gap-8 lg:grid-cols-[420px_1fr]">
          <div className="lg:sticky lg:top-24">
            <ProjectForm
              key={editing?.id ?? 'novo'}
              editing={editing}
              onCancel={() => setEditing(null)}
              onSaved={async (message) => {
                await refresh()
                setEditing(null)
                setFlash(message)
              }}
            />
          </div>
          <section aria-label="Projetos publicados">
            <ProjectList
              projects={projects}
              editingId={editing?.id ?? null}
              onEdit={(project) => {
                setEditing(project)
                window.scrollTo({ top: 0, behavior: 'smooth' })
              }}
              onDelete={handleDelete}
              onMove={handleMove}
            />
            {projects.length > 0 && (
              <p className="mt-4 text-xs text-muted-foreground">
                A ordem desta lista é a ordem dos cards no portfólio.
              </p>
            )}
          </section>
        </div>
      </div>
    </div>
  )
}
