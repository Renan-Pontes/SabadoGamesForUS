import { nameOf } from '../../engine/helpers'
import type { HPlayer } from '../../engine/types'
import type { TopCategory } from './listas/tipos'
import { livesOf, type State, type VarNote, type Verdict, type VerdictKind } from './regras'

/** Contas e textos das telas. */

export const CATEGORY: Record<TopCategory, { icon: string; label: string }> = {
  mundo: { icon: '🌎', label: 'Mundo' },
  brasil: { icon: '🦜', label: 'Brasil' },
  natureza: { icon: '🌿', label: 'Natureza' },
  ciencia: { icon: '🔬', label: 'Ciência' },
  esporte: { icon: '⚽', label: 'Esporte' },
  'cinema-tv': { icon: '🎬', label: 'Cinema e TV' },
  musica: { icon: '🎵', label: 'Música' },
  'games-internet': { icon: '🎮', label: 'Games e internet' },
  comida: { icon: '🍽️', label: 'Comida' },
  historia: { icon: '📜', label: 'História' },
  cotidiano: { icon: '🏠', label: 'Dia a dia' },
}

export const HEADLINE: Record<VerdictKind, string> = {
  in: 'TÁ NA LISTA!',
  out: 'NÃO TÁ!',
  repeat: 'JÁ TINHAM FALADO!',
  time: 'TEMPO ESGOTADO!',
  all: 'SAÍRAM TODOS!',
  cancel: 'NÃO VALEU!',
}

export function lostText(cost: number): string {
  return cost === 1 ? 'perde 1 vida' : `perde ${cost} vidas`
}

/** Por que essa pessoa perdeu a vida. */
export function whyText(verdict: Verdict, players: readonly HPlayer[]): string {
  const winner = nameOf(players, verdict.winner)
  switch (verdict.kind) {
    case 'in':
      return `Duvidou de ${winner} e se deu mal`
    case 'out':
      return `${winner} sentiu o cheiro do chute`
    case 'repeat':
      return `${winner} estava prestando atenção`
    case 'time':
      return 'Deu branco na hora de falar'
    case 'all':
      return 'Ninguém perde vida. Que turma sabida!'
    default:
      return 'Ninguém perde vida nesta lista'
  }
}

/** Como corrigir o último veredito, para o botão do host. Null = nada a inverter. */
export function flipText(state: State, players: readonly HPlayer[]): string | null {
  const call = state.lastCall
  if (!call) return null
  const loser = nameOf(players, call.loser)
  if (call.winner === null) return `Devolver a vida de ${loser}`
  return `Quem errou foi ${nameOf(players, call.winner)}, não ${loser}`
}

export function noteText(note: VarNote, players: readonly HPlayer[]): string {
  const a = nameOf(players, note.a)
  switch (note.type) {
    case 'flip':
      return note.b === null ? `${a} recebe a vida de volta` : `quem perde é ${nameOf(players, note.b)}, não ${a}`
    case 'give':
      return `${a} ganha 1 vida`
    case 'take':
      return `${a} perde 1 vida`
    case 'revive':
      return `${a} voltou para o jogo!`
    case 'reader':
      return `agora quem lê é ${a}`
    case 'list':
      return 'essa lista foi trocada'
    case 'back':
      return `a vez voltou para ${a}`
    case 'undoubt':
      return 'a dúvida foi cancelada, segue o jogo'
    default:
      return `${a} passou a vez`
  }
}

export const NOTE_MS = 6000

export type RankRow = { id: number; place: number; lives: number }

/** Vivos primeiro (por vidas), depois quem caiu por último. */
export function finalRanking(state: Pick<State, 'ring' | 'lives' | 'fallen'>): RankRow[] {
  const key = (id: number) => (livesOf(state, id) > 0 ? 1000 + livesOf(state, id) : state.fallen.indexOf(id))
  const sorted = [...state.ring].sort((a, b) => key(b) - key(a))
  return sorted.map((id) => ({ id, lives: livesOf(state, id), place: sorted.findIndex((other) => key(other) === key(id)) + 1 }))
}

export type Award = { key: string; icon: string; title: string; detail: string; id: number }

export function awards(state: Pick<State, 'ring' | 'stats' | 'reads'>): Award[] {
  const best = (value: (id: number) => number) => {
    const top = Math.max(0, ...state.ring.map(value))
    const id = state.ring.find((candidate) => value(candidate) === top)
    return top > 0 && id !== undefined ? { id, top } : null
  }
  const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`
  const stat = (id: number) => state.stats[String(id)] ?? { said: 0, right: 0, wrong: 0 }
  const list: Award[] = []
  const nose = best((id) => stat(id).right)
  if (nose) list.push({ key: 'nose', icon: '🕵️', title: 'Detector de chute', detail: plural(nose.top, 'dúvida certeira', 'dúvidas certeiras'), id: nose.id })
  const mouth = best((id) => stat(id).said)
  if (mouth) list.push({ key: 'mouth', icon: '😎', title: 'Cara de quem sabe', detail: plural(mouth.top, 'item falado', 'itens falados'), id: mouth.id })
  const hasty = best((id) => stat(id).wrong)
  if (hasty) list.push({ key: 'hasty', icon: '🤦', title: 'Desconfiança demais', detail: plural(hasty.top, 'dúvida errada', 'dúvidas erradas'), id: hasty.id })
  return list
}

/** Pontos da elipse da roda (em %), com a distância andada desde o alto. */
const RIM = (() => {
  const points = [{ x: 50, y: 12, walked: 0 }]
  for (let step = 1; step <= 720; step += 1) {
    const rad = (step / 720) * 2 * Math.PI
    const x = 50 + 43 * Math.sin(rad)
    const y = 50 - 38 * Math.cos(rad)
    const last = points[points.length - 1]
    // A área é mais larga que alta (uns 1190 × 840 numa TV Full HD).
    points.push({ x, y, walked: last.walked + Math.hypot((x - last.x) * 1.19, (y - last.y) * 0.84) })
  }
  return points
})()

/** Lugar na roda, em % da área (0 = no alto, sentido horário), com espaço igual entre as pessoas. */
export function seatAt(index: number, total: number): { x: number; y: number } {
  const target = (index / total) * RIM[RIM.length - 1].walked
  const point = RIM.find((entry) => entry.walked >= target) ?? RIM[0]
  return { x: point.x, y: point.y }
}
