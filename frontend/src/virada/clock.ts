import { useEffect, useState, useSyncExternalStore } from 'react'
import { serverClock } from '../halloween/net/clock'
import { activeTarget, countdownTestTarget, newYearAt, onCountdownTest, startCountdownTest } from './countdown'

/**
 * Que horas são para a virada: o relógio do aparelho, corrigido pelo do
 * servidor quando ele já respondeu (TV com a hora torta não brinda sozinha).
 * O fuso é sempre o do aparelho.
 */
export function viradaNow(): number {
  return serverClock.ready() ? serverClock.now() : Date.now()
}

/** Meia-noite que vale agora (a de verdade ou a do "Testar contagem"). */
export function viradaTarget(now: number = viradaNow()): number {
  return activeTarget(now, newYearAt(), countdownTestTarget())
}

/** O botão "Testar contagem": a TV faz a tomada de 10 s agora. */
export function testCountdown(): void {
  startCountdownTest(viradaNow())
}

/** Hora da virada para um relógio na tela: redesenha na batida de cada segundo. */
export function useViradaTime(): { now: number; target: number } {
  // Teste começou ou acabou: o relógio pula para a contagem certa na hora.
  useSyncExternalStore(onCountdownTest, countdownTestTarget, countdownTestTarget)
  const [now, setNow] = useState(viradaNow)

  useEffect(() => {
    let timer = 0
    const beat = () => {
      const time = viradaNow()
      setNow(time)
      // Acerta o passo pela meia-noite: todo relógio da tela vira junto.
      const left = viradaTarget(time) - time
      const wait = ((left % 1000) + 1000) % 1000
      timer = window.setTimeout(beat, wait < 30 ? wait + 1000 : wait)
    }
    const wake = () => {
      if (document.hidden) return
      window.clearTimeout(timer)
      beat()
    }
    beat()
    document.addEventListener('visibilitychange', wake)
    return () => {
      window.clearTimeout(timer)
      document.removeEventListener('visibilitychange', wake)
    }
  }, [])

  return { now, target: viradaTarget(now) }
}
