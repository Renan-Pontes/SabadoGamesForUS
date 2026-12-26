import { useEffect, useState } from 'react'

/**
 * Em que pedaço da cena estamos, pelos `marks` (ms desde `startAt`). Só
 * redesenha quando passa de um marco. `late` diz quanto o pedaço já andou: quem
 * abre a TV no meio da tacada entra na animação no ponto certo.
 */
export function useStage(startAt: number, now: () => number, marks: readonly number[]): { stage: number; late: number } {
  const read = () => {
    const elapsed = now() - startAt
    const stage = marks.filter((mark) => elapsed >= mark).length
    return { stage, late: stage === 0 ? 0 : Math.max(0, elapsed - marks[stage - 1]) }
  }
  const [value, setValue] = useState(read)
  useEffect(() => {
    const elapsed = now() - startAt
    const timers = marks
      .filter((mark) => mark > elapsed)
      .map((mark) => setTimeout(() => setValue({ stage: marks.indexOf(mark) + 1, late: 0 }), mark - elapsed))
    return () => timers.forEach(clearTimeout)
    // Os marcos são constantes da tacada: um relógio por contestação.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [startAt])
  return value
}
