import { describe, expect, it } from 'vitest'
import { normalizeText } from '../../engine/helpers'
import { PLACES } from './content'
import { GUESS_MAX, bestPlaces, cleanGuess, guessHits, matchCost, placesMatching } from './rules'

const id = (name: string) => {
  const found = PLACES.findIndex((place) => place.name === name)
  if (found < 0) throw new Error(`lugar não existe: ${name}`)
  return found
}

describe('conteúdo', () => {
  it('90 a 110 lugares, nomes únicos, 8+ papéis e apelidos', () => {
    expect(PLACES.length).toBeGreaterThanOrEqual(90)
    expect(PLACES.length).toBeLessThanOrEqual(110)
    expect(new Set(PLACES.map((place) => normalizeText(place.name))).size).toBe(PLACES.length)
    for (const place of PLACES) {
      expect(place.name.length, place.name).toBeLessThanOrEqual(32)
      expect(place.icon.length, place.name).toBeGreaterThan(0)
      expect(place.roles.length, `${place.name}: papéis`).toBeGreaterThanOrEqual(8)
      expect(new Set(place.roles).size, `${place.name}: papel repetido`).toBe(place.roles.length)
      expect(place.aliases.length, `${place.name}: apelidos`).toBeGreaterThanOrEqual(2)
      for (const role of place.roles) expect(role.length, role).toBeLessThanOrEqual(34)
    }
  })

  it('nada de Halloween nem de Natal nos lugares e papéis', () => {
    const spooky = /assombrad|terror|fantasma|abóbora|bruxa|caveira|zumbi|vampir|múmia|susto|natal|noel|\bneve\b|\brena\b|panetone|presépio|duende|👻|🎃|🦇|🕷|💀|🪦|🎄|🎅|🎁|⛄|❄|🦌/i
    for (const place of PLACES) {
      for (const text of [place.name, place.icon, ...place.aliases, ...place.roles]) expect(text, place.name).not.toMatch(spooky)
    }
  })

  it('nome e apelidos de cada lugar acertam aquele lugar e nenhum outro', () => {
    PLACES.forEach((place, placeId) => {
      for (const text of [place.name, ...place.aliases]) {
        expect(bestPlaces(text), `"${text}" (${place.name})`).toEqual([placeId])
        expect(guessHits(text, placeId), `"${text}" (${place.name})`).toBe(true)
      }
    })
  }, 30_000)
})

describe('custo do casamento', () => {
  it('igual < letra errada < só um pedaço; null quando não bate', () => {
    expect(matchCost('o Churrasco', 'Churrasco')).toBe(0)
    expect(matchCost('churasco', 'Churrasco')).toBe(1)
    expect(matchCost('acho que é o churrasco', 'Churrasco')).toBe(2.5)
    expect(matchCost('acho que é o churasco', 'Churrasco')).toBeGreaterThan(matchCost('churrasc', 'Churrasco')!)
    expect(matchCost('banana', 'Churrasco')).toBeNull()
    expect(matchCost('', 'Churrasco')).toBeNull()
  })

  it('palavras parecidas de lugares diferentes ficam com o lugar mais parecido', () => {
    const only = (guess: string, name: string) => expect(bestPlaces(guess).map((placeId) => PLACES[placeId].name), guess).toEqual([name])
    only('praia', 'Farofada na Praia')
    only('praia grande', 'Praia Grande com 14 no Apê')
    only('feira', 'Feira de Domingo')
    only('ceia', 'Ceia com o Tio do Pavê')
    only('show da virada', 'Show da Virada na TV')
    only('mega da virada', 'Fila da Mega da Virada')
    only('reunião', 'Reunião que Era um E-mail')
    only('reunião de condomínio', 'Reunião de Condomínio')
    only('fila do banco', 'Caixa em Dia de Saque')
    only('fila do banheiro', 'Fila do Banheiro Químico')
    only('fila do mercado', 'Supermercado Dia 31')
    // "praça" está a 1 letra de "praia": bate, mas "praia" certinho custa menos.
    expect(matchCost('praça', 'praia')).toBe(1)
    expect(placesMatching('piscina na praia').length).toBeGreaterThan(1)
  })
})

describe('chute digitado', () => {
  const churrasco = id('Churrasco Só de Linguiça')

  it('aceita acento, maiúscula, artigo e erro de digitação', () => {
    for (const guess of ['churrasco', 'o churrasco', 'churasco', 'CHURRASCO', 'Churrasco!', '  no   churrasco ', 'xurrasco', 'acho que é o churrasco', 'churrasco do tio']) {
      expect(guessHits(guess, churrasco), guess).toBe(true)
    }
  })

  it('apelidos e nomes compostos', () => {
    const cases: [string, string][] = [
      ['cruzeiro do neymar', 'Cruzeiro do Neymar'],
      ['cruzeiro', 'Cruzeiro do Neymar'],
      ['banheiro quimico', 'Fila do Banheiro Químico'],
      ['casa da vo', 'Ceia com o Tio do Pavê'],
      ['tio do pave', 'Ceia com o Tio do Pavê'],
      ['big brother', 'Casa do BBB'],
      ['bbb', 'Casa do BBB'],
      ['reveillon', 'Réveillon em Copacabana'],
      ['onibus', 'Rodoviária do Tietê Dia 30'],
      ['tiete', 'Rodoviária do Tietê Dia 30'],
      ['uber', 'Uber a 300 Reais'],
      ['uber a trezentos reais', 'Uber a 300 Reais'],
      ['piscina de plastico', 'Piscina de Plástico na Laje'],
      ['confraternizacao', 'Festa da Firma'],
      ['7 a 1', 'Vestiário do Sete a Um'],
      ['sete a um', 'Vestiário do Sete a Um'],
      ['et de varginha', 'Disco Voador em Varginha'],
      ['1,99', 'Loja de 1,99'],
      ['loja de 1.99', 'Loja de 1,99'],
      ['grupo da familia', 'Grupo da Família no Zap'],
    ]
    for (const [guess, name] of cases) expect(guessHits(guess, id(name)), guess).toBe(true)
  })

  it('palavras do dia a dia que o espião digitaria', () => {
    const cases: [string, string][] = [
      ['navio', 'Cruzeiro do Neymar'],
      ['banheiro', 'Fila do Banheiro Químico'],
      ['shopping', 'Shopping na Black Friday'],
      ['mercado', 'Supermercado Dia 31'],
      ['trem', 'Metrô às Seis da Tarde'],
      ['avião', 'Aeroporto no Feriado'],
      ['hospital', 'Pronto-Socorro Dia Primeiro'],
      ['sogra', 'Almoço na Casa da Sogra'],
      ['academia', 'Academia Dia 2 de Janeiro'],
      ['banco', 'Caixa em Dia de Saque'],
      ['caixa', 'Caixa em Dia de Saque'],
      ['bar', 'Boteco da Esquina'],
      ['zap', 'Grupo da Família no Zap'],
      ['novela', 'Gravação da Novela'],
      ['estádio', 'Final no Maracanã'],
      ['futebol', 'Final no Maracanã'],
      ['carnaval', 'Bloco de Carnaval'],
      ['casamento', 'Casamento com Open Bar'],
      ['trânsito', 'Engarrafamento na Serra'],
      ['cabeleireiro', 'Salão de Beleza Dia 31'],
      ['cozinha', 'Cozinha do MasterChef'],
      ['elevador', 'Elevador Parado'],
      ['piscina', 'Piscina de Plástico na Laje'],
      ['capivara', 'Lagoa das Capivaras'],
    ]
    for (const [guess, name] of cases) {
      expect(bestPlaces(guess).map((placeId) => PLACES[placeId].name), guess).toEqual([name])
    }
  })

  it('letra errada no nome inteiro vale mais que acertar só um pedaço', () => {
    const cases: [string, string][] = [
      ['mega da virda', 'Fila da Mega da Virada'],
      ['show da virda', 'Show da Virada na TV'],
      ['festa da frima', 'Festa da Firma'],
      ['festa juina', 'Festa Junina da Escola'],
      ['salao', 'Salão de Beleza Dia 31'],
      ['shoping', 'Shopping na Black Friday'],
      ['rodoviaria do tiet', 'Rodoviária do Tietê Dia 30'],
    ]
    for (const [guess, name] of cases) {
      expect(bestPlaces(guess).map((placeId) => PLACES[placeId].name), guess).toEqual([name])
    }
  })

  it('uma letra a menos num nome composto nunca acerta OUTRO lugar', () => {
    const wrong: string[] = []
    PLACES.forEach((place, placeId) => {
      for (const text of [place.name, ...place.aliases]) {
        const base = normalizeText(text)
        if (!base.includes(' ')) continue
        for (let i = 0; i < base.length; i += 1) {
          if (base[i] === ' ') continue
          const typo = base.slice(0, i) + base.slice(i + 1)
          const best = bestPlaces(typo)
          if (best.length === 1 && best[0] !== placeId) wrong.push(`"${typo}" (${text}) → ${PLACES[best[0]].name}`)
        }
      }
    })
    expect(wrong).toEqual([])
  }, 60_000)

  it('erra o que não é o lugar', () => {
    expect(guessHits('hospital', churrasco)).toBe(false)
    expect(guessHits('churrasco', id('Boteco da Esquina'))).toBe(false)
    expect(guessHits('banana', churrasco)).toBe(false)
    expect(guessHits('a', churrasco)).toBe(false)
  })

  it('chutar vários lugares de uma vez não vale; "fila" e "virada" são de todo mundo', () => {
    expect(guessHits('churrasco shopping praia', churrasco)).toBe(false)
    expect(guessHits('churrasco ou academia', churrasco)).toBe(false)
    for (const vague of ['fila', 'virada', 'ano novo', 'festa']) expect(bestPlaces(vague).length, vague).not.toBe(1)
  })

  it('cleanGuess: vazio vira null, gigante é cortado', () => {
    expect(cleanGuess('')).toBeNull()
    expect(cleanGuess('   ')).toBeNull()
    expect(cleanGuess('o de da')).toBeNull()
    expect(cleanGuess(42)).toBeNull()
    expect(cleanGuess(null)).toBeNull()
    expect(cleanGuess('  churrasco  ')).toBe('churrasco')
    const huge = cleanGuess('x'.repeat(5000))
    expect(huge?.length).toBe(GUESS_MAX)
  })
})
