import { useEffect, useState } from 'react'

/**
 * Amostra uma conta do relógio 30 vezes por segundo, mas só redesenha quando
 * o resultado muda. A contagem precisa disso: com o `useServerNow` de 250 ms
 * o número chegaria até um quarto de segundo atrasado na TV.
 */
export function useSampled<T extends string | number | boolean | null>(sample: () => T, everyMs = 33): T {
  const [value, setValue] = useState(sample)
  useEffect(() => {
    const read = () => setValue(sample())
    const timer = setInterval(read, everyMs)
    return () => clearInterval(timer)
  }, [sample, everyMs])
  return value
}
