import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from '../../ui'
import { BAND_HEIGHT, MEME_WIDTH } from './caption'
import { IMAGES, imageUrl } from './content'
import {
  CROWN_SECONDS,
  EMPTY_SECONDS,
  INTRO_SECONDS,
  RESULT_SECONDS,
  SCORES_SECONDS,
  VOTE_SECONDS,
  type FdmState,
} from './engine'

/** Contas e textos das telas (nada aqui decide regra: isso é do motor). */

/** As três reações, na ordem dos botões e dos votos. */
export const REACTIONS = [
  { emoji: '😐', label: 'Nem ri', color: '#8fa3c8' },
  { emoji: '😂', label: 'Ri', color: '#ffd23f' },
  { emoji: '💀', label: 'Morri', color: '#ff5fa8' },
] as const

/** Proporção (largura / altura) do meme pronto, com a faixa se houver. */
export function memeRatio(img: number): number {
  const image = IMAGES[img] ?? IMAGES[0]
  const photo = (MEME_WIDTH * image.h) / image.w
  return MEME_WIDTH / (photo + (image.layout.kind === 'faixa' ? BAND_HEIGHT : 0))
}

/** O maior tamanho do meme que cabe em `w` × `h` (qualquer unidade de CSS). */
export function memeBox(img: number, w: string, h: string) {
  const ratio = memeRatio(img)
  return { width: `min(${w}, calc(${h} * ${ratio.toFixed(4)}))`, aspectRatio: String(ratio.toFixed(4)) }
}

export function phaseTotalMs(state: FdmState): number {
  const size = state.memes.length || 1
  switch (state.phase) {
    case 'write':
      return state.writeSeconds * 1000
    case 'intro':
      return INTRO_SECONDS * 1000
    case 'vote':
      return VOTE_SECONDS[size] * 1000
    case 'result':
      return RESULT_SECONDS[size] * 1000
    case 'crown':
      return (state.memeCount ? CROWN_SECONDS : EMPTY_SECONDS) * 1000
    default:
      return SCORES_SECONDS * 1000
  }
}

/** "Meme 3 de 7" ou "Memes 3 e 4 de 15". */
export function sceneLabel(state: Pick<FdmState, 'memes' | 'memeCount'>): string {
  const places = state.memes.map((meme) => meme.pos + 1)
  return places.length > 1 ? `Memes ${places.join(' e ')} de ${state.memeCount}` : `Meme ${places[0] ?? 1} de ${state.memeCount}`
}

/** O que dizer do meme pelo que a mesa achou. */
export function verdict(votes: readonly number[], auto: boolean): string {
  const total = votes.reduce((sum, count) => sum + count, 0)
  if (auto) return 'Legenda da fábrica: vale metade'
  if (!total) return 'Ninguém reagiu. Mistério.'
  if (votes[2] === total) return 'Matou todo mundo!'
  if (votes[0] === total) return 'Piada do pavê'
  if (votes[2] * 2 >= total) return 'Vai para o grupo da família'
  if (votes[0] * 2 > total) return 'Riu de nervoso'
  return 'Aprovado no controle de qualidade'
}

/** Quantas colunas a lista de `n` pessoas ocupa na TV. */
export function scoreColumns(n: number): number {
  return n > 10 ? 3 : n > 5 ? 2 : 1
}

/** Já deixa a imagem no cache do navegador, uma de cada vez e na ordem dada. */
export function usePreload(pool: readonly number[]): void {
  const key = pool.join(',')
  // Guarda as já pedidas: o navegador não descarta a imagem no meio da rodada.
  const loaded = useRef(new Map<number, HTMLImageElement>())
  useEffect(() => {
    let cancelled = false
    const queue = key ? key.split(',').map(Number) : []
    const next = () => {
      const img = queue.shift()
      if (cancelled || img === undefined) return
      if (loaded.current.has(img) || !IMAGES[img]) return next()
      const element = new Image()
      loaded.current.set(img, element)
      element.onload = next
      element.onerror = () => {
        loaded.current.delete(img)
        next()
      }
      element.src = imageUrl(IMAGES[img])
    }
    // Três filas ao mesmo tempo: rápido sem entupir o Wi-Fi da festa.
    for (let lane = 0; lane < 3; lane += 1) next()
    return () => {
      cancelled = true
    }
  }, [key])
}

/** Número que sobe de 0 até `target` (pontos entrando). */
export function useCountUp(target: number, ms = 1100): number {
  const reduced = useReducedMotion()
  const [value, setValue] = useState(0)
  useEffect(() => {
    if (reduced || target <= 0) return
    let frame = 0
    const start = performance.now()
    const tick = (at: number) => {
      const part = Math.min(1, (at - start) / ms)
      setValue(Math.round(target * (1 - (1 - part) ** 3)))
      if (part < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [target, ms, reduced])
  return reduced || target <= 0 ? target : value
}

// ---------------------------------------------------------------------------
// Rascunho do celular (sobrevive a recarregar a página)
// ---------------------------------------------------------------------------

export type Draft = { i: number; t: string[] }

const draftKey = (code: string, inputKey: string, id: number) => `memes:${code}:${inputKey}:${id}`

export function readDraft(code: string, inputKey: string, id: number): Draft | null {
  try {
    const raw = JSON.parse(sessionStorage.getItem(draftKey(code, inputKey, id)) ?? 'null') as Draft | null
    if (!raw || typeof raw.i !== 'number' || !Array.isArray(raw.t)) return null
    return { i: raw.i, t: raw.t.map((line) => String(line ?? '')) }
  } catch {
    return null
  }
}

export function saveDraft(code: string, inputKey: string, id: number, draft: Draft): void {
  try {
    sessionStorage.setItem(draftKey(code, inputKey, id), JSON.stringify(draft))
  } catch {
    // Aba anônima ou sem espaço: segue sem rascunho.
  }
}
