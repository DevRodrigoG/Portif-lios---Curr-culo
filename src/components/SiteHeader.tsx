import { useEffect, useState } from 'react'
import { Download, Menu, X } from 'lucide-react'
import { site } from '../lib/site'

const links = [
  { href: '#sobre', label: 'Sobre' },
  { href: '#projetos', label: 'Projetos' },
  { href: '#experiencia', label: 'Experiência' },
  { href: '#formacao', label: 'Formação' },
  { href: '#contato', label: 'Contato' },
]

export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
        scrolled || open
          ? 'border-b border-border bg-ink/85 backdrop-blur-md'
          : 'border-b border-transparent'
      }`}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-4">
        <a href="#topo" className="group flex items-center gap-3">
          <span className="grid size-9 place-items-center rounded-lg bg-lime font-display text-sm font-extrabold text-ink transition-transform group-hover:-rotate-6">
            RM
          </span>
          <span className="hidden font-display text-sm font-semibold sm:block">
            {site.shortName}
          </span>
        </a>
        <nav aria-label="Navegação principal" className="hidden md:block">
          <ul className="flex items-center gap-7">
            {links.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  className="text-sm text-cream/70 transition hover:text-lime"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-2">
          <a
            href={site.resumePdf}
            download
            className="btn btn-ghost hidden !px-4 !py-2 sm:inline-flex"
          >
            <Download className="size-4" aria-hidden />
            Currículo
          </a>
          <button
            type="button"
            className="grid size-10 place-items-center rounded-full border border-cream/20 md:hidden"
            aria-expanded={open}
            aria-controls="menu-mobile"
            aria-label={open ? 'Fechar menu' : 'Abrir menu'}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>
      {open && (
        <nav
          id="menu-mobile"
          aria-label="Navegação principal (celular)"
          className="border-t border-border px-5 pb-6 md:hidden"
        >
          <ul className="flex flex-col">
            {links.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="block border-b border-border py-4 font-display text-2xl font-semibold"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
          <a
            href={site.resumePdf}
            download
            className="btn btn-primary mt-6 w-full"
          >
            <Download className="size-4" aria-hidden />
            Baixar currículo (PDF)
          </a>
        </nav>
      )}
    </header>
  )
}
