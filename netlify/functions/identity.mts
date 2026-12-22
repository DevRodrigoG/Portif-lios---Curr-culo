import type {
  User,
  UserLoginEvent,
  UserSignupEvent,
  UserValidateEvent,
} from '@netlify/functions'
import { isAdminEmail } from '../../src/lib/admin-email'

function withAdminRole(user: User): User {
  const appMetadata = user.appMetadata ?? {}
  const current = Array.isArray(appMetadata.roles)
    ? (appMetadata.roles as unknown[]).filter(
        (role): role is string => typeof role === 'string',
      )
    : []
  const roles = current.includes('admin') ? current : [...current, 'admin']
  return { ...user, appMetadata: { ...appMetadata, roles } }
}

/**
 * O painel é de uso exclusivo do dono do portfólio:
 * - só o e-mail do administrador consegue criar conta;
 * - a conta recebe o papel "admin" no cadastro e em cada login.
 */
export default {
  userValidate(event: UserValidateEvent) {
    if (!isAdminEmail(event.user.email)) return event.deny()
  },
  userSignup(event: UserSignupEvent) {
    if (!isAdminEmail(event.user.email)) return event.deny()
    return { user: withAdminRole(event.user) }
  },
  userLogin(event: UserLoginEvent) {
    if (!isAdminEmail(event.user.email)) return undefined
    return { user: withAdminRole(event.user) }
  },
}
