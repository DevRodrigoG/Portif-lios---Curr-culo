# Portfólio de Rodrigo Muniz — notas para agentes

- `src/lib/site.ts`: todo o conteúdo do currículo (edite aqui). Foto em `public/img/rodrigo.jpg`, PDF em `public/curriculo-rodrigo-muniz.pdf`.
- `src/routes/index.tsx`: página pública (seções âncora, cards via `getPublicProjects`).
- `src/routes/admin.tsx` + `src/components/admin/*`: login/primeiro acesso/recuperação de senha e CRUD de projetos.
- `src/routes/api/admin/projects.ts`: POST multipart (criar/editar + upload). `src/routes/api/images.$key.ts`: serve imagens do Blobs (store `project-images`).
- `src/lib/projects.functions.ts`: server functions (listar, excluir, mover) — toda mutação checa admin no servidor.
- `src/lib/projects-store.ts`, `src/lib/auth-session.ts`: lógica só de servidor (não usar sufixo `.server.*`, que a proteção de import do TanStack bloqueia no cliente).
- `db/schema.ts` + `netlify/database/migrations/`: tabela `projects`. Mudou o schema → `npx drizzle-kit generate --name <nome>`.
- `netlify/functions/identity.mts`: só o e-mail admin (`src/lib/admin-email.ts`, ou env `ADMIN_EMAIL`) pode se cadastrar; recebe papel `admin`.
- Links de e-mail do Identity chegam na raiz e são encaminhados para `/admin` em `__root.tsx`.
- UI em pt-BR, tema azul-marinho/lima definido em `src/styles.css`.
