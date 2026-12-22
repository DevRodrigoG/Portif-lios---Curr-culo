import { useState, type FormEvent, type ReactNode } from 'react'
import {
  AuthError,
  MissingIdentityError,
  acceptInvite,
  login,
  requestPasswordRecovery,
  signup,
  updateUser,
} from '@netlify/identity'
import { KeyRound, Loader2, LogIn, MailCheck, UserPlus } from 'lucide-react'

type Mode = 'login' | 'signup' | 'forgot'

export function describeAuthError(error: unknown, mode?: Mode): string {
  if (error instanceof MissingIdentityError)
    return 'O serviço de login não está disponível neste ambiente.'
  if (error instanceof AuthError) {
    const message = error.message.toLowerCase()
    if (message.includes('not confirmed') || message.includes('email not'))
      return 'Confirme seu e-mail antes de entrar — procure o link na sua caixa de entrada.'
    if (error.status === 401 || error.status === 400) {
      if (mode === 'signup')
        return 'Este e-mail não tem permissão para criar uma conta de administrador.'
      return 'E-mail ou senha incorretos.'
    }
    if (error.status === 403)
      return 'Cadastro não permitido. Apenas o administrador do portfólio pode criar conta.'
    if (error.status === 422)
      return mode === 'signup'
        ? 'Não foi possível criar a conta. Verifique o e-mail e use uma senha com pelo menos 8 caracteres. Se você já se cadastrou, use “Entrar”.'
        : 'Dados inválidos. Verifique e tente novamente.'
    if (error.status === 429)
      return 'Muitas tentativas. Aguarde alguns minutos e tente de novo — verifique também e-mails já enviados.'
  }
  return 'Algo deu errado. Tente novamente em instantes.'
}

function Shell({ children }: { children: ReactNode }) {
  return (
    <div className="grid-lines grid min-h-dvh place-items-center px-5 py-16">
      <div className="w-full max-w-md">
        <a href="/" className="mb-8 flex items-center justify-center gap-3">
          <span className="grid size-10 place-items-center rounded-lg bg-lime font-display text-sm font-extrabold text-ink">
            RM
          </span>
          <span className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
            Painel do portfólio
          </span>
        </a>
        <div className="rounded-3xl border border-border bg-navy/95 p-7 shadow-2xl md:p-9">
          {children}
        </div>
      </div>
    </div>
  )
}

function Field({
  label,
  ...props
}: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium">{label}</span>
      <input className="field" {...props} />
    </label>
  )
}

function ErrorText({ message }: { message: string | null }) {
  if (!message) return null
  return (
    <p
      role="alert"
      className="rounded-lg border border-destructive/40 bg-destructive/10 px-3.5 py-2.5 text-sm text-destructive-foreground"
    >
      {message}
    </p>
  )
}

export function AuthPanel({ onLoggedIn }: { onLoggedIn: () => Promise<void> }) {
  const [mode, setMode] = useState<Mode>('login')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  function switchMode(next: Mode) {
    setMode(next)
    setError(null)
    setNotice(null)
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return
    const data = new FormData(event.currentTarget)
    const email = String(data.get('email') ?? '').trim()
    const password = String(data.get('password') ?? '')
    setPending(true)
    setError(null)
    setNotice(null)
    try {
      if (mode === 'login') {
        await login(email, password)
        await onLoggedIn()
      } else if (mode === 'signup') {
        if (password.length < 8) {
          setError('Use uma senha com pelo menos 8 caracteres.')
          return
        }
        if (password !== String(data.get('confirm') ?? '')) {
          setError('As senhas não coincidem.')
          return
        }
        const user = await signup(email, password)
        if (user.emailVerified) await onLoggedIn()
        else
          setNotice(
            'Conta criada! Enviamos um link de confirmação para o seu e-mail. Clique nele para ativar o acesso e depois entre aqui.',
          )
      } else {
        await requestPasswordRecovery(email)
        setNotice(
          'Se este e-mail tiver uma conta, você receberá um link para redefinir a senha.',
        )
      }
    } catch (caught) {
      setError(describeAuthError(caught, mode))
    } finally {
      setPending(false)
    }
  }

  const titles: Record<Mode, { title: string; text: string }> = {
    login: {
      title: 'Entrar no painel',
      text: 'Acesso restrito ao administrador do portfólio.',
    },
    signup: {
      title: 'Primeiro acesso',
      text: 'Crie sua conta de administrador com o e-mail do portfólio.',
    },
    forgot: {
      title: 'Recuperar senha',
      text: 'Enviaremos um link para você criar uma nova senha.',
    },
  }

  return (
    <Shell>
      <h1 className="font-display text-3xl font-extrabold">
        {titles[mode].title}
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">{titles[mode].text}</p>

      {notice ? (
        <div className="mt-7 space-y-5">
          <p
            role="status"
            className="flex gap-3 rounded-xl border border-lime/40 bg-lime/10 p-4 text-sm"
          >
            <MailCheck className="size-5 shrink-0 text-lime" aria-hidden />
            {notice}
          </p>
          <button
            type="button"
            className="btn btn-ghost w-full"
            onClick={() => switchMode('login')}
          >
            Voltar para o login
          </button>
        </div>
      ) : (
        <form onSubmit={submit} className="mt-7">
          <fieldset disabled={pending} className="space-y-4">
            <legend className="sr-only">{titles[mode].title}</legend>
            <Field
              label="E-mail"
              name="email"
              type="email"
              autoComplete="email"
              required
            />
            {mode !== 'forgot' && (
              <Field
                label="Senha"
                name="password"
                type="password"
                autoComplete={
                  mode === 'signup' ? 'new-password' : 'current-password'
                }
                minLength={mode === 'signup' ? 8 : undefined}
                required
              />
            )}
            {mode === 'signup' && (
              <Field
                label="Confirmar senha"
                name="confirm"
                type="password"
                autoComplete="new-password"
                minLength={8}
                required
              />
            )}
            <ErrorText message={error} />
            <button type="submit" className="btn btn-primary w-full !py-3">
              {pending ? (
                <Loader2 className="size-4 animate-spin" aria-hidden />
              ) : mode === 'login' ? (
                <LogIn className="size-4" aria-hidden />
              ) : mode === 'signup' ? (
                <UserPlus className="size-4" aria-hidden />
              ) : (
                <KeyRound className="size-4" aria-hidden />
              )}
              {pending
                ? 'Aguarde…'
                : mode === 'login'
                  ? 'Entrar'
                  : mode === 'signup'
                    ? 'Criar conta'
                    : 'Enviar link'}
            </button>
          </fieldset>
        </form>
      )}

      <div className="mt-7 flex flex-wrap justify-between gap-3 border-t border-border pt-5 text-sm">
        {mode !== 'login' ? (
          <button
            type="button"
            className="text-muted-foreground underline-offset-4 hover:text-lime hover:underline"
            onClick={() => switchMode('login')}
          >
            Já tenho conta — entrar
          </button>
        ) : (
          <>
            <button
              type="button"
              className="text-muted-foreground underline-offset-4 hover:text-lime hover:underline"
              onClick={() => switchMode('forgot')}
            >
              Esqueci a senha
            </button>
            <button
              type="button"
              className="text-muted-foreground underline-offset-4 hover:text-lime hover:underline"
              onClick={() => switchMode('signup')}
            >
              Primeiro acesso
            </button>
          </>
        )}
      </div>
    </Shell>
  )
}

/** Define uma nova senha após o link de recuperação ou de convite. */
export function SetPasswordPanel({
  inviteToken,
  onDone,
}: {
  inviteToken?: string
  onDone: () => Promise<void>
}) {
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return
    const data = new FormData(event.currentTarget)
    const password = String(data.get('password') ?? '')
    if (password.length < 8) {
      setError('Use uma senha com pelo menos 8 caracteres.')
      return
    }
    if (password !== String(data.get('confirm') ?? '')) {
      setError('As senhas não coincidem.')
      return
    }
    setPending(true)
    setError(null)
    try {
      if (inviteToken) await acceptInvite(inviteToken, password)
      else await updateUser({ password })
      await onDone()
    } catch (caught) {
      setError(describeAuthError(caught))
    } finally {
      setPending(false)
    }
  }

  return (
    <Shell>
      <h1 className="font-display text-3xl font-extrabold">
        {inviteToken ? 'Ative seu acesso' : 'Nova senha'}
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Escolha uma senha com pelo menos 8 caracteres.
      </p>
      <form onSubmit={submit} className="mt-7">
        <fieldset disabled={pending} className="space-y-4">
          <legend className="sr-only">Definir senha</legend>
          <Field
            label="Nova senha"
            name="password"
            type="password"
            autoComplete="new-password"
            minLength={8}
            required
          />
          <Field
            label="Confirmar senha"
            name="confirm"
            type="password"
            autoComplete="new-password"
            minLength={8}
            required
          />
          <ErrorText message={error} />
          <button type="submit" className="btn btn-primary w-full !py-3">
            {pending && <Loader2 className="size-4 animate-spin" aria-hidden />}
            {pending ? 'Salvando…' : 'Salvar senha e entrar'}
          </button>
        </fieldset>
      </form>
    </Shell>
  )
}

export function AuthMessage({
  title,
  children,
}: {
  title: string
  children: ReactNode
}) {
  return (
    <Shell>
      <h1 className="font-display text-3xl font-extrabold">{title}</h1>
      <div className="mt-3 space-y-5 text-sm text-muted-foreground">
        {children}
      </div>
    </Shell>
  )
}
