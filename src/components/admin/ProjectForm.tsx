import { useEffect, useRef, useState, type FormEvent } from 'react'
import { ImagePlus, Loader2, Save, Trash2, X } from 'lucide-react'
import type { PublicProject } from '@/lib/projects-store'
import { ProjectImage } from '../ProjectImage'

const MAX_BYTES = 5 * 1024 * 1024
const ACCEPT = 'image/jpeg,image/png,image/webp,image/gif,image/avif'

export function ProjectForm({
  editing,
  onSaved,
  onCancel,
}: {
  editing: PublicProject | null
  onSaved: (message: string) => Promise<void>
  onCancel: () => void
}) {
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [removeImage, setRemoveImage] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [descLength, setDescLength] = useState(editing?.description.length ?? 0)
  const inputRef = useRef<HTMLInputElement>(null)
  const formRef = useRef<HTMLFormElement>(null)

  useEffect(() => {
    if (!file) {
      setPreview(null)
      return
    }
    const url = URL.createObjectURL(file)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [file])

  function pickFile(candidate: File | undefined | null) {
    if (!candidate) return
    if (!ACCEPT.split(',').includes(candidate.type)) {
      setError('Formato não suportado. Use JPG, PNG, WebP, GIF ou AVIF.')
      return
    }
    if (candidate.size > MAX_BYTES) {
      setError('A imagem deve ter no máximo 5 MB.')
      return
    }
    setError(null)
    setRemoveImage(false)
    setFile(candidate)
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return
    const form = new FormData(event.currentTarget)
    form.delete('image')
    if (file) form.set('image', file)
    if (editing) form.set('id', String(editing.id))
    if (removeImage) form.set('removeImage', '1')

    setPending(true)
    setError(null)
    try {
      const response = await fetch('/api/admin/projects', {
        method: 'POST',
        body: form,
        signal: AbortSignal.timeout(30_000),
      })
      const body = (await response.json().catch(() => null)) as {
        error?: string
      } | null
      if (!response.ok) {
        setError(
          body?.error ??
            (response.status === 401
              ? 'Sua sessão expirou. Entre novamente.'
              : 'Não foi possível salvar o projeto.'),
        )
        return
      }
      if (!editing) {
        formRef.current?.reset()
        setFile(null)
        setDescLength(0)
      }
      await onSaved(editing ? 'Projeto atualizado.' : 'Projeto publicado no portfólio.')
    } catch {
      setError('Falha de conexão. Verifique sua internet e tente novamente.')
    } finally {
      setPending(false)
    }
  }

  const currentKey = !removeImage && !file ? (editing?.imageKey ?? null) : null

  return (
    <form
      ref={formRef}
      onSubmit={submit}
      className="rounded-3xl border border-border bg-navy p-6 md:p-7"
      aria-labelledby="form-titulo"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-lime">
            {editing ? 'Editando' : 'Novo projeto'}
          </p>
          <h2 id="form-titulo" className="mt-1 font-display text-2xl font-extrabold">
            {editing ? editing.title : 'Adicionar ao portfólio'}
          </h2>
        </div>
        {editing && (
          <button
            type="button"
            onClick={onCancel}
            className="grid size-9 place-items-center rounded-full border border-cream/20 hover:border-lime hover:text-lime"
            aria-label="Cancelar edição"
          >
            <X className="size-4" />
          </button>
        )}
      </div>

      <fieldset disabled={pending} className="mt-6 space-y-5">
        <legend className="sr-only">Dados do projeto</legend>

        <div>
          <span className="mb-1.5 block text-sm font-medium">Imagem do projeto</span>
          <div
            onDragOver={(event) => {
              event.preventDefault()
              setDragging(true)
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(event) => {
              event.preventDefault()
              setDragging(false)
              pickFile(event.dataTransfer.files[0])
            }}
            className={`relative overflow-hidden rounded-2xl border-2 border-dashed transition ${
              dragging ? 'border-lime bg-lime/10' : 'border-cream/20'
            }`}
          >
            {preview || currentKey ? (
              <div className="group relative">
                {preview ? (
                  <img
                    src={preview}
                    alt="Pré-visualização da imagem selecionada"
                    className="aspect-[16/10] w-full object-cover"
                  />
                ) : (
                  <ProjectImage
                    imageKey={currentKey}
                    alt="Imagem atual do projeto"
                    width={640}
                    height={400}
                    className="aspect-[16/10] w-full"
                  />
                )}
                <div className="absolute inset-x-0 bottom-0 flex gap-2 bg-gradient-to-t from-ink/90 to-transparent p-3">
                  <button
                    type="button"
                    onClick={() => inputRef.current?.click()}
                    className="btn btn-primary !px-3.5 !py-1.5 text-xs"
                  >
                    <ImagePlus className="size-3.5" aria-hidden />
                    Trocar
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setFile(null)
                      if (editing?.imageKey) setRemoveImage(true)
                      if (inputRef.current) inputRef.current.value = ''
                    }}
                    className="btn btn-ghost !border-cream/30 bg-ink/60 !px-3.5 !py-1.5 text-xs"
                  >
                    <Trash2 className="size-3.5" aria-hidden />
                    Remover
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="flex aspect-[16/10] w-full flex-col items-center justify-center gap-2 text-center text-sm text-muted-foreground hover:text-cream"
              >
                <span className="grid size-12 place-items-center rounded-full bg-navy-2 text-lime">
                  <ImagePlus className="size-5" aria-hidden />
                </span>
                <span className="font-medium text-cream">
                  Clique ou arraste uma imagem
                </span>
                <span className="text-xs">JPG, PNG, WebP, GIF ou AVIF · até 5 MB</span>
              </button>
            )}
            <input
              ref={inputRef}
              type="file"
              name="image"
              accept={ACCEPT}
              className="sr-only"
              aria-label="Selecionar imagem do projeto"
              onChange={(event) => pickFile(event.target.files?.[0])}
            />
          </div>
        </div>

        <label className="block">
          <span className="mb-1.5 block text-sm font-medium">Nome do projeto *</span>
          <input
            name="title"
            className="field"
            defaultValue={editing?.title}
            maxLength={120}
            placeholder="Ex.: Sistema de chamados"
            required
          />
        </label>

        <label className="block">
          <span className="mb-1.5 block text-sm font-medium">
            Link do projeto *
          </span>
          <input
            name="url"
            type="url"
            className="field font-mono"
            defaultValue={editing?.url}
            placeholder="https://meu-projeto.com"
            required
          />
          <span className="mt-1.5 block text-xs text-muted-foreground">
            Para onde o visitante vai ao clicar no card (abre em nova aba).
          </span>
        </label>

        <label className="block">
          <span className="mb-1.5 flex justify-between text-sm font-medium">
            Descrição
            <span className="font-mono text-xs text-muted-foreground">
              {descLength}/600
            </span>
          </span>
          <textarea
            name="description"
            className="field min-h-24 resize-y"
            defaultValue={editing?.description}
            maxLength={600}
            onChange={(event) => setDescLength(event.target.value.length)}
            placeholder="O que o projeto faz e qual foi o seu papel."
          />
        </label>

        <label className="block">
          <span className="mb-1.5 block text-sm font-medium">Tecnologias</span>
          <input
            name="tags"
            className="field"
            defaultValue={editing?.tags.join(', ')}
            placeholder="PHP, MySQL, JavaScript"
          />
          <span className="mt-1.5 block text-xs text-muted-foreground">
            Separe por vírgulas (até 20).
          </span>
        </label>

        {error && (
          <p
            role="alert"
            className="rounded-lg border border-destructive/40 bg-destructive/10 px-3.5 py-2.5 text-sm text-destructive-foreground"
          >
            {error}
          </p>
        )}

        <div className="flex gap-3">
          <button type="submit" className="btn btn-primary flex-1 !py-3">
            {pending ? (
              <Loader2 className="size-4 animate-spin" aria-hidden />
            ) : (
              <Save className="size-4" aria-hidden />
            )}
            {pending
              ? 'Salvando…'
              : editing
                ? 'Salvar alterações'
                : 'Publicar projeto'}
          </button>
          {editing && (
            <button type="button" onClick={onCancel} className="btn btn-ghost">
              Cancelar
            </button>
          )}
        </div>
      </fieldset>
    </form>
  )
}
