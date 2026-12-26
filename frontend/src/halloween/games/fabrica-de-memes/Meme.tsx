import type { CSSProperties } from 'react'
import { LINE_HEIGHT, MEME_FONT, layoutMeme, tailPoints, type TextBlock } from './caption'
import { IMAGES, imageUrl, slotsOf } from './content'

type MemeProps = {
  /** Índice da imagem em IMAGES. */
  img: number
  /** O texto de cada lugar do molde. */
  text: readonly string[]
  /** Prévia do celular: mostra apagado onde o texto ainda vazio vai entrar. */
  hints?: boolean
  style?: CSSProperties
  className?: string
}

/**
 * O meme pronto: foto + legenda num SVG só. É o mesmo desenho na TV, na
 * prévia do celular e na galeria; só muda o tamanho que a tela dá a ele.
 */
export default function Meme({ img, text, hints = false, style, className }: MemeProps) {
  const image = IMAGES[img] ?? IMAGES[0]
  const labels = slotsOf(image)
  const ghost = labels.map((_, index) => hints && !text[index])
  const layout = layoutMeme(
    image,
    labels.map((label, index) => text[index] || (hints ? label : '')),
  )
  // `blocks` pula os lugares vazios: a lista de quem ficou diz qual é apagado.
  const shown = labels.map((_, index) => index).filter((index) => text[index] || hints)
  const caption = text.filter(Boolean).join(' / ')
  return (
    <svg
      viewBox={`0 0 ${layout.width} ${layout.height}`}
      role="img"
      aria-label={caption ? `${image.alt}. Legenda: ${caption}` : image.alt}
      className={className}
      style={{ display: 'block', width: '100%', height: '100%', ...style }}
    >
      {layout.image.y > 0 && <rect width={layout.width} height={layout.height} fill="#fff" />}
      <image href={imageUrl(image)} x={0} y={layout.image.y} width={layout.width} height={layout.image.h} preserveAspectRatio="xMidYMid slice" />
      {layout.blocks.map((block, order) => (
        <g key={shown[order]} opacity={ghost[shown[order]] ? 0.5 : 1}>
          <Block block={block} />
        </g>
      ))}
    </svg>
  )
}

function Block({ block }: { block: TextBlock }) {
  const { balloon, size, tone } = block
  return (
    <>
      {balloon && (
        <>
          {/* Contorno dos dois primeiro, miolo dos dois depois: viram uma peça só. */}
          <g fill="#141414" stroke="#141414" strokeWidth={12} strokeLinejoin="round">
            <polygon points={tailPoints(balloon)} />
            <rect x={balloon.x} y={balloon.y} width={balloon.w} height={balloon.h} rx={Math.min(44, balloon.h / 2)} />
          </g>
          <g fill="#fff">
            <polygon points={tailPoints(balloon)} />
            <rect x={balloon.x} y={balloon.y} width={balloon.w} height={balloon.h} rx={Math.min(44, balloon.h / 2)} />
          </g>
        </>
      )}
      <text
        x={block.x}
        y={block.baseline}
        textAnchor="middle"
        fontFamily={MEME_FONT}
        fontSize={size}
        fill={tone === 'outline' ? '#fff' : '#141414'}
        stroke={tone === 'outline' ? '#000' : 'none'}
        strokeWidth={tone === 'outline' ? Math.max(6, size * 0.15) : 0}
        strokeLinejoin="round"
        style={{ paintOrder: 'stroke' }}
      >
        {block.lines.map((line, index) => (
          <tspan key={index} x={block.x} dy={index === 0 ? 0 : size * LINE_HEIGHT}>
            {line}
          </tspan>
        ))}
      </text>
    </>
  )
}
