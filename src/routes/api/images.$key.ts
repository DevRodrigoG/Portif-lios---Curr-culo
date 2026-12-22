import { createFileRoute } from '@tanstack/react-router'
import { CONTENT_TYPES, IMAGE_KEY, readImage } from '@/lib/projects-store'

/** Serve as imagens dos projetos guardadas no Netlify Blobs. */
export const Route = createFileRoute('/api/images/$key')({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const key = params.key
        if (!IMAGE_KEY.test(key))
          return new Response('Not found', { status: 404 })
        const stream = await readImage(key)
        if (!stream) return new Response('Not found', { status: 404 })
        const ext = key.split('.').pop() ?? ''
        return new Response(stream, {
          headers: {
            'Content-Type': CONTENT_TYPES[ext] ?? 'application/octet-stream',
            // Cada upload recebe uma chave nova, então a imagem nunca muda.
            'Cache-Control': 'public, max-age=31536000, immutable',
            'X-Content-Type-Options': 'nosniff',
          },
        })
      },
    },
  },
})
