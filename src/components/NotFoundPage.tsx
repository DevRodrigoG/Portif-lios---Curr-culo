import { Link } from '@tanstack/react-router'

export function NotFoundPage() {
  return (
    <div className="grid-lines grid min-h-dvh place-items-center px-6">
      <div className="max-w-md text-center">
        <p className="font-mono text-sm text-lime">erro 404</p>
        <h1 className="mt-3 font-display text-5xl font-extrabold">
          Página não encontrada
        </h1>
        <p className="mt-4 text-muted-foreground">
          O endereço que você procurou não existe ou foi movido.
        </p>
        <Link to="/" className="btn btn-primary mt-8">
          Voltar ao portfólio
        </Link>
      </div>
    </div>
  )
}
