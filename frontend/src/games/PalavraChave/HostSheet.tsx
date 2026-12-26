import { useState } from 'react'
import { Box, Button, Drawer, Typography } from '@mui/material'
import type { PhoneActions } from './actions'
import { GOLD, OWNER_TONE, PINK, TEAM_NAME, TITLE_FONT } from './look'
import { bigButton, softButton } from './phoneStyles'
import { OwnerSymbol, PersonChip } from './pieces'
import type { Table } from './types'
import { TEAMS, agentsOf, nameOf, undoLabel } from './view'

/**
 * Ferramentas do host: corrigir a última jogada (dica contestada em voz alta,
 * dedo torto), pular a vez e trocar um mestre que sumiu.
 */
export default function HostSheet({
  open,
  table,
  busy,
  actions,
  onClose,
}: {
  open: boolean
  table: Table
  busy: boolean
  actions: PhoneActions
  onClose: () => void
}) {
  const [swapping, setSwapping] = useState(false)
  const playing = table.phase === 'clue' || table.phase === 'guess'

  function close() {
    setSwapping(false)
    onClose()
  }

  function run(op: Parameters<PhoneActions['host']>[0]) {
    actions.host(op)
    close()
  }

  return (
    <Drawer
      anchor="bottom"
      open={open}
      onClose={close}
      slotProps={{
        paper: {
          sx: {
            maxWidth: 520,
            mx: 'auto',
            maxHeight: '86dvh',
            borderRadius: '22px 22px 0 0',
            p: 2,
            pb: 3,
            gap: 1.25,
            background: 'linear-gradient(170deg, #2a1c66, #0c0a2c 60%)',
            borderTop: `3px solid ${GOLD}`,
          },
        },
      }}
    >
      <Typography sx={{ fontFamily: TITLE_FONT, fontWeight: 700, fontSize: '1.35rem', color: GOLD }}>Ferramentas do host</Typography>

      {!swapping && (
        <>
          <Button disabled={busy || !table.undo} onClick={() => run({ op: 'undo' })} sx={bigButton(PINK, '#fffaf0')}>
            ↩️ Corrigir{table.undo ? `: ${undoLabel(table.undo)}` : ''}
          </Button>
          <Typography sx={{ fontWeight: 600, lineHeight: 1.25, color: 'var(--text-secondary)', textAlign: 'center' }}>
            {table.undo
              ? 'Volta só a última jogada. Dá para corrigir mais de uma vez.'
              : table.phase === 'ended'
                ? 'O gabarito já apareceu: agora só na revanche.'
                : 'Nada para corrigir ainda.'}
          </Typography>
          {playing && (
            <>
              <Button disabled={busy} onClick={() => run({ op: 'skip' })} sx={{ ...softButton, minHeight: 52 }}>
                ⏭️ Pular a vez do {TEAM_NAME[table.turnTeam]}
              </Button>
              <Button disabled={busy} onClick={() => setSwapping(true)} sx={{ ...softButton, minHeight: 52 }}>
                👑 Trocar um mestre
              </Button>
            </>
          )}
          {table.phase === 'ended' && (
            <Button disabled={busy} onClick={() => run({ op: 'rematch' })} sx={{ ...softButton, minHeight: 52 }}>
              🔁 Revanche com outros mestres
            </Button>
          )}
        </>
      )}

      {swapping && playing && (
        <>
          <Typography sx={{ fontWeight: 600, lineHeight: 1.25, color: 'var(--text-secondary)' }}>
            Quem assume vê o gabarito. O mestre antigo só torce até o fim.
          </Typography>
          {TEAMS.map((team) => {
            const people = agentsOf(table, team)
            return (
              <Box key={team} sx={{ borderRadius: 3, border: `2px solid ${OWNER_TONE[team].main}`, p: 1.25, display: 'grid', gap: 0.75 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                  <OwnerSymbol owner={team} size={20} color={OWNER_TONE[team].light} />
                  <Typography sx={{ fontWeight: 700 }}>
                    Mestre {TEAM_NAME[team]}: {nameOf(table, table.masters[team])}
                  </Typography>
                </Box>
                {people.length < 2 ? (
                  <Typography sx={{ color: 'var(--text-secondary)', fontWeight: 600 }}>Sem gente sobrando para trocar. Pule a vez.</Typography>
                ) : (
                  people.map((seat) => (
                    <Button key={seat.id} disabled={busy} onClick={() => run({ op: 'master', player_id: seat.id })} sx={{ ...softButton, justifyContent: 'flex-start' }}>
                      <PersonChip seat={seat} size={28} />
                    </Button>
                  ))
                )}
              </Box>
            )
          })}
        </>
      )}
      <Button onClick={swapping ? () => setSwapping(false) : close} sx={softButton}>
        {swapping ? 'Voltar' : 'Fechar'}
      </Button>
    </Drawer>
  )
}
