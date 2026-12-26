import type { ReactNode } from 'react'
import { Box, Button, Typography } from '@mui/material'
import { GRACE_MS, nameOf } from '../../engine/helpers'
import type { HalloweenViewProps } from '../../engine/types'
import { useCountdown, useServerNow } from '../../framework/clockHooks'
import { withAlpha } from '../../ui'
import { KIND_INFO } from './content'
import { ANSWER_PHASES, asCard, finalAwards, type State } from './engine'
import { ACCENT, GOLD, GREEN, INK, PAPER, PINK } from './look'
import { Big, Face } from './Stage'
import { beatAt, buzz, elapsedOf, myOutcome, pointsLabel } from './view'

/**
 * Celular do "Finge que Sabe". O cartão da ordem é igual para todo mundo —
 * mesma cor, mesma letra, mesma altura e mesmos botões —, então nem o vizinho
 * de sofá descobre quem está fingindo.
 */

type Props = HalloweenViewProps<State>

export default function Phone(props: Props) {
  const { state, me } = props
  if (!me) return null
  if (state.over) return <FinalPanel {...props} />
  switch (state.phase) {
    case 'order':
      return <OrderPanel {...props} />
    case 'gesture':
      return <GesturePanel {...props} />
    case 'talk':
      return <TalkPanel {...props} />
    case 'vote':
      return <VotePanel {...props} />
    case 'verdict':
      return <VerdictPanel {...props} />
    default:
      return <ResultPanel {...props} />
  }
}

function Header({ state, now }: { state: State; now: () => number }) {
  const { seconds } = useCountdown(state.deadline, now, ANSWER_PHASES.includes(state.phase) ? GRACE_MS : 0)
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5, px: 1.5, py: 1, borderRadius: '16px', background: 'rgba(16, 6, 46, 0.7)' }}>
      <Typography sx={{ fontWeight: 800, fontSize: '1.05rem' }}>Rodada {state.round} de {state.totalRounds} · gesto {state.gesture}</Typography>
      {seconds !== null && <Big size="1.7rem" color={seconds <= 5 ? PINK : GOLD}>{seconds}</Big>}
    </Box>
  )
}

function Note({ children, color }: { children: ReactNode; color?: string }) {
  return <Typography sx={{ mt: 1.5, textAlign: 'center', fontSize: '1.08rem', fontWeight: 600, lineHeight: 1.35, color: color ?? 'var(--text-secondary)' }}>{children}</Typography>
}

function ReadyButton({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return (
    <Button fullWidth onClick={onClick} sx={{ minHeight: 64, mt: 2, borderRadius: '18px', fontSize: '1.25rem', fontWeight: 800, textTransform: 'none', color: ACCENT.contrast, background: ACCENT.main, '&:hover': { background: ACCENT.light } }}>
      {children}
    </Button>
  )
}

/** A ordem: altura fixa, para o texto do fingidor não mudar o desenho. */
function OrderCard({ title, text, icon, label }: { title: string; text: string; icon: string; label: string }) {
  return (
    <Box sx={{ minHeight: 232, px: 2, py: 1.5, borderRadius: '22px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'space-between', gap: 1, textAlign: 'center', color: INK, background: PAPER, border: `5px solid ${ACCENT.main}` }}>
      <Typography sx={{ color: 'inherit', fontSize: '0.95rem', fontWeight: 700, opacity: 0.75 }}>{title}</Typography>
      <Typography sx={{ color: 'inherit', fontSize: '1.45rem', fontWeight: 800, lineHeight: 1.2 }}>{text}</Typography>
      <Typography sx={{ color: 'inherit', fontSize: '1rem', fontWeight: 700, opacity: 0.8 }}>{icon} Gesto: {label}</Typography>
    </Box>
  )
}

function SecretOrder({ state, mine }: Pick<Props, 'state' | 'mine'>) {
  const info = KIND_INFO[state.kind]
  return <OrderCard title="Sua ordem secreta · só você vê" text={asCard(mine)?.text ?? 'Chegando…'} icon={info.icon} label={info.label} />
}

// ---------------------------------------------------------------------------
// Fases
// ---------------------------------------------------------------------------

function OrderPanel({ state, mine, myInput, send, now }: Props) {
  const ready = myInput?.ready === true
  return (
    <Box>
      <Header state={state} now={now} />
      <SecretOrder state={state} mine={mine} />
      {ready ? <Note color={GREEN}>✓ Decorado! ({state.acted.length}/{state.roster.length})</Note> : <ReadyButton onClick={() => { buzz(20); send({ ready: true }) }}>🤫 Decorei!</ReadyButton>}
      <Note>Não faça o gesto ainda. Espere o “já!” da TV e cara de paisagem.</Note>
    </Box>
  )
}

function GesturePanel({ state, mine, now }: Props) {
  const t = useServerNow(now, 100)
  const beat = beatAt(elapsedOf(state, t))
  const text = beat === 'ready' ? 'Preparar…' : beat === 'go' ? 'JÁ!' : beat === 'hold' ? 'Segura!' : beat
  return (
    <Box>
      <SecretOrder state={state} mine={mine} />
      <Box sx={{ mt: 2, minHeight: 170, display: 'grid', placeItems: 'center' }}>
        <Big key={beat} className="fs-beat" size={beat === 'ready' || beat === 'hold' ? '3.4rem' : '8rem'} color={beat === 'go' || beat === 'hold' ? GOLD : '#ffffff'}>{text}</Big>
      </Box>
      <Note>{beat === 'hold' ? 'Sem mudar! Olhe o gesto dos outros.' : 'Faça o gesto junto com a TV.'}</Note>
    </Box>
  )
}

function TalkPanel({ state, myInput, send, now }: Props) {
  const ready = myInput?.ready === true
  const info = KIND_INFO[state.kind]
  return (
    <Box>
      <Header state={state} now={now} />
      <OrderCard title="A ordem era" text={state.order ?? ''} icon={info.icon} label={info.label} />
      {ready ? <Note color={GREEN}>✓ Pronto para votar ({state.acted.length}/{state.roster.length})</Note> : <ReadyButton onClick={() => { buzz(20); send({ ready: true }) }}>🗳️ Já sei quem é!</ReadyButton>}
      <Note>Cobre explicação de quem fez um gesto estranho. E prepare a sua!</Note>
    </Box>
  )
}

function VotePanel({ state, players, me, myInput, send, now }: Props) {
  if (!me) return null
  const chosen = typeof myInput?.vote === 'number' ? myInput.vote : null
  return (
    <Box>
      <Header state={state} now={now} />
      <Big size="2rem" sx={{ textAlign: 'center' }}>Quem estava fingindo?</Big>
      <Note color={chosen === null ? undefined : GREEN}>{chosen === null ? 'Toque no nome. Empate não acusa ninguém.' : `✓ Voto em ${nameOf(players, chosen)}. Dá pra trocar (${state.acted.length}/${state.roster.length}).`}</Note>
      <Box sx={{ mt: 1.5, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1 }}>
        {state.roster.filter((id) => id !== me.id).map((id) => {
          const on = chosen === id
          const cleared = state.cleared.includes(id)
          return (
            <Button
              key={id}
              disabled={cleared}
              aria-pressed={on}
              onClick={() => { buzz(20); send({ vote: id }) }}
              sx={{ minWidth: 0, minHeight: 104, p: 1, display: 'flex', flexDirection: 'column', gap: 0.5, textTransform: 'none', borderRadius: '18px', border: `3px solid ${on ? PINK : 'var(--border-medium)'}`, color: 'var(--text-primary)', background: on ? withAlpha(PINK, 0.35) : 'rgba(255,255,255,0.06)', '&:hover': { background: withAlpha(PINK, 0.2) }, '&.Mui-disabled': { color: 'var(--text-muted)', opacity: 0.6 } }}
            >
              <Face id={id} name={nameOf(players, id)} size={48} />
              <Typography noWrap sx={{ maxWidth: '100%', fontWeight: 800, fontSize: '1.1rem', lineHeight: 1.2 }}>{on ? '👉 ' : ''}{nameOf(players, id)}</Typography>
              {cleared && <Typography sx={{ fontSize: '0.9rem', fontWeight: 800, lineHeight: 1, color: GREEN }}>liberado(a)</Typography>}
            </Button>
          )
        })}
      </Box>
    </Box>
  )
}

function LookUp({ icon, title, color, children }: { icon: string; title: string; color?: string; children?: ReactNode }) {
  return (
    <Box sx={{ textAlign: 'center', mt: 2 }}>
      <Box className="fs-bob" sx={{ fontSize: '4.6rem', lineHeight: 1.1 }}>{icon}</Box>
      <Big size="2rem" color={color}>{title}</Big>
      {children}
    </Box>
  )
}

function VerdictPanel({ state, players, me, now }: Props) {
  if (!me) return null
  const vote = state.verdict?.votes[String(me.id)]
  return (
    <Box>
      <Header state={state} now={now} />
      <LookUp icon="🥁" title="Rufem os tambores…">
        <Note>{vote === undefined ? 'Você não votou. Ficou só de plateia.' : `Você apontou para ${nameOf(players, vote)}.`}</Note>
        <Note>Olhe a TV 📺</Note>
      </LookUp>
    </Box>
  )
}

function ResultPanel({ state, players, me, now }: Props) {
  const result = state.result
  if (!me || !result) return null
  const outcome = myOutcome(result, me.id)
  const gain = result.gains[String(me.id)] ?? 0
  return (
    <Box sx={{ textAlign: 'center' }}>
      <Header state={state} now={now} />
      <LookUp icon={outcome.icon} title={outcome.title} color={outcome.good === null ? GOLD : outcome.good ? GREEN : PINK}>
        {gain > 0 && <Big size="3rem" sx={{ mt: 0.5 }}>+{gain}</Big>}
      </LookUp>
      <Box sx={{ mt: 2, p: 1.5, borderRadius: '20px', background: PAPER, color: INK }}>
        <Typography sx={{ color: 'inherit', fontWeight: 700, opacity: 0.75 }}>Quem fingia</Typography>
        <Big size="1.6rem" color={INK}>{result.mode === 'everyone' ? 'A sala inteira!' : result.faker === null ? 'Ninguém!' : nameOf(players, result.faker)}</Big>
      </Box>
      <Note>Seu total: {pointsLabel(state.scores[String(me.id)] ?? 0)}</Note>
    </Box>
  )
}

function FinalPanel({ state, players, me }: Props) {
  if (!me) return null
  const awards = finalAwards(state)
  const mine = awards.ranking.find((entry) => entry.id === me.id)
  const champion = awards.champions.includes(me.id)
  return (
    <Box>
      <LookUp icon={champion ? '🏆' : '👏'} title={champion ? 'Você é a estrela da virada!' : `Você ficou em ${mine?.place ?? '–'}º`}>
        <Note color={GOLD}>{pointsLabel(mine?.score ?? 0)}</Note>
      </LookUp>
      <Box sx={{ mt: 2, display: 'flex', flexDirection: 'column', gap: 0.75 }}>
        {awards.ranking.map((entry) => (
          <Box key={entry.id} sx={{ display: 'flex', alignItems: 'center', gap: 1.25, px: 1.25, py: 0.75, borderRadius: '14px', background: entry.id === me.id ? withAlpha(ACCENT.main, 0.3) : 'rgba(255,255,255,0.06)' }}>
            <Typography sx={{ fontWeight: 800, minWidth: '1.8em' }}>{entry.place}º</Typography>
            <Face id={entry.id} name={nameOf(players, entry.id)} size={32} />
            <Typography noWrap sx={{ flex: 1, fontWeight: 700, fontSize: '1.05rem' }}>{nameOf(players, entry.id)}</Typography>
            <Typography sx={{ fontWeight: 800, fontSize: '1.15rem' }}>{entry.score}</Typography>
          </Box>
        ))}
      </Box>
    </Box>
  )
}
