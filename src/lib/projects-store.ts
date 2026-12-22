import { getStore } from '@netlify/blobs'
import { asc, desc, eq, sql } from 'drizzle-orm'
import { z } from 'zod'
import { db } from '../../db/index.js'
import { projects, type Project } from '../../db/schema.js'

export type PublicProject = {
  id: number
  title: string
  description: string
  url: string
  tags: string[]
  imageKey: string | null
}

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024

const IMAGE_TYPES: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'image/avif': 'avif',
}

export const CONTENT_TYPES: Record<string, string> = Object.fromEntries(
  Object.entries(IMAGE_TYPES).map(([type, ext]) => [ext, type]),
)

export const IMAGE_KEY = /^[a-f0-9-]{36}\.(jpg|png|webp|gif|avif)$/

const imageStore = () => getStore('project-images')

function toPublic(project: Project): PublicProject {
  return {
    id: project.id,
    title: project.title,
    description: project.description,
    url: project.url,
    tags: project.tags,
    imageKey: project.imageKey,
  }
}

export async function listProjects(): Promise<PublicProject[]> {
  const rows = await db
    .select()
    .from(projects)
    .orderBy(asc(projects.position), desc(projects.id))
  return rows.map(toPublic)
}

export const projectFields = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Informe o nome do projeto.')
    .max(120, 'Use no máximo 120 caracteres no nome.'),
  description: z
    .string()
    .trim()
    .max(600, 'Use no máximo 600 caracteres na descrição.'),
  url: z
    .string()
    .trim()
    .pipe(
      z.url({
        protocol: /^https?$/,
        error: 'Informe um link válido começando com http:// ou https://',
      }),
    ),
  tags: z
    .string()
    .trim()
    .max(700, 'Use no máximo 700 caracteres em tecnologias.')
    .transform((value) =>
      value
        .split(',')
        .map((tag) => tag.trim())
        .filter(Boolean)
        .slice(0, 20)
        .map((tag) => tag.slice(0, 30)),
    ),
})

export type ProjectInput = z.output<typeof projectFields>

export function validateImage(file: File): string | null {
  if (!IMAGE_TYPES[file.type])
    return 'Formato de imagem não suportado. Use JPG, PNG, WebP, GIF ou AVIF.'
  if (file.size > MAX_IMAGE_BYTES) return 'A imagem deve ter no máximo 5 MB.'
  if (file.size === 0) return 'O arquivo de imagem está vazio.'
  return null
}

export async function saveImage(file: File): Promise<string> {
  const key = `${crypto.randomUUID()}.${IMAGE_TYPES[file.type]}`
  await imageStore().set(key, await file.arrayBuffer())
  return key
}

export async function readImage(key: string) {
  return imageStore().get(key, { type: 'stream' })
}

export async function deleteImage(key: string | null | undefined) {
  if (!key) return
  try {
    await imageStore().delete(key)
  } catch (error) {
    console.error('Falha ao remover imagem', error)
  }
}

export async function createProject(
  input: ProjectInput,
  imageKey: string | null,
) {
  const [{ min }] = await db
    .select({ min: sql<number | null>`min(${projects.position})` })
    .from(projects)
  const [row] = await db
    .insert(projects)
    .values({ ...input, imageKey, position: Number(min ?? 1) - 1 })
    .returning()
  return toPublic(row)
}

export async function findProject(id: number) {
  const [row] = await db.select().from(projects).where(eq(projects.id, id))
  return row ?? null
}

export async function updateProject(
  id: number,
  input: ProjectInput,
  imageKey: string | null,
) {
  const [row] = await db
    .update(projects)
    .set({ ...input, imageKey, updatedAt: new Date() })
    .where(eq(projects.id, id))
    .returning()
  return row ? toPublic(row) : null
}

export async function removeProject(id: number) {
  const [row] = await db
    .delete(projects)
    .where(eq(projects.id, id))
    .returning()
  if (row) await deleteImage(row.imageKey)
  return Boolean(row)
}

/** Troca a posição do projeto com o vizinho (para cima ou para baixo). */
export async function moveProject(id: number, direction: 'up' | 'down') {
  const rows = await db
    .select({ id: projects.id })
    .from(projects)
    .orderBy(asc(projects.position), desc(projects.id))
  const index = rows.findIndex((row) => row.id === id)
  const target = direction === 'up' ? index - 1 : index + 1
  if (index < 0 || target < 0 || target >= rows.length) return
  const order = rows.map((row) => row.id)
  ;[order[index], order[target]] = [order[target], order[index]]
  await db.transaction(async (tx) => {
    for (const [position, projectId] of order.entries()) {
      await tx
        .update(projects)
        .set({ position })
        .where(eq(projects.id, projectId))
    }
  })
}
