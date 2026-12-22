/** Caminho da imagem original guardada no Netlify Blobs. */
export function projectImagePath(key: string) {
  return `/api/images/${encodeURIComponent(key)}`
}

/** URL otimizada pelo Netlify Image CDN (redimensiona e converte para WebP). */
export function projectImageSrc(key: string, width: number, height: number) {
  const url = encodeURIComponent(projectImagePath(key))
  return `/.netlify/images?url=${url}&w=${width}&h=${height}&fit=cover&fm=webp&q=80`
}
