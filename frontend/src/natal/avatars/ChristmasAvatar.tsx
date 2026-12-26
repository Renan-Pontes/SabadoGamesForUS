import { useId, type CSSProperties, type ReactNode } from 'react'
import { getAvatar, type AvatarId, type AvatarInfo } from './avatars'
import { isSpecial } from './look'
import PersonArt from './PersonArt'
import ZeniteArt from './ZeniteArt'
import './avatars.css'

/*
 * Os 15 mascotes da Virada (quem montou o próprio avatar vai para PersonArt),
 * em SVG puro (viewBox 64×64, círculo de fundo na
 * cor da pessoa). Formas grandes e poucas: precisam ler a 28 px no celular
 * e a 120 px na TV.
 */

const INK = '#23203a'
const WHITE = '#ffffff'
const GOLD = '#ffd23f'
const CHEEK = 'rgba(255, 105, 130, 0.45)'

/** Olhos (piscam juntos). `sclera` desenha o branco em volta. */
function Eyes({ y, dx = 5, r = 2.3, sclera }: { y: number; dx?: number; r?: number; sclera?: number }) {
  return (
    <g className="xa-blink">
      {sclera && (
        <>
          <circle cx={32 - dx} cy={y} r={sclera} fill={WHITE} />
          <circle cx={32 + dx} cy={y} r={sclera} fill={WHITE} />
        </>
      )}
      <circle cx={32 - dx} cy={y + (sclera ? 0.4 : 0)} r={r} fill={INK} />
      <circle cx={32 + dx} cy={y + (sclera ? 0.4 : 0)} r={r} fill={INK} />
      <circle cx={32 - dx + r * 0.35} cy={y - r * 0.35} r={r * 0.32} fill={WHITE} />
      <circle cx={32 + dx + r * 0.35} cy={y - r * 0.35} r={r * 0.32} fill={WHITE} />
    </g>
  )
}

function Cheeks({ y, dx = 8, r = 2.4, fill = CHEEK }: { y: number; dx?: number; r?: number; fill?: string }) {
  return (
    <>
      <circle cx={32 - dx} cy={y} r={r} fill={fill} />
      <circle cx={32 + dx} cy={y} r={r} fill={fill} />
    </>
  )
}

function Smile({ y, w = 4, color = INK }: { y: number; w?: number; color?: string }) {
  return (
    <path
      d={`M${32 - w} ${y} Q32 ${y + w * 0.9} ${32 + w} ${y}`}
      stroke={color}
      strokeWidth={1.8}
      strokeLinecap="round"
      fill="none"
    />
  )
}

const ART: Record<AvatarId, () => ReactNode> = {
  // Vira-lata caramelo, com uma orelha caída.
  caramelo: () => (
    <>
      <path d="M14 60 Q16 48 32 48 Q48 48 50 60 V64 H14 Z" fill="#c9792e" />
      <path d="M20 26 Q11 24 11 39 Q14 45 20 40 Z" fill="#8f4f1c" />
      <path d="M43 24 Q50 11 53 23 Q53 31 46 34 Z" fill="#8f4f1c" />
      <ellipse cx={32} cy={35} rx={14} ry={14.5} fill="#d98c3f" />
      <ellipse cx={32} cy={42} rx={8.6} ry={7} fill="#f6d6a8" />
      <Eyes y={33} dx={5.6} r={2.5} />
      <ellipse cx={32} cy={38.6} rx={3.4} ry={2.5} fill={INK} />
      <path d="M32 41 V43.4 M28 43.6 Q32 47 36 43.6" stroke={INK} strokeWidth={1.6} strokeLinecap="round" fill="none" />
      <path d="M33 45 Q37.5 44.5 37 50 Q33.5 52 33 45 Z" fill="#ff6f8f" />
    </>
  ),
  // Capivara: focinho reto e zero preocupação.
  capivara: () => (
    <>
      <path d="M10 64 Q10 47 30 46 Q52 47 54 64 Z" fill="#8a5a34" />
      <circle cx={21} cy={20} r={4.4} fill="#6e4526" />
      <circle cx={43} cy={20} r={4.4} fill="#6e4526" />
      <rect x={17} y={18} width={30} height={34} rx={13} fill="#a06a3e" />
      <rect x={21} y={34} width={22} height={17} rx={8} fill="#7d4f2c" />
      <g className="xa-blink">
        <path d="M22.5 29 H28 M36 29 H41.5" stroke={INK} strokeWidth={2.6} strokeLinecap="round" />
      </g>
      <ellipse cx={28.6} cy={39.6} rx={1.5} ry={2.1} fill={INK} />
      <ellipse cx={35.4} cy={39.6} rx={1.5} ry={2.1} fill={INK} />
      <Smile y={45.4} w={3} />
      <circle cx={32} cy={13.5} r={5} fill="#ff9f1f" />
      <path d="M32 9 Q35 5.4 38 7.4 Q36 10 32 9 Z" fill="#3aa655" />
    </>
  ),
  taca: () => (
    <>
      <path d="M21 9 H43 L41 31 Q40 41 32 41 Q24 41 23 31 Z" fill="rgba(255,255,255,0.9)" />
      <path d="M22.1 17 H41.9 L40.6 31 Q39.6 39 32 39 Q24.4 39 23.4 31 Z" fill="#ffd566" />
      <path d="M22.1 17 Q26 14.5 29 17 T36 17 T41.9 17 L41.7 20 H22.4 Z" fill="#fff4cf" />
      <rect x={30.4} y={40} width={3.2} height={13} fill={WHITE} />
      <rect x={22} y={52} width={20} height={4} rx={2} fill={WHITE} />
      <circle cx={27} cy={12} r={1.6} fill="#fff4cf" />
      <circle cx={36.5} cy={7} r={1.9} fill="#fff4cf" />
      <Cheeks y={30.5} dx={6} r={1.9} />
      <Eyes y={26.5} dx={4.2} r={2.1} />
      <Smile y={31} w={2.8} />
    </>
  ),
  uva: () => (
    <>
      <path d="M32 17 Q31 10 36 6" stroke="#6b4323" strokeWidth={3} strokeLinecap="round" fill="none" />
      <path d="M33 14 Q42 6 50 13 Q43 20 33 14 Z" fill="#3aa655" />
      <g fill="#7a3fc4">
        <circle cx={19} cy={25} r={7.4} />
        <circle cx={45} cy={25} r={7.4} />
        <circle cx={32} cy={23} r={8} />
        <circle cx={24} cy={36} r={8} />
        <circle cx={40} cy={36} r={8} />
        <circle cx={32} cy={47} r={8} />
      </g>
      <circle cx={32} cy={34} r={9} fill="#9a5ce0" />
      <circle cx={17} cy={22.5} r={1.8} fill="rgba(255,255,255,0.55)" />
      <circle cx={43} cy={22.5} r={1.8} fill="rgba(255,255,255,0.55)" />
      <Eyes y={32.5} dx={4} r={1.9} sclera={3.4} />
      <Smile y={38} w={3} color={WHITE} />
    </>
  ),
  abacaxi: () => (
    <>
      <g fill="#1d7a45">
        <path d="M32 22 Q23 14 25 3 Q31 9 32 22 Z" />
        <path d="M32 22 Q41 14 39 3 Q33 9 32 22 Z" />
        <path d="M31 22 Q20 21 14 11 Q25 11 31 22 Z" />
        <path d="M33 22 Q44 21 50 11 Q39 11 33 22 Z" />
      </g>
      <ellipse cx={32} cy={39} rx={14.5} ry={18.5} fill="#ffb92e" />
      <path
        d="M20 29 L41 53 M27 22 L46 44 M18 38 L32 56 M44 29 L23 53 M37 22 L18 44 M46 38 L32 56"
        stroke="#d98a12"
        strokeWidth={1.4}
        opacity={0.75}
      />
      <Cheeks y={42.5} dx={8} fill="rgba(255, 90, 60, 0.5)" />
      <g fill={INK}>
        <rect x={20.5} y={33} width={10.4} height={7} rx={3} />
        <rect x={33.1} y={33} width={10.4} height={7} rx={3} />
        <rect x={30} y={34} width={4} height={2} />
      </g>
      <path d="M22.6 35 L25.4 38 M35.2 35 L38 38" stroke="rgba(255,255,255,0.7)" strokeWidth={1.4} strokeLinecap="round" />
      <Smile y={45} w={4} />
    </>
  ),
  chinelo: () => (
    <>
      <g transform="rotate(14 32 34)">
        <path d="M32 7 C43 7 46 17 44.5 27 C43.5 34 45 39 44.5 47 C44 55 39 59 32 59 C25 59 20 55 19.5 47 C19 39 20.5 34 19.5 27 C18 17 21 7 32 7 Z" fill={WHITE} />
        <path d="M32 11 C40 11 42.4 18 41 27 C40 34 41.4 39 41 46.5 C40.6 53 37 55.6 32 55.6 C27 55.6 23.4 53 23 46.5 C22.6 39 24 34 23 27 C21.6 18 24 11 32 11 Z" fill="#ffd23f" />
        <path d="M32 18 Q22 23 20 34 M32 18 Q42 23 44 34" stroke="#ff4f9a" strokeWidth={4.4} strokeLinecap="round" fill="none" />
        <circle cx={32} cy={18} r={3} fill="#c2266e" />
        <Eyes y={37} dx={4.6} r={2.2} />
        <Smile y={43} w={3.6} />
      </g>
    </>
  ),
  // Caixa de som: os olhos são os tweeters, a boca é o grave no talo.
  caixa: () => (
    <>
      <path d="M22 13 Q32 3 42 13" stroke="#2b2747" strokeWidth={3.4} fill="none" strokeLinecap="round" />
      <rect x={15} y={12} width={34} height={44} rx={7} fill="#2b2747" />
      <rect x={18} y={15} width={28} height={38} rx={5} fill="#3d3767" />
      <Eyes y={23.5} dx={6.6} r={2.4} sclera={4.8} />
      <circle cx={32} cy={41} r={10} fill="#17142c" />
      <circle cx={32} cy={41} r={6.6} fill="#565090" />
      <path d="M27.5 40 Q32 46.5 36.5 40 Z" fill="#ff8fa5" />
      <path d="M8 24 Q4 32 8 40 M56 24 Q60 32 56 40" stroke={WHITE} strokeWidth={2.4} strokeLinecap="round" fill="none" />
    </>
  ),
  onda: () => (
    <>
      <path d="M2 64 V46 Q6 14 34 12 Q54 12 56 28 Q48 22 42 28 Q38 34 46 42 Q54 47 64 45 V64 Z" fill="#1d86d8" />
      <path d="M2 64 V54 Q10 28 28 24 Q22 40 34 50 Q46 58 64 54 V64 Z" fill="#3fb1f2" />
      <path d="M34 12 Q54 12 56 28 Q52 24 48 24.6 Q50 19 44 19.6 Q42 14.6 36 17.4 Q31 13.6 27 17.4 Q22 16 19 20 Q25 12.6 34 12 Z" fill={WHITE} />
      <circle cx={53} cy={35} r={2} fill={WHITE} />
      <circle cx={58} cy={29} r={1.5} fill={WHITE} />
      <g transform="translate(-8 5)">
        <Cheeks y={36} dx={7} r={2} />
        <Eyes y={31.5} dx={4.6} r={2.2} />
        <Smile y={37} w={3.2} />
      </g>
    </>
  ),
  fogo: () => (
    <>
      <g strokeWidth={3} strokeLinecap="round" fill="none">
        <path d="M32 14 V5 M32 50 V59 M14 32 H5 M50 32 H59" stroke={GOLD} />
        <path d="M19.3 19.3 L13 13 M44.7 44.7 L51 51 M19.3 44.7 L13 51 M44.7 19.3 L51 13" stroke="#ff8fc0" />
        <path d="M25 15.5 L22 7.6 M39 15.5 L42 7.6 M25 48.5 L22 56.4 M39 48.5 L42 56.4 M15.5 25 L7.6 22 M15.5 39 L7.6 42 M48.5 25 L56.4 22 M48.5 39 L56.4 42" stroke="#9fe9ff" strokeWidth={2} />
      </g>
      <circle cx={32} cy={32} r={13.5} fill={GOLD} />
      <circle cx={32} cy={32} r={10.4} fill="#fff0b8" />
      <Cheeks y={35.6} dx={6.6} r={2} />
      <Eyes y={31} dx={4.2} r={2.2} />
      <path d="M28 35.4 Q32 41 36 35.4 Z" fill="#c2266e" />
    </>
  ),
  // Pombo de óculos escuros: já viu coisa demais nesta orla.
  pombo: () => (
    <>
      <path d="M12 64 Q12 45 32 44 Q52 45 52 64 Z" fill="#7d88a8" />
      <path d="M20 47 Q32 55 44 47 Q43 41 32 41 Q21 41 20 47 Z" fill="#5fc79a" />
      <path d="M21 50 Q32 58 43 50 L42 53.4 Q32 60 22 53.4 Z" fill="#a27bd6" />
      <circle cx={32} cy={28} r={13.5} fill="#97a3c2" />
      <path d="M27 33 H37 L32 41 Z" fill="#ffb43d" />
      <path d="M27.6 33 Q32 30 36.4 33 Q32 35.4 27.6 33 Z" fill={WHITE} />
      <rect x={18.6} y={22.6} width={12} height={7.6} rx={3} fill={INK} />
      <rect x={33.4} y={22.6} width={12} height={7.6} rx={3} fill={INK} />
      <rect x={30} y={24} width={4} height={2} fill={INK} />
      <path d="M21 24.6 L24 28 M35.8 24.6 L38.8 28" stroke="rgba(255,255,255,0.65)" strokeWidth={1.5} strokeLinecap="round" />
    </>
  ),
  coco: () => (
    <>
      <path d="M38 20 L47 3" stroke={WHITE} strokeWidth={3.6} strokeLinecap="round" />
      <path d="M41.4 13.6 L43 10.6 M44 8.8 L45.6 5.8" stroke="#ff4f9a" strokeWidth={3.6} />
      <path d="M12 36 Q11 18 32 17 Q53 18 52 36 Q50 57 32 57 Q14 57 12 36 Z" fill="#3f9b4f" />
      <ellipse cx={32} cy={20.5} rx={12.6} ry={5} fill="#f4ecd2" />
      <ellipse cx={32} cy={20.8} rx={8.6} ry={3} fill="#c9e8f2" />
      <path d="M17 32 Q16 42 21 49" stroke="rgba(255,255,255,0.35)" strokeWidth={2.6} strokeLinecap="round" fill="none" />
      <Cheeks y={42} dx={9.4} />
      <Eyes y={37} dx={5.6} r={2.4} sclera={4.2} />
      <Smile y={45} w={4} color={WHITE} />
    </>
  ),
  rolha: () => (
    <>
      <path d="M8 40 L15 36 M6 50 L15 45 M12 59 L19 52" stroke={WHITE} strokeWidth={2.4} strokeLinecap="round" />
      <g transform="rotate(20 34 32)">
        <path d="M24 30 H44 L42 55 Q34 58 26 55 Z" fill="#d9a870" />
        <path d="M18 27 Q18 9 34 9 Q50 9 50 27 Q50 32 44 32 H24 Q18 32 18 27 Z" fill="#e9c08a" />
        <g fill="#b98549">
          <circle cx={29} cy={47} r={1.3} />
          <circle cx={39} cy={50} r={1.5} />
          <circle cx={37} cy={41} r={1.1} />
          <circle cx={25} cy={14.6} r={1.2} />
          <circle cx={43} cy={16} r={1.2} />
        </g>
        <path d="M24 32 H44" stroke="#9a9ab8" strokeWidth={2.4} />
        <g transform="translate(2 -10)">
          <Cheeks y={35} dx={8} r={2.2} />
          <Eyes y={30.6} dx={5} r={2.4} />
          <circle cx={32} cy={36.4} r={2.2} fill={INK} />
        </g>
      </g>
    </>
  ),
  milho: () => (
    <>
      <path d="M32 6 Q43 10 43 32 Q43 50 32 56 Q21 50 21 32 Q21 10 32 6 Z" fill="#ffc933" />
      <path d="M22.6 18 H41.4 M21.4 26 H42.6 M21 34 H43 M21.8 42 H42.2 M27 9 V52 M32 6 V54 M37 9 V52" stroke="#e09a12" strokeWidth={1.2} opacity={0.7} />
      <path d="M32 60 Q12 56 12 30 Q21 36 25 46 Q29 54 32 60 Z" fill="#4caf50" />
      <path d="M32 60 Q52 56 52 30 Q43 36 39 46 Q35 54 32 60 Z" fill="#3d9142" />
      <Cheeks y={31.6} dx={7.6} fill="rgba(255, 90, 60, 0.5)" />
      <Eyes y={26.6} dx={4.6} r={2.2} sclera={3.8} />
      <Smile y={33.4} w={3.4} />
      <path d="M28 7.6 Q32 3 36 7.6 Q34 12 32 9.6 Q30 12 28 7.6 Z" fill="#fff3c4" />
    </>
  ),
  isopor: () => (
    <>
      <g fill="#c9efff" stroke="#7fc4e6" strokeWidth={1}>
        <rect x={19} y={14} width={9} height={9} rx={2} transform="rotate(-14 23 18)" />
        <rect x={36} y={13} width={9} height={9} rx={2} transform="rotate(16 40 17)" />
      </g>
      <path d="M29 24 V12 Q29 9.6 30.4 8.6 V5 H34 V8.6 Q35.4 9.6 35.4 12 V24 Z" fill="#2f9e5a" />
      <rect x={30} y={4} width={4.4} height={2.6} rx={1} fill={GOLD} />
      <path d="M13 27 H51 L48 55 Q32 58 16 55 Z" fill="#f7f9ff" />
      <rect x={10} y={22} width={44} height={8} rx={3} fill={WHITE} stroke="#d5dcec" strokeWidth={1} />
      <path d="M14.4 47 H49.2" stroke="#5aa9ff" strokeWidth={3} opacity={0.8} />
      <Cheeks y={41.6} dx={10} />
      <Eyes y={37} dx={6} r={2.4} />
      <Smile y={41.4} w={3.8} />
    </>
  ),
  // O relógio da virada: faltam poucos minutos, sempre.
  relogio: () => (
    <>
      <circle cx={17} cy={14} r={6.4} fill="#c2266e" />
      <circle cx={47} cy={14} r={6.4} fill="#c2266e" />
      <path d="M20 52 L15 60 M44 52 L49 60" stroke="#8a1a4e" strokeWidth={4} strokeLinecap="round" />
      <circle cx={32} cy={34} r={21} fill="#ff4f9a" />
      <circle cx={32} cy={34} r={16.6} fill="#fffaf0" />
      <g stroke={INK} strokeWidth={1.8} strokeLinecap="round">
        <path d="M32 19.6 V22 M46.4 34 H44 M17.6 34 H20" />
      </g>
      <path d="M32 33 V23.4 M32 33 L28 25.6" stroke="#c2266e" strokeWidth={2.4} strokeLinecap="round" />
      <Cheeks y={41} dx={8.4} r={2} />
      <Eyes y={36.6} dx={5.4} r={2.2} />
      <Smile y={42} w={3.4} />
    </>
  ),
}

export type ChristmasAvatarProps = {
  avatar: AvatarInfo | AvatarId
  /** Tamanho (px ou valor CSS, ex.: 'calc(var(--seat-w) * 0.6)'). */
  size?: number | string
  /** Respira e pisca (fica parado com prefers-reduced-motion). */
  animated?: boolean
  /** Fora da rodada: congelado (cinza azulado, sem animação). */
  frozen?: boolean
  /** Troca a cor do fundo (padrão: a cor do avatar). */
  color?: string
  /** Texto para leitor de tela (padrão: o nome do personagem). `''` = decorativo. */
  title?: string
  className?: string
  style?: CSSProperties
}

/**
 * Avatar da Virada desenhado em SVG (o nome do componente ficou do Natal).
 *
 *   <ChristmasAvatar avatar={avatarFor(player, players)} size={42} animated />
 */
export default function ChristmasAvatar({
  avatar,
  size = 40,
  animated = false,
  frozen = false,
  color,
  title,
  className,
  style,
}: ChristmasAvatarProps) {
  const info = typeof avatar === 'string' ? getAvatar(avatar) : avatar
  const clipId = `xa-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`
  const label = title ?? info.label
  const moving = animated && !frozen
  // Cada personagem num ritmo: 15 na TV não piscam juntos.
  const bobDelay = `${-((info.index * 0.37) % 2.8).toFixed(2)}s`
  const blinkDelay = `${-((info.index * 0.71) % 5.2).toFixed(2)}s`

  return (
    <svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      className={className}
      role={label ? 'img' : undefined}
      aria-label={label || undefined}
      aria-hidden={label ? undefined : true}
      data-avatar={info.look ? 'look' : info.id}
      style={{
        display: 'block',
        flexShrink: 0,
        overflow: 'visible',
        filter: frozen ? 'grayscale(0.85) brightness(1.08)' : undefined,
        ...style,
      }}
    >
      <defs>
        <clipPath id={clipId}>
          <circle cx={32} cy={32} r={32} />
        </clipPath>
      </defs>
      <circle cx={32} cy={32} r={32} fill={color ?? info.color} />
      <g clipPath={`url(#${clipId})`}>
        {/* Luz de cima: dá volume sem gradiente. */}
        <circle cx={32} cy={-14} r={44} fill="rgba(255,255,255,0.14)" />
        <g
          className={moving ? 'xa-bob' : 'xa-off'}
          style={moving ? ({ '--xa-blink-delay': blinkDelay, animationDelay: bobDelay } as CSSProperties) : undefined}
        >
          {!info.look ? (
            ART[info.id]()
          ) : isSpecial(info.look) ? (
            <ZeniteArt uid={clipId} />
          ) : (
            <PersonArt look={info.look} uid={clipId} />
          )}
        </g>
        {frozen && <circle cx={32} cy={32} r={32} fill="rgba(190, 225, 255, 0.35)" />}
      </g>
    </svg>
  )
}
