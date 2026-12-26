import { Box, Typography } from '@mui/material'

type BrandProps = {
  size?: 'sm' | 'md' | 'lg' | 'hero'
  /** Anima cada letra na entrada (só vale a pena na landing). */
  animated?: boolean
  tagline?: string
  /** Selo "Virada 2027". Ligado por padrão: é a edição de Ano Novo. */
  badge?: boolean
}

const SIZES = {
  sm: { sabado: '1.6rem', games: '1.05rem', gap: '0.34em', badge: '0.56rem' },
  md: { sabado: '2.2rem', games: '1.4rem', gap: '0.36em', badge: '0.62rem' },
  lg: { sabado: '3.2rem', games: '2rem', gap: '0.38em', badge: '0.78rem' },
  hero: {
    sabado: 'clamp(3.2rem, 13vw, 7.4rem)',
    games: 'clamp(1.7rem, 6vw, 3.4rem)',
    gap: '0.42em',
    badge: 'clamp(0.8rem, 2.6vw, 1.1rem)',
  },
} as const

/**
 * A marca. Estava reescrita à mão em cada tela com pesos e gradientes
 * diferentes; agora é um componente só.
 *
 * Virada: "SÁBADO" em letra redonda, dourada, com cada letra balançando numa
 * "ola"; "GAMES" branco com brilho rosa, uma taça brindando no canto e o selo
 * da edição, que pula.
 */
export default function Brand({ size = 'md', animated = false, tagline, badge = true }: BrandProps) {
  const dims = SIZES[size]
  const isHero = size === 'hero'

  // `backwards`: esconde no atraso e solta no fim, sem deixar transform preso.
  const rise = (delay: number) =>
    animated
      ? {
          animation: 'riseFade 620ms cubic-bezier(0.22, 1, 0.36, 1) backwards',
          animationDelay: `${delay}ms`,
        }
      : {}

  return (
    <Box sx={{ textAlign: isHero ? 'center' : 'left', display: 'inline-block' }}>
      <Typography
        component={isHero ? 'h1' : 'div'}
        aria-label="Sábado Games"
        sx={{
          position: 'relative',
          fontFamily: 'var(--font-festive)',
          fontWeight: 700,
          fontSize: dims.sabado,
          lineHeight: 0.95,
          letterSpacing: '0.02em',
          // Cor parada; quem se mexe são as letras.
          color: '#ffd23f',
          textShadow: isHero
            ? '0 5px 0 #c2266e, 0 0 34px rgba(255, 122, 89, 0.6)'
            : '0 2px 0 #c2266e, 0 0 12px rgba(255, 122, 89, 0.45)',
          ...(animated && { animation: 'riseFade 700ms cubic-bezier(0.22, 1, 0.36, 1) backwards' }),
          // Cada letra balança um pouco depois da anterior: uma "ola" que corre a palavra.
          '& .brand-letter': {
            display: 'inline-block',
            transformOrigin: '50% 80%',
            animation: 'letterWave 2.8s ease-in-out infinite',
          },
          // Taça brindando no "S" (dentro da letra: anda junto com ela). Só na
          // marca grande: pequena ela vira um borrão em cima da letra.
          '& .brand-letter:first-of-type': {
            position: 'relative',
            '&::before': {
              display: isHero ? 'block' : 'none',
              content: '"🥂"',
              position: 'absolute',
              left: '-0.42em',
              top: '-0.3em',
              fontSize: '0.5em',
              textShadow: 'none',
              transform: 'rotate(-18deg)',
              filter: 'drop-shadow(0 4px 6px rgba(0,0,0,0.4))',
            },
          },
        }}
      >
        {[...'SÁBADO'].map((letter, index) => (
          <span key={index} aria-hidden className="brand-letter" style={{ animationDelay: `${index * 0.14}s` }}>
            {letter}
          </span>
        ))}
      </Typography>

      <Typography
        aria-hidden
        sx={{
          fontFamily: 'var(--font-display)',
          fontWeight: 700,
          fontSize: dims.games,
          lineHeight: 1.05,
          letterSpacing: dims.gap,
          color: '#fffaf0',
          textShadow: '0 0 18px rgba(255, 79, 154, 0.7), 0 3px 0 rgba(16, 12, 48, 0.8)',
          mt: isHero ? 0.5 : 0.25,
          ...rise(480),
        }}
      >
        GAMES
      </Typography>

      {badge && (
        <Box
          sx={{
            display: 'flex',
            justifyContent: isHero ? 'center' : 'flex-start',
            mt: isHero ? 1.75 : 0.6,
            ...rise(640),
          }}
        >
          <Box
            component="span"
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.45em',
              px: '0.9em',
              py: '0.32em',
              borderRadius: 'var(--radius-full)',
              border: '1px solid rgba(255, 210, 63, 0.8)',
              background: 'linear-gradient(120deg, #ff4f9a, #c2266e 55%, #7c4dff)',
              boxShadow: '0 0 20px rgba(255, 79, 154, 0.45), inset 0 2px 0 rgba(255, 255, 255, 0.2)',
              color: '#fffaf0',
              fontFamily: 'var(--font-body)',
              fontWeight: 800,
              fontSize: dims.badge,
              letterSpacing: '0.2em',
              lineHeight: 1.2,
              whiteSpace: 'nowrap',
              transformOrigin: 'center',
              animation: 'hop 2.8s ease-in-out infinite',
            }}
          >
            <Box component="span" aria-hidden sx={{ letterSpacing: 0, fontSize: '1.2em', lineHeight: 1 }}>
              ✨
            </Box>
            VIRADA 2027
            <Box component="span" aria-hidden sx={{ letterSpacing: 0, fontSize: '1.3em', lineHeight: 1 }}>
              ✨
            </Box>
          </Box>
        </Box>
      )}

      {tagline && (
        <Typography
          sx={{
            mt: isHero ? 2 : 0.5,
            color: 'var(--text-secondary)',
            fontSize: isHero ? { xs: '1rem', md: '1.1rem' } : '0.8rem',
            maxWidth: isHero ? 480 : undefined,
            mx: isHero ? 'auto' : undefined,
            // Sem palavra sozinha na segunda linha.
            textWrap: 'balance',
            ...rise(820),
          }}
        >
          {tagline}
        </Typography>
      )}
    </Box>
  )
}
