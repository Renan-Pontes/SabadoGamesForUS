import { Box } from '@mui/material'
import { Face, OwnerSymbol } from './pieces'
import { INK, OWNER_NAME, OWNER_TONE, PAPER, PAPER_SHADE, PINK, WORD_FONT } from './look'
import type { Cell, Owner, Table } from './types'
import { fingersOn, wordSize } from './view'

type BoardProps = {
  table: Table
  /** O gabarito, quando esta tela pode ver (mestre, ou todos no fim). */
  known?: Owner[] | null
  /** Tamanho dos avatares apontando. */
  fingerSize?: number | string
  gap?: number | string
  /** Altura fixa das cartas (celular); sem isso o quadro enche o espaço (TV). */
  cellHeight?: number | string
  /** Carta que eu estou apontando. */
  mine?: number | null
  /** Sem isto, as cartas não são botões (TV, mestre, vez do rival). */
  onPick?: (index: number) => void
  maxWord?: number
}

/** O quadro 5×5. A mesma carta na TV, no celular do agente e no gabarito do mestre. */
export default function Board({ table, known = null, fingerSize = 22, gap = '5px', cellHeight, mine = null, onPick, maxWord }: BoardProps) {
  return (
    <Box
      role="grid"
      aria-label="Quadro de palavras"
      sx={{
        display: 'grid',
        gridTemplateColumns: 'repeat(5, minmax(0, 1fr))',
        gridAutoRows: cellHeight ?? undefined,
        gridTemplateRows: cellHeight ? undefined : 'repeat(5, minmax(0, 1fr))',
        gap,
        height: cellHeight ? undefined : '100%',
        width: '100%',
      }}
    >
      {table.board.map((cell, index) => (
        <WordCard
          // A chave muda ao virar: a carta nova entra girando.
          key={`${index}-${cell.word}-${cell.revealed}`}
          cell={cell}
          index={index}
          owner={cell.owner ?? known?.[index] ?? null}
          table={table}
          fingerSize={fingerSize}
          mine={mine === index}
          onPick={onPick}
          maxWord={maxWord}
        />
      ))}
    </Box>
  )
}

function WordCard({
  cell,
  index,
  owner,
  table,
  fingerSize,
  mine,
  onPick,
  maxWord,
}: {
  cell: Cell
  index: number
  owner: Owner | null
  table: Table
  fingerSize: number | string
  mine: boolean
  onPick?: (index: number) => void
  maxWord?: number
}) {
  const fingers = cell.revealed ? [] : fingersOn(table, index)
  const asked = table.ask?.index === index
  const tone = owner ? OWNER_TONE[owner] : null
  const up = cell.revealed
  // No gabarito, a carta já virada fica apagada: o olho vai para as que faltam.
  const peek = !up && owner !== null
  const clickable = Boolean(onPick) && !up
  const label = `${cell.word}${owner ? `, ${OWNER_NAME[owner]}` : ''}${up ? ', já virada' : ''}${mine ? ', você está apontando' : ''}`

  return (
    <Box
      component={clickable ? 'button' : 'div'}
      type={clickable ? 'button' : undefined}
      role={clickable ? undefined : 'gridcell'}
      aria-label={label}
      aria-pressed={clickable ? mine : undefined}
      onClick={clickable ? () => onPick?.(index) : undefined}
      sx={{
        containerType: 'inline-size',
        position: 'relative',
        display: 'grid',
        placeItems: 'center',
        minWidth: 0,
        minHeight: 0,
        p: 0,
        m: 0,
        font: 'inherit',
        textAlign: 'center',
        borderRadius: 'clamp(7px, 0.75vw, 14px)',
        cursor: clickable ? 'pointer' : 'default',
        WebkitTapHighlightColor: 'transparent',
        touchAction: 'manipulation',
        border: '2px solid',
        borderColor: asked || mine ? PINK : owner === 'assassino' ? PINK : tone ? tone.light : '#ffffff',
        background: tone
          ? owner === 'assassino'
            ? 'repeating-linear-gradient(45deg, #0d0717 0 8px, #2a1230 8px 16px)'
            : `linear-gradient(160deg, ${tone.main}, ${tone.deep})`
          : `linear-gradient(170deg, ${PAPER}, ${PAPER_SHADE})`,
        color: tone ? tone.ink : INK,
        boxShadow:
          asked || mine
            ? `0 0 0 3px ${PINK}, 0 0 22px rgba(255, 79, 154, 0.75)`
            : up
              ? 'inset 0 2px 8px rgba(0,0,0,0.35)'
              : '0 3px 0 rgba(0,0,0,0.35), 0 6px 14px rgba(0,0,0,0.3)',
        opacity: up && !table.fullKey && table.phase !== 'ended' ? 0.82 : 1,
        transform: mine ? 'translateY(-2px) scale(1.04)' : 'none',
        zIndex: asked || mine ? 2 : 1,
        transition: 'transform 160ms ease, box-shadow 160ms ease',
        animation: up ? 'pcFlip 620ms cubic-bezier(0.2, 0.9, 0.3, 1.15) both' : asked ? 'pcAsk 900ms ease-in-out infinite' : undefined,
        '@keyframes pcFlip': {
          '0%': { transform: 'perspective(700px) rotateX(-92deg) scale(1.12)' },
          '100%': { transform: 'perspective(700px) rotateX(0) scale(1)' },
        },
        '@keyframes pcAsk': { '0%, 100%': { transform: 'scale(1.03)' }, '50%': { transform: 'scale(1.09)' } },
        '&:focus-visible': { outline: '3px solid #38d6ff', outlineOffset: 2 },
      }}
    >
      {owner && (
        <Box
          aria-hidden
          sx={{
            position: 'absolute',
            ...(up
              ? { inset: 0, display: 'grid', placeItems: 'center', opacity: 0.26, '& svg': { width: '52cqw', height: '52cqw', maxHeight: '86%' } }
              : { top: '4cqw', left: '5cqw', '& svg': { width: '21cqw', height: '21cqw' } }),
          }}
        >
          <OwnerSymbol owner={owner} color={owner === 'assassino' ? '#ff7fb4' : tone?.ink} />
        </Box>
      )}
      <Box
        component="span"
        sx={{
          position: 'relative',
          fontFamily: WORD_FONT,
          fontWeight: 400,
          fontSize: `${wordSize(cell.word, maxWord)}cqw`,
          lineHeight: 0.98,
          letterSpacing: '0.01em',
          px: '3cqw',
          pt: peek ? '9cqw' : '2cqw',
          textDecoration: up ? 'line-through' : 'none',
          textDecorationThickness: '0.06em',
        }}
      >
        {cell.word}
      </Box>
      {fingers.length > 0 && (
        <Box
          sx={{
            position: 'absolute',
            right: -4,
            bottom: -6,
            display: 'flex',
            flexDirection: 'row-reverse',
            '& > *': { ml: '-7px' },
          }}
        >
          {fingers.slice(0, 5).map((seat) => (
            <Box key={seat.id} component="span" sx={{ animation: 'popIn 260ms ease both', lineHeight: 0 }}>
              <Face seat={seat} size={fingerSize} ring="#ffffff" />
            </Box>
          ))}
        </Box>
      )}
    </Box>
  )
}
