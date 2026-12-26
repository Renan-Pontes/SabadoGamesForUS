import { useEffect, useRef, type ReactNode } from 'react'
import { Box, Typography } from '@mui/material'
import { paceDelay } from '../../../lib/spokenLines'
import { ChristmasAvatar, useAvatar } from '../../../natal/avatars'
import { launchFireworks } from '../../../virada/fireworks'
import { fadeMeme, hushMusic, playMassacre, playMeme, playSfx, speakFestive, useMusic } from '../../audio'
import { GRACE_MS, listNames, nameOf } from '../../engine/helpers'
import type { HPlayer, HalloweenViewProps } from '../../engine/types'
import { useCountdown, useServerNow } from '../../framework/clockHooks'
import { useSuppressScares } from '../../scare'
import { FESTIVE_ROUND_FONT, VIRADA_COLORS, withAlpha } from '../../ui'
import { lembraLista } from './baralho'
import './duvido.css'
import type { State } from './engine'
import { aliveIds, lastSpeaker, livesOf } from './regras'
import { CATEGORY, HEADLINE, NOTE_MS, awards, finalRanking, lostText, noteText, seatAt, whyText } from './view'
import { spokenFor } from './voice'

/**
 * TV do Duvido!: a roda com o holofote em quem fala, o tabuleiro fechado do
 * top 10 (que treme conforme as falas passam) e o carimbo do DUVIDO.
 */

type Props = HalloweenViewProps<State>

const C = VIRADA_COLORS
const TEAL = '#2fd4c4'
const TITLE = { fontFamily: FESTIVE_ROUND_FONT, fontWeight: 700, lineHeight: 1.05, color: C.white } as const
const SHADOW = '0 5px 0 rgba(0,0,0,0.35)'
/** Intervalo entre uma posição e outra na revelação (do 10º ao 1º). */
const OPEN_MS = 650

export default function Tv(props: Props) {
  const { state } = props
  const ours = Array.isArray(state.trail) && Boolean(state.list)
  const hot = ours && !state.over && (state.phase === 'doubt' || state.phase === 'verdict' || state.phase === 'suspense' || (state.phase === 'turn' && state.trail.length >= 6))
  useMusic(ours && state.over ? 'festa' : hot ? 'contagem' : 'virada')
  useSuppressScares(ours && state.phase !== 'turn' && state.phase !== 'intro')
  if (!ours) {
    return (
      <Box sx={{ flex: 1, display: 'grid', placeItems: 'center' }}>
        <Typography sx={{ ...TITLE, fontSize: '4rem', color: TEAL }}>🔟 Escolhendo as listas…</Typography>
      </Box>
    )
  }
  return (
    <>
      <Sounds state={state} />
      {state.over ? <FinalBoard {...props} /> : <Table {...props} />}
    </>
  )
}

/** Efeitos e voz: um por momento. */
function Sounds({ state }: { state: State }) {
  const lastSpoke = useRef<number | null>(null)
  const moment = `${state.phase}-${state.over}-${state.seq}`
  const line = spokenFor(state)
  const kind = state.verdict?.kind ?? null
  const listId = state.list.id
  const doubled = state.verdict?.item ?? null
  /** Perdeu a última vida: está fora. */
  const out = state.verdict?.loser != null && livesOf(state, state.verdict.loser) <= 0
  /** Duvidou errado, caiu e deixou só um na roda: entregou a vitória. */
  const handed = kind === 'in' && out && aliveIds(state).length === 1
  /** Acusado na última vida, e estava certo: virada. */
  const comeback = kind === 'in' && state.verdict?.winner != null && livesOf(state, state.verdict.winner) === 1
  useEffect(() => {
    const [phase, over] = moment.split('-')
    if (over === 'true') {
      playSfx('win')
      playSfx('cheer', { delay: 0.8 })
      launchFireworks({ size: 'finale' })
      return
    }
    const timers: ReturnType<typeof setTimeout>[] = []
    if (phase !== 'reveal') fadeMeme('aranha')
    if (phase !== 'result') {
      fadeMeme('memoria')
      fadeMeme('giorno')
      fadeMeme('loveme')
    }
    if (phase === 'intro') {
      lembraLista(listId)
      playSfx('whoosh', { volume: 0.6 })
      playSfx('chime', { volume: 0.6, delay: 0.3 })
    } else if (phase === 'turn') playSfx('pop', { volume: 0.6 })
    else if (phase === 'last') playSfx('horn', { volume: 0.5 })
    else if (phase === 'doubt') {
      const dexter = playMeme('dexter', { gap: false })
      if (dexter > 0) hushMusic(dexter)
      else {
        playSfx('gong', { volume: 0.9 })
        playSfx('boom', { volume: 0.7, delay: 0.1 })
      }
    } else if (phase === 'suspense') {
      fadeMeme('dexter')
      playSfx('drumroll', { volume: 0.8 })
    } else if (phase === 'result') {
      if (kind === 'in') {
        playSfx('ding')
        playSfx('cheer', { volume: 0.7, delay: 0.3 })
        if (handed || comeback) hushMusic(playMeme(handed ? 'loveme' : 'giorno', { delay: 0.2 }))
        launchFireworks({ size: 'small', x: 0.75, y: 0.35 })
      } else if (kind === 'all') {
        playSfx('cheer')
        launchFireworks({ size: 'big' })
      } else if (kind !== 'cancel') {
        playSfx('buzzer', { volume: 0.8 })
        const seconds = out ? playMassacre({ delay: 0.5 }) : kind === 'repeat' ? playMeme('memoria', { delay: 0.5 }) : 0
        if (seconds > 0) hushMusic(seconds + 0.5)
        else playSfx('fail', { volume: 0.6, delay: 0.5 })
      }
    } else if (phase === 'reveal') {
      hushMusic(playMeme('aranha'))
      for (let index = 9; index >= 0; index -= 1) {
        if (index === doubled) continue
        timers.push(setTimeout(() => playSfx(index === 0 ? 'ding' : 'tick', { volume: 0.6 }), (9 - index) * OPEN_MS))
      }
    }
    return () => timers.forEach(clearTimeout)
    // Uma vez por momento; o VAR mudar o veredito não toca tudo de novo.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [moment])

  const wait = state.over ? 1800 : state.phase === 'intro' ? 700 : 400
  useEffect(() => {
    if (!line) return
    let stop: (() => void) | null = null
    // Só o tema espera a fala anterior; o resultado não pode chegar atrasado.
    const delay = moment.startsWith('intro') ? paceDelay(wait, lastSpoke.current, Date.now(), 4000) : wait
    const timer = setTimeout(() => {
      lastSpoke.current = Date.now()
      stop = speakFestive(line)
    }, delay)
    return () => {
      clearTimeout(timer)
      stop?.()
    }
  }, [moment, line, wait])
  return null
}

// ---------------------------------------------------------------------------
// A mesa
// ---------------------------------------------------------------------------

function Table(props: Props) {
  const { state, players, now } = props
  const category = CATEGORY[state.list.category]
  return (
    <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 1.5, position: 'relative' }}>
      <Box key={state.list.id} className="dt-rise" sx={{ textAlign: 'center' }}>
        <Typography sx={{ fontWeight: 800, fontSize: '1.7rem', letterSpacing: '0.1em', color: state.finale || state.cost > 1 ? C.gold : C.champagne }}>
          {state.finale ? '🏁 GRANDE FINAL · ' : ''}LISTA {state.round} · {category?.icon} {category?.label.toUpperCase()}{state.cost > 1 ? ' · ERRO VALE 2 VIDAS!' : ''}
        </Typography>
        <Typography sx={{ ...TITLE, fontSize: state.list.title.length > 46 ? '3.3rem' : '4.2rem', color: TEAL, textShadow: `${SHADOW}, 0 0 34px ${withAlpha(TEAL, 0.5)}` }}>{state.list.title}</Typography>
      </Box>
      <Box sx={{ flex: 1, minHeight: 700, display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 620px', gap: 3 }}>
        <Ring {...props} />
        <Board state={state} />
      </Box>
      <Note state={state} players={players} now={now} />
    </Box>
  )
}

function Ring(props: Props) {
  const { state, players } = props
  const total = state.ring.length
  const focus = state.phase === 'turn' ? state.turn : state.phase === 'intro' ? state.starter : null
  const seat = focus === null ? null : seatAt(state.ring.indexOf(focus), total)
  const size = total > 11 ? 84 : total > 7 ? 100 : 118
  return (
    <Box sx={{ position: 'relative' }}>
      <Box aria-hidden sx={{ position: 'absolute', left: '13%', right: '13%', top: '15%', bottom: '19%', borderRadius: '50%', background: `radial-gradient(ellipse at 50% 40%, ${withAlpha(TEAL, 0.2)}, ${withAlpha(C.night, 0.75)} 72%)`, border: `4px solid ${withAlpha(TEAL, 0.4)}` }} />
      {seat && <Beam x={seat.x} y={seat.y} />}
      {state.ring.map((id, index) => (
        <Seat key={id} id={id} state={state} players={players} size={size} place={seatAt(index, total)} focused={id === focus} />
      ))}
      <Box sx={{ position: 'absolute', left: '19%', right: '19%', top: '20%', bottom: '24%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', gap: 1 }}>
        <Middle {...props} />
      </Box>
    </Box>
  )
}

/** O holofote: um facho do meio da roda até a pessoa. */
function Beam({ x, y }: { x: number; y: number }) {
  // Abre 8% para cada lado, na perpendicular do facho.
  const [dx, dy] = [x - 50, y - 50]
  const length = Math.hypot(dx, dy) || 1
  const [wx, wy] = [(-dy / length) * 8, (dx / length) * 8]
  return (
    <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'visible' }}>
      <polygon key={`${x}-${y}`} className="dt-glow" points={`50,50 ${x - wx},${y - wy} ${x + wx},${y + wy}`} fill={withAlpha(C.gold, 0.22)} />
      <ellipse cx={x} cy={y} rx={9} ry={11} fill={withAlpha(C.gold, 0.16)} />
    </svg>
  )
}

function Seat({ id, state, players, size, place, focused }: { id: number; state: State; players: HPlayer[]; size: number; place: { x: number; y: number }; focused: boolean }) {
  const name = nameOf(players, id)
  const avatar = useAvatar({ id, name })
  const lives = livesOf(state, id)
  const reader = state.reader === id
  const online = players.some((player) => player.id === id && player.online)
  const hit = (state.phase === 'result' || state.phase === 'reveal') && state.verdict?.loser === id
  const inDoubt = (state.phase === 'doubt' || state.phase === 'verdict' || state.phase === 'suspense') && state.doubt
  const accused = inDoubt && state.doubt?.target === id
  // Durante o carimbo ainda não se sabe quem tocou primeiro.
  const accuser = inDoubt && state.phase !== 'doubt' && state.doubt?.by === id
  const spoke = (state.phase === 'turn' || state.phase === 'last') && lastSpeaker(state) === id
  const lost = hit && state.phase === 'result' ? Math.min(state.lastCall?.taken ?? 0, state.maxLives - lives) : 0
  const halo = focused ? C.gold : accuser ? C.pink : accused ? C.cyan : hit ? C.coral : null
  const tag = !online ? '📵 caiu' : reader ? '📜 leitor' : accuser ? 'duvidou!' : accused || spoke ? 'falou' : null
  return (
    <Box className="dt-seat" sx={{ position: 'absolute', left: `${place.x}%`, top: `${place.y}%`, width: size * 1.75, ml: `${-size * 0.875}px`, mt: `${-size * 0.72}px`, display: 'flex', flexDirection: 'column', alignItems: 'center', transform: focused || accuser || accused ? 'scale(1.12)' : 'scale(1)', opacity: lives || reader ? 1 : 0.55, zIndex: halo ? 3 : 2 }}>
      <Box className={hit && state.phase === 'result' ? 'dt-hit' : undefined} sx={{ position: 'relative', borderRadius: '50%', lineHeight: 0, boxShadow: halo ? `0 0 0 6px ${halo}, 0 0 40px ${halo}` : `0 0 0 3px ${withAlpha(C.white, 0.2)}` }}>
        <ChristmasAvatar avatar={avatar} size={size} animated={lives > 0} frozen={!lives && !reader} title="" />
        {tag && (
          <Box key={tag} className="dt-pop" sx={{ position: 'absolute', bottom: -8, left: '50%', ml: '-65px', width: 130, textAlign: 'center' }}>
            <Box component="span" sx={{ display: 'inline-block', px: 1.25, py: 0.25, borderRadius: '999px', fontSize: '1.25rem', fontWeight: 800, lineHeight: 1.2, whiteSpace: 'nowrap', color: C.night, background: accuser ? C.pink : reader ? C.champagne : C.cyan }}>{tag}</Box>
          </Box>
        )}
      </Box>
      <Typography noWrap sx={{ ...TITLE, maxWidth: '100%', mt: 1.25, fontSize: size > 90 ? '1.8rem' : '1.55rem', color: focused ? C.gold : C.white, textShadow: '0 2px 6px rgba(0,0,0,0.8)' }}>{name}</Typography>
      <Box sx={{ display: 'flex', gap: '3px', fontSize: size > 90 ? '1.6rem' : '1.35rem', lineHeight: 1, height: '1.1em' }} aria-label={`${lives} vidas`}>
        {lives + lost === 0 ? (
          <Box component="span" sx={{ fontSize: '1.2rem', fontWeight: 700, color: C.champagne }}>{reader ? '' : 'fora'}</Box>
        ) : (
          Array.from({ length: state.maxLives }, (_, index) => (
            <Box key={index} component="span" className={index >= lives && index < lives + lost ? 'dt-heart-lost' : undefined} sx={{ color: index < lives + lost ? C.pink : withAlpha(C.white, 0.2), textShadow: index < lives ? `0 0 10px ${withAlpha(C.pink, 0.7)}` : 'none' }}>♥</Box>
          ))
        )}
      </Box>
    </Box>
  )
}

function Face({ id, players, size, color }: { id: number; players: HPlayer[]; size: number; color: string }) {
  const avatar = useAvatar({ id, name: nameOf(players, id) })
  return (
    <Box sx={{ borderRadius: '50%', lineHeight: 0, boxShadow: `0 0 0 7px ${color}, 0 0 44px ${withAlpha(color, 0.8)}` }}>
      <ChristmasAvatar avatar={avatar} size={size} animated title="" />
    </Box>
  )
}

const nameSize = (name: string, big: number) => `${Math.min(big, (big * 9) / Math.max(1, name.length))}rem`

function Middle({ state, players, now }: Props) {
  const { seconds } = useCountdown(state.deadline, now, state.phase === 'turn' ? GRACE_MS : 0)
  const late = state.phase === 'turn' && seconds !== null && seconds <= 5 && seconds > 0
  useEffect(() => {
    if (late) playSfx('tick', { volume: 0.8 })
  }, [late, seconds])
  const last = lastSpeaker(state)
  const by = nameOf(players, state.doubt?.by)
  const target = nameOf(players, state.doubt?.target)

  switch (state.phase) {
    case 'intro': {
      const name = nameOf(players, state.starter)
      return (
        <>
          <Typography sx={{ fontSize: '2.2rem', fontWeight: 700, color: C.champagne }}>{state.waits ? 'Esperando a turma voltar…' : 'Quem começa é'}</Typography>
          <Typography className="dt-pop" sx={{ ...TITLE, fontSize: nameSize(name, 6), color: C.gold, textShadow: SHADOW }}>{name}</Typography>
          <Typography sx={{ fontSize: '2rem', fontWeight: 700, color: C.white }}>{state.reader === null ? '📜 A lista abre aqui quando alguém duvidar' : `📜 ${nameOf(players, state.reader)} está com a lista`}</Typography>
        </>
      )
    }
    case 'turn': {
      const name = nameOf(players, state.turn)
      return (
        <>
          <Typography sx={{ fontSize: '2.3rem', fontWeight: 800, letterSpacing: '0.08em', color: C.champagne }}>É A VEZ DE</Typography>
          <Typography key={state.inputKey} className="dt-pop" sx={{ ...TITLE, fontSize: nameSize(name, 7.2), color: C.gold, textShadow: `${SHADOW}, 0 0 40px ${withAlpha(C.gold, 0.5)}` }}>{name}</Typography>
          <Typography className={late ? 'dt-suspense' : undefined} sx={{ ...TITLE, fontSize: '5rem', color: late ? C.coral : C.white }}>{seconds}</Typography>
          <Typography sx={{ fontSize: '2rem', fontWeight: 700, color: C.white }}>{last === null ? 'Fale um item em voz alta!' : <>Fale outro ou duvide de <Box component="b" sx={{ color: C.cyan }}>{nameOf(players, last)}</Box></>}</Typography>
        </>
      )
    }
    case 'last':
      return (
        <>
          <Typography className="dt-pop" sx={{ ...TITLE, fontSize: '5rem', color: C.gold, textShadow: SHADOW }}>Dez falas!</Typography>
          <Typography sx={{ fontSize: '2.3rem', fontWeight: 700, color: C.white }}>Última chance de duvidar de <Box component="b" sx={{ color: C.cyan }}>{nameOf(players, last)}</Box></Typography>
          <Typography sx={{ ...TITLE, fontSize: '4.4rem' }}>{seconds}</Typography>
        </>
      )
    case 'doubt':
      return <Stamp />
    case 'verdict':
    case 'suspense':
      return (
        <>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 4, mb: 2 }}>
            <Versus label="duvidou" name={by} color={C.pink}>{state.doubt && <Face id={state.doubt.by} players={players} size={150} color={C.pink} />}</Versus>
            <Typography className="dt-beat" sx={{ ...TITLE, fontSize: '4rem' }}>⚡</Typography>
            <Versus label="falou" name={target} color={C.cyan}>{state.doubt && <Face id={state.doubt.target} players={players} size={150} color={C.cyan} />}</Versus>
          </Box>
          {state.phase === 'suspense' ? (
            <Typography className="dt-suspense" sx={{ ...TITLE, fontSize: '4.6rem', color: C.gold, textShadow: SHADOW }}>SERÁ QUE TÁ?</Typography>
          ) : (
            <Typography className="dt-beat" sx={{ fontSize: '2.4rem', fontWeight: 700, color: C.champagne }}>
              {state.reader !== null
                ? `📜 ${nameOf(players, state.reader)} está conferindo…`
                : state.split
                  ? `Sem acordo! ${nameOf(players, players.find((player) => player.isHost)?.id)} decide no celular`
                  : 'Olhem a lista e respondam no celular'}
            </Typography>
          )}
        </>
      )
    case 'result':
    case 'reveal':
      return <Outcome state={state} players={players} />
    default:
      return null
  }
}

function Versus({ label, name, color, children }: { label: string; name: string; color: string; children: ReactNode }) {
  return (
    <Box className="dt-pop" sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: 240 }}>
      {children}
      <Typography noWrap sx={{ ...TITLE, maxWidth: '100%', fontSize: '2.5rem', mt: 2 }}>{name}</Typography>
      <Typography sx={{ fontSize: '1.7rem', fontWeight: 800, color }}>{label}</Typography>
    </Box>
  )
}

function Stamp() {
  return (
    <Box className="dt-stamp" sx={{ px: 5, py: 1, border: `14px solid ${C.pink}`, borderRadius: '30px', background: withAlpha(C.night, 0.88), boxShadow: `0 0 90px ${withAlpha(C.pink, 0.8)}`, zIndex: 8 }}>
      <Typography sx={{ ...TITLE, fontSize: '9.5rem', letterSpacing: '0.02em', color: C.pink, whiteSpace: 'nowrap' }}>DUVIDO!</Typography>
    </Box>
  )
}

function Outcome({ state, players }: { state: State; players: HPlayer[] }) {
  const { verdict } = state
  if (!verdict) return null
  const good = verdict.kind === 'in' || verdict.kind === 'all'
  const color = good ? C.green : verdict.kind === 'cancel' ? C.champagne : C.coral
  const loser = nameOf(players, verdict.loser)
  const out = verdict.loser !== null && livesOf(state, verdict.loser) === 0
  return (
    <>
      <Typography key={verdict.kind} className="dt-stamp" sx={{ ...TITLE, fontSize: HEADLINE[verdict.kind].length > 13 ? '4.2rem' : '5.8rem', color, textShadow: `${SHADOW}, 0 0 44px ${withAlpha(color, 0.6)}`, mb: 2 }}>{HEADLINE[verdict.kind]}</Typography>
      {verdict.name && <Typography className="dt-rise" sx={{ ...TITLE, fontSize: '2.9rem' }}>{(verdict.item ?? 0) + 1}º {verdict.name}{verdict.kind === 'repeat' ? ', de novo' : ''}</Typography>}
      {verdict.loser !== null && (
        <Typography key={verdict.loser} className="dt-rise" sx={{ ...TITLE, fontSize: '3.4rem', color: C.pink }}>
          💔 {loser} {out ? 'está fora!' : lostText(verdict.cost)}
        </Typography>
      )}
      <Typography sx={{ fontSize: '1.95rem', fontWeight: 600, color: C.champagne }}>{whyText(verdict, players)}</Typography>
    </>
  )
}

// ---------------------------------------------------------------------------
// O tabuleiro do top 10
// ---------------------------------------------------------------------------

function Board({ state }: { state: State }) {
  const said = state.trail.length
  const talking = state.phase === 'turn' || state.phase === 'last'
  const tension = !talking || said < 2 ? 0 : said < 5 ? 1 : said < 8 ? 2 : 3
  const heat = Math.min(1, said / 10)
  const hit = (state.phase === 'result' || state.phase === 'reveal') ? state.verdict?.item ?? null : null
  // Sem leitor, a lista abre já na dúvida; com leitor, só na revelação.
  const list = state.phase === 'reveal' || state.phase === 'verdict' || hit !== null ? state.reveal : null
  const openAll = state.reveal !== null && (state.phase === 'reveal' || state.phase === 'verdict')
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.25, minHeight: 0 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, minHeight: 50 }}>
        <Typography sx={{ ...TITLE, fontSize: '2.2rem', color: heat > 0.6 ? C.coral : C.champagne, whiteSpace: 'nowrap' }}>{openAll ? 'O TOP 10' : `${said} de 10 falados`}</Typography>
        {openAll ? (
          <Typography noWrap sx={{ fontSize: '1.4rem', fontWeight: 600, color: C.champagne }}>{state.reveal ? `Fonte: ${state.reveal.source}${state.reveal.year ? `, ${state.reveal.year}` : ''}` : ''}</Typography>
        ) : (
          <Box aria-hidden sx={{ display: 'flex', gap: '7px' }}>
            {Array.from({ length: 10 }, (_, index) => (
              <Box key={`${index}-${index < said}`} className={index < said ? 'dt-bulb-on' : undefined} sx={{ width: 23, height: 23, borderRadius: '50%', background: index < said ? (index < 4 ? C.gold : index < 7 ? C.coral : C.pink) : withAlpha(C.white, 0.14), boxShadow: index < said ? `0 0 14px ${index < 7 ? C.gold : C.pink}` : 'none' }} />
            ))}
          </Box>
        )}
      </Box>
      <Box className={tension ? `dt-shake-${tension}` : undefined} sx={{ flex: 1, display: 'grid', gridTemplateRows: 'repeat(10, minmax(0, 1fr))', gap: '8px', perspective: '900px' }}>
        {Array.from({ length: 10 }, (_, index) => {
          const item = list?.items[index]
          const lit = hit === index
          const open = item !== undefined && (openAll || lit)
          const gold = index === 0
          return (
            <Box
              key={`${index}-${open}`}
              className={open ? 'dt-row' : undefined}
              // O 10º abre primeiro; a posição que já estava acesa não espera.
              style={open && openAll && !lit ? { animationDelay: `${(9 - index) * (state.phase === 'reveal' ? OPEN_MS : 90)}ms` } : undefined}
              sx={{ display: 'flex', alignItems: 'center', gap: 2, px: 2, minHeight: 58, borderRadius: '16px', background: lit ? `linear-gradient(90deg, ${C.green}, ${TEAL})` : open ? withAlpha(gold ? C.gold : C.sea, gold ? 0.28 : 0.85) : `linear-gradient(90deg, ${withAlpha(TEAL, 0.2 - heat * 0.1)}, ${withAlpha(C.pink, 0.08 + heat * 0.34)}), ${withAlpha(C.night, 0.6)}`, border: `3px solid ${lit ? C.white : gold && open ? C.gold : withAlpha(heat > 0.6 ? C.coral : TEAL, 0.4)}`, color: lit ? C.night : C.white, boxShadow: lit ? `0 0 44px ${withAlpha(C.green, 0.8)}` : 'none' }}
            >
              <Typography sx={{ ...TITLE, fontSize: '2.2rem', width: 62, flexShrink: 0, color: lit ? C.night : C.gold }}>{index + 1}º</Typography>
              {open ? (
                <>
                  <Typography sx={{ ...TITLE, flex: 1, minWidth: 0, fontSize: item.name.length > 24 ? '1.45rem' : '1.95rem', color: lit ? C.night : C.white }}>{item.name}</Typography>
                  {item.detail && <Typography sx={{ flexShrink: 0, maxWidth: 210, textAlign: 'right', fontSize: item.detail.length > 18 ? '1.2rem' : '1.45rem', lineHeight: 1.1, fontWeight: 700, color: lit ? C.night : C.champagne }}>{item.detail}</Typography>}
                </>
              ) : (
                <Typography aria-hidden sx={{ ...TITLE, flex: 1, fontSize: '1.9rem', letterSpacing: '0.5em', color: withAlpha(C.white, 0.28) }}>?????</Typography>
              )}
            </Box>
          )
        })}
      </Box>
    </Box>
  )
}

/** "O VAR mudou": aviso curto depois de uma correção do host. */
function Note({ state, players, now }: Pick<Props, 'state' | 'players' | 'now'>) {
  const t = useServerNow(now, 500)
  const { note } = state
  const show = note !== null && t - note.at < NOTE_MS
  const n = note?.n ?? 0
  useEffect(() => {
    if (show && n) playSfx('horn', { volume: 0.5 })
  }, [show, n])
  if (!note || !show) return null
  return (
    <Box key={n} className="dt-rise" sx={{ position: 'absolute', left: 0, right: 0, bottom: 10, display: 'flex', justifyContent: 'center', zIndex: 12, pointerEvents: 'none' }}>
      <Box sx={{ px: 4, py: 1.5, borderRadius: '22px', border: `4px solid ${C.gold}`, background: C.night, boxShadow: '0 14px 50px rgba(0,0,0,0.6)' }}>
        <Typography sx={{ ...TITLE, fontSize: '2.6rem' }}><Box component="span" sx={{ color: C.gold }}>📺 O VAR mudou:</Box> {noteText(note, players)}</Typography>
      </Box>
    </Box>
  )
}

// ---------------------------------------------------------------------------
// Fim
// ---------------------------------------------------------------------------

function FinalBoard({ state, players }: Props) {
  const list = finalRanking(state)
  const champions = list.filter((row) => row.place === 1)
  const prizes = awards(state)
  return (
    <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
      <Box className="dt-rise" sx={{ display: 'flex', alignItems: 'center', gap: 5 }}>
        <Box className="dt-beat" sx={{ display: 'flex', gap: 3 }}>
          {champions.slice(0, 4).map((row) => <Face key={row.id} id={row.id} players={players} size={champions.length > 1 ? 150 : 230} color={C.gold} />)}
        </Box>
        <Box>
          <Typography sx={{ ...TITLE, fontSize: champions.length > 2 ? '4rem' : '6.4rem', color: C.gold, textShadow: `${SHADOW}, 0 0 44px ${withAlpha(C.gold, 0.6)}` }}>
            {listNames(champions.map((row) => nameOf(players, row.id)))} {champions.length > 1 ? 'venceram!' : 'venceu!'}
          </Typography>
          <Typography sx={{ fontSize: '2.3rem', fontWeight: 600, color: C.champagne }}>Duvido que alguém ganhe a próxima.</Typography>
        </Box>
      </Box>
      <Box sx={{ display: 'grid', gridTemplateColumns: prizes.length ? '1.25fr 1fr' : '1fr', gap: 5, width: '100%', maxWidth: 1680, alignItems: 'center' }}>
        <Box sx={{ display: 'grid', gridTemplateColumns: list.length > 6 ? '1fr 1fr' : '1fr', gap: 1.25 }}>
          {list.map((row, index) => <RankLine key={row.id} row={row} index={index} players={players} />)}
        </Box>
        {prizes.length > 0 && (
          <Box sx={{ display: 'grid', gap: 1.5 }}>
            {prizes.map((prize, index) => (
              <Box key={prize.key} className="dt-pop" style={{ animationDelay: `${900 + index * 250}ms` }} sx={{ display: 'flex', alignItems: 'center', gap: 2.5, p: 2, borderRadius: '22px', border: `2px solid ${withAlpha(TEAL, 0.6)}`, background: withAlpha(C.night, 0.65) }}>
                <Typography sx={{ fontSize: '3.8rem', lineHeight: 1 }}>{prize.icon}</Typography>
                <Box sx={{ minWidth: 0 }}>
                  <Typography sx={{ ...TITLE, fontSize: '2.1rem', color: TEAL }}>{prize.title}</Typography>
                  <Typography sx={{ fontSize: '1.8rem', fontWeight: 600, lineHeight: 1.2, color: C.white }}>{nameOf(players, prize.id)}: {prize.detail}</Typography>
                </Box>
              </Box>
            ))}
          </Box>
        )}
      </Box>
    </Box>
  )
}

function RankLine({ row, index, players }: { row: ReturnType<typeof finalRanking>[number]; index: number; players: HPlayer[] }) {
  const name = nameOf(players, row.id)
  const avatar = useAvatar({ id: row.id, name })
  return (
    <Box className="dt-pop" style={{ animationDelay: `${300 + index * 80}ms` }} sx={{ display: 'flex', alignItems: 'center', gap: 1.5, px: 2, py: 0.75, borderRadius: '18px', background: withAlpha(row.place === 1 ? C.gold : C.white, row.place === 1 ? 0.24 : 0.08) }}>
      <Typography sx={{ ...TITLE, fontSize: '2rem', width: 62, color: C.champagne }}>{row.place}º</Typography>
      <ChristmasAvatar avatar={avatar} size={52} title="" />
      <Typography noWrap sx={{ ...TITLE, flex: 1, minWidth: 0, fontSize: '2rem' }}>{name}</Typography>
      <Typography sx={{ fontSize: '1.7rem', letterSpacing: '0.05em', color: C.pink }}>{'♥'.repeat(row.lives)}</Typography>
    </Box>
  )
}
