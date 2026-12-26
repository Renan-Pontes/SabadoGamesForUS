import { useState, type ReactNode } from 'react'
import { Box, Typography } from '@mui/material'
import { ChristmasAvatar, useAvatar } from '../../../natal/avatars'
import { GRACE_MS, nameOf } from '../../engine/helpers'
import type { HalloweenViewProps } from '../../engine/types'
import { useCountdown } from '../../framework/clockHooks'
import { useWakeLock } from '../../framework/wakeLock'
import { FESTIVE_ROUND_FONT, VIRADA_COLORS, withAlpha } from '../../ui'
import './duvido.css'
import { ALL_FROM, type State } from './engine'
import type { TopList } from './listas/tipos'
import { doubters, lastSpeaker, livesOf } from './regras'
import Var from './Var'
import { HEADLINE, awards, finalRanking, lostText, whyText } from './view'

/**
 * Celular do Duvido!: quem está na vez tem o FALEI, os outros um DUVIDO
 * gigante, e o leitor a lista secreta. O host ganha o painel de corrigir.
 */

type Props = HalloweenViewProps<State>

const C = VIRADA_COLORS
const TEAL = '#2fd4c4'
const TITLE = { fontFamily: FESTIVE_ROUND_FONT, fontWeight: 700, lineHeight: 1.1, color: C.white } as const

export default function Phone(props: Props) {
  const { state, me, isHost, players, command } = props
  useWakeLock(me !== null && !state.over)
  if (!me || !Array.isArray(state.trail)) return <Page><Typography sx={{ ...TITLE, fontSize: '1.7rem' }}>🔟 Olhe a TV</Typography></Page>
  if (!state.roster.includes(me.id)) {
    return (
      <Page>
        <Typography sx={{ ...TITLE, fontSize: '1.7rem', color: TEAL }}>Você entra na próxima partida</Typography>
        <Typography>Enquanto isso, faça cara de quem sabe a resposta.</Typography>
      </Page>
    )
  }
  if (state.over) return <FinalPanel {...props} />
  return (
    <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
      <Panel {...props} />
      {isHost && <Var state={state} players={players} command={command} />}
    </Box>
  )
}

function Panel(props: Props) {
  const { state, me, isHost } = props
  const id = me?.id ?? -1
  if (state.phase === 'result' || state.phase === 'reveal') return <ResultPanel {...props} />
  if (state.phase === 'suspense') return <WaitPanel {...props} icon="🥁" title="Será que tá na lista?" text="Olhe a TV!" />
  if (state.phase === 'verdict') {
    if (state.reader === id) return <ReaderVerdict key={state.inputKey} {...props} />
    const pair = state.doubt?.by === id || state.doubt?.target === id
    if (state.reader === null && (state.split ? isHost : pair)) return <PairVerdict key={state.inputKey} {...props} />
    return <VerdictWait {...props} />
  }
  if (state.phase === 'doubt') return <WaitPanel {...props} icon="🤨" title="DUVIDO!" text="Alguém não acreditou. Olhe a TV!" />
  if (state.reader === id) return <ReaderPanel {...props} />
  if (state.phase === 'intro') return <IntroPanel {...props} />
  if (livesOf(state, id) <= 0) return <WaitPanel {...props} icon="👋" title="Você está fora desta" text="Fique por perto: você pode ser o próximo leitor." />
  return <PlayPanel key={state.inputKey} {...props} />
}

function Page({ children }: { children: ReactNode }) {
  return <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 2, textAlign: 'center', py: 2 }}>{children}</Box>
}

function buzz(pattern: number | number[]) {
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) navigator.vibrate(pattern)
}

function Hearts({ state, id }: { state: State; id: number }) {
  const lives = livesOf(state, id)
  return (
    <Typography aria-label={`${lives} de ${state.maxLives} vidas`} sx={{ fontSize: '1.5rem', letterSpacing: '0.1em', lineHeight: 1, color: C.pink }}>
      {'♥'.repeat(lives)}
      <Box component="span" sx={{ color: withAlpha(C.white, 0.25) }}>{'♥'.repeat(Math.max(0, state.maxLives - lives))}</Box>
    </Typography>
  )
}

function Theme({ state }: { state: State }) {
  return (
    <Box sx={{ width: '100%', px: 1.5, py: 1, borderRadius: '16px', background: withAlpha(TEAL, 0.14), border: `2px solid ${withAlpha(TEAL, 0.5)}`, textAlign: 'center' }}>
      <Typography sx={{ ...TITLE, fontSize: '1.2rem' }}>{state.list.title}</Typography>
      {state.phase !== 'intro' && <Typography sx={{ fontSize: '0.95rem', fontWeight: 600, color: C.champagne }}>{state.trail.length} de 10 falados</Typography>}
    </Box>
  )
}

function BigButton({ children, sub, color, ink = C.night, tall = false, disabled = false, onPress }: { children: ReactNode; sub?: ReactNode; color: string; ink?: string; tall?: boolean; disabled?: boolean; onPress: () => void }) {
  return (
    <Box
      component="button"
      type="button"
      disabled={disabled}
      className="dt-press"
      onClick={onPress}
      sx={{
        appearance: 'none', width: '100%', flex: tall ? '1 1 auto' : '0 0 auto', minHeight: tall ? 190 : 84, border: 'none', borderRadius: '28px', cursor: 'pointer', font: 'inherit', px: 2,
        color: ink, background: `linear-gradient(180deg, ${color}, ${withAlpha(color, 0.78)})`, boxShadow: `inset 0 -8px 0 rgba(0,0,0,0.22), 0 0 30px ${withAlpha(color, 0.35)}`,
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 0.5, WebkitTapHighlightColor: 'transparent', touchAction: 'manipulation', userSelect: 'none',
        '&:disabled': { background: withAlpha(C.white, 0.1), color: withAlpha(C.white, 0.6), boxShadow: 'none', cursor: 'default' },
      }}
    >
      <Box component="span" sx={{ ...TITLE, color: 'inherit', fontSize: tall ? '3rem' : '1.9rem' }}>{children}</Box>
      {sub && <Box component="span" sx={{ fontSize: '1.1rem', fontWeight: 700 }}>{sub}</Box>}
    </Box>
  )
}

function IntroPanel({ state, players, me }: Props) {
  const mine = state.starter === me?.id
  return (
    <Page>
      <Theme state={state} />
      <Typography sx={{ ...TITLE, fontSize: '1.9rem', color: mine ? C.gold : C.white }}>{mine ? 'Você começa!' : `${nameOf(players, state.starter)} começa`}</Typography>
      <Typography sx={{ fontSize: '1.1rem', fontWeight: 600 }}>
        {mine ? 'Pense em um item do top 10 e fale em voz alta.' : 'Vá pensando no seu item. Vale blefar!'}
      </Typography>
      {me && <Hearts state={state} id={me.id} />}
    </Page>
  )
}

function PlayPanel({ state, players, me, myInput, now, send }: Props) {
  const { seconds } = useCountdown(state.deadline, now, GRACE_MS)
  const id = me?.id ?? -1
  const last = lastSpeaker(state)
  const lastName = nameOf(players, last)
  const mine = state.turn === id
  const canDoubt = doubters(state).includes(id)
  const say = () => {
    send({ say: true, at: Math.round(now()) })
    buzz(40)
  }
  const doubt = () => {
    send({ doubt: true, at: Math.round(now()) })
    buzz([60, 40, 120])
  }
  const sent = myInput?.say === true ? 'say' : myInput?.doubt === true ? 'doubt' : null

  if (sent) {
    return (
      <Page>
        <Theme state={state} />
        <Typography className="dt-pop" sx={{ ...TITLE, fontSize: '3rem', color: sent === 'doubt' ? C.pink : TEAL }}>{sent === 'doubt' ? 'DUVIDOU!' : 'FALOU!'}</Typography>
        <Typography sx={{ fontWeight: 600 }}>{sent === 'doubt' ? 'Coragem. Agora olhe a TV.' : 'Segure a cara de paisagem.'}</Typography>
      </Page>
    )
  }
  if (mine) {
    return (
      <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 1.5, py: 1 }}>
        <Theme state={state} />
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Typography className="dt-pop" sx={{ ...TITLE, fontSize: '2rem', color: C.gold }}>{canDoubt ? 'FALE OU DUVIDE' : 'SUA VEZ! FALE'}</Typography>
          <Typography sx={{ ...TITLE, fontSize: '2.2rem', color: (seconds ?? 99) <= 5 ? C.coral : C.white }}>{seconds}</Typography>
        </Box>
        <BigButton tall color={TEAL} onPress={say} sub="fale em voz alta e toque aqui">FALEI!</BigButton>
        {canDoubt && <BigButton color={C.pink} ink={C.white} onPress={doubt} sub={`${lastName} inventou essa`}>DUVIDO!</BigButton>}
        {me && <Box sx={{ textAlign: 'center' }}><Hearts state={state} id={me.id} /></Box>}
      </Box>
    )
  }
  return (
    <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 1.5, py: 1, textAlign: 'center' }}>
      <Theme state={state} />
      <Typography sx={{ fontSize: '1.1rem', fontWeight: 600 }}>
        {state.phase === 'last' ? 'Dez falas! Última chance de duvidar.' : <>Vez de <b>{nameOf(players, state.turn)}</b></>}
      </Typography>
      {canDoubt ? (
        <BigButton tall color={C.pink} ink={C.white} onPress={doubt} sub={`do que ${lastName} falou`}>DUVIDO!</BigButton>
      ) : (
        <BigButton tall disabled color={C.pink} onPress={() => {}} sub={last === id ? 'Agora é torcer para ninguém duvidar.' : 'O botão acende quando alguém falar.'}>
          {last === id ? '😇 Você falou' : 'DUVIDO!'}
        </BigButton>
      )}
      {me && <Hearts state={state} id={me.id} />}
    </Box>
  )
}

function WaitPanel({ state, me, icon, title, text }: Props & { icon: string; title: string; text: string }) {
  return (
    <Page>
      <Theme state={state} />
      <Typography className="dt-beat" sx={{ fontSize: '4.5rem', lineHeight: 1 }}>{icon}</Typography>
      <Typography sx={{ ...TITLE, fontSize: '2rem', color: C.gold }}>{title}</Typography>
      <Typography sx={{ fontSize: '1.1rem', fontWeight: 600 }}>{text}</Typography>
      {me && livesOf(state, me.id) > 0 && <Hearts state={state} id={me.id} />}
    </Page>
  )
}

function VerdictWait(props: Props) {
  const { state, players, me } = props
  const by = nameOf(players, state.doubt?.by)
  const target = nameOf(players, state.doubt?.target)
  const judge = state.reader !== null ? nameOf(players, state.reader) : state.split ? nameOf(players, players.find((player) => player.isHost)?.id) : `${by} e ${target}`
  const title = state.doubt?.target === me?.id ? `${by} duvidou de você!` : state.doubt?.by === me?.id ? `Você duvidou de ${target}` : `${by} duvidou de ${target}`
  return <WaitPanel {...props} icon="🤨" title={title} text={state.reader === null && !state.split ? `${judge} conferem na TV.` : `${judge} está conferindo.`} />
}

// ---------------------------------------------------------------------------
// Leitor
// ---------------------------------------------------------------------------

function SecretList({ list, onPick, hot }: { list: TopList; onPick?: (index: number) => void; hot?: boolean }) {
  return (
    <Box sx={{ display: 'grid', gap: 0.75, width: '100%' }}>
      {list.items.map((item, index) => (
        <Box
          key={item.name}
          component={onPick ? 'button' : 'div'}
          type={onPick ? 'button' : undefined}
          onClick={onPick ? () => onPick(index) : undefined}
          className={onPick ? 'dt-press' : undefined}
          sx={{ appearance: 'none', font: 'inherit', color: 'inherit', textAlign: 'left', width: '100%', minHeight: 52, display: 'flex', alignItems: 'center', gap: 1.25, px: 1.25, py: 0.75, borderRadius: '14px', border: `2px solid ${withAlpha(hot ? C.green : C.white, hot ? 0.75 : 0.16)}`, background: withAlpha(hot ? C.green : C.night, hot ? 0.14 : 0.6), cursor: onPick ? 'pointer' : 'default', touchAction: 'manipulation' }}
        >
          <Box component="span" sx={{ ...TITLE, fontSize: '1.3rem', width: 34, flexShrink: 0, color: C.gold }}>{index + 1}º</Box>
          <Box component="span" sx={{ flex: 1, minWidth: 0 }}>
            <Box component="span" sx={{ display: 'block', fontWeight: 700, fontSize: '1.1rem', lineHeight: 1.2 }}>{item.name}</Box>
            {item.aliases && item.aliases.length > 0 && <Box component="span" sx={{ display: 'block', fontSize: '0.85rem', color: C.champagne, lineHeight: 1.25 }}>vale: {item.aliases.join(', ')}</Box>}
          </Box>
          {item.detail && <Box component="span" sx={{ flexShrink: 0, maxWidth: '36%', textAlign: 'right', fontSize: '0.85rem', fontWeight: 600, color: withAlpha(C.white, 0.8) }}>{item.detail}</Box>}
        </Box>
      ))}
    </Box>
  )
}

function ReaderPanel({ state, players, mine, myInput, now, send }: Props) {
  const { seconds } = useCountdown(state.phase === 'turn' ? state.deadline : null, now, GRACE_MS)
  const sent = myInput?.say === true || myInput?.all === true
  const last = lastSpeaker(state)
  return (
    <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 1.25, py: 1, textAlign: 'center' }}>
      <Box>
        <Typography sx={{ ...TITLE, fontSize: '1.5rem', color: C.gold }}>📜 Você é o leitor</Typography>
        <Typography sx={{ fontWeight: 600 }}>Não comente nada. Nem com a sobrancelha.</Typography>
      </Box>
      <Theme state={state} />
      {state.phase === 'turn' && (
        <BigButton color={TEAL} disabled={sent} onPress={() => send({ say: true, at: Math.round(now()) })} sub={`se esquecer de tocar${seconds === null ? '' : ` · ${seconds} s`}`}>
          {nameOf(players, state.turn)} falou
        </BigButton>
      )}
      {(state.phase === 'last' || (state.phase === 'turn' && state.trail.length >= ALL_FROM)) && (
        <BigButton color={C.gold} disabled={sent} onPress={() => send({ all: true })} sub={state.phase === 'last' ? `ou alguém duvida de ${nameOf(players, last)}?` : 'os dez itens já foram ditos'}>
          Saíram todos 🎉
        </BigButton>
      )}
      {mine?.list && <SecretList list={mine.list} />}
    </Box>
  )
}

const CHOICE = { appearance: 'none', font: 'inherit', flex: 1, minHeight: 62, borderRadius: '16px', border: 'none', cursor: 'pointer', fontWeight: 800, fontSize: '1.15rem', lineHeight: 1.15, touchAction: 'manipulation' } as const

function VerdictButtons({ send }: { send: (kind: 'out' | 'repeat') => void }) {
  return (
    <Box sx={{ display: 'flex', gap: 1, width: '100%' }}>
      <Box component="button" type="button" className="dt-press" onClick={() => send('out')} sx={{ ...CHOICE, background: C.coral, color: C.night }}>❌ Não tá</Box>
      <Box component="button" type="button" className="dt-press" onClick={() => send('repeat')} sx={{ ...CHOICE, background: C.violet, color: C.white }}>🔁 Já tinham falado</Box>
    </Box>
  )
}

function ReaderVerdict({ state, players, mine, myInput, send }: Props) {
  const [swap, setSwap] = useState(false)
  if (!state.doubt || myInput) return <Page><Typography sx={{ ...TITLE, fontSize: '2rem', color: C.gold }}>Anotado! Olhe a TV.</Typography></Page>
  const { by, target } = state.doubt
  // Quem está na vez pode ter falado sem dar tempo de tocar em FALEI.
  const other = state.turn !== null && state.turn !== by && state.turn !== target ? state.turn : null
  const answer = (kind: 'in' | 'out' | 'repeat', item: number | null = null) => {
    send({ verdict: kind, item, swap: swap && other !== null })
    buzz(50)
  }
  return (
    <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 1.25, py: 1, textAlign: 'center' }}>
      <Typography className="dt-pop" sx={{ ...TITLE, fontSize: '1.6rem', color: C.gold }}>{nameOf(players, by)} duvidou de {nameOf(players, swap && other !== null ? other : target)}!</Typography>
      {other !== null && (
        <Box component="button" type="button" onClick={() => setSwap(!swap)} sx={{ appearance: 'none', font: 'inherit', minHeight: 44, borderRadius: '999px', border: `2px solid ${withAlpha(C.cyan, 0.6)}`, background: 'transparent', color: C.white, fontWeight: 600, fontSize: '0.95rem', cursor: 'pointer' }}>
          Era de {nameOf(players, swap ? target : other)}? Toque para trocar
        </Box>
      )}
      <VerdictButtons send={answer} />
      <Typography sx={{ fontWeight: 700, color: C.green }}>✅ Tá na lista? Toque no item:</Typography>
      {mine?.list && <SecretList list={mine.list} hot onPick={(index) => answer('in', index)} />}
    </Box>
  )
}

function PairVerdict({ state, players, myInput, send }: Props) {
  if (!state.doubt || myInput) return <Page><Typography sx={{ ...TITLE, fontSize: '1.9rem', color: C.gold }}>Anotado! Falta o outro concordar.</Typography></Page>
  const answer = (kind: 'in' | 'out' | 'repeat', item: number | null = null) => send({ verdict: kind, item })
  return (
    <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 1.25, py: 1, textAlign: 'center' }}>
      <Typography sx={{ ...TITLE, fontSize: '1.5rem', color: C.gold }}>
        {state.split ? 'Vocês não concordaram. O host decide!' : `O que ${nameOf(players, state.doubt.target)} falou está na lista?`}
      </Typography>
      <VerdictButtons send={answer} />
      <Typography sx={{ fontWeight: 700, color: C.green }}>✅ Tá na lista? Toque no item:</Typography>
      {state.reveal && <SecretList list={state.reveal} hot onPick={(index) => answer('in', index)} />}
    </Box>
  )
}

// ---------------------------------------------------------------------------
// Resultado e fim
// ---------------------------------------------------------------------------

function ResultPanel({ state, players, me }: Props) {
  const { verdict } = state
  if (!verdict) return <Page><Typography sx={{ ...TITLE, fontSize: '1.8rem' }}>Olhe a TV!</Typography></Page>
  const mine = verdict.loser !== null && verdict.loser === me?.id
  const won = verdict.winner !== null && verdict.winner === me?.id
  return (
    <Page>
      <Typography className="dt-pop" sx={{ ...TITLE, fontSize: '2.2rem', color: verdict.kind === 'in' || verdict.kind === 'all' ? C.green : verdict.kind === 'cancel' ? C.champagne : C.coral }}>{HEADLINE[verdict.kind]}</Typography>
      {verdict.name && <Typography sx={{ ...TITLE, fontSize: '1.4rem' }}>{(verdict.item ?? 0) + 1}º {verdict.name}</Typography>}
      <Typography className={mine ? 'dt-hit' : undefined} sx={{ ...TITLE, fontSize: '1.7rem', color: mine ? C.pink : C.white }}>
        {mine ? `Você ${lostText(verdict.cost)}` : won ? 'Mandou bem!' : verdict.loser === null ? 'Ninguém perde vida' : `${nameOf(players, verdict.loser)} ${lostText(verdict.cost)}`}
      </Typography>
      <Typography sx={{ fontWeight: 600, color: C.champagne }}>{mine && livesOf(state, verdict.loser ?? -1) === 0 ? 'Você está fora, mas vira leitor!' : whyText(verdict, players)}</Typography>
      {me && <Hearts state={state} id={me.id} />}
    </Page>
  )
}

function FinalPanel({ state, me }: Props) {
  const avatar = useAvatar({ id: me?.id, name: me?.name })
  const row = finalRanking(state).find((entry) => entry.id === me?.id)
  const mine = awards(state).filter((award) => award.id === me?.id)
  return (
    <Page>
      <ChristmasAvatar avatar={avatar} size={130} animated title="" />
      <Typography sx={{ ...TITLE, fontSize: '2.3rem', color: C.gold }}>{row?.place === 1 ? 'Você venceu! 🎆' : row ? `Você ficou em ${row.place}º` : 'Fim de jogo!'}</Typography>
      <Typography sx={{ fontWeight: 600 }}>{row?.place === 1 ? 'Ninguém duvida mais de você.' : 'Duvido que você ganhe a próxima.'}</Typography>
      {mine.map((award) => (
        <Box key={award.key} sx={{ width: '100%', p: 1.5, borderRadius: '18px', border: `2px solid ${withAlpha(C.gold, 0.6)}`, background: withAlpha(C.gold, 0.12) }}>
          <Typography sx={{ ...TITLE, fontSize: '1.3rem', color: C.gold }}>{award.icon} {award.title}</Typography>
          <Typography sx={{ fontWeight: 600 }}>{award.detail}</Typography>
        </Box>
      ))}
    </Page>
  )
}
