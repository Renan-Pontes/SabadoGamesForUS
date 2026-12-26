import { useId, type CSSProperties, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Box, Typography } from '@mui/material'
import { FESTIVE_ROUND_FONT, VIRADA_COLORS, scatter, useReducedMotion, withAlpha } from '../../ui'
import './pt.css'

/**
 * Peças da "Pergunta Trocada", desenhadas aqui mesmo (CSS/SVG leve, sem
 * sorteio no render): a canga estendida na areia (com as ondas do calçadão),
 * a plaquinha com a resposta de cada um, o cartão da pergunta, a mensagem na
 * garrafa, os cocos do jogo dos copinhos (um deles disfarçado), a boia do
 * relógio, o título dourado e a chuva do fim.
 */

/** Papel de cartão e a tinta escura que vai nele. */
export const PAPER = '#fff9ec'
export const INK = '#1d1440'
/** A cor da pergunta de verdade no cartão claro. */
export const QUESTION_INK = '#0b6b78'
const ODD_INK = '#c2185b'
const BANDS = ['#0f7f8c', '#c2185b', '#5b3bd1', '#c65a12'] as const

/** A canga da turma, estendida na areia. Tudo da rodada fica em cima dela. */
export function Canga({ children, sx }: { children: ReactNode; sx?: object }) {
  return (
    <Box className="pt-canga" sx={{ p: { xs: 2.5, md: 3.5 }, pt: { xs: 4.5, md: 5.5 }, pb: { xs: 4.5, md: 5.5 }, mb: '22px', ...sx }}>
      <div aria-hidden className="pt-waves pt-waves--top" />
      <div aria-hidden className="pt-waves pt-waves--bottom" />
      <div aria-hidden className="pt-fringe" />
      {children}
    </Box>
  )
}

/**
 * Plaquinha de lugar da mesa: nome em cima (faixa colorida) e a resposta
 * grande embaixo. Vira ao aparecer (`flip` + `index` escalonam a entrada).
 */
export function PlaceCard({
  name,
  answer,
  index = 0,
  flip = true,
  acted = false,
  offline = false,
  highlight = false,
  impostor = false,
  votes,
  footer,
  compact = false,
  pending,
}: {
  name: string
  /** null = não respondeu. */
  answer: string | null
  /** Texto no lugar da resposta enquanto ela ainda é segredo ("✍️ escrevendo…"). */
  pending?: string
  index?: number
  flip?: boolean
  acted?: boolean
  offline?: boolean
  /** O mais votado (pulsa dourado). */
  highlight?: boolean
  /** Era o impostor (faixa vermelha e carimbo). */
  impostor?: boolean
  /** Votos recebidos (mostra o selo). */
  votes?: number
  footer?: ReactNode
  /** Mesa cheia: letras um pouco menores. */
  compact?: boolean
}) {
  const band = impostor ? VIRADA_COLORS.pink : BANDS[index % BANDS.length]
  // A virada fica na caixa de fora; a plaquinha torta (e o pulso dourado) na de dentro.
  return (
    <Box className={flip ? 'pt-flip' : undefined} style={{ '--pt-i': index } as CSSProperties} sx={{ minWidth: 0 }}>
      <Box
        className={highlight ? 'pt-spot' : undefined}
        sx={{
          position: 'relative',
          borderRadius: '16px',
          background: `linear-gradient(175deg, #fffdf6 0%, ${PAPER} 65%, #f1e4cb 100%)`,
          color: INK,
          boxShadow: '0 8px 0 rgba(4, 12, 40, 0.5), 0 12px 24px rgba(0, 0, 0, 0.35)',
          transform: `rotate(${index % 3 === 0 ? -1.2 : index % 3 === 1 ? 0.9 : -0.4}deg)`,
          opacity: offline ? 0.6 : 1,
          overflow: 'visible',
          minWidth: 0,
        }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            px: 2,
            py: compact ? 0.5 : 0.75,
            borderRadius: '16px 16px 0 0',
            background: band,
            color: '#ffffff',
          }}
        >
          <Typography noWrap sx={{ flex: 1, minWidth: 0, color: '#ffffff', fontWeight: 800, fontSize: compact ? 'clamp(1.3rem, 1.7vw, 1.8rem)' : 'clamp(1.5rem, 2vw, 2.1rem)', lineHeight: 1.15 }}>
            {impostor ? '🥸 ' : ''}
            {name}
            {offline ? ' 💤' : ''}
          </Typography>
          {acted && (
            <Typography aria-label="pronto" sx={{ color: '#ffffff', fontWeight: 900, fontSize: 'clamp(1.3rem, 1.7vw, 1.8rem)', lineHeight: 1 }}>
              ✓
            </Typography>
          )}
        </Box>
        <Box sx={{ px: 2, py: compact ? 1 : 1.5, minHeight: compact ? 64 : 84, display: 'grid', placeItems: 'center', textAlign: 'center' }}>
          {pending !== undefined ? (
            <Typography sx={{ fontSize: compact ? 'clamp(1.3rem, 1.7vw, 1.8rem)' : 'clamp(1.5rem, 2vw, 2.1rem)', color: acted ? '#0b6b4a' : '#77708f', fontWeight: 800 }}>{pending}</Typography>
          ) : answer === null ? (
            <Typography sx={{ fontSize: compact ? 'clamp(1.3rem, 1.7vw, 1.8rem)' : 'clamp(1.5rem, 2vw, 2.1rem)', color: '#77708f', fontWeight: 700 }}>🤐 não respondeu</Typography>
          ) : (
            <Typography
              sx={{
                fontFamily: FESTIVE_ROUND_FONT,
                fontWeight: 700,
                fontSize: compact ? 'clamp(1.7rem, 2.3vw, 2.5rem)' : 'clamp(2rem, 2.9vw, 3.1rem)',
                lineHeight: 1.08,
                color: impostor ? ODD_INK : INK,
                wordBreak: 'break-word',
              }}
            >
              {answer}
            </Typography>
          )}
          {footer}
        </Box>
        {typeof votes === 'number' && votes > 0 && (
          <Box
            className="pt-boing"
            sx={{
              position: 'absolute',
              top: -18,
              right: -14,
              minWidth: 52,
              height: 52,
              px: 1,
              borderRadius: 999,
              display: 'grid',
              placeItems: 'center',
              background: VIRADA_COLORS.gold,
              color: '#2a1a00',
              border: '3px solid #ffffff',
              fontFamily: FESTIVE_ROUND_FONT,
              fontWeight: 800,
              fontSize: '1.7rem',
              boxShadow: `0 0 18px ${withAlpha(VIRADA_COLORS.gold, 0.7)}`,
            }}
          >
            {votes}
          </Box>
        )}
      </Box>
    </Box>
  )
}

/**
 * O cartão da pergunta (TV e celular): papel creme com fio dourado; em
 * 'odd' vira rosa-choque, a cor da pergunta trocada. `label` vai em
 * versalete em cima.
 */
export function QuestionPaper({
  label,
  children,
  tone = 'paper',
  sx,
  className,
}: {
  label?: ReactNode
  children: ReactNode
  /** 'paper' = cartão creme; 'odd' = a pergunta do impostor. */
  tone?: 'paper' | 'odd'
  sx?: object
  className?: string
}) {
  const odd = tone === 'odd'
  return (
    <Box
      className={className}
      sx={{
        position: 'relative',
        borderRadius: '22px',
        textAlign: 'center',
        px: 3,
        pt: 3.5,
        pb: 2.5,
        color: odd ? '#ffffff' : INK,
        background: odd ? 'linear-gradient(165deg, #d81b7a 0%, #8f1d9c 60%, #4a1d8a 100%)' : `linear-gradient(170deg, #ffffff 0%, ${PAPER} 60%, #f6e8c8 100%)`,
        border: `5px solid ${odd ? VIRADA_COLORS.gold : '#2de2c5'}`,
        boxShadow: `0 8px 0 rgba(4, 8, 36, 0.5), 0 0 34px ${withAlpha(odd ? VIRADA_COLORS.pink : '#2de2c5', 0.35)}`,
        ...sx,
      }}
    >
      <Typography aria-hidden className="pt-wiggle" sx={{ position: 'absolute', top: 10, left: 14, fontSize: 'clamp(1.4rem, 2.2vw, 2.4rem)', lineHeight: 1 }}>
        {odd ? '🥸' : '🎉'}
      </Typography>
      <Typography aria-hidden className="pt-wiggle" sx={{ position: 'absolute', top: 10, right: 14, fontSize: 'clamp(1.4rem, 2.2vw, 2.4rem)', lineHeight: 1 }}>
        {odd ? '🤫' : '🍹'}
      </Typography>
      {label && (
        <Typography sx={{ fontSize: '0.85em', letterSpacing: '0.12em', fontWeight: 800, px: 3, color: odd ? 'rgba(255, 255, 255, 0.88)' : '#6a5b86', textTransform: 'uppercase' }}>
          {label}
        </Typography>
      )}
      {children}
    </Box>
  )
}

/**
 * Coco gelado com canudinho. `disguise` = o impostor, de óculos e bigode (e
 * suando frio). `motion` escolhe o jeito de se mexer.
 */
export function Coconut({ size = 120, disguise = false, motion = 'float', delay = 0 }: { size?: number | string; disguise?: boolean; motion?: 'float' | 'shake' | 'none'; delay?: number }) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  return (
    <svg viewBox="0 0 120 140" width={size} aria-hidden className={motion === 'none' ? undefined : `pt-${motion}`} style={{ display: 'block', overflow: 'visible', animationDelay: `${delay}s` }}>
      <defs>
        <radialGradient id={`${id}-shell`} cx="35%" cy="30%" r="80%">
          <stop offset="0%" stopColor="#a5e36a" />
          <stop offset="55%" stopColor="#4fae3f" />
          <stop offset="100%" stopColor="#1f6b34" />
        </radialGradient>
      </defs>
      <path d="M72 44 L84 4 L104 0" stroke={VIRADA_COLORS.pink} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d="M72 44 L84 4" stroke="#ffffff" strokeWidth="7" strokeDasharray="6 9" fill="none" />
      <path d="M12 84 C10 52 34 34 60 34 C86 34 110 52 108 84 C106 116 86 136 60 136 C34 136 14 116 12 84 Z" fill={`url(#${id}-shell)`} />
      <ellipse cx="60" cy="42" rx="30" ry="10" fill="#e9dcb8" />
      <ellipse cx="60" cy="42" rx="21" ry="6" fill="#ffffff" />
      <ellipse cx="32" cy="72" rx="6" ry="13" fill="#ffffff" opacity="0.28" transform="rotate(18 32 72)" />
      {/* Guarda-chuvinha */}
      <path d="M44 42 L30 14" stroke="#8a5a2a" strokeWidth="3" strokeLinecap="round" />
      <path d="M8 24 Q24 -4 52 8 Z" fill={VIRADA_COLORS.gold} />
      <path d="M22 9 L30 16 M36 4 L30 16" stroke={VIRADA_COLORS.coral} strokeWidth="3" />
      {disguise ? (
        <g>
          <circle cx="43" cy="80" r="14" fill="#ffffff" stroke="#141030" strokeWidth="4" />
          <circle cx="77" cy="80" r="14" fill="#ffffff" stroke="#141030" strokeWidth="4" />
          <path d="M57 78 Q60 75 63 78" stroke="#141030" strokeWidth="4" fill="none" />
          <g className="pt-eyes">
            <circle cx="43" cy="81" r="6" fill="#141030" />
            <circle cx="77" cy="81" r="6" fill="#141030" />
          </g>
          <path d="M60 84 Q50 98 60 100 Q70 98 60 84 Z" fill="#f2b08a" />
          <path d="M60 102 C48 96 34 100 28 112 C42 114 54 112 60 106 C66 112 78 114 92 112 C86 100 72 96 60 102 Z" fill="#3a2413" />
          <path className="pt-sweat" d="M101 66 Q94 78 101 82 Q108 78 101 66 Z" fill={VIRADA_COLORS.cyan} />
        </g>
      ) : (
        <g>
          <g className="pt-eyes">
            <circle cx="46" cy="82" r="6" fill="#123018" />
            <circle cx="74" cy="82" r="6" fill="#123018" />
          </g>
          <path d="M48 98 Q60 110 72 98" stroke="#123018" strokeWidth="5" strokeLinecap="round" fill="none" />
        </g>
      )}
    </svg>
  )
}

/** O jogo dos copinhos, com cocos: três trocando de lugar enquanto o tambor rufa. */
export function CoconutShuffle({ size = 'clamp(150px, 13vw, 220px)' }: { size?: string }) {
  return (
    <Box aria-hidden sx={{ display: 'flex', justifyContent: 'center', gap: 'clamp(24px, 4vw, 72px)', py: 3 }}>
      {[0, 1, 2].map((index) => (
        <Box key={index} className={`pt-swap pt-swap--${index}`} sx={{ width: size }}>
          <Coconut size="100%" disguise={index === 1} motion="none" />
        </Box>
      ))}
    </Box>
  )
}

/** Mensagem na garrafa: a pergunta chegando nos celulares. */
export function MessageBottle({ size = 220 }: { size?: number | string }) {
  return (
    <svg viewBox="0 0 220 150" width={size} className="pt-float" style={{ display: 'block', overflow: 'visible' }} aria-hidden>
      <g transform="rotate(-14 110 75)">
        <path d="M20 44 H132 Q150 44 160 58 L176 62 H196 V88 H176 L160 92 Q150 106 132 106 H20 Q6 106 6 92 V58 Q6 44 20 44 Z" fill="#7fe8dc" opacity="0.42" />
        <rect x="26" y="54" width="100" height="42" rx="6" fill="#fff6dc" />
        <path d="M38 66 H80 M38 76 H72 M38 86 H84" stroke="#c9b58c" strokeWidth="4" strokeLinecap="round" />
        <text x="104" y="89" textAnchor="middle" fontFamily="Fredoka, sans-serif" fontWeight="700" fontSize="40" fill={VIRADA_COLORS.pink}>
          ?
        </text>
        <path d="M20 44 H132 Q150 44 160 58 L176 62 H196 V88 H176 L160 92 Q150 106 132 106 H20 Q6 106 6 92 V58 Q6 44 20 44 Z" fill="none" stroke="#d8fff8" strokeWidth="4" />
        <path d="M22 52 H120" stroke="#ffffff" strokeWidth="5" strokeLinecap="round" opacity="0.7" />
        <rect x="194" y="60" width="20" height="30" rx="4" fill="#c98d52" />
        <path d="M200 62 V88 M207 62 V88" stroke="#8c5a2b" strokeWidth="2" />
      </g>
    </svg>
  )
}

/** Mostrador do prazo: uma boia de praia girando devagar. */
export function LifeRing({ value, color, urgent }: { value: ReactNode; color: string; urgent: boolean }) {
  return (
    <Box className={urgent ? 'animate-urgent' : undefined} sx={{ position: 'relative', flexShrink: 0, width: 'clamp(116px, 9.4vw, 156px)', aspectRatio: '1', display: 'grid', placeItems: 'center' }}>
      <svg viewBox="0 0 120 120" aria-hidden style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'visible', filter: `drop-shadow(0 0 14px ${withAlpha(color, 0.5)})` }}>
        <circle cx="60" cy="60" r="48" fill={VIRADA_COLORS.night} stroke="#fffaf0" strokeWidth="14" />
        <g className="pt-turn">
          <circle cx="60" cy="60" r="48" fill="none" stroke={color} strokeWidth="14" strokeDasharray="37.7 37.7" />
        </g>
        <circle cx="60" cy="60" r="55" fill="none" stroke="#000000" strokeOpacity="0.16" strokeWidth="3" />
      </svg>
      <Box component="span" sx={{ position: 'relative', fontFamily: FESTIVE_ROUND_FONT, fontWeight: 700, fontSize: 'clamp(2.8rem, 3.8vw, 4.2rem)', lineHeight: 1, fontVariantNumeric: 'tabular-nums' }}>
        {value}
      </Box>
    </Box>
  )
}

const SPARKLE_SPOTS = [
  { left: '5%', top: '10%', size: '2.4rem', delay: 0 },
  { left: '91%', top: '6%', size: '3rem', delay: -0.7 },
  { left: '2%', top: '62%', size: '1.8rem', delay: -1.3 },
  { left: '95%', top: '56%', size: '2.2rem', delay: -0.4 },
  { left: '16%', top: '90%', size: '1.6rem', delay: -1 },
  { left: '80%', top: '92%', size: '2rem', delay: -1.6 },
] as const

/** Brilhinhos dourados piscando em volta (o pai precisa ser position: relative). */
export function Sparkles({ color = VIRADA_COLORS.gold }: { color?: string }) {
  return (
    <>
      {SPARKLE_SPOTS.map((spot, index) => (
        <Box
          key={index}
          aria-hidden
          className="pt-sparkle"
          sx={{
            position: 'absolute',
            left: spot.left,
            top: spot.top,
            fontSize: spot.size,
            lineHeight: 1,
            color,
            textShadow: `0 0 14px ${withAlpha(color, 0.85)}`,
            animationDelay: `${spot.delay}s`,
            pointerEvents: 'none',
          }}
        >
          ✦
        </Box>
      ))}
    </>
  )
}

/** Título da festa: letra redonda, dourado de champanhe. */
export function FestiveTitle({ children, size, align = 'center', color }: { children: ReactNode; size: string; align?: 'left' | 'center'; color?: string }) {
  const tone = color ?? VIRADA_COLORS.gold
  return (
    <Box
      component="h2"
      sx={{
        m: 0,
        fontFamily: FESTIVE_ROUND_FONT,
        fontWeight: 700,
        fontSize: size,
        lineHeight: 1.04,
        letterSpacing: '-0.01em',
        textAlign: align,
        color: tone,
        filter: `drop-shadow(0 4px 0 rgba(0, 0, 0, 0.5)) drop-shadow(0 0 22px ${withAlpha(tone, 0.4)})`,
      }}
    >
      <span className={color ? undefined : 'pt-gold'}>{children}</span>
    </Box>
  )
}

const RAIN = ['🎊', '🥥', '❓', '🥂', '🩴', '🎉', '✨', '🥸'] as const
const CONFETTI = [VIRADA_COLORS.gold, VIRADA_COLORS.pink, VIRADA_COLORS.cyan, VIRADA_COLORS.green, VIRADA_COLORS.violet, VIRADA_COLORS.white] as const

/** Chuva de confete, cocos e interrogações na vitória. Tela cheia, sem clique. */
export function PartyRain({ count = 42 }: { count?: number }) {
  const reduced = useReducedMotion()
  if (reduced || typeof document === 'undefined') return null
  return createPortal(
    <div aria-hidden style={{ position: 'fixed', inset: 0, zIndex: 1150, pointerEvents: 'none', overflow: 'hidden' }}>
      {Array.from({ length: Math.max(1, Math.min(90, count)) }, (_, index) => {
        const emoji = index % 3 === 0
        const style = {
          left: `${scatter(index, 51) * 100}%`,
          fontSize: `${22 + scatter(index, 52) * 28}px`,
          '--pt-dur': `${4 + scatter(index, 53) * 4}s`,
          '--pt-delay': `${-scatter(index, 54) * 8}s`,
          '--pt-drift': `${(scatter(index, 55) - 0.5) * 180}px`,
          '--pt-spin': `${(scatter(index, 56) - 0.5) * 900}deg`,
          ...(emoji ? {} : { width: 10 + scatter(index, 57) * 8, height: 16 + scatter(index, 58) * 12, borderRadius: 3, background: CONFETTI[index % CONFETTI.length] }),
        } as CSSProperties
        return (
          <span key={index} className="pt-fall" style={style}>
            {emoji ? RAIN[(index / 3) % RAIN.length] : null}
          </span>
        )
      })}
    </div>,
    document.body,
  )
}
