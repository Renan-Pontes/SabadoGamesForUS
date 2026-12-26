import type { ClueKind } from './clues'
import type { EndReason } from './engine'

/**
 * Tudo que a TV fala na "Cidade Dorme" (gravado antes, com voz natural). Por
 * isso não tem nome de jogador nem número: isso fica grande na tela.
 */
export const VOICE = {
  roles: ['Peguem o papel de vocês no celular. E escondam a tela!'],
  firstNight: ['Caiu a luz! Todo mundo escolhe um nome no celular.'],
  night: [
    'Apagão de novo! Escolham um nome, rapidinho.',
    'Olha a luz indo embora! Todo mundo no celular.',
    'Caiu a luz. Alguém vai ouvir história de pescaria.',
    'Escureceu! Escolham um nome e façam cara de inocente.',
  ],
  lastNight: ['Último apagão antes da meia-noite!'],
  scare: [
    'A luz voltou! Teve gente que quase dormiu em pé.',
    'Ufa, foi só um cochilo. Ninguém saiu da festa.',
  ],
  slept: [
    'A luz voltou, e já tem gente roncando no sofá.',
    'Mais um que não vai ver os fogos.',
    'Capotou! Alguém traz a canetinha.',
    'Era só cinco minutinhos de olho fechado. Sei.',
  ],
  saved: ['Salvo pelo café! Ninguém dormiu.', 'A Tia do Café chegou na hora. Todo mundo de pé!'],
  quiet: ['A luz voltou e está todo mundo de pé. Estranho.'],
  duel: ['Agora ninguém dorme. É tudo ou nada!'],
  clue: {
    group: ['Saiu a pista! Tem penetra no meio desses aí.', 'Olha esses nomes. Pelo menos um é penetra.'],
    pair: ['Um dos dois é penetra. O outro só tem cara.'],
    same: ['Esses dois são do mesmo time. Só não sei qual.'],
    clean: ['Boa notícia: aqui não tem penetra.', 'Pode confiar em quem está na tela. Hoje pode.'],
    votes: ['Vazou a última votação! Olha quem votou junto.'],
  } satisfies Record<ClueKind, readonly string[]>,
  day: [
    'Conversem! Quem está com cara de penetra?',
    'Pode acusar. Com carinho, mas pode.',
    'Hora do barraco. Cada um conta sua versão.',
    'O tempo está passando. Quem não trouxe nada para a ceia?',
  ],
  vote: ['Hora de votar! Quem vai embora da festa?', 'Votem! Alguém vai pedir um Uber caríssimo.', 'Escolham no celular quem sai da festa.'],
  runoff: ['Deu empate! Votem de novo, só entre os empatados.'],
  caught: ['Era penetra! Pode trancar o portão.', 'Acertaram em cheio! Era penetra mesmo.', 'Penetra na rua! E levou as coxinhas.'],
  innocent: ['Ih, era convidado. Pede desculpa no grupo.', 'Expulsaram gente boa. Que climão.', 'Não era penetra. E agora, quem leva para casa?'],
  nobody: ['Ninguém votou, ninguém saiu. Que turma educada.'],
  end: {
    caught: 'Festa salva! Todos os penetras na rua. Pode soltar os fogos!',
    midnight: 'Meia-noite! E os penetras estouraram a champanhe.',
    asleep: 'Capotou todo mundo! A festa agora é dos penetras.',
    relegated: 'Matematicamente rebaixados! Não dá mais tempo de achar todos.',
  } satisfies Record<EndReason, string>,
  stopped: ['A festa acabou mais cedo. Olha quem era quem!'],
} as const

/** Lista de tudo que pode ser falado, para a gravação e os testes. */
export const VOICE_LINES: readonly string[] = Object.values(VOICE).flatMap((entry) =>
  Array.isArray(entry) ? (entry as readonly string[]) : Object.values(entry).flat(),
)
