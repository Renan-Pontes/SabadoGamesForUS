import { useRef, useState, type ReactNode } from 'react'
import { Box, Button, TextField, Typography } from '@mui/material'
import { GRACE_MS, nameOf } from '../../engine/helpers'
import type { HalloweenViewProps } from '../../engine/types'
import { useCountdown } from '../../framework/clockHooks'
import { withAlpha } from '../../ui'
import { Big, Bubble, Face, GroupPhoto, Pill } from './Chat'
import { PLACEHOLDERS, REACTIONS, givesAway } from './content'
import { ANSWER_PHASES, MESSAGE_MAX, asCard, cleanMessage, finalAwards, type InCard, type State } from './engine'
import { ACCENT, GOLD, INK, PAPER, PINK } from './look'
import { buzz, groupOf, myOutcome, pointsLabel, vary } from './view'

/**
 * Celular do "Intruso no Grupo": a conversa na mão. O cartão do assunto tem
 * o mesmo desenho para todo mundo — o vizinho de sofá não descobre o intruso
 * pela cor da tela.
 */

type Props = HalloweenViewProps<State>

export default function Phone(props: Props) {
  const { state, me } = props
  if (!me) return null
  if (state.over) return <FinalPanel {...props} />
  switch (state.phase) {
    case 'write':
      return <WritePanel key={state.inputKey} {...props} />
    case 'chat':
      return <ChatPanel {...props} />
    case 'talk':
      return <TalkPanel {...props} />
    case 'vote':
      return <VotePanel {...props} />
    case 'verdict':
      return <VerdictPanel {...props} />
    case 'guess':
      return <GuessPanel {...props} />
    case 'result':
      return <ResultPanel {...props} />
    default:
      return <ScorePanel {...props} />
  }
}

// ---------------------------------------------------------------------------
// Peças
// ---------------------------------------------------------------------------

function Header({ state, now }: { state: State; now: () => number }) {
  const group = groupOf(state)
  const { seconds } = useCountdown(state.deadline, now, ANSWER_PHASES.includes(state.phase) ? GRACE_MS : 0)
  const urgent = seconds !== null && seconds <= 8
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, mb: 1.5, p: 1, borderRadius: '16px', background: 'rgba(6, 9, 30, 0.7)' }}>
      <GroupPhoto icon={group.icon} size={44} />
      <Box sx={{ flex: 1, minWidth: 0, textAlign: 'left' }}>
        <Typography noWrap sx={{ fontWeight: 800, fontSize: '1.05rem', lineHeight: 1.15 }}>{group.name}</Typography>
        <Typography noWrap sx={{ fontSize: '0.9rem', color: ACCENT.light, fontWeight: 600 }}>Grupo {state.round} de {state.totalRounds}</Typography>
      </Box>
      {seconds !== null && <Big size="1.7rem" color={urgent ? PINK : ACCENT.main}>{seconds}</Big>}
    </Box>
  )
}

function Note({ children, color }: { children: ReactNode; color?: string }) {
  return <Typography sx={{ mt: 1.5, textAlign: 'center', fontSize: '1.05rem', fontWeight: 600, lineHeight: 1.35, color: color ?? 'var(--text-secondary)' }}>{children}</Typography>
}

function BigButton({ children, onClick, disabled = false, filled = false }: { children: ReactNode; onClick: () => void; disabled?: boolean; filled?: boolean }) {
  return (
    <Button
      fullWidth
      variant={filled ? 'contained' : 'outlined'}
      disabled={disabled}
      onClick={onClick}
      sx={{
        minHeight: 60,
        mt: 1.25,
        borderRadius: '18px',
        fontSize: '1.2rem',
        fontWeight: 800,
        textTransform: 'none',
        lineHeight: 1.15,
        border: `2px solid ${ACCENT.main}`,
        color: filled ? ACCENT.contrast : 'var(--text-primary)',
        background: filled ? ACCENT.main : withAlpha(ACCENT.main, 0.1),
        '&:hover': { border: `2px solid ${ACCENT.main}`, background: filled ? ACCENT.light : withAlpha(ACCENT.main, 0.2) },
        '&.Mui-disabled': { color: 'var(--text-muted)', borderColor: 'var(--border-medium)', background: 'transparent' },
      }}
    >
      {children}
    </Button>
  )
}

/** O segredo: mesmo cartão, mesma cor e mesmo tamanho para todos. */
function SecretCard({ card, small = false }: { card: InCard | null; small?: boolean }) {
  const text = !card ? 'Chegando…' : card.intruder ? 'Você é o intruso' : card.topic
  const icon = !card ? '⏳' : card.intruder ? '🕵️' : card.icon
  return (
    <Box sx={{ px: 2, py: small ? 1 : 1.5, borderRadius: '20px', textAlign: 'center', color: INK, background: PAPER, border: `4px solid ${ACCENT.main}` }}>
      <Typography sx={{ fontSize: '0.92rem', fontWeight: 700, opacity: 0.75, color: 'inherit' }}>Assunto secreto · só você vê</Typography>
      <Typography sx={{ color: 'inherit', fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: small ? '1.35rem' : '1.75rem', lineHeight: 1.12 }}>
        {icon} {text}
      </Typography>
      {card && (
        <Typography sx={{ color: 'inherit', fontSize: '1rem', fontWeight: 700, opacity: 0.8 }}>
          Categoria: {card.categoryIcon} {card.category}
        </Typography>
      )}
    </Box>
  )
}

/** Reagir ao que passa na TV: sobe um emoji com o seu avatar. */
function ReactBar({ sendSlot }: Pick<Props, 'sendSlot'>) {
  const last = useRef(0)
  const [sent, setSent] = useState<string | null>(null)
  return (
    <Box sx={{ mt: 2 }}>
      <Typography sx={{ textAlign: 'center', fontWeight: 700, mb: 1 }}>Reaja na TV:</Typography>
      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 1 }}>
        {REACTIONS.map((emoji) => (
          <Button
            key={emoji}
            aria-label={`reagir com ${emoji}`}
            onClick={() => {
              const at = Date.now()
              if (at - last.current < 700) return
              last.current = at
              buzz(15)
              setSent(emoji)
              sendSlot('react', { e: emoji, n: at })
            }}
            sx={{ minHeight: 62, fontSize: '2rem', lineHeight: 1, borderRadius: '16px', background: sent === emoji ? withAlpha(ACCENT.main, 0.35) : 'rgba(255,255,255,0.08)', '&:hover': { background: withAlpha(ACCENT.main, 0.25) } }}
          >
            {emoji}
          </Button>
        ))}
      </Box>
    </Box>
  )
}

/** A conversa em miniatura; com `onPick`, tocar numa mensagem responde a ela. */
function MiniChat({ state, players, meId, onPick, picked }: Pick<Props, 'state' | 'players'> & { meId: number; onPick?: (id: number) => void; picked?: number | null }) {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
      {state.messages.map((message) => {
        const mine = message.by === meId
        const can = Boolean(onPick) && !mine && message.text !== null
        const bubble = <Bubble by={message.by} name={mine ? 'Você' : nameOf(players, message.by)} text={message.text} right={mine} size="1.08rem" avatar={34} />
        const key = `${message.wave}-${message.by}`
        if (!can) return <Box key={key} sx={{ alignSelf: mine ? 'flex-end' : 'flex-start', maxWidth: '92%' }}>{bubble}</Box>
        return (
          <Box
            key={key}
            component="button"
            type="button"
            aria-pressed={picked === message.by}
            onClick={() => onPick?.(message.by)}
            sx={{ alignSelf: 'flex-start', maxWidth: '96%', p: 0.5, m: 0, font: 'inherit', textAlign: 'left', cursor: 'pointer', borderRadius: '18px', background: picked === message.by ? withAlpha(GOLD, 0.3) : 'transparent', border: `2px solid ${picked === message.by ? GOLD : 'transparent'}` }}
          >
            {bubble}
          </Box>
        )
      })}
    </Box>
  )
}

// ---------------------------------------------------------------------------
// Fases
// ---------------------------------------------------------------------------

function WritePanel({ state, players, me, mine, myInput, send, now }: Props) {
  const card = asCard(mine)
  const sent = cleanMessage(myInput?.msg)
  const [draft, setDraft] = useState('')
  const [editing, setEditing] = useState(false)
  const [to, setTo] = useState<number | null>(null)
  if (!me) return null

  if (sent !== null && !editing) {
    return (
      <Box>
        <Header state={state} now={now} />
        <SecretCard card={card} />
        <Box sx={{ mt: 2, display: 'flex', justifyContent: 'flex-end' }}>
          <Bubble by={me.id} name="Você" text={sent} right enter size="1.2rem" avatar={40} />
        </Box>
        <Note color={ACCENT.light}>✓ Mensagem pronta! Ela aparece na TV junto com as outras ({state.acted.length}/{state.roster.length}).</Note>
        <BigButton onClick={() => { setDraft(sent); setEditing(true) }}>✏️ Mudar mensagem</BigButton>
      </Box>
    )
  }

  const ready = cleanMessage(draft)
  // Só quem sabe o assunto leva o aviso: para o intruso, ele entregaria a resposta.
  const spoiler = ready && card?.topic ? givesAway(ready, card.topic) : null
  const submit = () => {
    if (!ready || spoiler) return
    buzz(30)
    send({ msg: ready, to })
    setEditing(false)
  }
  return (
    <Box>
      <Header state={state} now={now} />
      <SecretCard card={card} small={state.wave === 2} />
      {to !== null && (
        <Box sx={{ mt: 1.5, display: 'flex', alignItems: 'center', gap: 1, pl: 1.5, borderLeft: `4px solid ${GOLD}` }}>
          <Typography noWrap sx={{ flex: 1, fontWeight: 700 }}>Respondendo {nameOf(players, to)}</Typography>
          <Button onClick={() => setTo(null)} aria-label="Cancelar resposta" sx={{ minWidth: 44, minHeight: 40, color: 'inherit', fontSize: '1.1rem' }}>✕</Button>
        </Box>
      )}
      <TextField
        fullWidth
        multiline
        maxRows={3}
        value={draft}
        placeholder={vary(PLACEHOLDERS, state.flavor, me.id + state.wave)}
        onChange={(event) => setDraft(event.target.value.replace(/\n/g, ' ').slice(0, MESSAGE_MAX))}
        onKeyDown={(event) => {
          if (event.key !== 'Enter') return
          event.preventDefault()
          submit()
        }}
        slotProps={{ htmlInput: { maxLength: MESSAGE_MAX, autoComplete: 'off', enterKeyHint: 'send', 'aria-label': 'Sua mensagem' } }}
        sx={{ mt: 1.5, '& textarea': { fontSize: '1.3rem', fontWeight: 700, lineHeight: 1.25 }, '& .MuiOutlinedInput-root': { borderRadius: '18px', background: 'rgba(6, 9, 30, 0.6)' } }}
      />
      <BigButton filled disabled={!ready || Boolean(spoiler)} onClick={submit}>➤ Mandar no grupo</BigButton>
      <Note color={spoiler ? PINK : undefined}>
        {spoiler
          ? `“${spoiler}” entrega o assunto. Escreva de outro jeito!`
          : card?.intruder
            ? state.wave === 1
              ? 'Você não sabe o assunto. Escreva algo que sirva pra tudo.'
              : 'Leia a conversa, descubra o assunto e finja costume.'
            : state.wave === 1
              ? 'Prove que você sabe, mas sem dar a dica pro intruso.'
              : 'Toque numa mensagem para responder a ela, se quiser.'}
      </Note>
      {state.wave === 2 && (
        <Box sx={{ mt: 1.5 }}>
          <MiniChat state={state} players={players} meId={me.id} picked={to} onPick={(id) => setTo(to === id ? null : id)} />
        </Box>
      )}
    </Box>
  )
}

function ChatPanel({ state, mine, sendSlot, now }: Props) {
  return (
    <Box>
      <Header state={state} now={now} />
      <Big size="2rem" sx={{ textAlign: 'center', mb: 1.5 }}>📺 Olhe a conversa na TV</Big>
      <SecretCard card={asCard(mine)} small />
      <ReactBar sendSlot={sendSlot} />
      <Note>Qual mensagem está estranha? Guarde pra você. Por enquanto.</Note>
    </Box>
  )
}

function TalkPanel({ state, players, me, mine, myInput, send, sendSlot, now }: Props) {
  if (!me) return null
  const ready = myInput?.ready === true
  return (
    <Box>
      <Header state={state} now={now} />
      <Big size="1.9rem" sx={{ textAlign: 'center', mb: 1.5 }}>🗣️ Quem está fingindo?</Big>
      <SecretCard card={asCard(mine)} small />
      {ready ? (
        <Note color={ACCENT.light}>✓ Pronto para votar ({state.acted.length}/{state.roster.length})</Note>
      ) : (
        <BigButton filled onClick={() => { buzz(20); send({ ready: true }) }}>🗳️ Já sei! Bora votar</BigButton>
      )}
      <ReactBar sendSlot={sendSlot} />
      <Box sx={{ mt: 2 }}>
        <MiniChat state={state} players={players} meId={me.id} />
      </Box>
    </Box>
  )
}

function VotePanel({ state, players, me, myInput, send, now }: Props) {
  if (!me) return null
  const chosen = typeof myInput?.vote === 'number' ? myInput.vote : null
  return (
    <Box>
      <Header state={state} now={now} />
      <Big size="1.9rem" sx={{ textAlign: 'center' }}>Remover quem do grupo?</Big>
      <Note color={chosen === null ? undefined : ACCENT.light}>
        {chosen === null ? 'Toque no nome. Empate não remove ninguém.' : `✓ Voto em ${nameOf(players, chosen)}. Dá pra trocar (${state.acted.length}/${state.roster.length}).`}
      </Note>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, mt: 1.5 }}>
        {state.roster.filter((id) => id !== me.id).map((id) => {
          const on = chosen === id
          const texts = state.messages.filter((m) => m.by === id && m.text).map((m) => m.text)
          return (
            <Button
              key={id}
              fullWidth
              aria-pressed={on}
              onClick={() => { buzz(20); send({ vote: id }) }}
              sx={{ minHeight: 68, px: 1.5, py: 1, gap: 1.5, justifyContent: 'flex-start', textAlign: 'left', textTransform: 'none', borderRadius: '18px', border: `3px solid ${on ? PINK : 'var(--border-medium)'}`, color: 'var(--text-primary)', background: on ? withAlpha(PINK, 0.3) : 'rgba(255,255,255,0.05)', '&:hover': { background: withAlpha(PINK, 0.18) } }}
            >
              <Face id={id} name={nameOf(players, id)} size={46} />
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography sx={{ fontWeight: 800, fontSize: '1.15rem', lineHeight: 1.15 }}>{nameOf(players, id)}</Typography>
                <Typography sx={{ fontSize: '0.98rem', lineHeight: 1.2, opacity: 0.85, overflowWrap: 'anywhere' }}>{texts.length ? texts.map((text) => `“${text}”`).join(' · ') : '👀 só visualizou'}</Typography>
              </Box>
              <Box aria-hidden sx={{ fontSize: '1.5rem' }}>{on ? '🚪' : ''}</Box>
            </Button>
          )
        })}
      </Box>
    </Box>
  )
}

function LookUp({ icon, title, children }: { icon: string; title: string; children?: ReactNode }) {
  return (
    <Box sx={{ textAlign: 'center', mt: 2 }}>
      <Box className="ig-breathe" sx={{ fontSize: '4.5rem', lineHeight: 1.1 }}>{icon}</Box>
      <Big size="2rem">{title}</Big>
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
      <LookUp icon="📊" title="Apurando a enquete…">
        <Note>{vote === undefined ? 'Você não votou. Típico de quem só visualiza.' : `Seu voto: ${nameOf(players, vote)}`}</Note>
        <Note>Olhe a TV 📺</Note>
      </LookUp>
    </Box>
  )
}

function GuessPanel({ state, players, me, myInput, send, sendSlot, now }: Props) {
  if (!me) return null
  const removed = state.verdict?.removed ?? null
  if (removed !== me.id) {
    return (
      <Box>
        <Header state={state} now={now} />
        <LookUp icon="😐" title="Cara de pôquer!">
          <Note>{nameOf(players, removed)} está tentando adivinhar o assunto. Não entregue com o olhar.</Note>
        </LookUp>
        <ReactBar sendSlot={sendSlot} />
      </Box>
    )
  }
  const chosen = typeof myInput?.guess === 'string' ? myInput.guess : null
  return (
    <Box>
      <Header state={state} now={now} />
      <Big size="1.9rem" sx={{ textAlign: 'center' }}>Pegaram você! Qual era o assunto?</Big>
      <Note>Acertou, roubou os pontos da mesa. Um toque só, sem volta!</Note>
      {state.options.map((option) => (
        <BigButton key={option} filled={chosen === option} disabled={chosen !== null && chosen !== option} onClick={() => { if (chosen === null) { buzz(40); send({ guess: option }) } }}>
          {option}
        </BigButton>
      ))}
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
      <Box className="animate-pop-in" sx={{ fontSize: '4.6rem', lineHeight: 1.1 }}>{outcome.icon}</Box>
      <Big size="1.9rem" color={outcome.good === null ? GOLD : outcome.good ? ACCENT.main : PINK}>{outcome.title}</Big>
      {gain > 0 && <Big size="3rem" sx={{ mt: 0.5 }}>+{gain}</Big>}
      <Box sx={{ mt: 2, p: 1.5, borderRadius: '20px', background: PAPER, color: INK }}>
        <Typography sx={{ color: 'inherit', fontWeight: 700, opacity: 0.75 }}>O assunto era</Typography>
        <Big size="1.6rem" color={INK}>{result.icon} {result.topic}</Big>
        <Typography sx={{ color: 'inherit', mt: 0.5, fontWeight: 700 }}>
          {result.kind === 'everyone' ? 'Intruso: a sala inteira' : result.intruders.length ? `Intruso: ${result.intruders.map((id) => nameOf(players, id)).join(' e ')}` : 'Intruso: ninguém'}
        </Typography>
      </Box>
    </Box>
  )
}

function ScorePanel({ state, me, now }: Props) {
  if (!me) return null
  const mine = finalAwards(state).ranking.find((entry) => entry.id === me.id)
  return (
    <Box>
      <Header state={state} now={now} />
      <LookUp icon="🏅" title={mine ? `${mine.place}º lugar` : 'Ranking do grupo'}>
        <Note>{mine ? pointsLabel(mine.score) : ''}</Note>
        <Note>O próximo grupo já vai abrir. Não silencia, não!</Note>
      </LookUp>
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
      <LookUp icon={champion ? '👑' : '💬'} title={champion ? 'Promovido(a) a admin!' : `Você ficou em ${mine?.place ?? '–'}º`}>
        <Note color={GOLD}>{pointsLabel(mine?.score ?? 0)}</Note>
      </LookUp>
      <Box sx={{ mt: 2, display: 'flex', flexDirection: 'column', gap: 0.75 }}>
        {awards.ranking.map((entry) => (
          <Box key={entry.id} sx={{ display: 'flex', alignItems: 'center', gap: 1.25, px: 1.25, py: 0.75, borderRadius: '14px', background: entry.id === me.id ? withAlpha(ACCENT.main, 0.22) : 'rgba(255,255,255,0.06)' }}>
            <Typography sx={{ fontWeight: 800, minWidth: '1.8em' }}>{entry.place}º</Typography>
            <Face id={entry.id} name={nameOf(players, entry.id)} size={32} />
            <Typography noWrap sx={{ flex: 1, fontWeight: 700, fontSize: '1.05rem' }}>{nameOf(players, entry.id)}</Typography>
            <Typography sx={{ fontWeight: 800, fontSize: '1.15rem' }}>{entry.score}</Typography>
          </Box>
        ))}
      </Box>
      <Box sx={{ mt: 2, display: 'grid' }}>
        <Pill size="0.95rem">O admin encerrou o grupo. Até a próxima virada!</Pill>
      </Box>
    </Box>
  )
}
