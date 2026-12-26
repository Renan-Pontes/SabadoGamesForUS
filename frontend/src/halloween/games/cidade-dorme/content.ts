import type { ClueKind } from './clues'
import type { AwardKey, EndReason, News, Role, Verdict } from './engine'

/**
 * Os textos da tela. Regra da casa: uma frase curta por vez, humor de festa e
 * ninguém morre — só dorme no sofá antes da virada. O que a TV fala em voz
 * alta mora em voice.ts (sem nomes).
 */

export type RoleInfo = {
  icon: string
  name: string
  full: string
  color: string
  /** O que fazer, em uma frase. */
  mission: string
  /** O que o toque no apagão faz: a legenda que todo celular mostra igual. */
  does: string
  /** A pergunta do apagão, só dentro do "Meu segredo". */
  dark: string
  /** "Era..." na TV, quando a pessoa sai. */
  was: string
}

export const ROLE_INFO: Record<Role, RoleInfo> = {
  crasher: {
    icon: '🕶️',
    name: 'Penetra',
    full: 'Penetra',
    color: '#ff5c7a',
    mission: 'Toda vez que a luz cair, faça um convidado capotar de sono. Não seja expulso até a meia-noite.',
    does: 'Penetra derruba',
    dark: 'Quem vai capotar de sono?',
    was: 'Era penetra!',
  },
  gossip: {
    icon: '👂',
    name: 'Fofoqueira',
    full: 'Fofoqueira do Condomínio',
    color: '#c79bff',
    mission: 'Toda vez que a luz cair, escolha alguém: você descobre se é penetra.',
    does: 'Fofoqueira investiga',
    dark: 'Quem você quer investigar?',
    was: 'Era a Fofoqueira do Condomínio',
  },
  coffee: {
    icon: '☕',
    name: 'Tia do Café',
    full: 'Tia do Café',
    color: '#ffb066',
    mission: 'Toda vez que a luz cair, sirva um café: essa pessoa não capota.',
    does: 'Tia protege',
    dark: 'Quem vai ganhar um café?',
    was: 'Era a Tia do Café',
  },
  guest: {
    icon: '🥳',
    name: 'Convidado',
    full: 'Convidado',
    color: '#5fe0b0',
    mission: 'Preste atenção nas pistas, desconfie de todo mundo e vote para expulsar os penetras.',
    does: 'Convidado palpita',
    dark: 'Quem tem cara de penetra?',
    was: 'Era só convidado',
  },
}

export const ROLE_ORDER: readonly Role[] = ['crasher', 'gossip', 'coffee', 'guest']

/** A linhazinha do apagão de quem já saiu. */
export const DREAM_DARK = 'De quem a pista vai falar?'
export const CAUGHT_DARK = 'Ajude: quem vai capotar?'

/** Como a pessoa capotou (embaixo do nome dela). */
export const SLEEP_HOW: readonly string[] = [
  'Ouviu três horas de história de pescaria.',
  'Viu as 400 fotos da viagem para Gramado.',
  'Perguntou como funciona consórcio. Responderam.',
  'Pegou o tio do pavê inspirado.',
  'Sentou no sofá “só cinco minutinhos”.',
  'Recebeu um áudio de onze minutos.',
  'Tentou explicar o impedimento para a mesa.',
  'Leu o termo de uso do aplicativo inteiro.',
  'Caiu na rodinha de violão. Só sofrência.',
  'Ouviu o podcast do primo. Os quatro episódios.',
  'Foi ver o jogo gravado do primo na várzea.',
  'Repetiu a lentilha três vezes.',
]

/** E o que a turma aprontou com quem dormiu. */
export const SLEEP_PRANK: readonly string[] = [
  'Já tem bigode de canetinha.',
  'Já virou figurinha no grupo.',
  'Tem fila para tirar selfie do lado.',
  'O caramelo deitou em cima.',
  'Virou cabide de casaco.',
  'Está roncando no ritmo do samba.',
  'Colocaram óculos de 2027 na cara.',
  'O grupo da família já sabe.',
]

/** A primeira hora é só susto: ninguém sai antes de falar. */
export const SCARE_HOW: readonly string[] = [
  'Cochilou em pé e acordou com o próprio ronco.',
  'Apagou por dois segundos no meio da frase.',
  'Pescou o próprio queixo e disfarçou.',
  'Fechou o olho “só para descansar a vista”.',
  'Quase dormiu dentro do pote de farofa.',
]

/** Como saiu quem foi expulso à toa. */
export const KICKED_GUEST: readonly string[] = [
  'Levou o pratinho de salgadinho junto.',
  'Pediu um Uber: 300 reais.',
  'Está no portão com a cadeira de praia.',
  'Levou a farofa embora. Perda irreparável.',
  'Saiu do grupo “Réveillon 2027”.',
  'Vai ver os fogos da calçada.',
]

/** Como saiu quem era penetra mesmo. */
export const KICKED_CRASHER: readonly string[] = [
  'Disse que era amigo do dono. A casa é alugada.',
  'Já tinha comido catorze coxinhas.',
  'Não sabia nem de quem era a festa.',
  'Trouxe gelo. Só gelo.',
  'A pulseirinha era de outro cruzeiro.',
  'Entrou dizendo que era do buffet.',
]

export const NEWS_TITLE: Record<News['kind'], string> = {
  scare: 'Quase capotou!',
  slept: 'Capotou de sono!',
  saved: 'O café salvou alguém!',
  quiet: 'Todo mundo de pé!',
  duel: 'Ninguém dorme agora!',
}

export const NEWS_TEXT: Record<Exclude<News['kind'], 'slept' | 'scare'>, string> = {
  saved: 'Os penetras tentaram, mas a Tia do Café chegou antes.',
  quiet: 'A luz voltou e ninguém saiu do lugar. Suspeito.',
  duel: 'Sobrou um convidado acordado. É agora ou ano que vem.',
}

/** A historinha de cada tipo de pista: ícone e título. A regra vem embaixo, sempre igual. */
export const CLUE_STORIES: Record<ClueKind, readonly { icon: string; title: string }[]> = {
  group: [
    { icon: '📹', title: 'A câmera do portão pegou' },
    { icon: '🧾', title: 'Não bate com a lista' },
    { icon: '🚽', title: 'Fila do banheiro químico' },
    { icon: '🩴', title: 'Pegadas de chinelo no muro' },
    { icon: '🍗', title: 'Rondando a mesa da ceia' },
    { icon: '🐕', title: 'O caramelo latiu para estes' },
  ],
  pair: [
    { icon: '🤥', title: 'Os dois juram que trouxeram a farofa' },
    { icon: '🎟️', title: 'Uma pulseirinha para dois' },
    { icon: '🥂', title: 'Um brindou com o copo do outro' },
  ],
  same: [
    { icon: '🚗', title: 'Dividiram o Uber' },
    { icon: '👯', title: 'Chegaram juntinhos' },
    { icon: '🤝', title: 'Combinaram a roupa branca' },
  ],
  clean: [
    { icon: '🎤', title: 'Coral de Evidências, do começo ao fim' },
    { icon: '📸', title: 'Na foto oficial da família' },
    { icon: '🧽', title: 'Louça lavada sem ninguém pedir' },
    { icon: '💸', title: 'Vaquinha paga em dia' },
  ],
  votes: [
    { icon: '🗳️', title: 'Vazou a votação' },
    { icon: '📱', title: 'Print do grupo secreto' },
  ],
}

/** O crachá rasgado (grupo por letra do nome). */
export const LETTER_STORY = { icon: '🏷️', title: 'Crachá rasgado no chão' }

/** Como a votação resolveu (só quando não foi direto no voto). */
export const VERDICT_HOW: Record<Verdict['how'], string> = {
  votes: '',
  runoff: 'No desempate!',
  bottle: 'Empatou de novo: a garrafa girou!',
  none: 'Ninguém votou. Todo mundo fica.',
}

export const END_INFO: Record<EndReason, { icon: string; title: string; text: string }> = {
  caught: { icon: '🎆', title: 'Festa salva!', text: 'Todos os penetras na rua antes da virada.' },
  midnight: { icon: '🕛', title: 'Feliz ano dos penetras!', text: 'Deu meia-noite, e ainda tinha penetra na festa.' },
  asleep: { icon: '😴', title: 'Capotou geral!', text: 'Não sobrou convidado de pé. A festa é dos penetras.' },
  relegated: { icon: '📉', title: 'Matematicamente rebaixados!', text: 'Sobrou mais penetra do que votação.' },
}

export const AWARD_INFO: Record<AwardKey, { icon: string; title: string; detail: (value: number) => string }> = {
  nose: { icon: '👃', title: 'Melhor faro', detail: (value) => (value === 1 ? 'acertou 1 palpite' : `acertou ${value} palpites`) },
  framed: { icon: '🫣', title: 'Mais acusado à toa', detail: (value) => `${value} votos sem dever nada` },
  ninja: {
    icon: '🥷',
    title: 'Penetra profissional',
    detail: (value) => (value === 0 ? 'nenhum voto a festa toda' : value === 1 ? 'levou só 1 voto' : `escapou de ${value} votos`),
  },
  coffee: { icon: '☕', title: 'Café mais forte do litoral', detail: (value) => (value === 1 ? 'salvou 1 pessoa' : `salvou ${value} vezes`) },
  thumb: { icon: '👇', title: 'Dedo podre', detail: (value) => `${value} votos em gente inocente` },
  sleeper: { icon: '😴', title: 'Dorminhoco da virada', detail: () => 'primeiro a capotar' },
}
