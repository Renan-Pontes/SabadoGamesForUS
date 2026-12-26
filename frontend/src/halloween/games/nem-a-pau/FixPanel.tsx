import { useState } from 'react'
import { Box, Typography } from '@mui/material'
import type { HalloweenViewProps } from '../../engine/types'
import { VIRADA_COLORS, withAlpha } from '../../ui'
import type { State } from './engine'
import { galosText } from './view'

const C = VIRADA_COLORS

const button = {
  appearance: 'none', border: `1px solid ${withAlpha(C.white, 0.3)}`, borderRadius: '12px', minHeight: 46, px: 1, font: 'inherit', fontWeight: 700, fontSize: '0.95rem',
  color: C.white, background: 'rgba(110, 90, 190, 0.4)', cursor: 'pointer', '&:disabled': { opacity: 0.4 },
} as const

/** "Corrigir": só o host vê. Conserta erro da mesa sem contar para ninguém. */
export default function FixPanel({ state, players, command }: HalloweenViewProps<State>) {
  const [open, setOpen] = useState(false)
  const [sentAt, setSentAt] = useState<number | null>(null)
  // Um toque por vez: o botão volta quando o motor confirma (ou depois de um tempinho).
  const busy = sentAt === state.fixes
  const run = (type: string, extra?: Record<string, unknown>) => {
    if (busy) return
    setSentAt(state.fixes)
    command(type, extra)
    setTimeout(() => setSentAt(null), 2500)
  }
  if (!open) {
    return (
      <Box component="button" type="button" onClick={() => setOpen(true)} sx={{ ...button, minHeight: 38, mt: 1, alignSelf: 'center', px: 2, fontSize: '0.88rem', background: 'transparent', opacity: 0.8 }}>
        🔧 Corrigir (só você vê)
      </Box>
    )
  }
  const turn = state.phase === 'turn'
  return (
    <Box sx={{ mt: 1.5, p: 1.5, borderRadius: '18px', border: `1px solid ${withAlpha(C.white, 0.3)}`, background: withAlpha(C.night, 0.8), display: 'grid', gap: 1 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography sx={{ fontWeight: 800 }}>🔧 Corrigir</Typography>
        <Box component="button" type="button" onClick={() => setOpen(false)} sx={{ ...button, minHeight: 38 }}>Fechar</Box>
      </Box>
      <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1 }}>
        <Box component="button" type="button" disabled={busy || !turn} onClick={() => run('fix-pergunta')} sx={button}>Trocar a pergunta</Box>
        <Box component="button" type="button" disabled={busy || !turn} onClick={() => run('fix-vez')} sx={button}>Pular a vez</Box>
        <Box component="button" type="button" disabled={busy} onClick={() => run('fix-rodada')} sx={{ ...button, gridColumn: '1 / -1' }}>Anular a rodada e jogar de novo</Box>
      </Box>
      {players.filter((player) => state.roster.includes(player.id)).map((player) => {
        const galos = state.book.galos[player.id] ?? 0
        return (
          <Box key={player.id} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Typography noWrap sx={{ flex: 1, fontWeight: 700 }}>{player.name}</Typography>
            <Typography sx={{ fontSize: '0.9rem', color: C.champagne }}>{galosText(galos)}</Typography>
            <Box component="button" type="button" aria-label={`tirar um galo de ${player.name}`} disabled={busy || galos === 0} onClick={() => run('fix-galo', { target: player.id, delta: -1 })} sx={{ ...button, width: 46 }}>−</Box>
            <Box component="button" type="button" aria-label={`dar um galo a ${player.name}`} disabled={busy} onClick={() => run('fix-galo', { target: player.id, delta: 1 })} sx={{ ...button, width: 46 }}>+</Box>
          </Box>
        )
      })}
    </Box>
  )
}
