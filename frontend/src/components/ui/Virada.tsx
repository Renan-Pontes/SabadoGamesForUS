import type { CSSProperties } from 'react'
import { Box } from '@mui/material'
import type { SxProps, Theme } from '@mui/material'
import { ChristmasAvatar, type AvatarId, type AvatarInfo } from '../../natal/avatars'

/**
 * Enfeites da Virada nas telas fora de jogo (só SVG + CSS, nada de canvas:
 * as TVs são fraquinhas). As animações são as do index.css (popIn,
 * ornamentSwing, hop, twinkle).
 */

/** A taça enche quicando. */
const POP_IN: CSSProperties = {
  transformBox: 'fill-box',
  transformOrigin: 'center',
  animation: 'popIn 650ms cubic-bezier(0.2, 1.4, 0.4, 1) both',
}

/**
 * Torre de 15 taças (a mesa vai até 15): 5 + 4 + 3 + 2 + 1, enchendo de
 * baixo para cima. Cada uma é a base (x, y) do pé da taça.
 */
const GLASSES: ReadonlyArray<readonly [number, number]> = [5, 4, 3, 2, 1].flatMap((count, row) =>
  Array.from({ length: count }, (_, i) => [90 + (i - (count - 1) / 2) * 32, 176 - row * 34] as const),
)

type GlassTowerProps = {
  /** Quem está na mesa, na ordem de chegada: cada pessoa enche uma taça. */
  avatars: readonly AvatarInfo[]
  /** Todo mundo pronto: a garrafa abre no alto e a torre brilha. */
  lit?: boolean
  /** Altura do desenho (valor CSS). */
  height?: string
  sx?: SxProps<Theme>
}

/**
 * Torre de champanhe que cresce com a sala: a cada pessoa que entra, uma
 * taça se enche na cor dela, com o rostinho dela boiando dentro. As vazias
 * ficam bem de leve — dá para ver que ainda cabe gente.
 *
 *   <GlassTower avatars={avatars} lit={everyoneReady} />
 */
export function GlassTower({ avatars, lit = false, height = '140px', sx }: GlassTowerProps) {
  const filled = avatars.slice(0, GLASSES.length)
  return (
    <Box
      component="svg"
      viewBox="0 0 180 184"
      role="img"
      aria-label={`Torre de champanhe com ${filled.length} ${filled.length === 1 ? 'taça cheia' : 'taças cheias'}`}
      sx={[
        {
          height,
          width: 'auto',
          display: 'block',
          overflow: 'visible',
          filter: lit ? 'drop-shadow(0 0 10px rgba(255, 210, 63, 0.75))' : 'drop-shadow(0 4px 8px rgba(0, 0, 0, 0.35))',
          transition: 'filter 600ms ease',
        },
        ...(Array.isArray(sx) ? sx : sx ? [sx] : []),
      ]}
    >
      {/* Bandeja */}
      <rect x="4" y="176" width="172" height="6" rx="3" fill="#c98a10" />
      <rect x="4" y="176" width="172" height="2.4" rx="1.2" fill="#ffe9b0" />

      {GLASSES.map(([x, y], index) => {
        const avatar = filled[index]
        return (
          <g key={index} transform={`translate(${x} ${y})`}>
            {/* Pé e haste */}
            <path d="M-8 0 H8 M0 0 V-11" stroke="rgba(255,250,240,0.75)" strokeWidth="1.8" strokeLinecap="round" opacity={avatar ? 1 : 0.4} />
            {/* A key é o avatar: quem entra depois quica sozinho. */}
            {avatar && (
              <g key={avatar.id} style={POP_IN}>
                <path d="M-14.2 -27 H14.2 Q12 -11 0 -11 Q-12 -11 -14.2 -27 Z" fill="#ffd566" />
                <path d="M-14.2 -27 H14.2 Q12 -11 0 -11 Q-12 -11 -14.2 -27 Z" fill={avatar.color} opacity="0.45" />
                <g transform="translate(-9 -40)">
                  <ChristmasAvatar avatar={avatar} size={18} title="" />
                </g>
              </g>
            )}
            {/* Bojo */}
            <path
              d="M-15 -31 Q-13 -11 0 -11 Q13 -11 15 -31"
              fill="rgba(255,255,255,0.08)"
              stroke="rgba(255,250,240,0.85)"
              strokeWidth="1.6"
              opacity={avatar ? 1 : 0.4}
            />
          </g>
        )
      })}

      {/* Todo mundo pronto: a garrafa vira no alto */}
      {lit && (
        <g className="animate-pop-in" style={{ transformBox: 'fill-box' }}>
          <g transform="translate(118 -8) rotate(-118)">
            <path d="M-8 30 V2 Q-8 -8 -3.4 -13 V-24 H3.4 V-13 Q8 -8 8 2 V30 Z" fill="#1f7a4d" />
            <rect x="-4.4" y="-27" width="8.8" height="9" rx="1.6" fill="#ffd23f" />
            <rect x="-8" y="6" width="16" height="13" fill="#ffe9b0" />
          </g>
          <path d="M96 -1 Q90 4 90 14" stroke="#ffe9b0" strokeWidth="3.4" strokeLinecap="round" fill="none" />
          {[
            [70, 4],
            [104, 14],
            [84, -10],
          ].map(([cx, cy], i) => (
            <circle key={i} className="animate-twinkle" cx={cx} cy={cy} r="2.4" fill="#ffd23f" style={{ animationDelay: `${i * -0.8}s`, transformBox: 'fill-box', transformOrigin: 'center' }} />
          ))}
        </g>
      )}
    </Box>
  )
}

type Lantern = {
  left: string
  string: number
  color: string
  size: number
  /** Escondida no celular (para não cobrir a marca). */
  wide?: boolean
}

const LANTERNS: Lantern[] = [
  { left: '3%', string: 30, color: '#ffd23f', size: 46 },
  { left: '10%', string: 84, color: '#ff4f9a', size: 38, wide: true },
  { left: '18%', string: 20, color: '#fffaf0', size: 42, wide: true },
  { left: '80%', string: 58, color: '#38d6ff', size: 38, wide: true },
  { left: '88%', string: 22, color: '#fffaf0', size: 44, wide: true },
  { left: '94%', string: 64, color: '#ff7a59', size: 42 },
]

/**
 * Lanternas de papel penduradas no topo da tela, balançando. O pai precisa
 * ser `position: relative`; não recebe clique.
 */
export function HangingLanterns({ zIndex = 0 }: { zIndex?: number }) {
  return (
    <Box aria-hidden sx={{ position: 'absolute', inset: '0 0 auto 0', height: 0, pointerEvents: 'none', zIndex }}>
      {LANTERNS.map((item, index) => (
        <Box
          key={index}
          sx={{
            position: 'absolute',
            top: 0,
            left: item.left,
            display: item.wide ? { xs: 'none', md: 'flex' } : 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            transformOrigin: 'top center',
            animation: `ornamentSwing ${3.4 + (index % 3) * 0.6}s ease-in-out infinite`,
            animationDelay: `${-index * 0.45}s`,
          }}
        >
          <Box sx={{ width: '2px', height: item.string, background: 'rgba(255, 250, 240, 0.35)' }} />
          <svg width={item.size} height={item.size} viewBox="0 0 40 40" style={{ display: 'block', overflow: 'visible' }}>
            <circle cx="20" cy="20" r="24" fill={item.color} opacity="0.16" />
            <rect x="14" y="1" width="12" height="4" rx="1.4" fill="#5b4a9c" />
            <ellipse cx="20" cy="20" rx="17" ry="16" fill={item.color} />
            <ellipse cx="20" cy="22" rx="9" ry="10" fill="#fff6d6" opacity="0.6" />
            <path
              d="M20 4 V36 M12 6 Q4 20 12 34 M28 6 Q36 20 28 34"
              stroke="rgba(40, 20, 70, 0.28)"
              strokeWidth="1.3"
              fill="none"
            />
            <rect x="15" y="35" width="10" height="3.4" rx="1.2" fill="#5b4a9c" />
          </svg>
        </Box>
      ))}
    </Box>
  )
}

const PILE: { id: AvatarId; size: number }[] = [
  { id: 'abacaxi', size: 44 },
  { id: 'caramelo', size: 58 },
  { id: 'taca', size: 48 },
  { id: 'capivara', size: 54 },
  { id: 'caixa', size: 42 },
]

/** A turma da praia pulando, um de cada vez. */
export function PartyPile({ scale = 1, sx }: { scale?: number; sx?: SxProps<Theme> }) {
  return (
    <Box
      aria-hidden
      sx={[
        { display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: `${10 * scale}px`, pointerEvents: 'none' },
        ...(Array.isArray(sx) ? sx : sx ? [sx] : []),
      ]}
    >
      {PILE.map((item, index) => (
        <Box
          key={item.id}
          sx={{ animation: 'hop 2.4s ease-in-out infinite', animationDelay: `${index * 0.32}s`, transformOrigin: 'bottom center' }}
        >
          <ChristmasAvatar avatar={item.id} size={Math.round(item.size * scale)} title="" />
        </Box>
      ))}
    </Box>
  )
}
