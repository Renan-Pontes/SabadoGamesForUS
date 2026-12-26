import { useEffect, useState, type ReactNode } from 'react'
import { Box, ButtonBase, Typography } from '@mui/material'
import { ChristmasAvatar, useRosterAvatars } from '../../../natal/avatars'
import { GRACE_MS, listNames, nameOf } from '../../engine/helpers'
import type { HalloweenViewProps } from '../../engine/types'
import { useCountdown, useServerNow } from '../../framework/clockHooks'
import { FESTIVE_ROUND_FONT, VIRADA_COLORS, withAlpha } from '../../ui'
import { KINDS } from './content'
import { candidatesOf, type State } from './engine'
import { meta } from './meta'
import { finalRanking, plural, portraits } from './view'

/** Celular: apontar alguém com um toque; no resto do tempo, olhar a TV. */

type Props = HalloweenViewProps<State>

const C = VIRADA_COLORS
const ACCENT = meta.accent
const TITLE = { color: 'inherit', fontFamily: FESTIVE_ROUND_FONT, fontWeight: 700, lineHeight: 1.12 } as const

export default function Phone(props: Props) {
  const { state, me } = props
  if (!me) return null
  if (state.over) return <FinalPanel {...props} />
  if (state.phase === 'intro') return <IntroPanel {...props} />
  if (state.phase === 'vote') return <VotePanel key={state.inputKey} {...props} />
  if (state.phase === 'reveal') return <RevealPanel {...props} />
  return <ScorePanel {...props} />
}

function Center({ children }: { children: ReactNode }) {
  return <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', gap: 1.5, pb: 6 }}>{children}</Box>
}

function IntroPanel({ state, players, me }: Props) {
  const info = KINDS[state.kind]
  const inDuel = state.duel.includes(me?.id ?? -1)
  return (
    <Center>
      <Typography sx={{ fontSize: '4.5rem', lineHeight: 1 }}>{info.icon}</Typography>
      <Typography sx={{ ...TITLE, fontSize: '2.1rem', color: ACCENT.main }}>{info.title}</Typography>
      <Typography sx={{ fontSize: '1.2rem', fontWeight: 600 }}>{info.rule}</Typography>
      {state.duel.length === 2 && (
        <Typography sx={{ ...TITLE, fontSize: '1.5rem', color: C.gold }}>
          {inDuel ? 'Você está no duelo!' : state.duel.map((id) => nameOf(players, id)).join(' × ')}
        </Typography>
      )}
    </Center>
  )
}

function VotePanel({ state, players, me, myInput, send, now }: Props) {
  const { seconds } = useCountdown(state.deadline, now, state.closing ? 0 : GRACE_MS)
  const avatarOf = useRosterAvatars(players)
  const candidates = candidatesOf(state)
  const chosen = typeof myInput?.vote === 'number' ? myInput.vote : null
  const columns = candidates.length > 6 ? 3 : 2
  const special = state.kind !== 'normal'
  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.75 }}>
        <Typography sx={{ fontWeight: 800, fontSize: '0.95rem', color: special ? C.gold : 'var(--text-muted)' }}>
          {special ? `${KINDS[state.kind].icon} ${KINDS[state.kind].title}` : `Pauta ${state.round} de ${state.totalRounds}`}
        </Typography>
        <Typography sx={{ ...TITLE, fontSize: '1.7rem', lineHeight: 1, color: seconds !== null && seconds <= 5 ? C.pink : ACCENT.main }}>{seconds ?? ''}</Typography>
      </Box>
      <Typography sx={{ ...TITLE, fontSize: '1.3rem', mb: 1.25 }}>
        {state.question.text.split(/\b(menos)\b/).map((part, index) =>
          part === 'menos' ? <Box key={index} component="span" sx={{ color: C.pink }}>MENOS</Box> : part,
        )}
      </Typography>
      <Box sx={{ display: 'grid', gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`, gap: 1 }}>
        {candidates.map((id) => {
          const selected = chosen === id
          return (
            <ButtonBase
              key={id}
              aria-pressed={selected}
              onClick={() => {
                navigator.vibrate?.(15)
                send({ vote: id })
              }}
              sx={{
                flexDirection: 'column',
                gap: 0.4,
                minHeight: columns === 3 ? 86 : 104,
                px: 0.5,
                py: 0.75,
                borderRadius: '16px',
                border: `3px solid ${selected ? ACCENT.main : withAlpha(C.white, 0.14)}`,
                background: selected ? ACCENT.main : 'rgba(8, 10, 36, 0.72)',
                color: selected ? ACCENT.contrast : C.white,
                transform: selected ? 'scale(1.03)' : 'none',
                transition: 'transform 140ms ease',
              }}
            >
              <ChristmasAvatar avatar={avatarOf({ id, name: nameOf(players, id) })} size={columns === 3 ? 46 : 58} title="" />
              <Typography noWrap component="span" sx={{ maxWidth: '100%', fontWeight: 800, fontSize: columns === 3 ? '0.95rem' : '1.1rem', lineHeight: 1.2 }}>
                {id === me?.id ? 'Eu' : nameOf(players, id)}
              </Typography>
            </ButtonBase>
          )
        })}
      </Box>
      <Typography sx={{ mt: 1.25, textAlign: 'center', fontWeight: 700, color: chosen !== null ? C.green : 'var(--text-secondary)' }}>
        {chosen === null ? 'Toque em quem é a cara disso.' : state.closing ? 'Urna fechando! Última chance de trocar.' : 'Voto na urna. Dá para trocar até fechar.'}
      </Typography>
    </Box>
  )
}

function RevealPanel({ state, players, me, now }: Props) {
  const current = useServerNow(now)
  const reveal = state.reveal
  if (!reveal || !me) return null
  // O celular não entrega o resultado antes da chinelada na TV.
  if (current < reveal.slamAt) {
    return (
      <Center>
        <Typography sx={{ fontSize: '4.5rem', lineHeight: 1 }}>👀</Typography>
        <Typography sx={{ ...TITLE, fontSize: '2.1rem', color: ACCENT.main }}>Olha a TV!</Typography>
        <Typography sx={{ fontSize: '1.15rem', color: 'var(--text-secondary)' }}>Os votos estão voando.</Typography>
      </Center>
    )
  }
  const won = reveal.chosen.includes(me.id)
  const gain = reveal.gains[String(me.id)] ?? 0
  const mine = reveal.votes[String(me.id)]
  const fans = Object.keys(reveal.votes).filter((voter) => reveal.votes[voter] === me.id && Number(voter) !== me.id).map((voter) => nameOf(players, Number(voter)))
  return (
    <Center>
      <Typography sx={{ fontSize: '4rem', lineHeight: 1 }}>{reveal.shelved ? '🗄️' : won ? '👑' : gain ? '🎯' : '🙈'}</Typography>
      <Typography sx={{ ...TITLE, fontSize: '1.9rem', color: won ? C.gold : C.white }}>
        {reveal.shelved ? 'Pauta arquivada!' : won ? 'O troféu é seu!' : `Deu ${listNames(reveal.chosen.map((id) => nameOf(players, id)))}`}
      </Typography>
      {!reveal.shelved && (
        <Box sx={{ width: '100%', p: 1.75, borderRadius: '18px', background: `linear-gradient(180deg, ${C.gold}, #ffb01f)`, color: '#2a1402' }}>
          <Typography sx={{ ...TITLE, fontSize: '1.4rem' }}>🏆 {state.question.trophy}</Typography>
          <Typography sx={{ color: 'inherit', fontWeight: 600 }}>{state.question.quip}</Typography>
        </Box>
      )}
      <Typography sx={{ ...TITLE, fontSize: '1.5rem', color: gain ? C.green : 'var(--text-muted)' }}>
        {gain ? `+${plural(gain, 'ponto', 'pontos')}${reveal.bold.includes(me.id) ? ': você se entregou!' : ''}` : mine === undefined ? 'Você não votou.' : 'Sem ponto desta vez.'}
      </Typography>
      {fans.length > 0 && <Typography sx={{ fontSize: '1.05rem', color: 'var(--text-secondary)' }}>Quem apontou você: {listNames(fans)}</Typography>}
    </Center>
  )
}

function ScorePanel({ state, me }: Props) {
  const mine = finalRanking(state).find((entry) => entry.id === me?.id)
  return (
    <Center>
      <Typography sx={{ ...TITLE, fontSize: '1.6rem' }}>Ata parcial</Typography>
      <Typography sx={{ ...TITLE, fontSize: '4.5rem', color: ACCENT.main }}>{mine?.place ?? '–'}º</Typography>
      <Typography sx={{ fontSize: '1.3rem', fontWeight: 700 }}>{plural(mine?.score ?? 0, 'ponto', 'pontos')}</Typography>
    </Center>
  )
}

function FinalPanel({ state, players, me }: Props) {
  const avatarOf = useRosterAvatars(players)
  const [ready, setReady] = useState(false)
  // A TV mostra as fotos primeiro; o celular guarda a de cada um.
  useEffect(() => {
    const timer = setTimeout(() => setReady(true), 400)
    return () => clearTimeout(timer)
  }, [])
  const portrait = portraits(state).find((entry) => entry.id === me?.id)
  const mine = finalRanking(state).find((entry) => entry.id === me?.id)
  if (!me || !portrait) return null
  const look = avatarOf({ id: me.id, name: me.name })
  return (
    <Center>
      <Typography sx={{ ...TITLE, fontSize: '1.7rem', color: C.gold }}>Seu retrato de 2026</Typography>
      <Box sx={{ width: '100%', maxWidth: 300, p: 1.75, borderRadius: '14px', background: C.white, color: '#23203a', transform: ready ? 'rotate(-2deg)' : 'rotate(-9deg) scale(0.9)', transition: 'transform 500ms cubic-bezier(0.2, 1.6, 0.4, 1)', boxShadow: '0 14px 30px rgba(0,0,0,0.45)' }}>
        <Box sx={{ display: 'grid', placeItems: 'center', py: 2, borderRadius: '8px', background: withAlpha(look.color, 0.45) }}>
          <ChristmasAvatar avatar={look} size={120} animated title="" />
        </Box>
        <Typography noWrap sx={{ ...TITLE, fontSize: '1.6rem', mt: 1 }}>{me.name}</Typography>
        <Typography sx={{ ...TITLE, fontSize: '1.35rem', color: '#b4520a' }}>{portrait.trophy}</Typography>
        <Typography sx={{ color: 'inherit', fontWeight: 600 }}>{portrait.quip}</Typography>
      </Box>
      <Typography sx={{ mt: 1, fontSize: '1.15rem', fontWeight: 700 }}>
        {mine?.place}º lugar · {plural(mine?.score ?? 0, 'ponto', 'pontos')} · {plural(portrait.total, 'troféu', 'troféus')}
      </Typography>
    </Center>
  )
}
