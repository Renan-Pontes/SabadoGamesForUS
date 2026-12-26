/**
 * Fogos de artifício na TV: qualquer tela pede, um canvas só desenha.
 *
 *   launchFireworks()                                   // um rojão em lugar sorteado
 *   launchFireworks({ size: 'big', count: 5 })          // salva de comemoração
 *   launchFireworks({ size: 'finale' })                 // o final da queima (vitória, meia-noite)
 *   launchFireworks({ x: 0.2, y: 0.3, colors: ['#f0f'] })  // estoura ali (0..1 da tela)
 *
 * Puro (sem React nem DOM): é só um barramento. Quem desenha é o
 * `FireworksCanvas`, montado uma vez na camada global. Sem ninguém ouvindo
 * (celular, testes), não faz nada.
 */
export type FireworkSize = 'small' | 'big' | 'finale'

export type FireworkRequest = {
  size: FireworkSize
  /** Quantos rojões (o 'finale' escolhe sozinho). */
  count: number
  /** Onde estoura, de 0 a 1 (sem isso, sorteia na metade de cima). */
  x?: number
  y?: number
  colors?: readonly string[]
  /** Toca o som junto (padrão: sim, baixinho nos pequenos). */
  sound: boolean
  /**
   * 'front' passa por cima do conteúdo (comemoração, o padrão); 'back' fica
   * no céu, atrás da tela (os fogos ambientes).
   */
  layer?: 'back' | 'front'
}

type Listener = (request: FireworkRequest) => void
const listeners = new Set<Listener>()

export function launchFireworks(options: Partial<FireworkRequest> = {}): void {
  const size = options.size ?? 'small'
  const request: FireworkRequest = {
    ...options,
    size,
    count: Math.min(24, Math.max(1, options.count ?? (size === 'finale' ? 18 : size === 'big' ? 4 : 1))),
    sound: options.sound ?? true,
  }
  for (const listener of [...listeners]) listener(request)
}

export function onFireworks(listener: Listener): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}
