import { getUser } from '@netlify/identity'
import { isAdminEmail } from './admin-email'

export type SessionUser = { email: string; name: string | null }

/** Lê a sessão do cookie do Netlify Identity e diz se ela pertence ao administrador. */
export async function getSession(): Promise<{
  user: SessionUser | null
  isAdmin: boolean
}> {
  const user = await getUser()
  if (!user) return { user: null, isAdmin: false }
  const isAdmin =
    Boolean(user.roles?.includes('admin')) || isAdminEmail(user.email)
  return {
    user: { email: user.email ?? '', name: user.name ?? null },
    isAdmin,
  }
}

export async function isAdminRequest(): Promise<boolean> {
  return (await getSession()).isAdmin
}
