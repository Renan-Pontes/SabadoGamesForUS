import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Box, Button, Typography } from '@mui/material'
import { GRACE_MS, nameOf } from '../../engine/helpers'
import type { HalloweenViewProps } from '../../engine/types'
import { useCountdown } from '../../framework/clockHooks'
import { VIRADA_COLORS } from '../../ui'
import { IMAGES, OPENERS, ideaStart, slotsOf } from './content'
import {
  CROWN_POINTS,
  MAX_CAPTION_CHARS,
  MEME_SLOT,
  cleanTexts,
  finalAwards,
  type FdmMeme,
  type FdmState,
} from './engine'
import Meme from './Meme'
import { meta } from './meta'
import { REACTIONS, memeBox, readDraft, saveDraft, verdict } from './view'

/**
 * Celular da Fábrica de Memes: uma coisa por tela. Na escrita, a prévia do
 * meme fica colada no campo e encolhe quando o teclado abre, para caber foto,
 * campo e botão no que sobra da tela.
 */

const ACCENT = meta.accent
const GOLD = VIRADA_COLORS.gold

type Props = HalloweenViewProps<FdmState>

export default function Phone(props: Props) {
  const { state, me } = props
  if (!me) return null
  if (state.over) return <FinalPanel {...props} />
  switch (state.phase) {
    case 'write':
      // A chave zera o rascunho a cada rodada.
      return <WritePanel key={state.inputKey} {...props} />
    case 'intro':
      return <IntroPanel {...props} />
    case 'vote':
      return <VotePanel key={state.inputKey} {...props} />
    case 'result':
      return <ResultPanel {...props} />
    case 'crown':
      return <CrownPanel {...props} />
    default:
      return <ScorePanel {...props} />
  }
}

// ---------------------------------------------------------------------------
// Peças
// ---------------------------------------------------------------------------

function TopLine({ left, state, now }: { left: string; state: FdmState; now: () => number }) {
  const { seconds } = useCountdown(state.deadline, now, GRACE_MS)
  const urgent = seconds !== null && seconds <= (state.phase === 'write' ? 10 : 4)
  return (
    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
      <Typography sx={{ color: 'var(--text-secondary)', fontWeight: 700 }}>{left}</Typography>
      {seconds !== null && (
        <Typography aria-label={`${seconds} segundos`} sx={{ fontFamily: 'var(--font-numeric)', fontSize: '1.7rem', lineHeight: 1, color: urgent ? VIRADA_COLORS.coral : GOLD }}>
          {seconds} s
        </Typography>
      )}
    </Box>
  )
}

function Photo({ meme, h, hints = false }: { meme: Pick<FdmMeme, 'img' | 'text'>; h: string; hints?: boolean }) {
  return (
    <Box sx={{ mx: 'auto', borderRadius: '10px', overflow: 'hidden', background: '#fffaf0', boxShadow: '0 8px 24px rgba(0,0,0,0.45)', ...memeBox(meme.img, '100%', h) }}>
      <Meme img={meme.img} text={meme.text} hints={hints} />
    </Box>
  )
}

/** Recado grande no meio da tela (fases em que se olha para a TV). */
function Note({ icon, title, children }: { icon: string; title: string; children?: ReactNode }) {
  return (
    <Box sx={{ textAlign: 'center', pt: 4, display: 'flex', flexDirection: 'column', gap: 1.5, alignItems: 'center' }}>
      <Box className="animate-pop-in" sx={{ fontSize: '4.5rem', lineHeight: 1 }}>
        {icon}
      </Box>
      <Typography sx={{ fontFamily: 'var(--font-display)', fontSize: '2rem', lineHeight: 1.1 }}>{title}</Typography>
      {children && (
        <Typography component="div" sx={{ fontSize: '1.1rem', color: 'var(--text-secondary)', lineHeight: 1.35 }}>
          {children}
        </Typography>
      )}
    </Box>
  )
}

const MAIN_BUTTON = {
  minHeight: 52,
  fontSize: '1.15rem',
  fontWeight: 800,
  textTransform: 'none',
  borderRadius: '14px',
  background: ACCENT.main,
  color: ACCENT.contrast,
  '&:hover': { background: ACCENT.light },
} as const

/** Lado a lado em 360 px, sem quebrar: com o teclado aberto cada linha conta. */
const ONE_LINE = { minHeight: 52, px: 1, whiteSpace: 'nowrap', fontSize: '1.02rem', letterSpacing: 0 }
const SIDE_BUTTON = {
  minHeight: 52,
  fontSize: '1rem',
  fontWeight: 700,
  textTransform: 'none',
  borderRadius: '14px',
  borderWidth: 2,
  lineHeight: 1.15,
  color: 'var(--text-primary)',
  borderColor: 'var(--border-medium)',
  '&:hover': { borderWidth: 2 },
} as const

/** Corta no limite sem partir emoji no meio. */
const limit = (text: string) => Array.from(text.replace(/[\r\n]+/g, ' ')).slice(0, MAX_CAPTION_CHARS).join('')

// ---------------------------------------------------------------------------
// Escrita
// ---------------------------------------------------------------------------

function WritePanel({ code, state, me, mine, slots, sendSlot, now }: Props) {
  const id = me?.id ?? 0
  const hand = mine?.imgs ?? state.pool.slice(0, 1)
  const saved = slots[MEME_SLOT]?.[id]
  const sent = saved && saved.k === state.inputKey ? saved : null

  const [draft, setDraft] = useState(() => {
    const kept = readDraft(code, state.inputKey, id)
    if (kept && kept.i < hand.length) return kept
    if (sent && typeof sent.i === 'number' && Array.isArray(sent.t)) return { i: sent.i, t: sent.t.map(String) }
    return { i: 0, t: [] as string[] }
  })
  const [editing, setEditing] = useState(false)
  const [typing, setTyping] = useState(false)
  const [idea, setIdea] = useState(0)
  const panel = useRef<HTMLDivElement>(null)
  const fields = useRef<(HTMLInputElement | null)[]>([])

  const img = hand[Math.min(draft.i, hand.length - 1)] ?? 0
  const image = IMAGES[img] ?? IMAGES[0]
  const labels = slotsOf(image)
  const text = labels.map((_, index) => draft.t[index] ?? '')
  const ready = cleanTexts(text, img)
  const swapsLeft = hand.length - 1 - draft.i

  const update = (next: { i: number; t: string[] }) => {
    setDraft(next)
    saveDraft(code, state.inputKey, id, next)
  }
  const submit = () => {
    if (!ready) return
    sendSlot(MEME_SLOT, { i: draft.i, t: ready })
    setEditing(false)
    setTyping(false)
    for (const field of fields.current) field?.blur()
  }

  // Tempo acabando com legenda no campo e sem apertar "Enviar": manda assim
  // mesmo (a folga do motor espera). Ninguém perde piada por um segundo.
  const { seconds } = useCountdown(state.deadline, now, GRACE_MS)
  const timeIsUp = seconds === 0
  const autoSent = useRef(false)
  const pending = ready && (!sent || editing) ? JSON.stringify({ i: draft.i, t: ready }) : null
  useEffect(() => {
    if (!timeIsUp || !pending || autoSent.current) return
    autoSent.current = true
    sendSlot(MEME_SLOT, JSON.parse(pending) as Record<string, unknown>)
  }, [timeIsUp, pending, sendSlot])

  // Teclado abrindo: sobe o painel para a foto não ficar escondida em cima.
  useEffect(() => {
    if (!typing) return
    const timer = window.setTimeout(() => panel.current?.scrollIntoView({ block: 'start', behavior: 'smooth' }), 280)
    return () => window.clearTimeout(timer)
  }, [typing])

  if (sent && !editing) {
    const sentImg = hand[typeof sent.i === 'number' ? sent.i : 0] ?? img
    const sentText = Array.isArray(sent.t) ? sent.t.map(String) : []
    return (
      <Box>
        <TopLine left={`Rodada ${state.round} de ${state.totalRounds}`} state={state} now={now} />
        <Photo meme={{ img: sentImg, text: sentText }} h="46vh" />
        <Typography className="animate-pop-in" sx={{ mt: 2, textAlign: 'center', fontWeight: 800, fontSize: '1.35rem', color: VIRADA_COLORS.green }}>
          ✓ Meme entregue!
        </Typography>
        <Typography sx={{ mt: 0.5, textAlign: 'center', color: 'var(--text-secondary)' }}>
          {state.acted.length} de {state.roster.length} já entregaram. Não conta para ninguém qual é o seu.
        </Typography>
        <Button fullWidth variant="outlined" onClick={() => setEditing(true)} sx={{ ...SIDE_BUTTON, mt: 2 }}>
          ✏️ Mudar a legenda
        </Button>
      </Box>
    )
  }

  const giveIdea = () => {
    // Primeiro os começos feitos para a foto; depois, os que servem em qualquer uma.
    const starts = [...image.ideas.map((entry) => ideaStart(entry)), ...OPENERS]
    update({ i: draft.i, t: labels.map((_, index) => (index === 0 ? starts[idea % starts.length] : '')) })
    setIdea(idea + 1)
    // Cursor já no lugar de terminar a piada.
    const field = fields.current[labels.length > 1 ? 1 : 0]
    window.setTimeout(() => {
      field?.focus()
      field?.setSelectionRange(field.value.length, field.value.length)
    }, 0)
  }

  return (
    <Box ref={panel} sx={{ scrollMarginTop: '6px', minHeight: typing ? '100vh' : undefined }}>
      <TopLine left={typing ? 'Sua legenda' : `Rodada ${state.round} de ${state.totalRounds}`} state={state} now={now} />
      <Box sx={{ transition: 'opacity 200ms' }}>
        <Photo meme={{ img, text }} h={typing ? '178px' : '40vh'} hints />
      </Box>

      <Box component="form" onSubmit={(event) => { event.preventDefault(); submit() }} sx={{ mt: 1, display: 'flex', flexDirection: 'column', gap: 0.75 }}>
        {labels.map((label, index) => {
          const length = Array.from(text[index]).length
          return (
            <Box key={`${img}-${index}`} sx={{ position: 'relative' }}>
              <Box
                component="input"
                ref={(element: HTMLInputElement | null) => {
                  fields.current[index] = element
                }}
                value={text[index]}
                onChange={(event) => update({ i: draft.i, t: labels.map((_, slot) => (slot === index ? limit(event.target.value) : text[slot])) })}
                onFocus={() => setTyping(true)}
                onBlur={() => setTyping(false)}
                onKeyDown={(event) => {
                  // "Próximo" pula para o campo de baixo; no último, envia.
                  if (event.key !== 'Enter' || index === labels.length - 1) return
                  event.preventDefault()
                  fields.current[index + 1]?.focus()
                }}
                placeholder={labels.length > 1 ? `${label}…` : 'Escreva a legenda…'}
                aria-label={`Legenda: ${label}`}
                autoComplete="off"
                autoCapitalize="sentences"
                enterKeyHint={index === labels.length - 1 ? 'send' : 'next'}
                sx={{
                  width: '100%',
                  boxSizing: 'border-box',
                  height: 48,
                  pl: 1.5,
                  pr: 5,
                  borderRadius: '12px',
                  border: '2px solid var(--border-medium)',
                  background: 'rgba(8, 10, 36, 0.8)',
                  color: 'var(--text-primary)',
                  font: 'inherit',
                  // 16 px ou mais: abaixo disso o iPhone dá zoom ao focar.
                  fontSize: '1.08rem',
                  fontWeight: 600,
                  outline: 'none',
                  '&:focus': { borderColor: ACCENT.main },
                  '&::placeholder': { color: 'var(--text-muted)', opacity: 1 },
                }}
              />
              <Box component="span" aria-hidden sx={{ position: 'absolute', right: 12, top: 14, fontSize: '0.85rem', fontWeight: 700, color: length >= MAX_CAPTION_CHARS - 8 ? VIRADA_COLORS.coral : 'var(--text-muted)' }}>
                {MAX_CAPTION_CHARS - length}
              </Box>
            </Box>
          )
        })}

        {/* `mousedown` sem perder o foco: o teclado não fecha e abre a cada ideia. */}
        <Box sx={{ display: 'flex', gap: 1 }} onMouseDown={(event) => event.preventDefault()}>
          <Button variant="outlined" onClick={giveIdea} sx={{ ...SIDE_BUTTON, ...ONE_LINE, flex: 1.35 }}>
            💡 Me dá uma ideia
          </Button>
          <Button type="submit" variant="contained" disabled={!ready} sx={{ ...MAIN_BUTTON, ...ONE_LINE, flex: 1 }}>
            Enviar
          </Button>
        </Box>
      </Box>

      {hand.length > 1 && (
        <Button
          fullWidth
          variant="text"
          disabled={swapsLeft <= 0}
          onClick={() => {
            update({ i: draft.i + 1, t: [] })
            setIdea(0)
          }}
          sx={{ mt: 1, minHeight: 48, textTransform: 'none', fontSize: '1rem', fontWeight: 700, color: ACCENT.light, '&.Mui-disabled': { color: 'var(--text-muted)' } }}
        >
          {swapsLeft > 0 ? `🔄 Trocar de imagem (${swapsLeft === 1 ? 'última troca' : `${swapsLeft} trocas`})` : 'Acabaram as trocas: é essa mesmo!'}
        </Button>
      )}
      {editing && (
        <Button fullWidth variant="text" onClick={() => setEditing(false)} sx={{ minHeight: 44, textTransform: 'none', color: 'var(--text-secondary)' }}>
          Deixar como estava
        </Button>
      )}
    </Box>
  )
}

// ---------------------------------------------------------------------------
// Desfile
// ---------------------------------------------------------------------------

function IntroPanel({ state, me }: Props) {
  const wrote = me ? state.acted.includes(me.id) : false
  return (
    <Note icon="📺" title="Olha para a TV!">
      {wrote
        ? 'Quando o seu meme aparecer, faça cara de paisagem.'
        : 'Você não mandou legenda, então a fábrica escreveu uma. Vale metade dos pontos.'}
    </Note>
  )
}

function VotePanel({ state, mine, myInput, send, now }: Props) {
  const duo = state.memes.length > 1
  const chosen = state.memes.map((_, index) => {
    const value = Array.isArray(myInput?.v) ? myInput.v[index] : null
    return typeof value === 'number' ? value : null
  })
  const react = (index: number, reaction: number) => send({ v: chosen.map((value, slot) => (slot === index ? reaction : value)) })
  const left = state.memes.filter((meme, index) => meme.pos !== mine?.pos && chosen[index] === null).length
  const onlyMine = state.memes.every((meme) => meme.pos === mine?.pos)
  return (
    <Box>
      <TopLine left={onlyMine ? 'Disfarça!' : left ? 'O que achou?' : '✓ Voto dado. Dá para trocar.'} state={state} now={now} />
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: duo ? 1.5 : 2 }}>
        {state.memes.map((meme, index) => {
          const own = meme.pos === mine?.pos
          return (
            <Box key={meme.pos}>
              {duo && (
                <Typography sx={{ fontWeight: 800, color: GOLD, mb: 0.5, lineHeight: 1.1 }}>{index ? 'O da direita ➡' : '⬅ O da esquerda'}</Typography>
              )}
              <Photo meme={meme} h={duo ? '20vh' : '42vh'} />
              {own ? (
                <Box sx={{ mt: 1, minHeight: 62, display: 'grid', placeItems: 'center', textAlign: 'center', borderRadius: '14px', border: '2px dashed var(--border-medium)', px: 1.5 }}>
                  <Typography sx={{ fontWeight: 700, lineHeight: 1.2 }}>Esse é o seu! Faça cara de paisagem 😶</Typography>
                </Box>
              ) : (
                <Box role="group" aria-label={duo ? (index ? 'Meme da direita' : 'Meme da esquerda') : 'Reações'} sx={{ mt: 1, display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 1 }}>
                  {REACTIONS.map((reaction, value) => {
                    const on = chosen[index] === value
                    return (
                      <Button
                        key={reaction.label}
                        aria-pressed={on}
                        onClick={() => react(index, value)}
                        sx={{
                          flexDirection: 'column',
                          minHeight: duo ? 74 : 104,
                          borderRadius: '16px',
                          textTransform: 'none',
                          lineHeight: 1.1,
                          color: on ? '#141414' : 'var(--text-primary)',
                          background: on ? reaction.color : 'rgba(8, 10, 36, 0.8)',
                          border: `3px solid ${reaction.color}`,
                          opacity: chosen[index] !== null && !on ? 0.55 : 1,
                          transform: on ? 'scale(1.04)' : 'none',
                          transition: 'transform 140ms, opacity 140ms',
                          '&:hover': { background: on ? reaction.color : 'rgba(8, 10, 36, 0.8)' },
                        }}
                      >
                        <Box component="span" sx={{ fontSize: duo ? '2rem' : '3rem', lineHeight: 1.1 }}>
                          {reaction.emoji}
                        </Box>
                        <Box component="span" sx={{ fontWeight: 800, fontSize: '1rem' }}>
                          {reaction.label}
                        </Box>
                      </Button>
                    )
                  })}
                </Box>
              )}
            </Box>
          )
        })}
      </Box>
    </Box>
  )
}

function ResultPanel({ state, players, me }: Props) {
  const own = state.results.find((meme) => meme.author === me?.id)
  if (own) {
    return (
      <Note icon={own.votes[2] > 0 ? '💀' : own.points > 0 ? '😂' : '😐'} title={`+${own.points} pontos`}>
        <b>{verdict(own.votes, own.auto)}</b>
        <br />
        {REACTIONS.map((reaction, index) => `${reaction.emoji} ${own.votes[index]}`).join('   ')}
      </Note>
    )
  }
  return (
    <Note icon="👀" title={state.results.length > 1 ? 'Quem fez?' : `Foi ${nameOf(players, state.results[0]?.author)}!`}>
      {state.results.map((meme) => (
        <div key={meme.pos}>
          {nameOf(players, meme.author)}: <b>+{meme.points}</b>
        </div>
      ))}
    </Note>
  )
}

function CrownPanel({ state, players, me }: Props) {
  const winners = state.parade.filter((meme) => meme.crown)
  const mineToo = winners.some((meme) => meme.author === me?.id)
  const gained = me ? (state.gained[String(me.id)] ?? 0) : 0
  if (mineToo) {
    return (
      <Note icon="👑" title="A coroa é sua!">
        +{CROWN_POINTS} de bônus. Nesta rodada você fez <b>{gained}</b> pontos.
      </Note>
    )
  }
  return (
    <Note icon={winners.length ? '👑' : '🫥'} title={winners.length ? `Coroa para ${winners.map((meme) => nameOf(players, meme.author)).join(' e ')}` : 'Rodada sem coroa'}>
      Nesta rodada você fez <b>{gained}</b> pontos.
    </Note>
  )
}

function ScorePanel({ state, me }: Props) {
  const entry = finalAwards(state).ranking.find((row) => row.id === me?.id)
  return (
    <Note icon="📊" title={entry ? `Você está em ${entry.place}º` : 'Placar na TV'}>
      {entry && (
        <>
          <b>{entry.score}</b> pontos.{' '}
        </>
      )}
      {state.totalRounds - state.round === 1 ? 'Falta uma rodada!' : `Faltam ${state.totalRounds - state.round} rodadas.`}
    </Note>
  )
}

function FinalPanel({ state, me }: Props) {
  const { ranking, champions } = finalAwards(state)
  const entry = ranking.find((row) => row.id === me?.id)
  const best = state.gallery.find((meme) => meme.author === me?.id)
  const won = me ? champions.includes(me.id) : false
  return (
    <Box>
      <Note icon={won ? '🏆' : '🎆'} title={won ? (champions.length > 1 ? 'Você dividiu o 1º lugar!' : 'Você venceu!') : entry ? `Você ficou em ${entry.place}º` : 'Fim de jogo'}>
        {entry && (
          <>
            <b>{entry.score}</b> pontos no total.
          </>
        )}
      </Note>
      {best && (
        <Box sx={{ mt: 3 }}>
          <Typography sx={{ textAlign: 'center', fontWeight: 800, color: GOLD, mb: 1 }}>Seu melhor meme foi para a galeria:</Typography>
          <Photo meme={best} h="38vh" />
        </Box>
      )}
    </Box>
  )
}
