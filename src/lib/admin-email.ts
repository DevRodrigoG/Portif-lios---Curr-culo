/**
 * Quem pode criar conta e acessar o painel /admin.
 * Por padrão é o e-mail do currículo; a variável de ambiente ADMIN_EMAIL
 * (uma lista separada por vírgulas) substitui esse valor, se definida.
 * Usado apenas no servidor (função de eventos do Identity e rotas protegidas).
 */
const DEFAULT_ADMIN_EMAIL = 'rodrigogminiz@gmail.com'

export function adminEmails(): string[] {
  const raw = process.env.ADMIN_EMAIL || DEFAULT_ADMIN_EMAIL
  return raw
    .split(',')
    .map((value) => value.trim().toLowerCase())
    .filter(Boolean)
}

export function isAdminEmail(email: string | null | undefined): boolean {
  if (!email) return false
  return adminEmails().includes(email.trim().toLowerCase())
}
