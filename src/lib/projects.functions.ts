import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { getSession } from './auth-session'
import {
  listProjects,
  moveProject,
  removeProject,
  type PublicProject,
} from './projects-store'

/** Projetos exibidos no portfólio público. */
export const getPublicProjects = createServerFn({ method: 'GET' }).handler(
  async (): Promise<{ projects: PublicProject[]; failed: boolean }> => {
    try {
      return { projects: await listProjects(), failed: false }
    } catch (error) {
      console.error('Falha ao carregar projetos', error)
      return { projects: [], failed: true }
    }
  },
)

/** Sessão atual + projetos (somente para o administrador). */
export const getAdminState = createServerFn({ method: 'GET' }).handler(
  async () => {
    const session = await getSession()
    if (!session.isAdmin) return { ...session, projects: [] }
    return { ...session, projects: await listProjects() }
  },
)

async function assertAdmin() {
  const session = await getSession()
  if (!session.isAdmin) throw new Error('Acesso restrito ao administrador.')
}

export const deleteProjectFn = createServerFn({ method: 'POST' })
  .validator(z.object({ id: z.number().int().positive() }))
  .handler(async ({ data }) => {
    await assertAdmin()
    return { ok: await removeProject(data.id) }
  })

export const moveProjectFn = createServerFn({ method: 'POST' })
  .validator(
    z.object({
      id: z.number().int().positive(),
      direction: z.enum(['up', 'down']),
    }),
  )
  .handler(async ({ data }) => {
    await assertAdmin()
    await moveProject(data.id, data.direction)
    return { ok: true }
  })
