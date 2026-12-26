import type { CSSProperties } from 'react'
import { Box } from '@mui/material'
import { ChristmasAvatar, useRosterAvatars, type AvatarInfo } from '../../../natal/avatars'
import { nameOf } from '../../engine/helpers'
import type { HPlayer } from '../../engine/types'
import { FESTIVE_ROUND_FONT, VIRADA_COLORS, withAlpha } from '../../ui'
import { PaperPlane, PlasticChair } from './Decor'
import { FLIGHT_START_MS, flightGap, type State } from './engine'
import { useWidth } from './hooks'
import { meta } from './meta'
import { seatMap, type Seat } from './view'

const C = VIRADA_COLORS

type Props = {
  state: State
  players: HPlayer[]
  /** Votos que já pousaram: { eleitor: alvo }. */
  landed: Record<string, number>
  /** Soltar os aviõezinhos (revelação). */
  flying: boolean
  /** O resultado já saiu. */
  slammed: boolean
}

/** A plateia nas cadeiras de plástico. Fica no lugar a partida inteira. */
export default function Audience({ state, players, landed, flying, slammed }: Props) {
  const { ref, width } = useWidth(1840)
  const twoRows = state.roster.length > 8
  const height = twoRows ? 410 : 300
  const seats = seatMap(state.roster, width, height)
  const avatarOf = useRosterAvatars(players)
  const lookOf = (id: number) => avatarOf({ id, name: nameOf(players, id) })
  const online = new Set(players.filter((player) => player.online).map((player) => player.id))
  return (
    <Box ref={ref} sx={{ position: 'relative', height, flexShrink: 0 }}>
      {seats.map((seat) => (
        <SeatView
          key={seat.id}
          seat={seat}
          state={state}
          name={nameOf(players, seat.id)}
          look={lookOf(seat.id)}
          lookOf={lookOf}
          voters={Object.keys(landed).filter((voter) => landed[voter] === seat.id).map(Number)}
          slammed={slammed}
          small={twoRows}
          offline={!online.has(seat.id)}
        />
      ))}
      {flying && state.reveal && <Planes reveal={state.reveal} seats={seats} lookOf={lookOf} />}
    </Box>
  )
}

function SeatView({ seat, state, name, look, lookOf, voters, slammed, small, offline }: {
  seat: Seat
  state: State
  name: string
  look: AvatarInfo
  lookOf: (id: number) => AvatarInfo
  voters: number[]
  slammed: boolean
  small: boolean
  offline: boolean
}) {
  const size = small ? 88 : 122
  const box = small ? 215 : 226
  const voting = state.phase === 'vote'
  const voted = state.acted.includes(seat.id)
  const chosen = slammed && Boolean(state.reveal?.chosen.includes(seat.id))
  const benched = state.kind === 'duel' && state.duel.length > 0 && !state.duel.includes(seat.id)
  const gain = slammed ? (state.reveal?.gains[String(seat.id)] ?? 0) : 0
  const color = look.color
  const mini = small ? 34 : 42
  const overlap = Math.min(0, (box - 74 - voters.length * mini) / Math.max(1, voters.length - 1))
  return (
    <Box sx={{ position: 'absolute', left: seat.x - box / 2, top: seat.y - (small ? 100 : 145), width: box, height: small ? 200 : 290, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end' }}>
      {/* Quem votou nesta pessoa pousa em cima da cabeça dela. */}
      <Box sx={{ height: mini + 8, display: 'flex', alignItems: 'center', mb: small ? '2px' : '10px', zIndex: 3, ...(voters.length ? { pl: '3px', pr: 1.25, borderRadius: '999px', background: 'rgba(8,10,36,0.88)', boxShadow: '0 4px 12px rgba(0,0,0,0.4)' } : {}) }}>
        {voters.map((voter, index) => (
          <Box key={voter} className="qep-pop" sx={{ ml: index ? `${overlap}px` : 0, borderRadius: '50%', boxShadow: '0 0 0 3px rgba(8,10,36,0.9)' }}>
            <ChristmasAvatar avatar={lookOf(voter)} size={mini} title="" />
          </Box>
        ))}
        {voters.length > 0 && (
          <Box key={`n${voters.length}`} className="qep-pop" sx={{ ml: 1, fontFamily: FESTIVE_ROUND_FONT, fontWeight: 700, fontSize: small ? '2.1rem' : '2.7rem', lineHeight: 1, color: chosen ? C.gold : C.white, textShadow: '0 3px 6px rgba(0,0,0,0.6)' }}>
            {voters.length}
          </Box>
        )}
      </Box>
      <Box sx={{ position: 'relative', width: size * 1.3, height: size * 1.12, opacity: offline ? 0.45 : slammed && !chosen && !gain ? 0.6 : 1, transition: 'opacity 400ms ease' }}>
        <Box sx={{ position: 'absolute', left: -size * 0.1, bottom: small ? -14 : -20 }}><PlasticChair size={size * 1.5} /></Box>
        <Box className={chosen || gain ? 'qep-dance' : undefined} sx={{ position: 'absolute', left: size * 0.15, bottom: size * 0.12, borderRadius: '50%', boxShadow: chosen ? `0 0 0 6px ${C.gold}, 0 0 40px ${C.gold}` : `0 0 0 3px ${withAlpha(color, 0.9)}` }}>
          <ChristmasAvatar avatar={look} size={size} animated title="" />
        </Box>
        {voting && !offline && (
          <Box
            key={voted ? 'sim' : 'nao'}
            className={voted ? 'qep-pop' : 'qep-think'}
            sx={{ position: 'absolute', right: -14, top: -12, minWidth: 46, height: 46, px: 0.5, borderRadius: '999px', display: 'grid', placeItems: 'center', fontSize: '1.7rem', fontWeight: 900, background: voted ? C.green : withAlpha(C.white, 0.92), color: '#04160b', boxShadow: '0 4px 10px rgba(0,0,0,0.4)' }}
          >
            {voted ? '✓' : '🤔'}
          </Box>
        )}
        {gain > 0 && (
          <Box className="qep-pop" sx={{ position: 'absolute', right: -26, top: -8, px: 1.4, borderRadius: '999px', background: C.green, color: '#04160b', fontFamily: FESTIVE_ROUND_FONT, fontWeight: 700, fontSize: small ? '1.7rem' : '2.1rem' }}>
            +{gain}
          </Box>
        )}
      </Box>
      <Box sx={{ mt: small ? 0.4 : 1.4, zIndex: 2, maxWidth: '96%', px: 1.75, borderRadius: '999px', background: chosen ? C.gold : 'rgba(8,10,36,0.88)', color: chosen ? meta.accent.contrast : benched ? withAlpha(C.white, 0.6) : C.white, border: `2px solid ${withAlpha(color, 0.75)}`, fontWeight: 700, fontSize: small ? '1.6rem' : '1.9rem', lineHeight: 1.3, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
        {name}
      </Box>
    </Box>
  )
}

/** Os votos voando: um aviãozinho por eleitor, na cor dele. */
function Planes({ reveal, seats, lookOf }: { reveal: NonNullable<State['reveal']>; seats: Seat[]; lookOf: (id: number) => AvatarInfo }) {
  const at = new Map(seats.map((seat) => [seat.id, seat]))
  const gap = flightGap(reveal.order.length)
  return (
    <Box aria-hidden sx={{ position: 'absolute', inset: 0, zIndex: 6, pointerEvents: 'none' }}>
      {reveal.order.map((voter, index) => {
        const from = at.get(voter)
        const to = at.get(reveal.votes[String(voter)])
        if (!from || !to) return null
        const self = from.id === to.id
        const dx = to.x - from.x
        const peak = Math.min(from.y, to.y) - 190 - Math.abs(dx) * 0.08
        const turn = (x: number, y: number) => `${Math.round((Math.atan2(y, x) * 180) / Math.PI)}deg`
        const vars = {
          '--x0': `${from.x - 37}px`,
          '--y0': `${from.y - 20}px`,
          '--xm': `${from.x + dx / 2 - 37 + (self ? 60 : 0)}px`,
          '--ym': `${peak}px`,
          '--x1': `${to.x - 37}px`,
          '--y1': `${to.y - 90}px`,
          '--r0': turn(dx || 1, -260),
          '--rm': self ? '180deg' : dx < 0 ? '180deg' : '0deg',
          '--r1': self ? '340deg' : turn(dx, 260),
          animationDelay: `${FLIGHT_START_MS + index * gap}ms`,
        } as CSSProperties
        // Para a esquerda, o caminho curto do giro passa por -180.
        if (dx < 0) {
          const start = Math.atan2(-260, dx) * (180 / Math.PI) + 360
          Object.assign(vars, { '--r0': `${Math.round(start)}deg` })
        }
        return (
          <div key={voter} className="qep-plane" style={vars}>
            <PaperPlane color={lookOf(voter).color} />
          </div>
        )
      })}
    </Box>
  )
}
