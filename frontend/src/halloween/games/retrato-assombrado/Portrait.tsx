import type { ReactNode } from 'react'
import { Box } from '@mui/material'
import { VIRADA_COLORS } from '../../ui'
import { PALETTE, VIEW_H, VIEW_W, polylinePoints, type Stroke } from './drawing'
import type { PortraitTone } from './view'
import './retrato.css'

type PortraitProps = {
  strokes: readonly Stroke[]
  name: string
  /** Como o retrato aparece: normal, impostor (faixa vermelha), acusado (holofote) ou apagado. */
  tone?: PortraitTone
  /** Selo no canto (votos, ✓…). */
  badge?: ReactNode
  /** Faixa atravessada ("🤫 IMPOSTOR"). */
  ribbon?: ReactNode
  /** Entrada escalonada (ms). */
  delayMs?: number
  /** Quando o tom e a faixa aparecem (ms) — o suspense da revelação. */
  revealDelayMs?: number
  /** Espessura do traço no espaço 1000×625 (mais grosso na TV, que fica longe). */
  strokeWidth?: number
  /** Texto no lugar do desenho vazio. */
  empty?: string
}

/** Moldura dourada de museu: madeira entalhada com brilho de ouro velho. */
const GOLD_FRAME = 'linear-gradient(135deg, #fff0b0 0%, #e0a93a 18%, #8f5f16 38%, #ffe08a 52%, #b57f22 70%, #6e4710 86%, #f2c659 100%)'
const PAPER = 'linear-gradient(180deg, #ffffff, #fbf4e4)'
/** Rosa do impostor, que aguenta letra branca por cima. */
const IMPOSTOR = '#d3145a'
const TONE_GLOW: Record<PortraitTone, string> = {
  plain: '0 12px 26px rgba(0, 0, 0, 0.55)',
  dim: '0 6px 18px rgba(0, 0, 0, 0.45)',
  accused: `0 0 0 5px ${VIRADA_COLORS.gold}, 0 0 50px rgba(255, 210, 63, 0.8)`,
  impostor: `0 0 0 6px ${VIRADA_COLORS.pink}, 0 0 60px rgba(255, 79, 154, 0.9)`,
}

/**
 * Um quadro do museu do meme: o desenho de alguém em moldura dourada, com a
 * luzinha de galeria em cima e a plaquinha de latão com o nome embaixo
 * (letras de TV, ≥ 28 px). Os quadros balançam de leve no prego; o impostor
 * revelado dá um "boing" de desenho animado.
 *
 *   <Portrait strokes={drawing} name="Ana" tone="impostor" ribbon="🥸 IMPOSTOR" />
 */
export default function Portrait({
  strokes,
  name,
  tone = 'plain',
  badge,
  ribbon,
  delayMs = 0,
  revealDelayMs = 0,
  strokeWidth = 15,
  empty = '💤',
}: PortraitProps) {
  const lit = tone === 'accused' || tone === 'impostor'
  // Cada quadro balança no seu ritmo (sai do atraso de entrada: estável entre renders).
  const swing = 3.4 + ((delayMs / 70) % 5) * 0.35
  return (
    <Box
      className="stagger-in"
      style={{ animationDelay: `${delayMs}ms` }}
      sx={{ position: 'relative', minWidth: 0, display: 'flex', flexDirection: 'column', alignItems: 'center' }}
    >
      <Box
        className="ra-swing"
        style={{ animationDuration: `${swing}s`, animationDelay: `${-delayMs / 400}s` }}
        sx={{ position: 'relative', width: '100%' }}
      >
        <Box
          sx={{
            position: 'relative',
            // A fita mede a letra pela largura do quadro (cqw): cabe com 3 ou com 15.
            containerType: 'inline-size',
            width: '100%',
            borderRadius: '6px',
            border: 'clamp(9px, 0.9vw, 17px) solid transparent',
            background: `${PAPER} padding-box, ${GOLD_FRAME} border-box`,
            boxShadow: TONE_GLOW.plain,
            opacity: tone === 'dim' ? 0.42 : 1,
            filter: tone === 'dim' ? 'grayscale(0.85)' : 'none',
            transition: 'opacity 500ms ease, filter 500ms ease',
            ...(lit && {
              animation:
                tone === 'impostor'
                  ? `raBoing 900ms cubic-bezier(0.3, 1.6, 0.5, 1) ${revealDelayMs}ms both`
                  : `raLit 650ms ease ${revealDelayMs}ms both`,
              '@keyframes raLit': {
                from: { boxShadow: TONE_GLOW.plain, transform: 'scale(1)' },
                to: { boxShadow: TONE_GLOW.accused, transform: 'scale(1.03)' },
              },
              // Estica e achata como mola: o "boing" do impostor desmascarado.
              '@keyframes raBoing': {
                '0%': { boxShadow: TONE_GLOW.plain, transform: 'scale(1)' },
                '25%': { transform: 'scale(1.16, 0.84)' },
                '45%': { transform: 'scale(0.9, 1.12)' },
                '65%': { transform: 'scale(1.08, 0.95)' },
                '82%': { transform: 'scale(0.98, 1.04)' },
                '100%': { boxShadow: TONE_GLOW.impostor, transform: 'scale(1.03)' },
              },
            }),
          }}
        >
          <svg
            viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
            style={{
              display: 'block',
              width: '100%',
              height: 'auto',
              aspectRatio: `${VIEW_W} / ${VIEW_H}`,
              borderRadius: 4,
            }}
            aria-label={`Desenho de ${name}`}
          >
            <rect x={6} y={6} width={VIEW_W - 12} height={VIEW_H - 12} rx={4} fill="none" stroke="#3a2a10" strokeWidth={12} opacity={0.28} />
            {strokes.map((stroke, index) => (
              <polyline
                key={index}
                points={polylinePoints(stroke.p)}
                fill="none"
                stroke={PALETTE[stroke.c] ?? PALETTE[0]}
                strokeWidth={strokeWidth}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ))}
            {strokes.length === 0 && (
              <text x={VIEW_W / 2} y={VIEW_H / 2} textAnchor="middle" dominantBaseline="central" fontSize={180} opacity={0.35}>
                {empty}
              </text>
            )}
          </svg>

          <GalleryLamp delay={-delayMs / 500} />

          {ribbon && (
            <Box
              sx={{
                position: 'absolute',
                left: '-5%',
                right: '-5%',
                top: badge ? '70%' : '50%',
                py: 0.5,
                textAlign: 'center',
                fontWeight: 900,
                letterSpacing: '0.04em',
                fontSize: 'clamp(1.1rem, 13cqw, 2.6rem)',
                lineHeight: 1.1,
                color: '#fff',
                background:
                  tone === 'impostor'
                    ? `linear-gradient(180deg, ${IMPOSTOR}, #96103f)`
                    : 'linear-gradient(180deg, #169a5c, #0d6b3e)',
                borderTop: `3px solid ${VIRADA_COLORS.gold}`,
                borderBottom: `3px solid ${VIRADA_COLORS.gold}`,
                boxShadow: '0 6px 18px rgba(0,0,0,0.5)',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                zIndex: 2,
                animation: `raRibbon 600ms cubic-bezier(0.22, 1, 0.36, 1) ${revealDelayMs}ms both`,
                '@keyframes raRibbon': {
                  from: { opacity: 0, transform: 'translateY(-50%) rotate(-8deg) scaleX(0.2)' },
                  to: { opacity: 1, transform: 'translateY(-50%) rotate(-8deg) scaleX(1)' },
                },
              }}
            >
              {ribbon}
            </Box>
          )}

          {badge && (
            <Box
              sx={{
                position: 'absolute',
                top: -16,
                right: -14,
                zIndex: 3,
                minWidth: 'clamp(48px, 3.6vw, 66px)',
                height: 'clamp(48px, 3.6vw, 66px)',
                px: 1,
                borderRadius: 999,
                display: 'grid',
                placeItems: 'center',
                fontWeight: 900,
                fontSize: 'clamp(1.75rem, 2vw, 2.4rem)',
                color: '#2a1a00',
                // Adesivo de leilão: redondo e dourado.
                background: `radial-gradient(circle at 32% 28%, #fff6cf 0, ${VIRADA_COLORS.gold} 55%, #e0a93a 100%)`,
                border: '3px solid #ffffff',
                boxShadow: '0 4px 14px rgba(0,0,0,0.5)',
              }}
            >
              {badge}
            </Box>
          )}
        </Box>
      </Box>

      {/* Plaquinha de latão com o nome, encostada na moldura */}
      <Box
        sx={{
          mt: '-10px',
          zIndex: 1,
          maxWidth: '96%',
          px: 3,
          py: 0.35,
          borderRadius: '6px',
          border: '2px solid #7a5212',
          background: 'linear-gradient(180deg, #ffeaa6 0%, #e6b446 55%, #c78f27 100%)',
          color: '#2f1d02',
          fontWeight: 800,
          fontSize: 'clamp(1.75rem, 1.8vw, 2.3rem)',
          lineHeight: 1.2,
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.55))',
        }}
      >
        {name}
      </Box>
    </Box>
  )
}

/** A luzinha de galeria em cima da moldura, com o facho caindo no quadro. */
function GalleryLamp({ delay }: { delay: number }) {
  return (
    <>
      <Box
        aria-hidden
        className="ra-spot"
        style={{ animationDelay: `${delay}s` }}
        sx={{
          position: 'absolute',
          inset: 0,
          zIndex: 1,
          pointerEvents: 'none',
          background: 'radial-gradient(ellipse 60% 78% at 50% 0%, rgba(255, 226, 138, 0.5), rgba(255, 226, 138, 0) 72%)',
        }}
      />
      <svg
        viewBox="0 0 80 34"
        aria-hidden
        style={{ position: 'absolute', left: '50%', top: 'calc(-1 * clamp(20px, 1.9vw, 34px))', width: 'clamp(46px, 4vw, 78px)', transform: 'translateX(-50%)', zIndex: 2, pointerEvents: 'none' }}
      >
        <path d="M40 34 V14" stroke="#8f5f16" strokeWidth="5" />
        <rect x="12" y="4" width="56" height="14" rx="7" fill="#f2c659" stroke="#8f5f16" strokeWidth="2.5" />
        <rect x="18" y="16" width="44" height="5" rx="2.5" fill="#fffbe0" />
      </svg>
    </>
  )
}
