import { Box, Typography } from '@mui/material'
import { MIST, pageBackdrop, withAlpha } from './surfaces'

type LoadingScreenProps = {
  /** O que está sendo carregado, em caixa alta e curto. */
  label?: string
  accent?: string
}

/**
 * Tela de carregamento única do app.
 *
 * Em vez de um spinner genérico, o caramelo de óculos de 2027 pulando — leva
 * o mesmo tempo e já entra no clima da virada.
 */
export default function LoadingScreen({
  label = 'CARREGANDO',
  accent = 'var(--accent-gold)',
}: LoadingScreenProps) {
  return (
    <Box
      role="status"
      aria-live="polite"
      sx={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        background: pageBackdrop(MIST.witch),
      }}
    >
      <Box sx={{ textAlign: 'center' }}>
        <Box sx={{ position: 'relative', width: 130, height: 170, mx: 'auto', mb: 2 }}>
          <Snowman glow={accent} />
          {/* Sombra no chão: encolhe quando ele pula */}
          <Box
            aria-hidden
            sx={{
              position: 'absolute',
              left: '50%',
              bottom: 0,
              width: 80,
              height: 10,
              ml: '-40px',
              borderRadius: '50%',
              background: 'rgba(0, 0, 0, 0.45)',
              filter: 'blur(3px)',
              animation: 'pulse 2.4s ease-in-out infinite',
            }}
          />
        </Box>
        <Typography
          sx={{
            fontFamily: 'var(--font-mono)',
            fontSize: '0.72rem',
            letterSpacing: '0.28em',
            color: 'var(--text-muted)',
            animation: 'pulse 1.8s ease-in-out infinite',
          }}
        >
          {label}
        </Typography>
      </Box>
    </Box>
  )
}

/**
 * O mascote da Virada: um vira-lata caramelo de óculos de 2027 e camisa
 * branca, abanando o rabo. Pula de leve.
 *
 * O nome ficou do Natal, quando era um boneco de neve (jogos importam
 * `Snowman`).
 */
export function Snowman({ glow = 'var(--accent-gold)', size = 120 }: { glow?: string; size?: number }) {
  return (
    <Box
      component="svg"
      viewBox="0 0 120 150"
      aria-hidden
      sx={{
        width: size,
        height: (size * 150) / 120,
        display: 'block',
        mx: 'auto',
        overflow: 'visible',
        animation: 'hop 2.4s ease-in-out infinite',
        transformOrigin: 'bottom center',
        filter: `drop-shadow(0 0 16px ${withAlpha(glow, 0.45)})`,
        '& .dog-tail': { transformOrigin: '88px 126px', animation: 'ornamentSwing 0.7s ease-in-out infinite' },
        '& .dog-ear': { transformBox: 'fill-box', transformOrigin: 'top right', animation: 'ornamentSwing 2.2s ease-in-out infinite' },
      }}
    >
      <path className="dog-tail" d="M86 126 Q108 122 106 98 Q105 92 100 95 Q100 112 84 116 Z" fill="#c9792e" />
      {/* Corpo sentado, de camisa branca */}
      <path d="M32 146 Q28 100 60 94 Q92 100 88 146 Z" fill="#d98c3f" />
      <path d="M34 128 Q34 98 60 93 Q86 98 86 128 Q60 138 34 128 Z" fill="#fffaf0" />
      <path d="M60 95 V132" stroke="#d9d2ea" strokeWidth="1.6" />
      <circle cx="60" cy="108" r="1.7" fill="#c9c1ea" />
      <circle cx="60" cy="118" r="1.7" fill="#c9c1ea" />
      <ellipse cx="46" cy="145" rx="11" ry="5.4" fill="#f6d6a8" />
      <ellipse cx="74" cy="145" rx="11" ry="5.4" fill="#f6d6a8" />
      {/* Cabeça: uma orelha em pé, outra caída */}
      <path className="dog-ear" d="M36 40 Q16 38 18 70 Q26 78 38 66 Z" fill="#8f4f1c" />
      <path d="M76 38 Q88 10 96 34 Q98 52 86 58 Z" fill="#8f4f1c" />
      <ellipse cx="60" cy="60" rx="30" ry="31" fill="#d98c3f" />
      <ellipse cx="60" cy="76" rx="18" ry="14" fill="#f6d6a8" />
      <ellipse cx="60" cy="69" rx="6.4" ry="4.6" fill="#23203a" />
      <path d="M60 73 V78 M50 78 Q55 84 60 78 Q65 84 70 78" stroke="#23203a" strokeWidth="2.4" strokeLinecap="round" fill="none" />
      <path d="M61 81 Q70 80 69 91 Q62 95 60 84 Z" fill="#ff6f8f" />
      {/* Óculos 2027: os dois do meio são as lentes */}
      <g fontFamily="Fredoka, sans-serif" fontWeight="700" fontSize="27" textAnchor="middle" fill="#ffd23f" stroke="#8a1a4e" strokeWidth="1.4" paintOrder="stroke">
        <text x="27" y="61">2</text>
        <text x="93" y="61">7</text>
      </g>
      <g fill="rgba(35, 32, 58, 0.9)" stroke="#ffd23f" strokeWidth="4">
        <circle cx="47" cy="51" r="9.6" />
        <circle cx="73" cy="51" r="9.6" />
      </g>
      <path d="M43 47 L47 51 M69 47 L73 51" stroke="rgba(255,255,255,0.75)" strokeWidth="2.4" strokeLinecap="round" />
    </Box>
  )
}
