import { createElement, type ReactNode } from 'react'
import { renderToString } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import type { Room } from '../../lib/types'
import { RoomAvatarsProvider } from '../../natal/avatars'
import { PhoneView, TvView } from '.'
import type { PhoneActions } from './actions'
import { KEY, board, makeRoom, rooms } from './fixtures'
import type { Owner } from './types'
import { readTable } from './view'

/** Fumaça: cada momento da partida desenha na TV e no celular de cada papel. */

const actions: PhoneActions = { setup: vi.fn(), clue: vi.fn(), point: vi.fn(), confirm: vi.fn(), pass: vi.fn(), host: vi.fn() }

/** O React separa textos vizinhos com comentários; aqui eles atrapalham a busca. */
const html = (node: ReactNode) => renderToString(node).replaceAll('<!-- -->', '')

const tv = (room: Room) =>
  html(createElement(RoomAvatarsProvider, { players: room.players ?? [], children: createElement(TvView, { table: readTable(room), code: 'PRAIA' }) }))

const phone = (room: Room, myId: number, key: Owner[] | null = null, isBoss = false) =>
  html(
    createElement(RoomAvatarsProvider, {
      players: room.players ?? [],
      children: createElement(PhoneView, { table: readTable(room), code: 'PRAIA', myId, myKey: key, isBoss, busy: false, error: '', actions, onBack: vi.fn() }),
    }),
  )

/** Cartas pintadas de palavra morta (o aria-label da carta diz de quem ela é). */
const showsDead = (page: string) => /LUA[^"]*palavra morta/i.test(page)

describe('Palavra-Chave: telas', () => {
  it.each(Object.entries(rooms))('desenha TV e celulares: %s', (_label, make) => {
    const room = make()
    expect(tv(room).length).toBeGreaterThan(500)
    for (const id of [1, 2, 3, 4, 99]) {
      expect(phone(room, id, id <= 2 ? (KEY as Owner[]) : null, id === 1)).toContain('Palavra-Chave')
    }
  })

  it('sala vazia desenha a arrumação', () => {
    const room = { code: 'X', players: [], state: {} } as unknown as Room
    expect(tv(room)).toContain('Time Azul')
    expect(phone(room, 1)).toContain('Palavra-Chave')
  })

  it('durante a partida só o mestre vê de quem é a palavra morta', () => {
    const room = rooms['mestre pensando']()
    expect(showsDead(phone(room, 1, KEY as Owner[]))).toBe(true)
    expect(showsDead(phone(room, 3))).toBe(false)
    expect(showsDead(tv(room))).toBe(false)
  })

  it('agente na vez tem botões; o rival não', () => {
    const room = makeRoom({ phase: 'guess', board: board(), clue: { word: 'VERÃO', count: 2, team: 'azul', player_id: 1 }, guesses_left: 3, pointers: { 3: 4 } })
    expect(phone(room, 3)).toContain('É essa: LEÃO!')
    expect(phone(room, 3)).toContain('Parar por aqui')
    expect(phone(room, 4)).toContain('Bico calado')
    expect(phone(room, 4)).not.toContain('Parar por aqui')
  })

  it('quem pediu pode desistir; o colega pode concordar', () => {
    const room = rooms['time apontando']()
    expect(phone(room, 3)).toContain('Espera, mudei de ideia')
    expect(phone(room, 5)).toContain('Concordo, vira!')
  })

  it('antes do gabarito o host desfaz; a revanche espera', () => {
    const room = rooms['palavra morta, antes do gabarito']()
    expect(phone(room, 1, null, true)).toContain('Foi sem querer? Desvirar LUA')
    expect(phone(room, 3)).not.toContain('Foi sem querer')
  })

  it('só o host vê começar, ferramentas e revanche', () => {
    expect(phone(rooms['arrumação'](), 1, null, true)).toContain('Começar')
    expect(phone(rooms['arrumação'](), 3)).toContain('O host aperta')
    expect(phone(rooms['fim com gabarito'](), 1, null, true)).toContain('Revanche')
    expect(phone(rooms['fim com gabarito'](), 3)).not.toContain('Revanche com')
  })
})
