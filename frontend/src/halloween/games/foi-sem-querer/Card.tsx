import type { CSSProperties, ReactNode } from 'react'
import { Box } from '@mui/material'
import { pieces, upperFirst } from './cards'

/** Letra das cartas: pesada, sem serifa, igual em qualquer aparelho. */
const FACE = '"Helvetica Neue", Helvetica, Arial, sans-serif'

type SizeProps = { font: string; pad?: string; className?: string; style?: CSSProperties; sx?: Record<string, unknown>; children?: ReactNode }

/** A frase da carta preta; cada lacuna vira um risco ou uma tira branca com a resposta. */
export function Sentence({ text, fills = [], delay = 0 }: { text: string; fills?: readonly (string | undefined)[]; delay?: number }) {
  return (
    <>
      {pieces(text, fills).map((piece, index) =>
        piece.blank === null ? (
          <span key={index}>{piece.text}</span>
        ) : piece.text ? (
          <Box
            key={`${index}-${piece.text}`}
            component="span"
            className="fsq-fill"
            style={{ animationDelay: `${delay + piece.blank * 350}ms` }}
            // A tira é mais baixa que a linha: não cobre o rabo das letras de cima.
            sx={{ background: 'linear-gradient(#fff, #fff) center 60% / 100% 86% no-repeat', color: '#0b0b0f', px: '0.22em', boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone' }}
          >
            {piece.text}
          </Box>
        ) : (
          <Box key={index} component="span" aria-label="lacuna" className="fsq-blink" sx={{ display: 'inline-block', width: '3.6em', maxWidth: '100%', height: '0.9em', borderBottom: '0.1em solid #fff', mx: '0.08em' }} />
        ),
      )}
    </>
  )
}

/** Carta preta. O tamanho vem do `sx`; o do texto, de `font`. */
export function BlackCard({ text, fills, delay, font, pad = '1.1em', className, style, sx, children }: SizeProps & { text: string; fills?: readonly (string | undefined)[]; delay?: number }) {
  return (
    <Box
      className={className}
      style={style}
      sx={{
        position: 'relative',
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        background: 'linear-gradient(160deg, #1b1b22, #050507 70%)',
        color: '#fff',
        border: '0.09em solid rgba(255,255,255,0.32)',
        borderRadius: '0.7em',
        boxShadow: '0 22px 60px rgba(0,0,0,0.6)',
        fontFamily: FACE,
        fontWeight: 800,
        fontSize: font,
        lineHeight: 1.36,
        letterSpacing: '-0.01em',
        textAlign: 'left',
        p: pad,
        ...sx,
      }}
    >
      <Box sx={{ overflowWrap: 'break-word' }}>
        <Sentence text={text} fills={fills} delay={delay} />
      </Box>
      {children}
    </Box>
  )
}

/** Carta branca. `texts` com dois itens = as duas da rodada dupla, separadas por um risco. */
export function WhiteCard({ texts, font, pad = '0.8em', className, style, sx, children }: SizeProps & { texts: readonly string[] }) {
  return (
    <Box
      className={className}
      style={style}
      sx={{
        position: 'relative',
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        gap: '0.35em',
        background: 'linear-gradient(160deg, #ffffff, #e9e9ee)',
        color: '#0b0b0f',
        borderRadius: '0.8em',
        boxShadow: '0 10px 28px rgba(0,0,0,0.45)',
        fontFamily: FACE,
        fontWeight: 800,
        fontSize: font,
        lineHeight: 1.18,
        letterSpacing: '-0.01em',
        textAlign: 'left',
        p: pad,
        overflowWrap: 'break-word',
        ...sx,
      }}
    >
      {texts.map((text, index) => (
        <Box key={index} sx={index ? { borderTop: '0.08em solid #0b0b0f', pt: '0.35em' } : undefined}>
          {upperFirst(text)}
        </Box>
      ))}
      {children}
    </Box>
  )
}

/** Verso das cartas (pilha de jogadas e enfeite). */
export function CardBack({ width, dark = false, className, style }: { width: string; dark?: boolean; className?: string; style?: CSSProperties }) {
  return (
    <Box
      aria-hidden
      className={className}
      style={style}
      sx={{ width, aspectRatio: '5 / 7', borderRadius: '10%/7%', background: dark ? '#0a0a0e' : '#f6f6f9', border: `3px solid ${dark ? 'rgba(255,255,255,0.35)' : '#c9c9d2'}`, boxShadow: '0 8px 20px rgba(0,0,0,0.45)', display: 'grid', placeItems: 'center', containerType: 'inline-size' }}
    >
      <Box sx={{ fontFamily: FACE, fontWeight: 900, fontSize: '24cqw', lineHeight: 0.95, textAlign: 'center', color: dark ? '#fff' : '#ff3b30', transform: 'rotate(-12deg)' }}>
        Foi sem querer
      </Box>
    </Box>
  )
}
