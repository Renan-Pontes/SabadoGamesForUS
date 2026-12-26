import { useEffect, useState, type ReactNode } from 'react'
import { Box, Button } from '@mui/material'
import { nameOf } from '../../engine/helpers'
import type { HPlayer, HalloweenViewProps } from '../../engine/types'
import { useCountdown, useServerNow } from '../../framework/clockHooks'
import { VIRADA_COLORS, withAlpha } from '../../ui'
import type { Clue } from './clues'
import { AWARD_INFO, CAUGHT_DARK, DREAM_DARK, END_INFO, NEWS_TITLE, ROLE_INFO, VERDICT_HOW } from './content'
import { candidatesOf, clueOf, isOut, lastCoffee, nightTargets, votersOf, type Secret, type State } from './engine'
import { meta } from './meta'
import { SUSPENSE_MS } from './narration'
import { REVEAL_SLOT, buzz, clueRule, clueStory, graceFor, hourOf, namesOf, phaseLabel } from './screens'

/**
 * Celular da "Cidade Dorme": uma pergunta e uma grade de nomes. No apagão a
 * tela é IGUAL para todo mundo que está acordado. O segredo (papel, parceiros,
 * investigações) fica atrás de um botão que todos têm, para o vizinho não espiar.
 */

const ACCENT = meta.accent
type Props = HalloweenViewProps<State>
type PanelProps = Props & { me: HPlayer; secret: Secret | null }

export default function Phone(props: Props) {
  const { state, me, mine } = props
  if (!me) return null
  const panel: PanelProps = { ...props, me, secret: mine ?? null }
  if (state.over) return <EndPanel {...panel} />
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.75, pb: 2, minWidth: 0, overflowWrap: 'anywhere' }}>
      <Header state={state} now={props.now} />
      {state.phase === 'roles' && <RolesPanel {...panel} />}
      {state.phase === 'night' && <NightPanel key={state.inputKey} {...panel} />}
      {(state.phase === 'morning' || state.phase === 'clue') && <NewsPanel {...panel} />}
      {state.phase === 'day' && <DayPanel key={state.inputKey} {...panel} />}
      {(state.phase === 'vote' || state.phase === 'runoff') && <VotePanel key={state.inputKey} {...panel} />}
      {state.phase === 'verdict' && <VerdictPanel {...panel} />}
      {/* Fecha sozinho a cada fase: ninguém esquece o papel aberto na mesa. */}
      {state.phase !== 'roles' && <SecretPeek key={`segredo-${state.inputKey}`} {...panel} />}
    </Box>
  )
}

// ---------------------------------------------------------------------------
// Peças
// ---------------------------------------------------------------------------

function Header({ state, now }: { state: State; now: () => number }) {
  const { seconds } = useCountdown(state.deadline, now, graceFor(state))
  const timed = graceFor(state) > 0
  return (
    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', minHeight: 34 }}>
      <Box sx={{ color: 'var(--text-secondary)', fontWeight: 800, fontSize: '1rem' }}>
        {state.phase === 'roles' ? '' : `${hourOf(state, state.round)}h · `}
        {phaseLabel(state)}
      </Box>
      {timed && seconds !== null && (
        <Box sx={{ fontFamily: 'var(--font-numeric)', fontSize: '2rem', lineHeight: 1, color: seconds <= 5 ? VIRADA_COLORS.coral : ACCENT.light }}>⏳ {seconds}</Box>
      )}
    </Box>
  )
}

function Title({ children, sub }: { children: ReactNode; sub?: ReactNode }) {
  return (
    <Box>
      <Box sx={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '2rem', lineHeight: 1.05 }}>{children}</Box>
      {sub && <Box sx={{ fontWeight: 700, fontSize: '1.1rem', lineHeight: 1.25, color: 'var(--text-secondary)', mt: 0.5 }}>{sub}</Box>}
    </Box>
  )
}

function Center({ icon, title, children }: { icon: string; title: ReactNode; children?: ReactNode }) {
  return (
    <Box sx={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1, py: 2 }}>
      <Box className="hw-float" sx={{ fontSize: '4rem', lineHeight: 1 }}>{icon}</Box>
      <Box sx={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '2rem', lineHeight: 1.1 }}>{title}</Box>
      {children && <Box sx={{ fontSize: '1.15rem', fontWeight: 600, lineHeight: 1.3, color: 'var(--text-secondary)' }}>{children}</Box>}
    </Box>
  )
}

function BigButton({ children, onClick, color = ACCENT.main }: { children: ReactNode; onClick: () => void; color?: string }) {
  return (
    <Button
      fullWidth
      variant="contained"
      onClick={onClick}
      sx={{ minHeight: 64, fontSize: '1.3rem', fontWeight: 800, textTransform: 'none', borderRadius: 'var(--radius-lg)', background: color, color: ACCENT.contrast, '&:hover': { background: color, filter: 'brightness(1.1)' } }}
    >
      {children}
    </Button>
  )
}

/** Botões grandes com os nomes (2 por linha; 3 na festa cheia, para caber sem rolar). Tocou, valeu — e dá para trocar. */
function NameGrid({ ids, players, selected, onPick }: { ids: readonly number[]; players: HPlayer[]; selected: number | null; onPick: (id: number) => void }) {
  const crowded = ids.length > 10
  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: `repeat(${crowded ? 3 : 2}, minmax(0, 1fr))`, gap: 1 }}>
      {ids.map((id) => {
        const active = selected === id
        return (
          <Button
            key={id}
            aria-pressed={active}
            onClick={() => {
              onPick(id)
              buzz()
            }}
            sx={{
              minWidth: 0,
              px: 0.75,
              minHeight: crowded ? 52 : 58,
              fontSize: crowded ? '1.05rem' : '1.15rem',
              fontWeight: 800,
              textTransform: 'none',
              lineHeight: 1.1,
              borderRadius: 'var(--radius-lg)',
              border: `2px solid ${active ? VIRADA_COLORS.gold : 'var(--border-medium)'}`,
              color: active ? '#1b1440' : 'var(--text-primary)',
              background: active ? VIRADA_COLORS.gold : 'rgba(10, 14, 44, 0.72)',
              '&:hover': { background: active ? VIRADA_COLORS.gold : 'rgba(40, 48, 96, 0.8)' },
            }}
          >
            {active && '✓ '}
            {nameOf(players, id)}
          </Button>
        )
      })}
    </Box>
  )
}

/** Linha fixa embaixo da grade: mesma altura para todos, com ou sem resposta. */
function Foot({ children }: { children: ReactNode }) {
  return <Box sx={{ minHeight: 44, display: 'grid', placeItems: 'center', textAlign: 'center', fontSize: '1rem', fontWeight: 700, lineHeight: 1.25, color: 'var(--text-secondary)' }}>{children}</Box>
}

function chosen(input: Props['myInput'], field: string): number | null {
  const value = input?.[field]
  return typeof value === 'number' ? value : null
}

/** Meu papel e o que só eu sei — escondido até tocar. */
function SecretPeek({ state, players, me, secret }: PanelProps) {
  const [open, setOpen] = useState(false)
  if (!secret) return null
  const info = ROLE_INFO[secret.role]
  return (
    <Box>
      <Button
        fullWidth
        onClick={() => setOpen((value) => !value)}
        sx={{ minHeight: 48, justifyContent: 'space-between', textTransform: 'none', fontWeight: 700, fontSize: '1rem', color: 'var(--text-secondary)', border: '2px dashed var(--border-medium)', borderRadius: 'var(--radius-lg)', px: 2, background: 'rgba(10, 14, 44, 0.5)' }}
      >
        <span>{open ? `${info.icon} ${info.full}` : '👁 Meu segredo'}</span>
        <span>{open ? 'esconder' : 'ver'}</span>
      </Button>
      {open && (
        <Box sx={{ mt: 1, p: 1.5, borderRadius: 'var(--radius-lg)', background: 'rgba(10, 14, 44, 0.8)', border: `2px solid ${withAlpha(info.color, 0.6)}`, fontSize: '1.05rem', fontWeight: 600, lineHeight: 1.35 }}>
          {state.phase === 'night' && !isOut(state, me.id) && <Box sx={{ color: info.color, fontWeight: 800 }}>{info.dark}</Box>}
          <Knowledge state={state} players={players} me={me} secret={secret} />
          {state.phase === 'night' && <Box>{darkSecret(state, players, me, secret)}</Box>}
        </Box>
      )}
    </Box>
  )
}

function Knowledge({ state, players, me, secret }: { state: State; players: HPlayer[]; me: HPlayer; secret: Secret }) {
  const at = (round: number) => `${hourOf(state, round)}h`
  switch (secret.role) {
    case 'crasher': {
      const partners = (secret.team ?? []).filter((id) => id !== me.id)
      return <>🤝 Penetras com você: <b>{partners.length ? namesOf(players, partners) : 'ninguém'}</b></>
    }
    case 'gossip':
      return secret.gossip?.length ? (
        <>
          {secret.gossip.map((entry) => (
            <Box key={entry.round}>
              {at(entry.round)} · {nameOf(players, entry.target)}: <b style={{ color: entry.crasher ? ROLE_INFO.crasher.color : VIRADA_COLORS.green }}>{entry.crasher ? 'É PENETRA 🕶️' : 'não é penetra ✅'}</b>
            </Box>
          ))}
        </>
      ) : (
        <>Você ainda não investigou ninguém.</>
      )
    case 'coffee':
      return secret.coffee?.length ? (
        <>
          {secret.coffee.map((cup) => (
            <Box key={cup.round}>
              {at(cup.round)} · café para {nameOf(players, cup.target)} {cup.saved && <b style={{ color: VIRADA_COLORS.green }}>— salvou!</b>}
            </Box>
          ))}
        </>
      ) : (
        <>Você ainda não serviu café.</>
      )
    case 'guest':
      return <>Você não tem nada a esconder. Fora a segunda sobremesa.</>
  }
}

// ---------------------------------------------------------------------------
// Papel
// ---------------------------------------------------------------------------

function RolesPanel({ state, players, me, secret, myInput, send }: PanelProps) {
  const [open, setOpen] = useState(false)
  if (myInput) {
    return (
      <Center icon="🤫" title="Guardado!">
        Seu papel fica no botão “👁 Meu segredo”.
        <br />
        {state.acted.length} de {state.roster.length} já olharam.
      </Center>
    )
  }
  if (!open || !secret) {
    return (
      <Button
        onClick={() => {
          setOpen(true)
          buzz(20)
        }}
        sx={{ minHeight: 320, borderRadius: 'var(--radius-xl)', border: `3px dashed ${VIRADA_COLORS.gold}`, display: 'flex', flexDirection: 'column', gap: 1.5, color: 'var(--text-primary)', textTransform: 'none', background: `linear-gradient(160deg, ${withAlpha(VIRADA_COLORS.violet, 0.4)}, rgba(10, 14, 44, 0.85))` }}
      >
        <Box className="hw-float" sx={{ fontSize: '5rem', lineHeight: 1 }}>💌</Box>
        <Box sx={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '2rem', lineHeight: 1.1 }}>Toque para abrir seu convite</Box>
        <Box sx={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Esconda a tela de quem está do lado</Box>
      </Button>
    )
  }
  const info = ROLE_INFO[secret.role]
  const partners = (secret.team ?? []).filter((id) => id !== me.id)
  return (
    <>
      <Box className="animate-pop-in" sx={{ minHeight: 250, p: 2.5, textAlign: 'center', borderRadius: 'var(--radius-xl)', border: `3px solid ${info.color}`, background: `linear-gradient(160deg, ${withAlpha(info.color, 0.28)}, rgba(10, 14, 44, 0.9))` }}>
        <Box sx={{ fontSize: '4.5rem', lineHeight: 1 }}>{info.icon}</Box>
        <Box sx={{ fontWeight: 700, color: 'var(--text-secondary)', mt: 1 }}>Você é</Box>
        <Box sx={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '2.1rem', lineHeight: 1.05, color: info.color }}>{info.full}</Box>
        <Box sx={{ mt: 1.5, fontSize: '1.2rem', fontWeight: 600, lineHeight: 1.3 }}>{info.mission}</Box>
        {partners.length > 0 && <Box sx={{ mt: 1.5, fontSize: '1.2rem', fontWeight: 800, color: info.color }}>🤝 Com você: {namesOf(players, partners)}</Box>}
      </Box>
      <BigButton
        onClick={() => {
          send({ ok: true })
          buzz([30, 40, 30])
        }}
      >
        Entendi 👍
      </BigButton>
    </>
  )
}

// ---------------------------------------------------------------------------
// Apagão
// ---------------------------------------------------------------------------

/**
 * Quem está acordado vê exatamente a mesma tela, seja qual for o papel: mesma
 * grade, mesma legenda, mesmos avisos. Nada aqui pode depender do segredo a
 * não ser a recusa de um nome, que também não diz o motivo.
 */
function NightPanel({ state, players, me, secret, myInput, send }: PanelProps) {
  const [refused, setRefused] = useState(false)
  const target = chosen(myInput, 'target')
  const valid = nightTargets(state, me.id, secret)
  const pickName = (id: number) => {
    const ok = valid.includes(id)
    setRefused(!ok)
    if (ok) send({ target: id })
  }
  return (
    <>
      <Title sub={isOut(state, me.id) ? (secret?.role === 'crasher' ? CAUGHT_DARK : DREAM_DARK) : 'Cada papel tem o seu motivo:'}>Escolha um nome</Title>
      {!isOut(state, me.id) && <DarkLegend />}
      <NameGrid ids={state.awake.filter((id) => id !== me.id)} players={players} selected={target} onPick={pickName} />
      <Foot>{refused ? 'Esse não vale agora. Toque em outro.' : target !== null ? '✓ Anotado. Dá para trocar.' : '🤫 Disfarça: todo mundo está tocando na tela'}</Foot>
    </>
  )
}

/** O que o toque de cada papel faz: a mesma lista para todos. */
function DarkLegend() {
  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 0.5, fontSize: '0.95rem', fontWeight: 700, lineHeight: 1.25 }}>
      {(['crasher', 'gossip', 'coffee', 'guest'] as const).map((role) => (
        <Box key={role}>
          {ROLE_INFO[role].icon} {ROLE_INFO[role].does}
        </Box>
      ))}
    </Box>
  )
}

/** Dentro do segredo, no apagão: o que os parceiros tocaram, ou quem já tomou café. */
function darkSecret(state: State, players: HPlayer[], me: HPlayer, secret: Secret): string | null {
  if (secret.role === 'crasher') {
    const picks = Object.entries(secret.picks ?? {}).filter(([id]) => Number(id) !== me.id)
    return picks.length ? picks.map(([id, target]) => `${nameOf(players, Number(id))} escolheu ${nameOf(players, target)}`).join(' · ') : null
  }
  if (secret.role !== 'coffee' || isOut(state, me.id)) return null
  const last = lastCoffee(secret, state.round)
  return last !== null && state.awake.includes(last) ? `${nameOf(players, last)} já tomou café na última: escolha outra pessoa` : null
}

// ---------------------------------------------------------------------------
// A luz voltou, pista e conversa
// ---------------------------------------------------------------------------

function NewsPanel({ state, me }: PanelProps) {
  const { news } = state
  if (news?.id === me.id) {
    if (news.kind === 'slept') {
      return (
        <>
          <Center icon="😴" title="Você capotou de sono!">Mas a festa não acabou. Agora você é sonâmbulo:</Center>
          <Powers />
        </>
      )
    }
    return <Center icon="🥱" title="Você quase capotou!">Agora todo mundo sabe que você não é penetra. Use isso.</Center>
  }
  return <Center icon={state.phase === 'clue' ? '🔎' : '💡'} title="Olhe para a TV">{state.phase === 'clue' ? 'Saiu uma pista!' : news ? NEWS_TITLE[news.kind] : ''}</Center>
}

/** O que o sonâmbulo faz, em três linhas. */
function Powers() {
  const lines = [
    ['🌙', 'No apagão, escolhe de quem a pista vai falar'],
    ['💬', 'Na conversa, murmura um nome na TV'],
    ['🗳️', 'Na votação, vale meio voto'],
  ]
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
      {lines.map(([icon, text]) => (
        <Box key={icon} sx={{ display: 'flex', gap: 1.5, alignItems: 'center', p: 1.25, borderRadius: 'var(--radius-lg)', background: 'rgba(10, 14, 44, 0.72)', fontSize: '1.1rem', fontWeight: 700, lineHeight: 1.2 }}>
          <Box sx={{ fontSize: '1.7rem', lineHeight: 1 }}>{icon}</Box>
          {text}
        </Box>
      ))}
    </Box>
  )
}

function ClueNote({ state, clue, players, today }: { state: State; clue: Clue; players: HPlayer[]; today: boolean }) {
  return (
    <Box sx={{ p: 1.5, borderRadius: 'var(--radius-lg)', background: 'rgba(10, 14, 44, 0.78)', border: `2px solid ${today ? VIRADA_COLORS.gold : 'var(--border-subtle)'}`, lineHeight: 1.25 }}>
      {today ? (
        <Box sx={{ fontSize: '0.95rem', fontWeight: 700, color: VIRADA_COLORS.champagne }}>
          {clueStory(clue).icon} {clueStory(clue).title}
        </Box>
      ) : (
        <Box sx={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-muted)' }}>Pista das {hourOf(state, clue.round)}h</Box>
      )}
      <Box sx={{ fontSize: today ? '1.25rem' : '1.05rem', fontWeight: 800 }}>{namesOf(players, clue.ids)}</Box>
      <Box sx={{ fontSize: today ? '1.1rem' : '1rem', fontWeight: 700, color: VIRADA_COLORS.gold }}>{clueRule(clue, players)}</Box>
    </Box>
  )
}

function DayPanel({ state, players, me, myInput, send }: PanelProps) {
  const today = clueOf(state)
  const older = state.clues.filter((clue) => clue !== today).reverse()
  if (isOut(state, me.id)) {
    const murmur = chosen(myInput, 'murmur')
    return (
      <>
        <Title sub="Ele aparece na TV. Falar mesmo, só dormindo.">Murmure um nome 💬</Title>
        <NameGrid ids={state.awake} players={players} selected={murmur} onPick={(id) => send({ murmur: id })} />
        {today && <ClueNote state={state} clue={today} players={players} today />}
      </>
    )
  }
  return (
    <>
      <Title sub="Larga o celular e olha no olho.">Quem é penetra?</Title>
      {today && <ClueNote state={state} clue={today} players={players} today />}
      {myInput ? (
        <Foot>
          ✓ Pronto! Faltam {Math.max(0, state.awake.length - state.acted.length)} para abrir a votação.
        </Foot>
      ) : (
        <BigButton
          color={VIRADA_COLORS.green}
          onClick={() => {
            send({ ready: true })
            buzz()
          }}
        >
          Pronto para votar
        </BigButton>
      )}
      {older.map((clue) => (
        <ClueNote key={clue.round} state={state} clue={clue} players={players} today={false} />
      ))}
    </>
  )
}

// ---------------------------------------------------------------------------
// Votação e resultado
// ---------------------------------------------------------------------------

function VotePanel({ state, players, me, myInput, send }: PanelProps) {
  if (!votersOf(state).includes(me.id)) {
    return <Center icon="🚪" title="Penetra expulso não vota">Mas no próximo apagão você ajuda a escolher quem capota.</Center>
  }
  const runoff = state.phase === 'runoff'
  const vote = chosen(myInput, 'vote')
  const out = isOut(state, me.id)
  return (
    <>
      <Title sub={out ? 'Sonâmbulo vale meio voto.' : runoff ? 'Só entre os empatados. Rápido!' : 'O mais votado vai embora.'}>{runoff ? 'Deu empate!' : 'Quem sai da festa?'}</Title>
      <NameGrid ids={candidatesOf(state).filter((id) => id !== me.id)} players={players} selected={vote} onPick={(id) => send({ vote: id })} />
      <Foot>{vote === null ? 'Toque em um nome' : `✓ Voto em ${nameOf(players, vote)}. Dá para trocar.`}</Foot>
    </>
  )
}

function VerdictPanel({ state, players, me, now }: PanelProps) {
  const clock = useServerNow(now)
  const { verdict } = state
  // O resultado aparece junto com a TV, depois do rufar.
  if (!verdict || clock < state.since + SUSPENSE_MS) return <Center icon="🥁" title="Olhe para a TV" />
  if (verdict.out === null || !verdict.role) return <Center icon="🤷" title={VERDICT_HOW.none} />
  if (verdict.out === me.id) {
    if (verdict.role === 'crasher') return <Center icon="🕶️" title="Pegaram você!">Do portão, você ainda ajuda os outros penetras no apagão.</Center>
    return (
      <>
        <Center icon="🚪" title="Expulsaram você!">Que injustiça. Mas você continua no jogo:</Center>
        <Powers />
      </>
    )
  }
  const caught = verdict.role === 'crasher'
  return (
    <Center icon={caught ? '🎯' : '🙈'} title={`${nameOf(players, verdict.out)} saiu da festa`}>
      <Box sx={{ color: caught ? VIRADA_COLORS.green : VIRADA_COLORS.coral, fontWeight: 800 }}>{ROLE_INFO[verdict.role].was}</Box>
    </Center>
  )
}

// ---------------------------------------------------------------------------
// Fim
// ---------------------------------------------------------------------------

function EndPanel({ state, players, me, secret, slots, sendSlot }: PanelProps) {
  const { final } = state
  const role = final?.roles[String(me.id)] ?? secret?.role ?? null
  const told = slots[REVEAL_SLOT]?.[me.id]?.role
  // "⏹ Encerrar" do host: o motor não revelou ninguém; o celular conta o
  // próprio papel para a TV (só ela recebe o slot) — uma vez só.
  useEffect(() => {
    if (final || !secret || told === secret.role) return
    sendSlot(REVEAL_SLOT, { role: secret.role })
  }, [final, secret, told, sendSlot])
  const was = role && (
    <Box sx={{ p: 1.5, textAlign: 'center', borderRadius: 'var(--radius-lg)', border: `2px solid ${ROLE_INFO[role].color}`, background: 'rgba(10, 14, 44, 0.75)', fontSize: '1.2rem', fontWeight: 800 }}>
      Você era {ROLE_INFO[role].icon} <span style={{ color: ROLE_INFO[role].color }}>{ROLE_INFO[role].full}</span>
    </Box>
  )
  if (!final) {
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pb: 2 }}>
        <Center icon="👋" title="A festa acabou mais cedo" />
        {was}
      </Box>
    )
  }
  const won = (role === 'crasher') === (final.winner === 'crashers')
  const crashers = state.roster.filter((id) => final.roles[String(id)] === 'crasher')
  const mine = final.awards.filter((award) => award.ids.includes(me.id))
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.75, pb: 2, overflowWrap: 'anywhere' }}>
      <Center icon={won ? '🍾' : '🥲'} title={<span style={{ color: won ? VIRADA_COLORS.gold : VIRADA_COLORS.coral }}>{won ? 'Você venceu!' : 'Não foi dessa vez'}</span>}>
        {END_INFO[final.reason].text}
      </Center>
      {was}
      <Box sx={{ p: 1.5, textAlign: 'center', borderRadius: 'var(--radius-lg)', background: 'rgba(10, 14, 44, 0.75)', fontWeight: 700 }}>
        <Box sx={{ color: 'var(--text-secondary)' }}>Os penetras eram</Box>
        <Box sx={{ fontSize: '1.3rem', fontWeight: 800, color: ROLE_INFO.crasher.color }}>{namesOf(players, crashers)}</Box>
      </Box>
      {mine.map((award) => (
        <Box key={award.key} className="animate-pop-in" sx={{ p: 1.5, display: 'flex', gap: 1.5, alignItems: 'center', borderRadius: 'var(--radius-lg)', border: `2px solid ${VIRADA_COLORS.gold}`, background: withAlpha(VIRADA_COLORS.gold, 0.12) }}>
          <Box sx={{ fontSize: '2.2rem', lineHeight: 1 }}>{AWARD_INFO[award.key].icon}</Box>
          <Box>
            <Box sx={{ fontWeight: 800, fontSize: '1.2rem', lineHeight: 1.15 }}>{AWARD_INFO[award.key].title}</Box>
            <Box sx={{ color: 'var(--text-secondary)', fontWeight: 600 }}>{AWARD_INFO[award.key].detail(award.value)}</Box>
          </Box>
        </Box>
      ))}
    </Box>
  )
}
