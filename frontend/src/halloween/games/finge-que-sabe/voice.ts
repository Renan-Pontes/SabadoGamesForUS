import { KINDS, ORDERS, type GestureKind } from './content'
import type { State } from './engine'

/**
 * Falas gravadas do "Finge que Sabe": o texto é fixo, sem nome de jogador.
 * A contagem é falada batida a batida (COUNT), e na revelação a TV lê a
 * própria ordem — por isso todas as ordens também estão em VOICE_LINES.
 */

/** As batidas da contagem, na ordem em que a TV fala. */
export const COUNT = ['Três!', 'Dois!', 'Um!', 'Já!'] as const

const KIND_LINES: Record<GestureKind, readonly string[]> = {
  mao: ['Ordem no celular! O gesto é com a mão.', 'Leiam em silêncio. Desta vez, a mão sobe ou fica.'],
  apontar: ['Leiam a ordem. Daqui a pouco, todo mundo aponta para alguém.', 'O gesto agora é apontar. Escolham bem a vítima.'],
  dedos: ['O gesto é com os dedos. Façam as contas em silêncio.', 'Leiam a ordem e preparem os dedos.'],
  careta: ['Agora é careta! Aqueçam o rosto sem ninguém perceber.', 'O gesto é uma careta. Vergonha não ajuda.'],
  pose: ['Agora é pose de corpo inteiro! Afastem as taças.', 'Todo mundo de pé! O gesto é uma pose.'],
}

export const LINES = {
  last: ['Última rodada! Tem alguém fingindo pela última vez no ano.'],
  vote: ['Quem estava fingindo? Votem no celular.', 'Hora de votar. Alguém aí só seguiu o fluxo.', 'Votem! Explicação ruim também conta como prova.'],
  guilty: ['Era fingimento puro! Pegaram!', 'Não sabia de nada! Que atuação, hein.', 'Caiu a máscara! Estava fingindo mesmo.'],
  innocent: ['Sabia a ordem, sim! O fingidor continua solto.', 'Inocente! A cara era aquela mesmo.', 'Erraram feio. Peçam desculpa e continuem desconfiando.'],
  tie: ['Empatou! Ninguém foi acusado e o fingidor agradece.', 'A mesa não se decidiu. O fingidor respira.'],
  caught: ['Fim do teatro! Ponto para quem farejou.', 'A mesa ganhou esta. Podem baixar as mãos!'],
  escaped: ['Fingiu até o fim e ninguém provou nada!', 'Enganou a sala inteira! Merece um troféu de novela.'],
  everyone: ['Surpresa! Todo mundo estava fingindo ao mesmo tempo.'],
  nobody: ['Ninguém estava fingindo. Vocês desconfiaram de graça!'],
  final: ['Acabou! Podem desfazer a pose.', 'Fim do espetáculo. Obrigado por fingirem com a gente!', 'Cai o pano! Palmas para a cara de pau da sala.'],
} as const

export const VOICE_LINES: readonly string[] = [...COUNT, ...KINDS.flatMap((kind) => KIND_LINES[kind]), ...Object.values(LINES).flat(), ...KINDS.flatMap((kind) => ORDERS[kind])]

type Public = Pick<State, 'phase' | 'over' | 'round' | 'totalRounds' | 'gesture' | 'flavor' | 'kind' | 'order' | 'verdict' | 'result'>

/** A fala do momento ('' = quieta). A contagem do gesto é à parte. */
export function spokenFor(state: Public): string {
  const say = (lines: readonly string[]) => lines[(state.flavor + state.round) % lines.length]
  if (state.over) return say(LINES.final)
  switch (state.phase) {
    case 'order':
      return say(state.gesture === 1 && state.round > 1 && state.round === state.totalRounds ? LINES.last : KIND_LINES[state.kind])
    case 'talk':
      return state.order ?? ''
    case 'vote':
      return say(LINES.vote)
    case 'verdict':
      if (!state.verdict) return ''
      return say(state.verdict.accused === null ? LINES.tie : state.verdict.guilty ? LINES.guilty : LINES.innocent)
    case 'result': {
      const result = state.result
      if (!result) return ''
      if (result.mode !== 'normal') return say(LINES[result.mode])
      return say(result.caught ? LINES.caught : LINES.escaped)
    }
    default:
      return ''
  }
}
