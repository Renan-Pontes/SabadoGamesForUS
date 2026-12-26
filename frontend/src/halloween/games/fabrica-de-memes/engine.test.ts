import { describe, expect, it } from 'vitest'
import { spokenLineProblems } from '../../../lib/spokenLines'
import { GRACE_MS } from '../../engine/helpers'
import { makeCtx, makePlayers, runSimulation } from '../../engine/testkit'
import type { EngineCtx, HInput } from '../../engine/types'
import { IMAGES, slotsOf } from './content'
import {
  CROWN_POINTS,
  CROWN_SECONDS,
  GALLERY_SIZE,
  INTRO_SECONDS,
  MAX_CAPTION_CHARS,
  MEME_SLOT,
  MIN_SCENE_SECONDS,
  SCORES_SECONDS,
  cleanCaption,
  cleanTexts,
  crowned,
  dealImages,
  engine,
  finalAwards,
  pointsFor,
  sceneCountFor,
  sharedImage,
  type FdmResult,
  type FdmState,
} from './engine'
import { meta } from './meta'
import { VOICE_LINES, speechFor } from './voice'

const T0 = 1_000_000

/** Uma mesa de mentira: guarda respostas e slots como o servidor guardaria. */
function table(n: number, options: Record<string, unknown> = {}) {
  let now = T0
  const players = makePlayers(n)
  const inputs: Record<number, HInput | undefined> = {}
  const memes: Record<number, HInput | undefined> = {}
  const ctx = (extra: Partial<EngineCtx> = {}): EngineCtx => makeCtx({ players: players.map((p) => ({ ...p })), inputs: { ...inputs }, slots: { [MEME_SLOT]: { ...memes } }, now, options, ...extra })
  let state = engine.init(ctx())
  return {
    get state() {
      return state
    },
    set state(next: FdmState) {
      state = next
    },
    ctx,
    players,
    wait(seconds: number) {
      now += seconds * 1000
    },
    write(id: number, text: string, i = 0) {
      memes[id] = { k: state.inputKey, i, t: [text] }
    },
    react(id: number, ...v: (number | null)[]) {
      inputs[id] = { k: state.inputKey, v }
    },
    step(extra: Partial<EngineCtx> = {}) {
      state = engine.step(state, ctx(extra))
      return state
    },
    skip() {
      return this.step({ command: { id: 1, type: 'skip' } })
    },
    /** Todo mundo escreve e a TV chega na primeira cena. */
    toVote(writers = state.roster) {
      for (const id of writers) this.write(id, `legenda de ${id}`)
      if (writers.length < state.roster.length) this.skip()
      else this.step()
      now += INTRO_SECONDS * 1000
      return this.step()
    },
    authorOf(pos: number) {
      return state.roster.find((id) => state.private[String(id)]?.pos === pos) as number
    },
  }
}

describe('distribuição das imagens', () => {
  it('ninguém repete imagem na mesma rodada nem revê uma que já teve', () => {
    for (let n = 3; n <= 15; n += 1) {
      const roster = Array.from({ length: n }, (_, index) => index + 1)
      const seen = new Map<number, Set<number>>(roster.map((id) => [id, new Set()]))
      for (let round = 1; round <= 3; round += 1) {
        const hands = dealImages(n * 91, roster, round)
        const all = roster.flatMap((id) => hands[String(id)])
        expect(all).toHaveLength(n * 3)
        expect(new Set(all).size, `${n} pessoas, rodada ${round}`).toBe(n * 3)
        for (const id of roster) {
          for (const img of hands[String(id)]) {
            expect(seen.get(id)?.has(img), `pessoa ${id} reviu ${img}`).toBe(false)
            seen.get(id)?.add(img)
          }
        }
      }
    }
  })

  it('as primeiras imagens quase não se repetem na noite', () => {
    const roster = Array.from({ length: 15 }, (_, index) => index + 1)
    const firsts = [1, 2, 3].flatMap((round) => roster.map((id) => dealImages(7, roster, round)[String(id)][0]))
    expect(new Set(firsts).size).toBeGreaterThanOrEqual(40)
  })

  it('dá a mesma mão para a mesma sorte, e aguenta acervo pequeno', () => {
    expect(dealImages(3, [1, 2, 3], 2)).toEqual(dealImages(3, [1, 2, 3], 2))
    const tight = dealImages(3, [1, 2, 3, 4, 5], 4, 6)
    for (const hand of Object.values(tight)) expect(new Set(hand).size).toBe(3)
  })

  it('no modo "a mesma", cada rodada tem uma imagem nova', () => {
    const list = [1, 2, 3, 4, 5].map((round) => sharedImage(42, round))
    expect(new Set(list).size).toBe(5)
    const game = table(4, { mode: 'same' })
    expect(game.state.pool).toHaveLength(1)
    expect(new Set(Object.values(game.state.private).map((secret) => secret.imgs?.join())).size).toBe(1)
  })
})

describe('legendas', () => {
  it('limpa espaço, quebra de linha, caractere invisível e corta no limite', () => {
    expect(cleanCaption('  oi \n\n tudo​ bem  ')).toBe('oi tudo bem')
    expect(cleanCaption('   ')).toBe('')
    expect(cleanCaption(12)).toBe('')
    expect(cleanCaption('‍️')).toBe('')
    expect(cleanCaption('😂')).toBe('😂')
    expect(Array.from(cleanCaption('é'.repeat(500)))).toHaveLength(MAX_CAPTION_CHARS)
  })

  it('devolve um texto por lugar do molde, ou null se tudo está vazio', () => {
    const double = IMAGES.findIndex((image) => slotsOf(image).length === 2)
    expect(cleanTexts(['a'], double)).toEqual(['a', ''])
    expect(cleanTexts(['', ' '], double)).toBeNull()
    expect(cleanTexts('texto solto', double)).toBeNull()
    expect(cleanTexts(['a', 'b', 'c'], double)).toEqual(['a', 'b'])
  })
})

describe('escrita', () => {
  it('cada um recebe três imagens; ✓ só para quem mandou legenda de verdade', () => {
    const game = table(4)
    expect(game.state.private['1'].imgs).toHaveLength(3)
    game.write(1, 'boa')
    game.write(2, '   ')
    expect(game.step().acted).toEqual([1])
    expect(game.state.phase).toBe('write')
  })

  it('fecha quando todo mundo online mandou, sem esperar quem caiu', () => {
    const game = table(4)
    game.players[3].online = false
    for (const id of [1, 2, 3]) game.write(id, 'x')
    expect(game.step().phase).toBe('intro')
    expect(game.state.memeCount).toBe(3)
  })

  it('usa a imagem trocada, e ignora índice que não existe', () => {
    const game = table(3)
    const hands = Object.fromEntries(game.state.roster.map((id) => [id, game.state.private[String(id)].imgs ?? []]))
    game.write(1, 'troquei', 2)
    game.write(2, 'adulterado', 9)
    game.write(3, 'normal')
    game.step()
    const shown = new Map<number, number>()
    for (let guard = 0; guard < 20 && game.state.phase !== 'crown'; guard += 1) {
      game.skip()
      for (const meme of game.state.memes) shown.set(game.authorOf(meme.pos), meme.img)
    }
    expect(shown.get(1)).toBe(hands[1][2])
    expect(shown.get(2)).toBe(hands[2][0])
    expect(shown.get(3)).toBe(hands[3][0])
  })

  it('quem está na sala e não escreveu ganha legenda da fábrica; quem caiu fica de fora', () => {
    const game = table(5)
    game.players[4].online = false
    game.write(1, 'x')
    game.wait(62)
    expect(game.step().phase).toBe('intro')
    expect(game.state.memeCount).toBe(4)
    expect(game.state.acted).toEqual([1])
  })

  it('com todo mundo fora, a rodada passa reto e a partida acaba', () => {
    const game = table(3, { rounds: 2 })
    for (const player of game.players) player.online = false
    game.wait(100)
    expect(game.step().phase).toBe('crown')
    expect(game.state.memeCount).toBe(0)
    for (let guard = 0; guard < 20 && !game.state.over; guard += 1) {
      game.wait(200)
      game.step()
    }
    expect(game.state.over).toBe(true)
  })
})

describe('segredo do autor', () => {
  it('nada público diz quem fez, nem durante o voto', () => {
    const game = table(6)
    game.toVote()
    const { private: secret, ...open } = game.state
    expect(Object.values(secret).every((entry) => typeof entry.pos === 'number')).toBe(true)
    expect(open.results).toEqual([])
    expect(open.memes[0]).not.toHaveProperty('author')
    expect(JSON.stringify(open.memes)).not.toContain('auto')
    // Quem pode votar é todo mundo menos um, sem dizer qual.
    expect(open.voters).toBe(5)
  })

  it('no estado só viajam as legendas da cena, não as da rodada inteira', () => {
    const game = table(15)
    game.toVote()
    const text = JSON.stringify(game.state)
    expect(text.match(/legenda de/g)).toHaveLength(2)
    expect(text.length).toBeLessThan(2500)
  })
})

describe('voto', () => {
  it('paga nem ri 0, ri 20, morri 30, e revela o autor', () => {
    const game = table(5)
    game.toVote()
    const author = game.authorOf(0)
    const others = game.state.roster.filter((id) => id !== author)
    game.react(others[0], 0)
    game.react(others[1], 1)
    game.react(others[2], 2)
    game.react(others[3], 2)
    game.wait(5)
    const after = game.step()
    expect(after.phase).toBe('result')
    expect(after.results[0]).toMatchObject({ author, votes: [1, 1, 2], points: 80, auto: false })
    expect(after.scores[String(author)]).toBe(80)
  })

  it('não vale votar no próprio nem mandar reação inventada', () => {
    const game = table(4)
    game.toVote()
    const author = game.authorOf(0)
    const [a, b, c] = game.state.roster.filter((id) => id !== author)
    game.react(author, 2)
    game.react(a, 7)
    game.react(b, 2)
    expect(game.step().acted).toEqual([b])
    game.react(c, 1)
    game.wait(20)
    expect(game.step().results[0].votes).toEqual([0, 1, 1])
  })

  it('segura a cena o tempo de ler, mesmo com todo mundo pronto', () => {
    const game = table(4)
    game.toVote()
    const author = game.authorOf(0)
    for (const id of game.state.roster) if (id !== author) game.react(id, 1)
    expect(game.step().phase).toBe('vote')
    game.wait(MIN_SCENE_SECONDS[1])
    expect(game.step().phase).toBe('result')
  })

  it('não espera quem caiu, e fecha no prazo se ninguém votar', () => {
    const game = table(4)
    game.toVote()
    const author = game.authorOf(0)
    const [a, b, c] = game.state.roster.filter((id) => id !== author)
    game.players[c - 1].online = false
    expect(game.step().voters).toBe(2)
    game.react(a, 1)
    game.react(b, 1)
    game.wait(5)
    expect(game.step().phase).toBe('result')

    const quiet = table(3)
    quiet.toVote()
    quiet.wait(12 + GRACE_MS / 1000)
    expect(quiet.step().results[0]).toMatchObject({ votes: [0, 0, 0], points: 0 })
  })

  it('com mais de oito memes, desfila em duplas; o dono de um vota no outro', () => {
    const game = table(9)
    game.toVote()
    expect(game.state.memes).toHaveLength(2)
    expect(game.state.sceneCount).toBe(5)
    expect(game.state.voters).toBe(9)
    const [left, right] = [game.authorOf(0), game.authorOf(1)]
    game.react(left, 2, 1)
    game.react(right, 2, null)
    game.step()
    // Quem é dono de um só precisa votar no outro.
    expect([...game.state.acted].sort()).toEqual([left, right].sort())
    const third = game.state.roster.find((id) => id !== left && id !== right) as number
    game.react(third, 2, null)
    expect(game.step().acted).not.toContain(third)
    game.wait(30)
    const { results } = game.step()
    expect(results[0].votes).toEqual([0, 0, 2])
    expect(results[1].votes).toEqual([0, 1, 0])
  })

  it('conta certo as cenas', () => {
    expect([1, 6, 8, 9, 10, 15].map(sceneCountFor)).toEqual([1, 6, 8, 5, 5, 8])
  })

  it('a legenda da fábrica vale metade', () => {
    expect(pointsFor([1, 2, 3], false)).toBe(130)
    expect(pointsFor([1, 2, 3], true)).toBe(65)
    expect(pointsFor([4, 0, 0], false)).toBe(0)
  })
})

describe('coroa, placar e fim', () => {
  const meme = (pos: number, points: number, dead = 0, auto = false): FdmResult => ({ pos, img: 0, text: ['x'], author: pos + 1, auto, votes: [0, 0, dead], points })

  it('leva quem fez mais pontos; no empate, quem matou mais; igual em tudo, divide', () => {
    expect(crowned([meme(0, 40), meme(1, 60), meme(2, 20)])).toEqual([1])
    expect(crowned([meme(0, 60, 0), meme(1, 60, 2)])).toEqual([1])
    expect(crowned([meme(0, 60, 2), meme(1, 60, 2), meme(2, 10)])).toEqual([0, 1])
  })

  it('a fábrica nunca leva a coroa, e meme sem ponto também não', () => {
    expect(crowned([meme(0, 90, 3, true), meme(1, 20)])).toEqual([1])
    expect(crowned([meme(0, 0), meme(1, 0)])).toEqual([])
    expect(crowned([])).toEqual([])
  })

  it('a coroa soma o bônus e o meme vai para a galeria', () => {
    const game = table(3, { rounds: 2 })
    game.toVote()
    const star = game.authorOf(0)
    for (const id of game.state.roster) if (id !== star) game.react(id, 2)
    while (game.state.phase !== 'crown') {
      game.wait(30)
      game.step()
    }
    expect(game.state.scores[String(star)]).toBe(60 + CROWN_POINTS)
    expect(game.state.gained[String(star)]).toBe(60 + CROWN_POINTS)
    expect(game.state.parade.filter((entry) => entry.crown).map((entry) => entry.author)).toEqual([star])
    expect(game.state.gallery).toHaveLength(1)
    game.wait(CROWN_SECONDS)
    expect(game.step().phase).toBe('scores')
    game.wait(SCORES_SECONDS)
    expect(game.step()).toMatchObject({ phase: 'write', round: 2, inputKey: 'write-2', parade: [], gained: {} })
    // A legenda da rodada passada não vale nesta.
    expect(game.state.acted).toEqual([])
    expect(game.step().phase).toBe('write')
  })

  it('campeão único, empate no topo e ninguém pontuou', () => {
    expect(finalAwards({ scores: { 1: 50, 2: 20 }, roster: [1, 2] }).champions).toEqual([1])
    expect(finalAwards({ scores: { 1: 50, 2: 50 }, roster: [1, 2] }).champions).toEqual([1, 2])
    expect(finalAwards({ scores: { 1: 0, 2: 0 }, roster: [1, 2] }).champions).toEqual([])
  })

  it('comando desconhecido não mexe em nada', () => {
    const game = table(4)
    const before = game.state
    expect(game.step({ command: { id: 5, type: 'dance' } })).toBe(before)
  })
})

describe('partidas inteiras', () => {
  const modes = ['own', 'same']
  it.each([3, 8, 15])('chega ao fim com %i pessoas', (players) => {
    for (const mode of modes) {
      for (const seed of [1, 2, 3]) {
        const { state } = runSimulation(engine, { players, seed, options: { mode, rounds: 3 } })
        expect(state.round).toBe(3)
        expect(state.gallery.length).toBeLessThanOrEqual(GALLERY_SIZE)
        expect(state.gallery.every((meme) => !meme.auto && meme.points > 0)).toBe(true)
        expect(Object.values(state.scores).reduce((sum, value) => sum + value, 0)).toBeGreaterThan(0)
      }
    }
  })

  it('aguenta gente fora, gente lenta e host pulando', () => {
    for (const seed of [1, 2, 3, 4, 5, 6]) {
      runSimulation(engine, { players: 9, seed, offlineIds: [2, 9], actProbability: 0.12, skipProbability: 0.15, options: { rounds: 4 } })
      runSimulation(engine, { players: 3, seed, offlineIds: [1], actProbability: 0.05, options: { rounds: 2 } })
    }
  })

  it('toda fala que a TV pediria está gravada e é boa de falar', () => {
    for (const line of VOICE_LINES) expect(spokenLineProblems(line), line).toEqual([])
    expect(VOICE_LINES.length).toBeLessThanOrEqual(40)
    expect(new Set(VOICE_LINES).size).toBe(VOICE_LINES.length)
    const spoken = new Set<string>()
    for (const mode of modes) {
      for (let seed = 1; seed <= 25; seed += 1) {
        const { history } = runSimulation(engine, { players: 3 + (seed % 8), seed, actProbability: seed % 3 ? 1 : 0.1, options: { mode, rounds: 4 } })
        for (const state of history) {
          const line = speechFor(state)
          if (line === null) continue
          expect(VOICE_LINES).toContain(line)
          spoken.add(line)
        }
      }
    }
    expect(spoken.size).toBeGreaterThan(20)
  })
})

describe('ritmo', () => {
  /** Mesa plausível: escreve em 25 a 60 s e reage em 2 a 10 s. */
  function minutes(players: number, seed: number) {
    const { state, steps } = runSimulation(engine, { players, seed, stepMs: 500, actProbability: 0.075, options: { rounds: 3 } })
    expect(state.over).toBe(true)
    return (steps * 0.5) / 60
  }

  it('três rodadas cabem no que a tela de configuração promete', () => {
    const average = (players: number) => [1, 2, 3, 4].reduce((sum, seed) => sum + minutes(players, seed), 0) / 4
    const [six, ten, fifteen] = [6, 10, 15].map(average)
    console.info(`duração estimada: 6 = ${six.toFixed(1)} min, 10 = ${ten.toFixed(1)} min, 15 = ${fifteen.toFixed(1)} min`)
    expect(six).toBeLessThan(9)
    expect(ten).toBeLessThan(10)
    expect(fifteen).toBeLessThan(13)
  })
})

describe('vitrine', () => {
  it('segue o contrato', () => {
    expect(meta).toMatchObject({ slug: 'fabrica-de-memes', name: 'Fábrica de Memes', minPlayers: 3, maxPlayers: 15 })
    expect(meta.accent.main).toBe('#ff5fa8')
    expect(meta.howTo.length).toBeGreaterThanOrEqual(3)
    expect(meta.howTo.length).toBeLessThanOrEqual(5)
    for (const step of meta.howTo) expect(step.split(/\s+/).length, step).toBeLessThanOrEqual(14)
  })
})
