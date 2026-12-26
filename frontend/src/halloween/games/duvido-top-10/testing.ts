import { makeCtx, makePlayers } from '../../engine/testkit'
import type { EngineCtx, HInput } from '../../engine/types'
import { createEngine } from './engine'
import type { TopCategory, TopList } from './listas/tipos'
import type { State } from './regras'

/** Listas de mentira e atalhos para os testes do motor. */

const CATEGORIES: TopCategory[] = ['mundo', 'brasil', 'esporte', 'comida', 'musica', 'ciencia']

export const FAKE_LISTS: readonly TopList[] = Array.from({ length: 60 }, (_, n) => ({
  id: `lista-${n}`,
  title: `Lista de mentira ${n}`,
  category: CATEGORIES[n % CATEGORIES.length],
  level: ((n % 3) + 1) as 1 | 2 | 3,
  items: Array.from({ length: 10 }, (_, i) => ({ name: `Item ${n}-${i + 1}`, aliases: [`i${i + 1}`], detail: `${100 - i}` })),
  source: 'Teste',
  year: 2026,
}))

export const fakeEngine = createEngine(FAKE_LISTS)

/** Uma mesa de mentira: guarda respostas, relógio e quem caiu. */
export class Mesa {
  state: State
  now = 1_000_000
  inputs: Record<number, HInput | undefined> = {}
  offline: number[] = []
  readonly size: number
  readonly options: Record<string, unknown>
  private commands = 0

  constructor(size: number, options: Record<string, unknown> = {}) {
    this.size = size
    this.options = options
    this.state = fakeEngine.init(this.ctx())
  }

  ctx(command: EngineCtx['command'] = null): EngineCtx {
    return makeCtx({ players: makePlayers(this.size, { offline: this.offline }), inputs: { ...this.inputs }, now: this.now, options: this.options, command, rng: () => 0.42 })
  }

  step(command: EngineCtx['command'] = null): State {
    const next = fakeEngine.step(this.state, this.ctx(command))
    // Repetir o mesmo passo nunca pode mudar nada.
    if (fakeEngine.step(next, this.ctx()) !== next) throw new Error(`step não é idempotente em ${next.phase}`)
    this.state = JSON.parse(JSON.stringify(next)) as State
    return this.state
  }

  command(type: string, extra: Record<string, unknown> = {}): State {
    this.commands += 1
    return this.step({ id: this.commands, type, ...extra })
  }

  wait(ms: number): State {
    this.now += ms
    return this.step()
  }

  /** Espera o prazo da fase e segue. */
  expire(): State {
    this.now = Math.max(this.now, this.state.deadline ?? this.now)
    return this.step()
  }

  put(id: number, fields: Record<string, unknown>, key = this.state.inputKey): void {
    this.inputs[id] = { k: key, ...fields }
  }

  say(): State {
    this.now += 2000
    this.put(this.state.turn as number, { say: true, at: this.now })
    return this.step()
  }

  /** `id` duvida e o carimbo passa: chega no veredito. */
  doubt(id: number): State {
    this.now += 500
    this.put(id, { doubt: true, at: this.now })
    this.step()
    return this.expire()
  }

  /** O leitor decide e o suspense passa: chega no resultado. */
  verdict(fields: Record<string, unknown>): State {
    this.put(this.state.reader as number, fields)
    this.step()
    return this.expire()
  }

  /** Alguém que pode duvidar e não está na vez. */
  other(...not: (number | null)[]): number {
    const { state } = this
    const last = state.trail.at(-1)
    const id = state.ring.find((x) => x !== state.reader && x !== state.turn && x !== last && (state.lives[x] ?? 0) > 0 && !not.includes(x))
    if (id === undefined) throw new Error('ninguém livre')
    return id
  }
}
