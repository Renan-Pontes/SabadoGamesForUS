import { readFileSync } from 'node:fs'
import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { seededRng } from '../../halloween/engine/helpers'
import { toHPlayers, toViewPlayers } from '../../halloween/framework/roomState'
import type { SyncPlayer } from '../../halloween/net/sync'
import { AVATARS, assignAvatars, avatarFor } from './avatars'
import ChristmasAvatar from './ChristmasAvatar'
import { buildRoomAvatars, resolveAvatar } from './roomAvatars'
import { DEFAULT_LOOK, isSpecial, lookLabel, parseLook, PIECES, randomLook, sameLook, SPECIALS, type AvatarLook, type PersonLook } from './look'

const draw = (look: AvatarLook, props = {}) => renderToString(createElement(ChristmasAvatar, { avatar: { ...AVATARS[3], look, label: lookLabel(look) }, ...props }))

describe('parseLook', () => {
  it('sem avatar (ou lixo) é null: fica o mascote', () => {
    for (const raw of [undefined, null, {}, [], 'afro', 7, { special: 'outro' }, { special: 3 }, { cor: 'x' }, { skin: 'constructor' }]) {
      expect(parseLook(raw)).toBeNull()
    }
  })

  it('devolve igual o que é válido e conserta o que não conhece', () => {
    const look: PersonLook = { ...DEFAULT_LOOK, beard: 'full', acc: 'y2027' }
    expect(parseLook(look)).toEqual(look)
    expect(parseLook({ special: 'zenite', skin: 's1' })).toEqual({ special: 'zenite' })
    expect(parseLook({ skin: 's8', hair: 'corte-de-2030', acc: 'toString', beard: '', extra: 1 })).toEqual({ ...DEFAULT_LOOK, skin: 's8' })
  })

  it('compara sem ligar para a ordem nem para chave vazia', () => {
    expect(sameLook({ ...DEFAULT_LOOK, acc: undefined }, parseLook(DEFAULT_LOOK))).toBe(true)
    expect(sameLook(DEFAULT_LOOK, { ...DEFAULT_LOOK, acc: 'cap' })).toBe(false)
    expect(sameLook(null, null)).toBe(true)
    expect(sameLook({ special: 'zenite' }, DEFAULT_LOOK)).toBe(false)
  })
})

describe('randomLook', () => {
  it('sempre sorteia um avatar válido, e variado', () => {
    const rng = seededRng(31)
    const seen = new Map<string, Set<string>>()
    for (let i = 0; i < 1500; i += 1) {
      const look = randomLook(rng)
      expect(parseLook(look)).toEqual(look)
      expect(isSpecial(look)).toBe(false)
      for (const [key, value] of Object.entries(look)) seen.set(key, (seen.get(key) ?? new Set()).add(value))
    }
    for (const [key, ids] of Object.entries(PIECES)) expect(seen.get(key)?.size, key).toBe(ids.length)
    expect(parseLook(randomLook(() => 0.999999999))).not.toBeNull()
    expect(parseLook(randomLook(() => 0))).not.toBeNull()
  })
})

describe('catálogo', () => {
  it('é o mesmo do backend (api/avatar.py)', () => {
    const python = readFileSync(new URL('../../../../backend/api/avatar.py', import.meta.url), 'utf8')
    const block = python.slice(python.indexOf('PIECES = {'), python.indexOf('OPTIONAL_PIECES'))
    for (const [key, ids] of Object.entries(PIECES)) {
      const tuple = block.match(new RegExp(`"${key}": \\(([^)]*)\\)`))?.[1] ?? ''
      expect([...tuple.matchAll(/"([^"]+)"/g)].map((match) => match[1]), key).toEqual(ids)
    }
    const specials = python.match(/^SPECIALS = \(([^)]*)\)/m)?.[1] ?? ''
    expect([...specials.matchAll(/"([^"]+)"/g)].map((match) => match[1])).toEqual(Object.keys(SPECIALS))
  })
})

describe('desenho', () => {
  it('toda peça desenha sem erro, com e sem as outras', () => {
    for (const [key, ids] of Object.entries(PIECES)) {
      const drawn = new Set<string>()
      for (const id of ids) {
        const look = { ...DEFAULT_LOOK, dye: 'pink', [key]: id } as PersonLook
        const html = draw(look, { animated: true })
        expect(html).toContain('data-avatar="look"')
        expect(html).toContain(lookLabel(look))
        expect(html).not.toMatch(/NaN|undefined/)
        drawn.add(html.replace(/xa-[^" )]*/g, '').replace(/aria-label="[^"]*"/, ''))
      }
      expect(drawn.size, `peças iguais em ${key}`).toBe(ids.length)
    }
    for (const hair of PIECES.hair) for (const acc of PIECES.acc) expect(draw({ ...DEFAULT_LOOK, hair, acc })).not.toMatch(/NaN|undefined/)
    expect(draw({ special: 'zenite' })).toContain('Zênite')
  })

  it('ids internos não se repetem entre avatares na mesma tela', () => {
    const looks: AvatarLook[] = [{ special: 'zenite' }, { special: 'zenite' }, { ...DEFAULT_LOOK, acc: 'cap' }, { ...DEFAULT_LOOK, acc: 'cap' }]
    const html = renderToString(createElement('div', null, looks.map((look, i) => createElement(ChristmasAvatar, { key: i, avatar: { ...AVATARS[i], look } }))))
    const ids = [...html.matchAll(/ id="([^"]+)"/g)].map((match) => match[1])
    expect(new Set(ids).size).toBe(ids.length)
    for (const [, used] of html.matchAll(/url\(#([^)]+)\)/g)) expect(ids).toContain(used)
  })
})

describe('mesa', () => {
  const look: PersonLook = { ...DEFAULT_LOOK, hair: 'afro' }
  const seats = Array.from({ length: 15 }, (_, i) => ({ id: 1 + i * 15, name: `P${i}`, ...(i % 2 ? { avatar: look } : {}) }))

  it('montar avatar não muda a cor de ninguém, e as 15 seguem únicas', () => {
    const plain = assignAvatars(seats.map(({ id }) => ({ id })))
    const dressed = assignAvatars(seats)
    expect(new Set([...dressed.values()].map((info) => info.color)).size).toBe(15)
    for (const seat of seats) {
      expect(dressed.get(seat.id)?.color).toBe(plain.get(seat.id)?.color)
      expect(dressed.get(seat.id)?.look).toEqual(seat.avatar)
    }
    expect(dressed.get(1)).toBe(plain.get(1))
  })

  it('sync (`avatar`), GET da sala (`user.profile.avatar`) e crachá só com nome dão o mesmo', () => {
    const fromSync = assignAvatars([{ id: 4, avatar: look }]).get(4)
    expect(assignAvatars([{ id: 4, user: { profile: { avatar: look } } }]).get(4)).toEqual(fromSync)
    expect(avatarFor({ id: 4, avatar: look })).toEqual(fromSync)
    expect(resolveAvatar(buildRoomAvatars([{ id: 4, name: 'Bia', avatar: look }]), { name: 'bia' })).toEqual(fromSync)
  })

  it('as telas recebem o avatar; o motor do jogo não', () => {
    const base = { is_host: false, ready: true, online: true, joined_at: '', state: null }
    const players: SyncPlayer[] = [{ ...base, id: 1, name: 'A', avatar: look }, { ...base, id: 2, name: 'B' }]
    expect(toViewPlayers(players).map((player) => player.avatar)).toEqual([look, undefined])
    expect(toHPlayers(players).some((player) => 'avatar' in player)).toBe(false)
  })
})
