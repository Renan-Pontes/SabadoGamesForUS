import type { ReactNode } from 'react'
import { Box, Button, Switch, Typography } from '@mui/material'
import type { PhoneActions } from './actions'
import { GOLD, OWNER_TONE, PACKS, PINK, TEAM_NAME, TIMERS, TITLE_FONT, timerLabel } from './look'
import { bigButton, softButton } from './phoneStyles'
import { OwnerSymbol, PersonChip } from './pieces'
import type { Table } from './types'
import { TEAMS, membersOf, otherTeam, teamOf } from './view'

/**
 * Arrumação da mesa no celular: os times já vêm sorteados. Quem quiser troca
 * de lado ou vira mestre; o host escolhe palavras e tempo e começa.
 */
export default function PhoneSetup({
  table,
  myId,
  isBoss,
  busy,
  actions,
}: {
  table: Table
  myId: number | null
  isBoss: boolean
  busy: boolean
  actions: PhoneActions
}) {
  const mine = teamOf(table, myId)
  const master = mine !== null && table.masters[mine] === myId
  const other = mine ? otherTeam(mine) : null
  const short = TEAMS.find((team) => table.teams[team].length < 2)

  return (
    <>
      <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1 }}>
        {TEAMS.map((team) => {
          const tone = OWNER_TONE[team]
          return (
            <Box
              key={team}
              sx={{
                minWidth: 0,
                borderRadius: 3,
                border: `2px solid ${tone.main}`,
                background: `linear-gradient(170deg, ${tone.main}55, rgba(8,10,36,0.8) 55%)`,
                p: 1,
                display: 'flex',
                flexDirection: 'column',
                gap: 0.9,
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                <OwnerSymbol owner={team} size={24} color={tone.light} />
                <Typography noWrap sx={{ fontFamily: TITLE_FONT, fontWeight: 700, fontSize: '1.25rem', lineHeight: 1, color: tone.light }}>
                  {TEAM_NAME[team]}
                </Typography>
              </Box>
              {membersOf(table, team).map((seat) => (
                <PersonChip key={seat.id} seat={seat} me={seat.id === myId} crown={table.masters[team] === seat.id} size={30} font="1rem" />
              ))}
            </Box>
          )
        })}
      </Box>

      {mine === null ? (
        <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1 }}>
          {TEAMS.map((team) => (
            <Button key={team} disabled={busy} onClick={() => actions.setup({ op: 'team', team })} sx={bigButton(OWNER_TONE[team].main, OWNER_TONE[team].ink)}>
              Entrar no {TEAM_NAME[team]}
            </Button>
          ))}
        </Box>
      ) : (
        <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1 }}>
          <Button disabled={busy} onClick={() => actions.setup({ op: 'master', wants: !master })} sx={{ ...softButton, minHeight: 52, ...(master && { borderColor: GOLD }) }}>
            {master ? 'Não quero ser mestre' : '👑 Quero ser mestre'}
          </Button>
          <Button disabled={busy} onClick={() => other && actions.setup({ op: 'team', team: other })} sx={{ ...softButton, minHeight: 52 }}>
            ⇄ Ir para o {other && TEAM_NAME[other]}
          </Button>
        </Box>
      )}

      {isBoss ? (
        <>
          <Box sx={{ borderRadius: 3, background: 'rgba(8,10,36,0.75)', border: '1px solid rgba(255,255,255,0.16)', p: 1.25, display: 'grid', gap: 1.25 }}>
            <Choice title="Palavras">
              {PACKS.map((pack) => (
                <Chip key={pack.key} on={table.options.pack === pack.key} disabled={busy} onClick={() => actions.setup({ op: 'options', pack: pack.key })}>
                  {pack.label}
                </Chip>
              ))}
            </Choice>
            <Choice title="Tempo por vez">
              {TIMERS.map((seconds) => (
                <Chip key={seconds} on={table.options.seconds === seconds} disabled={busy} onClick={() => actions.setup({ op: 'options', seconds })}>
                  {timerLabel(seconds)}
                </Chip>
              ))}
            </Choice>
            <Box component="label" sx={{ display: 'flex', alignItems: 'center', gap: 1, cursor: 'pointer' }}>
              <Typography sx={{ flex: 1, fontWeight: 600, lineHeight: 1.2 }}>Time grande: duas pessoas confirmam a carta</Typography>
              <Switch
                checked={table.options.doubleCheck}
                disabled={busy}
                onChange={(event) => actions.setup({ op: 'options', double_check: event.target.checked })}
              />
            </Box>
          </Box>
          <Button disabled={busy} onClick={() => actions.setup({ op: 'shuffle' })} sx={softButton}>
            🎲 Sortear os times de novo
          </Button>
          <Box sx={{ position: 'sticky', bottom: 10, zIndex: 5 }}>
            <Button disabled={busy || Boolean(short)} onClick={() => actions.setup({ op: 'start' })} sx={{ ...bigButton(PINK, '#fffaf0'), minHeight: 62, fontSize: '1.35rem' }}>
              {short ? `Falta gente no ${TEAM_NAME[short]}` : '🎆 Começar'}
            </Button>
          </Box>
        </>
      ) : (
        <Typography sx={{ textAlign: 'center', fontWeight: 600, fontSize: '1.05rem', color: 'var(--text-secondary)', py: 1 }}>
          Está bom assim? O host aperta “Começar”.
        </Typography>
      )}
    </>
  )
}

function Choice({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Box>
      <Typography sx={{ fontWeight: 700, color: GOLD, mb: 0.5 }}>{title}</Typography>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75 }}>{children}</Box>
    </Box>
  )
}

function Chip({ on, disabled, onClick, children }: { on: boolean; disabled: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <Button
      aria-pressed={on}
      disabled={disabled}
      onClick={onClick}
      sx={{
        ...softButton,
        minWidth: 0,
        minHeight: 44,
        px: 1.4,
        fontSize: '1rem',
        ...(on && { bgcolor: GOLD, borderColor: GOLD, color: '#2b1b00', '&:hover': { bgcolor: GOLD } }),
        '&.Mui-disabled': { color: on ? '#2b1b00' : 'var(--text-secondary)', opacity: 0.75 },
      }}
    >
      {children}
    </Button>
  )
}
