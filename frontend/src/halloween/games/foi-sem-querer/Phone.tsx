import { useState, type ReactNode } from 'react'
import { Box, Button, Typography } from '@mui/material'
import { GRACE_MS, listNames, nameOf } from '../../engine/helpers'
import type { HalloweenViewProps } from '../../engine/types'
import { useCountdown } from '../../framework/clockHooks'
import { VIRADA_COLORS } from '../../ui'
import { BlackCard, WhiteCard } from './Card'
import { blackText, isWild, pickOf, whiteText } from './cards'
import { MAX_WRITTEN_CHARS, SWAP_SLOT, champions, cleanWritten, standings, type FsqState } from './engine'
import { meta } from './meta'
import { comboTexts, fitFont, isAnswering, plural, roundLabel } from './view'
import './fsq.css'

/**
 * Celular do Foi Sem Querer: a frase em cima, a mão embaixo em duas fileiras
 * que deslizam com o dedo, e um botão só. A frase já aparece completa com a
 * carta tocada, antes de jogar.
 */

const ACCENT = meta.accent
const GOLD = VIRADA_COLORS.gold

type Props = HalloweenViewProps<FsqState>

export default function Phone(props: Props) {
  const { state, me } = props
  if (!me) return null
  if (state.over) return <FinalPanel {...props} />
  switch (state.phase) {
    case 'opening':
      return (
        <Note icon="🔞" title="Só para maiores">
          Tem palavrão, sexo e morte. Se alguém se ofender, foi sem querer.
        </Note>
      )
    case 'play':
      return state.reader === me.id ? <ReaderWaits {...props} /> : <PlayPanel key={state.inputKey} {...props} />
    case 'reveal':
      return <WatchPanel {...props} />
    case 'read':
      return state.reader === me.id ? <ReadPanel key={state.inputKey} {...props} /> : <WatchPanel {...props} />
    case 'pick':
      return state.reader === me.id ? <VotePanel key={state.inputKey} {...props} /> : <WatchPanel {...props} />
    case 'vote':
      return <VotePanel key={state.inputKey} {...props} />
    case 'result':
      return <ResultPanel {...props} />
    default:
      return <ScorePanel {...props} />
  }
}

// ---------------------------------------------------------------------------
// Peças
// ---------------------------------------------------------------------------

function TopLine({ state, now, left }: { state: FsqState; now: () => number; left?: string }) {
  const { seconds } = useCountdown(state.deadline, now, isAnswering(state) ? GRACE_MS : 0)
  const urgent = seconds !== null && seconds <= 10
  return (
    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.75 }}>
      <Typography sx={{ color: 'var(--text-secondary)', fontWeight: 700 }}>{left ?? roundLabel(state)}</Typography>
      {seconds !== null && (
        <Typography aria-label={`${seconds} segundos`} sx={{ fontFamily: 'var(--font-numeric)', fontSize: '1.6rem', lineHeight: 1, color: urgent ? VIRADA_COLORS.coral : GOLD }}>
          {seconds} s
        </Typography>
      )}
    </Box>
  )
}

function Note({ icon, title, children }: { icon: string; title: string; children?: ReactNode }) {
  return (
    <Box sx={{ textAlign: 'center', pt: 3, display: 'flex', flexDirection: 'column', gap: 1.5, alignItems: 'center' }}>
      <Box className="animate-pop-in" sx={{ fontSize: '4.2rem', lineHeight: 1 }}>{icon}</Box>
      <Typography sx={{ fontFamily: 'var(--font-display)', fontSize: '2rem', lineHeight: 1.1 }}>{title}</Typography>
      {children && <Typography component="div" sx={{ fontSize: '1.1rem', color: 'var(--text-secondary)', lineHeight: 1.35 }}>{children}</Typography>}
    </Box>
  )
}

const MAIN_BUTTON = {
  minHeight: 54,
  width: '100%',
  fontSize: '1.15rem',
  fontWeight: 800,
  textTransform: 'none',
  borderRadius: '14px',
  background: ACCENT.main,
  color: '#fff',
  '&:hover': { background: ACCENT.main },
  '&.Mui-disabled': { background: 'rgba(255,255,255,0.12)', color: 'var(--text-muted)' },
} as const

const SIDE_BUTTON = {
  minHeight: 46,
  flex: 1,
  fontSize: '1rem',
  fontWeight: 700,
  textTransform: 'none',
  borderRadius: '14px',
  borderWidth: 2,
  color: 'var(--text-primary)',
  borderColor: 'var(--border-medium)',
  '&:hover': { borderWidth: 2 },
} as const

/** Carta preta no tamanho do celular. */
function PhoneBlack({ id, fills, big = false }: { id: number; fills?: (string | undefined)[]; big?: boolean }) {
  const text = blackText(id)
  const length = text.length + (fills ?? []).join('').length + 8
  return <BlackCard text={text} fills={fills} font={`${big ? fitFont(length, 290, 300, 27) : fitFont(length, 300, 105, 20)}px`} pad={big ? '1em' : '0.75em 0.85em'} sx={{ width: '100%', ...(big ? { minHeight: 230 } : {}) }} />
}

// ---------------------------------------------------------------------------
// Jogar
// ---------------------------------------------------------------------------

const CARD_FONT = (length: number) => `${fitFont(length + 6, 128, 116, 17)}px`

function PlayPanel({ state, me, mine, myInput, slots, send, sendSlot, now }: Props) {
  const id = me?.id ?? 0
  const pick = pickOf(state.black)
  const hand = mine?.hand ?? []
  const [chosen, setChosen] = useState<number[]>([])
  const [swapping, setSwapping] = useState(false)
  const [out, setOut] = useState<number[]>([])
  const [written, setWritten] = useState<Record<number, string>>({})
  const [editing, setEditing] = useState(false)

  const swapped = state.swapped.includes(id)
  const swapPending = !swapped && slots[SWAP_SLOT]?.[id]?.k === state.inputKey
  // Só vale carta que ainda está na mão (a troca pode ter levado).
  const picked = chosen.filter((card) => hand.includes(card))
  const sent = Array.isArray(myInput?.p) ? (myInput.p as number[]) : null

  if (sent && !editing) {
    const texts = Array.isArray(myInput?.w) ? (myInput.w as string[]) : []
    return (
      <Box>
        <TopLine state={state} now={now} />
        <PhoneBlack id={state.black} big fills={sent.map((card, index) => whiteText(card, texts[index]))} />
        <Typography sx={{ textAlign: 'center', fontSize: '1.15rem', fontWeight: 700, my: 2 }}>
          Jogada! Agora faça cara de paisagem.
          <Box component="span" sx={{ display: 'block', color: 'var(--text-secondary)', fontWeight: 400, mt: 0.5 }}>
            {state.acted.length} de {state.roster.length - (state.reader === null ? 0 : 1)} já jogaram
          </Box>
        </Typography>
        <Button variant="outlined" sx={{ ...SIDE_BUTTON, width: '100%' }} onClick={() => setEditing(true)}>Mudei de ideia</Button>
      </Box>
    )
  }

  const tap = (card: number) => {
    if (swapping) {
      setOut((list) => (list.includes(card) ? list.filter((item) => item !== card) : [...list, card].slice(-state.swapMax)))
      return
    }
    setChosen((list) => {
      const valid = list.filter((item) => hand.includes(item))
      return valid.includes(card) ? valid.filter((item) => item !== card) : pick === 1 ? [card] : [...valid, card].slice(-pick)
    })
  }
  const wild = picked.filter(isWild)
  const ready = picked.length === pick && wild.every((card) => cleanWritten(written[card]))
  const canSwap = state.swapMax > 0 && !swapped && !swapPending && !sent

  const play = () => {
    send(wild.length ? { p: picked, w: picked.map((card) => (isWild(card) ? cleanWritten(written[card]) : '')) } : { p: picked })
    setEditing(false)
  }
  const swap = () => {
    sendSlot(SWAP_SLOT, { c: out })
    setChosen((list) => list.filter((card) => !out.includes(card)))
    setOut([])
    setSwapping(false)
  }

  return (
    <Box>
      <TopLine state={state} now={now} left={swapping ? `Troque até ${state.swapMax}` : pick === 2 ? 'Escolha 2, na ordem' : undefined} />
      <PhoneBlack id={state.black} fills={picked.map((card) => (isWild(card) ? written[card] || '✍️' : whiteText(card)))} />

      <Box
        className="fsq-hand"
        sx={{ mx: -2, px: 2, py: 1.5, display: 'grid', gridAutoFlow: 'column', gridTemplateRows: 'repeat(2, 144px)', gridAutoColumns: '150px', gap: '10px', overflowX: 'auto', scrollSnapType: 'x proximity', scrollPaddingLeft: 16, opacity: swapPending ? 0.5 : 1 }}
      >
        {hand.map((card) => {
          const order = picked.indexOf(card)
          const leaving = swapping && out.includes(card)
          const on = swapping ? leaving : order >= 0
          const text = isWild(card) ? 'Carta em branco: escreva a sua' : whiteText(card)
          return (
            <WhiteCard
              key={card}
              texts={[text]}
              font={CARD_FONT(text.length)}
              pad="10px 11px"
              className="fsq-pop"
              sx={{
                scrollSnapAlign: 'start',
                borderRadius: '14px',
                outline: on ? `4px solid ${swapping ? GOLD : ACCENT.main}` : 'none',
                opacity: leaving ? 0.6 : 1,
                boxShadow: '0 4px 12px rgba(0,0,0,0.4)',
                ...(isWild(card) ? { border: '3px dashed #ff3b30' } : {}),
              }}
            >
              {on && (
                <Box sx={{ position: 'absolute', right: 7, bottom: 7, minWidth: 28, height: 28, borderRadius: 999, display: 'grid', placeItems: 'center', background: swapping ? GOLD : ACCENT.main, color: swapping ? '#3a2600' : '#fff', fontSize: 15 }}>
                  {swapping ? '♻' : pick === 2 ? order + 1 : '✓'}
                </Box>
              )}
              <Box component="button" type="button" aria-pressed={on} aria-label={text} onClick={() => tap(card)} sx={{ position: 'absolute', inset: 0, border: 0, background: 'transparent', cursor: 'pointer', borderRadius: '14px', touchAction: 'pan-x pan-y' }} />
            </WhiteCard>
          )
        })}
      </Box>

      {!swapping && wild.map((card) => (
        <Box
          key={card}
          component="input"
          value={written[card] ?? ''}
          maxLength={MAX_WRITTEN_CHARS}
          placeholder="Escreva a sua carta"
          aria-label="Texto da carta em branco"
          onChange={(event: React.ChangeEvent<HTMLInputElement>) => setWritten((all) => ({ ...all, [card]: event.target.value }))}
          sx={{ width: '100%', boxSizing: 'border-box', mb: 1, p: '12px 14px', fontSize: '1.05rem', fontWeight: 700, borderRadius: '12px', border: `3px solid ${ACCENT.main}`, background: '#fff', color: '#0b0b0f' }}
        />
      ))}

      {swapping ? (
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button variant="outlined" sx={{ ...SIDE_BUTTON, minHeight: 54 }} onClick={() => { setSwapping(false); setOut([]) }}>Cancelar</Button>
          <Button disabled={!out.length} sx={{ ...MAIN_BUTTON, flex: 1.6 }} onClick={swap}>{out.length ? `Trocar ${plural(out.length, 'carta', 'cartas')}` : 'Toque nas ruins'}</Button>
        </Box>
      ) : (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
          <Button disabled={!ready || swapPending} sx={MAIN_BUTTON} onClick={play}>
            {ready ? (pick === 2 ? 'Jogar as duas' : 'Jogar esta') : picked.length < pick ? (picked.length ? 'Escolha mais uma' : 'Toque numa carta') : 'Escreva a sua carta'}
          </Button>
          {canSwap && <Button variant="outlined" sx={SIDE_BUTTON} onClick={() => setSwapping(true)}>♻ Mão ruim? Trocar até {state.swapMax}</Button>}
          {swapPending && <Typography sx={{ textAlign: 'center', color: GOLD }}>Trocando…</Typography>}
          {swapped && <Typography sx={{ textAlign: 'center', color: 'var(--text-secondary)' }}>Cartas trocadas. Agora é com você.</Typography>}
        </Box>
      )}
    </Box>
  )
}

// ---------------------------------------------------------------------------
// Leitor
// ---------------------------------------------------------------------------

function ReaderWaits({ state, now }: Props) {
  return (
    <Box>
      <TopLine state={state} now={now} left="Você é o leitor!" />
      <PhoneBlack id={state.black} big />
      <Typography sx={{ textAlign: 'center', fontSize: '1.25rem', fontWeight: 700, mt: 2 }}>Leia em voz alta para a sala.</Typography>
      <Typography sx={{ textAlign: 'center', color: 'var(--text-secondary)', mt: 0.5 }}>
        Você não joga nesta rodada: você escolhe a vencedora. {state.acted.length} de {state.roster.length - 1} já jogaram.
      </Typography>
    </Box>
  )
}

function ReadPanel({ state, myInput, send, now }: Props) {
  const shown = state.table.length
  const waiting = myInput?.next === true
  return (
    <Box>
      <TopLine state={state} now={now} left={shown ? `Carta ${shown} de ${state.count}` : `${state.count} cartas na mesa`} />
      <PhoneBlack key={shown} id={state.black} big fills={comboTexts(state.table[shown - 1])} />
      <Typography sx={{ textAlign: 'center', fontSize: '1.15rem', my: 2 }}>{shown ? 'Leia em voz alta, com emoção.' : 'Leia a frase de novo e vire a primeira.'}</Typography>
      <Button disabled={waiting} sx={{ ...MAIN_BUTTON, minHeight: 64, fontSize: '1.3rem' }} onClick={() => send({ next: true })}>
        {waiting ? 'Virando…' : shown === 0 ? 'Virar a primeira' : shown < state.count ? 'Próxima' : 'Escolher a vencedora'}
      </Button>
    </Box>
  )
}

// ---------------------------------------------------------------------------
// Voto (a mesa ou o leitor)
// ---------------------------------------------------------------------------

function VotePanel({ state, mine, myInput, send, now }: Props) {
  const picking = state.phase === 'pick'
  const sent = typeof myInput?.v === 'number' ? myInput.v : null
  const [local, setLocal] = useState<number | null>(null)
  const chosen = picking ? (sent ?? local) : sent
  return (
    <Box>
      <TopLine state={state} now={now} left={picking ? 'Escolha a vencedora' : sent === null ? 'Vote na melhor' : 'Votou! Dá para mudar.'} />
      <PhoneBlack id={state.black} fills={chosen === null ? undefined : comboTexts(state.table[chosen])} />
      {/* A confirmação do leitor fica em cima: com 14 cartas, embaixo ela some. */}
      {picking && (
        <Button disabled={chosen === null || sent !== null} sx={{ ...MAIN_BUTTON, mt: 1.25 }} onClick={() => chosen !== null && send({ v: chosen })}>
          {sent !== null ? 'Escolhida!' : chosen === null ? 'Toque na melhor' : `É a ${chosen + 1}!`}
        </Button>
      )}
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.25, mt: 1.5 }}>
        {state.table.map((combo, pos) => {
          const own = mine?.pos === pos
          const on = chosen === pos
          return (
            <WhiteCard key={pos} texts={comboTexts(combo)} font="17px" pad="12px 14px 12px 52px" sx={{ borderRadius: '14px', minHeight: 54, justifyContent: 'center', opacity: own ? 0.5 : 1, outline: on ? `4px solid ${ACCENT.main}` : 'none' }}>
              <Box sx={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', width: 32, height: 32, borderRadius: '9px', display: 'grid', placeItems: 'center', background: on ? ACCENT.main : '#0b0b0f', color: '#fff', fontSize: 16 }}>{on ? '✓' : pos + 1}</Box>
              {own && <Box sx={{ fontSize: 13, color: '#8a1c15' }}>A sua. Aqui não vale.</Box>}
              <Box component="button" type="button" disabled={own || (picking && sent !== null)} aria-pressed={on} aria-label={`Combinação ${pos + 1}`} onClick={() => (picking ? setLocal(pos) : send({ v: pos }))} sx={{ position: 'absolute', inset: 0, border: 0, background: 'transparent', cursor: own ? 'default' : 'pointer', borderRadius: '14px' }} />
            </WhiteCard>
          )
        })}
      </Box>
    </Box>
  )
}

/** Enquanto a TV (ou o leitor) mostra as cartas. */
function WatchPanel({ state, players, mine, now }: Props) {
  const shown = state.table.length
  const own = mine?.pos !== undefined && mine.pos === shown - 1 && state.phase !== 'pick'
  const reader = state.reader === null ? '' : nameOf(players, state.reader)
  if (state.phase === 'pick') {
    return <Note icon="🤔" title={`${reader} está escolhendo`}>Pode pressionar, chantagear e prometer pizza.</Note>
  }
  return (
    <Box>
      <TopLine state={state} now={now} left={shown ? `Carta ${shown} de ${state.count}` : 'Cartas na mesa'} />
      <PhoneBlack key={shown} id={state.black} big fills={comboTexts(state.table[shown - 1])} />
      <Typography sx={{ textAlign: 'center', fontSize: '1.2rem', mt: 2, fontWeight: 700, color: own ? GOLD : 'var(--text-primary)' }}>
        {own ? 'É a sua. Disfarça.' : reader ? `Ouça ${reader}` : 'Olhe a TV'}
      </Typography>
    </Box>
  )
}

// ---------------------------------------------------------------------------
// Resultado, placar e fim
// ---------------------------------------------------------------------------

function ResultPanel({ state, me, players }: Props) {
  const result = state.result
  const mine = result?.rows.find((row) => row.author === me?.id)
  const won = result?.rows.filter((row) => result.winners.includes(row.pos)) ?? []
  if (!result || !won.length) return <Note icon="🦗" title="Rodada sem vencedor">Próxima!</Note>
  const iWon = mine !== undefined && result.winners.includes(mine.pos)
  const first = iWon && mine ? mine : won[0]
  return (
    <Box>
      <Typography className="animate-pop-in" sx={{ textAlign: 'center', fontFamily: 'var(--font-display)', fontSize: '2rem', lineHeight: 1.1, color: iWon ? GOLD : 'var(--text-primary)', mb: 1.5 }}>
        {iWon ? 'Ganhou! Que horror. +1' : won.length > 3 ? `Empate entre ${won.length}!` : `${won.length > 1 ? 'Empataram' : 'Foi'} ${listNames(won.map((row) => nameOf(players, row.author)))}!`}
      </Typography>
      <PhoneBlack id={state.black} big fills={comboTexts(state.table[first.pos])} />
      <Typography sx={{ textAlign: 'center', color: 'var(--text-secondary)', mt: 1.5, fontSize: '1.1rem' }}>
        {iWon && won.length > 1 && 'Empate: ponto para todos.'}
        {result.how === 'vote' && mine && !iWon && (mine.votes ? `A sua levou ${plural(mine.votes, 'voto', 'votos')}.` : 'A sua não levou nenhum voto.')}
        {result.how === 'reader' && !iWon && 'O leitor decidiu. Reclame com ele.'}
      </Typography>
    </Box>
  )
}

function ScorePanel({ state, me }: Props) {
  const entry = standings(state).find((item) => item.id === me?.id)
  return (
    <Note icon="🃏" title={entry ? `${entry.place}º lugar` : 'Placar'}>
      {entry && `Você tem ${plural(entry.score, 'ponto', 'pontos')}${entry.votes ? ` e ${plural(entry.votes, 'voto', 'votos')}` : ''}.`}
    </Note>
  )
}

function FinalPanel({ state, me, players }: Props) {
  const entry = standings(state).find((item) => item.id === me?.id)
  const top = champions(state)
  const iWon = top.includes(me?.id ?? -1)
  const mine = state.best.filter((best) => best.author === me?.id)
  return (
    <Box>
      <Note icon={iWon ? '🏆' : '🎆'} title={iWon ? 'Você é a pior pessoa da noite!' : entry ? `Você ficou em ${entry.place}º` : 'Fim de jogo'}>
        {!iWon && top.length === 1 && `${nameOf(players, top[0])} venceu. `}
        {entry && plural(entry.score, 'ponto', 'pontos')}
      </Note>
      {mine.length > 0 && (
        <Box sx={{ mt: 3, display: 'flex', flexDirection: 'column', gap: 1.25 }}>
          <Typography sx={{ fontWeight: 800, fontSize: '1.15rem' }}>Suas frases na lista das piores:</Typography>
          {mine.map((best) => <PhoneBlack key={best.round} id={best.b} fills={comboTexts(best)} />)}
        </Box>
      )}
    </Box>
  )
}
