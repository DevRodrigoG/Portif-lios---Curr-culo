import { createFileRoute } from '@tanstack/react-router'
import { verifyRequestOrigin } from '@netlify/identity'
import { isAdminRequest } from '@/lib/auth-session'
import {
  createProject,
  deleteImage,
  findProject,
  projectFields,
  saveImage,
  updateProject,
  validateImage,
} from '@/lib/projects-store'

const headers = { 'Cache-Control': 'private, no-store' }
const fail = (error: string, status = 400) =>
  Response.json({ error }, { status, headers })

/**
 * Cria (sem "id") ou atualiza (com "id") um projeto.
 * Recebe multipart/form-data com: title, description, url, tags, image (arquivo),
 * removeImage ("1") e id (opcional).
 */
export const Route = createFileRoute('/api/admin/projects')({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          verifyRequestOrigin(request)
        } catch {
          return fail('Origem da requisição não permitida.', 403)
        }
        if (!(await isAdminRequest()))
          return fail('Acesso restrito ao administrador.', 401)

        let form: FormData
        try {
          form = await request.formData()
        } catch {
          return fail('Envio inválido. Tente novamente.')
        }

        const text = (name: string) => {
          const value = form.get(name)
          return typeof value === 'string' ? value : ''
        }

        const parsed = projectFields.safeParse({
          title: text('title'),
          description: text('description'),
          url: text('url'),
          tags: text('tags'),
        })
        if (!parsed.success)
          return fail(parsed.error.issues[0]?.message ?? 'Dados inválidos.')

        const rawId = text('id')
        const id = rawId ? Number(rawId) : null
        if (rawId && (!Number.isInteger(id) || (id ?? 0) <= 0))
          return fail('Projeto inválido.')

        const image = form.get('image')
        const file = image instanceof File && image.size > 0 ? image : null
        if (file) {
          const problem = validateImage(file)
          if (problem) return fail(problem)
        }

        try {
          if (id === null) {
            const imageKey = file ? await saveImage(file) : null
            const project = await createProject(parsed.data, imageKey)
            return Response.json({ project }, { status: 201, headers })
          }

          const existing = await findProject(id)
          if (!existing) return fail('Projeto não encontrado.', 404)

          let imageKey = existing.imageKey
          if (file) imageKey = await saveImage(file)
          else if (text('removeImage') === '1') imageKey = null

          const project = await updateProject(id, parsed.data, imageKey)
          if (existing.imageKey && existing.imageKey !== imageKey)
            await deleteImage(existing.imageKey)
          return Response.json({ project }, { headers })
        } catch (error) {
          console.error('Falha ao salvar projeto', error)
          return fail('Não foi possível salvar o projeto agora.', 500)
        }
      },
    },
  },
})
