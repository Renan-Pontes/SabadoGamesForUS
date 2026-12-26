import { useEffect, useRef, useState } from 'react'
import type { HInput } from '../../engine/types'
import { REACTIONS } from './content'

/** Uma reação subindo na TV. */
export type FloatingReaction = { key: string; by: number; emoji: string; x: number }

const LIFE_MS = 3200

/**
 * Transforma o slot `react` (cada celular grava só a última reação, com um
 * `n` que sempre cresce) em emojis subindo na tela. Só enfeite: o motor nem
 * sabe que existe. `round` descarta reação de rodada ou partida antiga.
 */
export function useFloatingReactions(slot: Record<number, HInput | undefined> | undefined, round: number): FloatingReaction[] {
  const [floats, setFloats] = useState<FloatingReaction[]>([])
  const seen = useRef<Map<number, number> | null>(null)

  useEffect(() => {
    const first = seen.current === null
    const known = (seen.current ??= new Map())
    const fresh: FloatingReaction[] = []
    for (const [id, input] of Object.entries(slot ?? {})) {
      const by = Number(id)
      const n = input?.n
      if (typeof n !== 'number' || known.get(by) === n) continue
      known.set(by, n)
      const emoji = input?.e
      const thisRound = String(input?.k ?? '').split('-')[1] === String(round)
      if (first || !thisRound || !(REACTIONS as readonly unknown[]).includes(emoji)) continue
      fresh.push({ key: `${by}-${n}`, by, emoji: emoji as string, x: (by * 37 + (n % 41)) % 88 })
    }
    if (!fresh.length) return
    window.setTimeout(() => setFloats((current) => [...current, ...fresh].slice(-16)), 0)
    window.setTimeout(() => setFloats((current) => current.filter((float) => !fresh.some((mine) => mine.key === float.key))), LIFE_MS)
  }, [slot, round])

  return floats
}
