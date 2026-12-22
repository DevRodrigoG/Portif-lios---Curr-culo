# Portfólio — Rodrigo G. Muniz Filho

Portfólio pessoal com duas áreas:

- **`/`** — página pública com o currículo (perfil, skills, experiência, formação, contato, PDF para download) e os cards de projetos. Cada card abre o projeto em uma nova aba.
- **`/admin`** — painel restrito com login (Netlify Identity) para cadastrar, editar, reordenar e excluir projetos com link e imagem.

## Tecnologias
TanStack Start + React 19, Tailwind CSS 4, Netlify Identity (login), Netlify Database + Drizzle (projetos), Netlify Blobs (imagens), Netlify Image CDN (otimização).

## Rodar localmente
```bash
pnpm install
netlify dev --port 8889
env -u NETLIFY_DB_URL netlify db migrations apply   # banco local, com o dev rodando
```
O login só funciona no site publicado (o Identity não roda no `netlify dev`).

## Próximos passos
- Testar o fluxo completo de login e cadastro de projetos no site publicado.
- Opcional: deixar o cadastro do Identity como “somente convite”.
