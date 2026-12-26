import { QUESTIONS, questionById } from './content'
import type { State } from './engine'
import { galoRanking } from './view'

/**
 * Falas da TV, todas fixas: a pergunta da rodada, o veredito e o fim. Nome e
 * número ficam na tela. O jogo funciona igual com a TV muda.
 */

const VERDICT = {
  exagerou: [
    'Exagerou! Desce o taco!',
    'Passou do ponto. A resposta era menor!',
    'Foi longe demais, e o taco foi buscar.',
    'Nem a pau mesmo! Era bem menos que isso.',
    'Chutou alto e o galo cantou.',
  ],
  podia: [
    'Podia, sim! Quem gritou leva a paulada.',
    'O palpite estava valendo. Quem duvidou, dançou!',
    'Gritou à toa! O taco mudou de lado.',
    'Cabia muito mais. Paulada em quem duvidou!',
    'Desconfiou de quem estava certo. Segura!',
  ],
  mosca: ['Na mosca! Acertou o número exato!', 'Cravou! Nem a pau que isso foi sorte.', 'Número exato! Tira até galo da cabeça.'],
  capacete: ['O capacete salvou! Só ficou o zumbido.', 'Bateu no capacete! Essa passou perto.'],
} as const

const FINAL = {
  um: [
    'Fim de jogo! Quem tem menos galos levanta a taça.',
    'Acabou! Um saiu inteiro, o resto precisa de gelo.',
    'Fim! Guardem o taco e tragam a bolsa de gelo.',
  ],
  empate: ['Fim de jogo com empate! Dividam a bolsa de gelo.'],
} as const

export const VOICE_LINES: readonly string[] = [
  ...Object.values(VERDICT).flat(),
  ...Object.values(FINAL).flat(),
  ...QUESTIONS.map((question) => question.text),
]

function choose(list: readonly string[], seed: number): string {
  return list[Math.abs(Math.trunc(seed)) % list.length]
}

export function questionSpoken(state: Pick<State, 'q'>): string {
  return questionById(state.q.id)?.text ?? ''
}

export function verdictSpoken(state: Pick<State, 'result' | 'round' | 'seq'>): string {
  const result = state.result
  if (!result) return ''
  const list = result.exact ? VERDICT.mosca : result.saved ? VERDICT.capacete : result.over ? VERDICT.exagerou : VERDICT.podia
  return choose(list, state.round * 3 + state.seq)
}

export function finalSpoken(state: Pick<State, 'book' | 'roster' | 'seq'>): string {
  return galoRanking(state).filter((row) => row.place === 1).length === 1 ? choose(FINAL.um, state.seq) : FINAL.empate[0]
}
