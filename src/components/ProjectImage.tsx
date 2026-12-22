import { useState } from 'react'
import { ImageOff } from 'lucide-react'
import { projectImagePath, projectImageSrc } from '../lib/images'

type Props = {
  imageKey: string | null
  alt: string
  width: number
  height: number
  className?: string
  loading?: 'lazy' | 'eager'
}

/**
 * Imagem de projeto otimizada pelo Image CDN. Se a versão otimizada falhar,
 * cai para o arquivo original; sem imagem, mostra um bloco neutro.
 */
export function ProjectImage({
  imageKey,
  alt,
  width,
  height,
  className = '',
  loading = 'lazy',
}: Props) {
  const [fallback, setFallback] = useState(0)

  if (!imageKey || fallback > 1) {
    return (
      <div
        className={`grid place-items-center bg-navy-2 text-muted-foreground ${className}`}
        role="img"
        aria-label={alt}
      >
        <ImageOff className="size-7 opacity-60" aria-hidden />
      </div>
    )
  }

  const src =
    fallback === 0
      ? projectImageSrc(imageKey, width, height)
      : projectImagePath(imageKey)

  return (
    <img
      src={src}
      alt={alt}
      width={width}
      height={height}
      loading={loading}
      decoding="async"
      onError={() => setFallback((value) => value + 1)}
      className={`object-cover ${className}`}
    />
  )
}
