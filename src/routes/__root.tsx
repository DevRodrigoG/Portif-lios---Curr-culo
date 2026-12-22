import { useEffect } from 'react'
import { HeadContent, Scripts, createRootRoute } from '@tanstack/react-router'
import { NotFoundPage } from '../components/NotFoundPage'
import { site } from '../lib/site'

import '../styles.css'

export const Route = createRootRoute({
  notFoundComponent: NotFoundPage,
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { name: 'theme-color', content: '#0b1220' },
      { title: `${site.name} — ${site.role}` },
      { name: 'description', content: site.description },
      { property: 'og:title', content: `${site.name} — ${site.role}` },
      { property: 'og:description', content: site.description },
      { property: 'og:type', content: 'website' },
      { property: 'og:locale', content: 'pt_BR' },
      { property: 'og:image', content: site.photo },
      { name: 'twitter:card', content: 'summary_large_image' },
    ],
    links: [
      { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
      { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
      {
        rel: 'preconnect',
        href: 'https://fonts.gstatic.com',
        crossOrigin: 'anonymous',
      },
      {
        rel: 'stylesheet',
        href: 'https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400;12..96,600;12..96,800&family=IBM+Plex+Sans:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap',
      },
    ],
  }),
  shellComponent: RootDocument,
})

const AUTH_HASH_KEYS = [
  'confirmation_token',
  'recovery_token',
  'invite_token',
  'email_change_token',
  'access_token',
]

/**
 * Os e-mails do Netlify Identity (confirmação, recuperação de senha, convite)
 * apontam para a raiz do site. Encaminha esses links para o painel /admin,
 * que é quem processa o token.
 */
function AuthLinkRedirect() {
  useEffect(() => {
    const hash = window.location.hash.slice(1)
    if (!hash || window.location.pathname.startsWith('/admin')) return
    const params = new URLSearchParams(hash)
    if (AUTH_HASH_KEYS.some((key) => params.has(key)))
      window.location.replace(`/admin${window.location.hash}`)
  }, [])
  return null
}

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <head>
        <HeadContent />
      </head>
      <body className="grain">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-lg focus:bg-lime focus:px-4 focus:py-2 focus:text-ink"
        >
          Pular para o conteúdo
        </a>
        <AuthLinkRedirect />
        <main id="main-content" tabIndex={-1} className="outline-none">
          {children}
        </main>
        <Scripts />
      </body>
    </html>
  )
}
