import { useEffect, useRef, useState } from 'react'
import { hushMusic, playMeme, playSfx } from '../../halloween/audio'
import { launchFireworks } from '../../virada/fireworks'
import { palavraChaveTick } from '../../lib/api'
import type { Room } from '../../lib/types'
import { haptic, useNow } from '../utils'
import { OWNER_TONE } from './look'
import type { Table } from './types'
import { handedWin, momentOf, nailedClue, nextDue, teamOf, type Moment } from './view'

/**
 * Hora do servidor, em segundos. A diferença entre os relógios é medida uma
 * vez por resposta: o celular com a hora torta conta igual à TV.
 */
export function useServerNow(nowTs: number | null, intervalMs = 250): number {
  const now = useNow(intervalMs) / 1000
  const [seen, setSeen] = useState({ nowTs, skew: nowTs === null ? 0 : nowTs - now })
  if (seen.nowTs !== nowTs) {
    setSeen({ nowTs, skew: nowTs === null ? 0 : nowTs - now })
  }
  return now + seen.skew
}

/**
 * Cutuca o servidor quando um prazo vence (tempo do turno ou a confirmação
 * sem resposta). A TV vai primeiro; os celulares só se ela não estiver lá.
 */
export function useTableTick(table: Table, code: string, isTv: boolean, setRoom: (room: Room) => void) {
  const due = nextDue(table)
  const { nowTs } = table
  const lastTry = useRef(0)

  useEffect(() => {
    if (due === null || nowTs === null) return
    const skew = nowTs - Date.now() / 1000
    let alive = true
    const delay = isTv ? 0.15 : 1.5 + Math.random() * 1.5
    const timer = window.setInterval(() => {
      const now = Date.now()
      if (now / 1000 + skew < due + delay || now - lastTry.current < 2000) return
      lastTry.current = now
      palavraChaveTick(code)
        .then((room) => {
          if (alive) setRoom(room)
        })
        .catch(() => undefined)
    }, 300)
    return () => {
      alive = false
      window.clearInterval(timer)
    }
  }, [due, nowTs, code, isTv, setRoom])
}

const MOMENT_MS: Partial<Record<Moment['kind'], number>> = { dead: 6500, clue: 2600, undo: 3200, master: 3200 }

/**
 * O momento que a TV grita agora (carta virada, tempo, correção), por alguns
 * segundos. Abrir a TV no meio da partida não repete o que já passou.
 */
export function useMoment(table: Table): Moment | null {
  const last = table.log[table.log.length - 1]
  const id = last?.id ?? 0
  const now = useNow(250)
  const [seen, setSeen] = useState({ id, at: 0 })
  if (seen.id !== id) {
    setSeen({ id, at: now })
  }
  const at = seen.id !== id ? now : seen.at
  const moment = at ? momentOf(table, last) : null
  return moment && now - at < (MOMENT_MS[moment.kind] ?? 3000) ? moment : null
}

/** Som e fogos da TV, uma vez por momento. */
export function useTableSounds(table: Table) {
  const last = table.log[table.log.length - 1]
  const key = `${table.phase}|${last?.id ?? 0}|${table.ask ? `${table.ask.playerId}:${table.ask.index}` : ''}`
  const previous = useRef<string | null>(null)
  const latest = useRef(table)

  useEffect(() => {
    latest.current = table
  })

  useEffect(() => {
    const before = previous.current?.split('|')
    previous.current = key
    if (!before) return
    const [phase, id, ask] = key.split('|')
    const now = latest.current
    const moment = id !== before[1] ? momentOf(now, now.log[now.log.length - 1]) : null
    if (moment) {
      // Os fogos sobem de onde a carta está (o quadro ocupa o meio da TV).
      const at = moment.index === null ? {} : { x: 0.22 + (moment.index % 5) * 0.14, y: 0.3 + Math.floor(moment.index / 5) * 0.13 }
      const tone = OWNER_TONE[moment.team]
      if (moment.kind === 'clue') playSfx('horn', { volume: 0.5 })
      else if (moment.kind === 'hit') {
        playSfx('whoosh', { volume: 0.4 })
        playSfx('chime', { delay: 0.25 })
        if (nailedClue(now)) hushMusic(playMeme(moment.id % 2 ? 'mentalista' : 'lista', { delay: 0.5 }))
        launchFireworks({ size: 'small', count: 2, colors: [tone.main, tone.light, '#fffaf0'], ...at })
      } else if (moment.kind === 'rival') {
        playSfx('whoosh', { volume: 0.4 })
        playSfx('boing', { delay: 0.25 })
        playSfx('fail', { volume: 0.5, delay: 0.55 })
      } else if (moment.kind === 'neutral') {
        playSfx('whoosh', { volume: 0.4 })
        playSfx('pop', { volume: 0.6, delay: 0.25 })
      } else if (moment.kind === 'dead') {
        playSfx('gong', { volume: 0.9, delay: 0.2 })
        const song = playMeme('fudeu', { delay: 0.7 })
        if (song > 0) hushMusic(song + 0.7)
        else playSfx('fail', { volume: 0.7, delay: 1.2 })
      } else if (moment.kind === 'timeout') playSfx('buzzer', { volume: 0.6 })
      else if (moment.kind === 'undo') playSfx('ding', { volume: 0.6 })
      else playSfx('pop', { volume: 0.6 })
    } else if (ask && ask !== before[2]) playSfx('drumroll', { volume: 0.4 })

    if (phase === 'clue' && before[0] === 'setup') playSfx('horn', { volume: 0.6 })
    if (phase === 'ended' && before[0] !== 'ended' && now.winner) {
      const tone = OWNER_TONE[now.winner]
      // Depois da palavra morta, a festa espera a tela dramática passar.
      const handed = handedWin(now)
      const wait = now.lossReason === 'assassino' ? 6500 : handed ? 2200 : 1200
      const timer = window.setTimeout(() => {
        const song = handed ? playMeme('loveme') : 0
        if (song > 0) hushMusic(song)
        else playSfx('win')
        playSfx('cheer', { delay: 0.6, volume: song > 0 ? 0.4 : 1 })
        if (song === 0 && now.winner && now.wins[now.winner] > 1) hushMusic(playMeme('denovo', { delay: 2.2 }))
        launchFireworks({ size: 'finale', colors: [tone.main, tone.light, '#fffaf0', '#ff4f9a'] })
      }, wait)
      return () => window.clearTimeout(timer)
    }
  }, [key])
}

/** Vibração do celular: sua vez, carta virada, alguém pedindo confirmação. */
export function usePhoneBuzz(table: Table, myId: number | null) {
  const last = table.log[table.log.length - 1]
  const mine = teamOf(table, myId)
  const act =
    (table.phase === 'clue' && table.masters[table.turnTeam] === myId) ||
    (table.phase === 'guess' && table.turnTeam === mine && table.masters[table.turnTeam] !== myId)
  const asked = Boolean(table.ask && table.turnTeam === mine && table.ask.playerId !== myId)
  const key = JSON.stringify({ id: last?.id ?? 0, owner: last?.owner ?? null, act, asked, phase: table.phase })
  const previous = useRef<string | null>(null)

  useEffect(() => {
    const before = previous.current ? (JSON.parse(previous.current) as Record<string, unknown>) : null
    previous.current = key
    if (!before) return
    const now = JSON.parse(key) as Record<string, unknown>
    if (now.phase === 'ended' && before.phase !== 'ended') haptic([60, 60, 220])
    else if (now.act && !before.act) haptic([40, 40, 90])
    else if (now.asked && !before.asked) haptic([30, 30, 30])
    else if (now.id !== before.id && now.owner) haptic(40)
  }, [key])
}
