import { Box, Typography } from '@mui/material'
import { ChristmasAvatar, useAvatar } from '../../natal/avatars'
import { useServerNow } from './hooks'
import { GOLD, OWNER_TONE, PINK, TITLE_FONT } from './look'
import type { Owner, Seat, Table } from './types'

/**
 * Pecinhas do Palavra-Chave: o símbolo de cada dono (cor nunca vem sozinha),
 * a pessoa com avatar e o relógio do turno.
 */

/** Onda = Azul, estrela = Dourado, traço = de ninguém, caveira = palavra morta. */
export function OwnerSymbol({ owner, size = '1em', color }: { owner: Owner; size?: number | string; color?: string }) {
  const fill = color ?? OWNER_TONE[owner].ink
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden style={{ display: 'block', flexShrink: 0 }}>
      {owner === 'azul' && (
        <g fill="none" stroke={fill} strokeWidth="3.2" strokeLinecap="round">
          <path d="M2 8.5c3.3-4 6.7-4 10 0s6.7 4 10 0" />
          <path d="M2 16.5c3.3-4 6.7-4 10 0s6.7 4 10 0" />
        </g>
      )}
      {owner === 'vermelho' && (
        <path fill={fill} d="M12 1.5l3.2 6.8 7.3 1-5.3 5.2 1.3 7.4L12 18.3l-6.5 3.6 1.3-7.4L1.5 9.3l7.3-1z" />
      )}
      {owner === 'neutro' && <rect x="4" y="10" width="16" height="4.5" rx="2.2" fill={fill} />}
      {owner === 'assassino' && (
        <>
          <path
            fill={fill}
            d="M12 1.5C6.5 1.5 2.5 5.3 2.5 10.3c0 3 1.5 5.3 3.8 6.7v3.2c0 1.2.9 2.1 2.1 2.1h7.2c1.2 0 2.1-.9 2.1-2.1V17c2.3-1.4 3.8-3.7 3.8-6.7 0-5-4-8.8-9.5-8.8z"
          />
          <circle cx="8.3" cy="10.8" r="2.5" fill="#0d0717" />
          <circle cx="15.7" cy="10.8" r="2.5" fill="#0d0717" />
          <path d="M12 13.6l-1.3 2.5h2.6zM9.5 19v3M12 19v3M14.5 19v3" stroke="#0d0717" strokeWidth="1.2" fill="#0d0717" />
        </>
      )}
    </svg>
  )
}

export function Face({ seat, size = 36, ring }: { seat: Pick<Seat, 'id' | 'name'>; size?: number | string; ring?: string }) {
  const avatar = useAvatar(seat)
  return (
    <Box
      component="span"
      sx={{
        display: 'inline-flex',
        flexShrink: 0,
        borderRadius: '50%',
        lineHeight: 0,
        boxShadow: ring ? `0 0 0 3px ${ring}` : 'none',
      }}
    >
      <ChristmasAvatar avatar={avatar} size={size} title={seat.name} />
    </Box>
  )
}

/** Avatar + nome; o mestre leva a coroa. */
export function PersonChip({
  seat,
  crown = false,
  me = false,
  size = 30,
  font = '1rem',
  note,
}: {
  seat: Seat
  crown?: boolean
  me?: boolean
  size?: number | string
  font?: string
  note?: string
}) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0, opacity: seat.online ? 1 : 0.55 }}>
      <Face seat={seat} size={size} ring={crown ? GOLD : undefined} />
      <Box sx={{ minWidth: 0 }}>
        <Typography noWrap sx={{ fontWeight: 700, fontSize: font, lineHeight: 1.15, color: 'var(--text-primary)' }}>
          {crown && '👑 '}
          {seat.name}
          {me && ' (você)'}
        </Typography>
        {(note || !seat.online) && (
          <Typography noWrap sx={{ fontSize: `calc(${font} * 0.78)`, lineHeight: 1.1, color: 'var(--text-secondary)', fontWeight: 600 }}>
            {note ?? 'sem sinal'}
          </Typography>
        )}
      </Box>
    </Box>
  )
}

/** Contagem do turno; some quando a mesa joga sem tempo. */
export function TurnClock({ table, size = '1.6rem' }: { table: Table; size?: string }) {
  const now = useServerNow(table.nowTs)
  if (table.deadlineTs === null || (table.phase !== 'clue' && table.phase !== 'guess')) return null
  const total = table.options.seconds || 60
  const left = Math.max(0, table.deadlineTs - now)
  const urgent = left <= 10
  return (
    <Box
      role="timer"
      aria-label={`${Math.ceil(left)} segundos`}
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: size,
        width: '2.7em',
        height: '2.7em',
        flexShrink: 0,
        borderRadius: '50%',
        background: `conic-gradient(${urgent ? PINK : GOLD} ${Math.min(1, left / total) * 360}deg, rgba(255,255,255,0.14) 0)`,
        animation: urgent && left > 0 ? 'tickUrgent 1s ease-in-out infinite' : undefined,
      }}
    >
      <Box
        sx={{
          width: '2.15em',
          height: '2.15em',
          borderRadius: '50%',
          display: 'grid',
          placeItems: 'center',
          background: '#120c38',
          fontFamily: TITLE_FONT,
          fontWeight: 700,
          lineHeight: 1,
          color: urgent ? '#ff8dbd' : '#fffaf0',
        }}
      >
        {Math.ceil(left)}
      </Box>
    </Box>
  )
}

/** Segundos que faltam para um instante do servidor. */
export function SecondsTo({ table, at }: { table: Table; at: number }) {
  const now = useServerNow(table.nowTs)
  return <>{Math.max(0, Math.ceil(at - now))}</>
}
