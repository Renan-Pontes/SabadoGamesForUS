import type { PalavraChaveHostOp as HostOp, PalavraChaveSetupOp as SetupOp } from '../../lib/api'

/** O que o celular pode pedir. A página liga cada um no backend. */
export type PhoneActions = {
  setup: (op: SetupOp) => void
  clue: (word: string, count: number) => void
  point: (index: number | null) => void
  confirm: (index: number) => void
  pass: () => void
  host: (op: HostOp) => void
}
