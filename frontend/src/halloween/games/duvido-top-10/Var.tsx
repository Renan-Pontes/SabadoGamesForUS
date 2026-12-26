import { useState, type ReactNode } from 'react'
import { Box, Typography } from '@mui/material'
import { nameOf } from '../../engine/helpers'
import type { HPlayer, HalloweenViewProps } from '../../engine/types'
import { FESTIVE_ROUND_FONT, VIRADA_COLORS, withAlpha } from '../../ui'
import { aliveIds, lastSpeaker, livesOf, type State } from './regras'
import { flipText } from './view'

/** O VAR: painel "Corrigir", só no celular do host. Nada aqui é obrigatório. */

type Props = Pick<HalloweenViewProps<State>, 'state' | 'command'> & { players: HPlayer[] }

const C = VIRADA_COLORS

export default function Var({ state, players, command }: Props) {
  const [open, setOpen] = useState(false)
  const [picking, setPicking] = useState(false)
  // Um toque = uma correção: o estado novo leva um instante para voltar da TV.
  const [busy, setBusy] = useState(false)
  const run = (type: string, extra?: Record<string, unknown>) => {
    if (busy) return
    setBusy(true)
    command(type, extra)
    setTimeout(() => setBusy(false), 900)
  }
  const flip = flipText(state, players)
  const talking = state.phase === 'turn' || state.phase === 'last'
  const doubting = state.phase === 'doubt' || state.phase === 'verdict' || state.phase === 'suspense'
  const between = state.phase === 'result' || state.phase === 'reveal'
  const last = lastSpeaker(state)
  const blocked = new Set<number | null>([state.reader, ...(state.phase === 'verdict' && state.doubt ? [state.doubt.by, state.doubt.target] : talking ? [last] : [])])
  const alive = aliveIds(state)
  const readers = state.ring.filter((id) => {
    if (between) return id !== state.nextReader
    if (blocked.has(id)) return false
    return state.phase === 'verdict' || alive.filter((other) => other !== id).length >= 2
  })
  const canPick = state.phase !== 'doubt' && state.phase !== 'suspense' && readers.length > 0

  if (!open) {
    return (
      <Box
        component="button"
        type="button"
        onClick={() => setOpen(true)}
        className="dt-press"
        sx={{ ...plain, width: '100%', minHeight: 48, borderRadius: '14px', border: `2px dashed ${withAlpha(C.gold, 0.6)}`, color: C.champagne, fontWeight: 700, fontSize: '1rem', mt: 1.5 }}
      >
        🛠 Deu errado? Corrigir
      </Box>
    )
  }
  return (
    <Box sx={{ width: '100%', mt: 1.5, p: 1.5, borderRadius: '18px', border: `2px solid ${C.gold}`, background: withAlpha(C.night, 0.9), textAlign: 'left' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
        <Typography sx={{ fontFamily: FESTIVE_ROUND_FONT, fontWeight: 700, fontSize: '1.3rem', color: C.gold }}>🛠 Corrigir (só você vê)</Typography>
        <Box component="button" type="button" aria-label="Fechar" onClick={() => setOpen(false)} sx={{ ...plain, width: 44, height: 44, fontSize: '1.3rem', color: C.white }}>✕</Box>
      </Box>
      <Box sx={{ display: 'grid', gap: 1, opacity: busy ? 0.55 : 1 }}>
        {flip && !doubting && <Row onClick={() => run('var-flip')} tone={C.gold}>🔄 {flip}</Row>}
        {doubting && <Row onClick={() => run('var-back')} tone={C.gold}>↩️ Cancelar a dúvida (foi sem querer)</Row>}
        {talking && last !== null && <Row onClick={() => run('var-back')}>↩️ Voltar a vez para {nameOf(players, last)}</Row>}
        {state.phase === 'turn' && state.turn !== null && <Row onClick={() => run('var-next')}>⏩ Pular {nameOf(players, state.turn)} sem perder vida</Row>}
        {!between && <Row onClick={() => run('var-list')}>🃏 Trocar esta lista</Row>}
        {canPick && <Row onClick={() => setPicking(!picking)}>📜 {between ? 'Escolher quem lê a próxima' : 'Trocar o leitor'} {picking ? '▴' : '▾'}</Row>}
        {canPick && picking && (
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75 }}>
            {readers.map((id) => (
              <Box key={id} component="button" type="button" onClick={() => { run('var-reader', { target: id }); setPicking(false) }} sx={{ ...plain, minHeight: 44, px: 1.5, borderRadius: '999px', border: `2px solid ${withAlpha(C.cyan, 0.7)}`, color: C.white, fontWeight: 700, fontSize: '1rem' }}>
                {nameOf(players, id)}
              </Box>
            ))}
          </Box>
        )}
      </Box>
      <Typography sx={{ mt: 1.5, mb: 0.5, fontWeight: 700, color: C.champagne }}>Vidas de cada um</Typography>
      <Box sx={{ display: 'grid', gap: 0.5, opacity: busy ? 0.55 : 1 }}>
        {state.ring.map((id) => {
          const lives = livesOf(state, id)
          return (
            <Box key={id} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Typography noWrap sx={{ flex: 1, minWidth: 0, fontWeight: 600, opacity: lives ? 1 : 0.6 }}>{nameOf(players, id)}</Typography>
              <Step label={`Tirar vida de ${nameOf(players, id)}`} disabled={lives <= 0} onClick={() => run('var-life', { target: id, delta: -1 })}>−</Step>
              <Typography sx={{ width: 46, textAlign: 'center', fontWeight: 700, color: lives ? C.pink : C.white }}>{lives ? `♥ ${lives}` : 'fora'}</Typography>
              <Step label={`Dar vida a ${nameOf(players, id)}`} disabled={lives >= state.maxLives} onClick={() => run('var-life', { target: id, delta: 1 })}>+</Step>
            </Box>
          )
        })}
      </Box>
    </Box>
  )
}

const plain = { appearance: 'none', background: 'transparent', border: 'none', font: 'inherit', color: 'inherit', cursor: 'pointer', WebkitTapHighlightColor: 'transparent' } as const

function Row({ children, onClick, tone = C.white }: { children: ReactNode; onClick: () => void; tone?: string }) {
  return (
    <Box component="button" type="button" onClick={onClick} className="dt-press" sx={{ ...plain, minHeight: 48, px: 1.5, py: 1, textAlign: 'left', borderRadius: '12px', border: `2px solid ${withAlpha(tone, 0.45)}`, background: withAlpha(tone, 0.1), color: C.white, fontWeight: 700, fontSize: '1rem', lineHeight: 1.25 }}>
      {children}
    </Box>
  )
}

function Step({ children, label, disabled, onClick }: { children: ReactNode; label: string; disabled: boolean; onClick: () => void }) {
  return (
    <Box component="button" type="button" aria-label={label} disabled={disabled} onClick={onClick} className="dt-press" sx={{ ...plain, width: 44, height: 44, borderRadius: '12px', border: `2px solid ${withAlpha(C.white, 0.4)}`, fontWeight: 700, fontSize: '1.4rem', color: C.white, '&:disabled': { opacity: 0.3 } }}>
      {children}
    </Box>
  )
}
