import { useEffect, useRef, useState } from 'react'

/**
 * Milissegundos desde que o momento `key` começou nesta tela (redesenha até
 * `until`). Na troca de momento volta a zero já no primeiro desenho.
 */
export function useElapsed(key: string, until: number, everyMs = 90): number {
  const [tick, setTick] = useState({ key, ms: 0 })
  useEffect(() => {
    if (until <= 0) return
    const start = Date.now()
    const timer = setInterval(() => {
      const ms = Date.now() - start
      setTick({ key, ms })
      if (ms >= until) clearInterval(timer)
    }, everyMs)
    return () => clearInterval(timer)
  }, [key, until, everyMs])
  return tick.key === key ? tick.ms : 0
}

/** Largura do elemento em px, sem a escala da TV. */
export function useWidth(initial: number) {
  const ref = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(initial)
  useEffect(() => {
    const element = ref.current
    if (!element || typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(() => setWidth(element.clientWidth || initial))
    observer.observe(element)
    return () => observer.disconnect()
  }, [initial])
  return { ref, width }
}
