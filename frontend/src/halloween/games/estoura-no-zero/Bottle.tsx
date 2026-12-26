import type { CSSProperties } from 'react'

/**
 * A garrafa de champanhe do jogo: fechada (com a rolha e a gaiolinha) ou
 * estourada (rolha voando e espuma). Só SVG; o movimento mora no estoura.css.
 */
export default function Bottle({
  popped = false,
  size = 200,
  className,
  style,
}: {
  popped?: boolean
  /** Altura em px (ou qualquer medida CSS). */
  size?: number | string
  className?: string
  style?: CSSProperties
}) {
  return (
    <svg viewBox="-30 -70 160 330" height={size} aria-hidden className={className} style={{ display: 'block', overflow: 'visible', ...style }}>
      <defs>
        <linearGradient id="enzGlass" x1="0" x2="1">
          <stop offset="0" stopColor="#0c3b2a" />
          <stop offset="0.35" stopColor="#1f7a52" />
          <stop offset="0.6" stopColor="#12563b" />
          <stop offset="1" stopColor="#07251b" />
        </linearGradient>
        <linearGradient id="enzFoil" x1="0" x2="1">
          <stop offset="0" stopColor="#b8860b" />
          <stop offset="0.4" stopColor="#ffe58a" />
          <stop offset="1" stopColor="#a87408" />
        </linearGradient>
      </defs>
      <ellipse cx="50" cy="252" rx="44" ry="7" fill="rgba(0,0,0,0.35)" />
      {popped && (
        <g className="enz-foam">
          <path d="M40 0 Q20 -40 -8 -46 Q18 -52 30 -34 Q26 -62 48 -66 Q42 -48 54 -36 Q66 -62 92 -56 Q76 -44 70 -28 Q96 -36 110 -22 Q82 -20 60 0 Z" fill="#fff6d6" />
          <circle cx="14" cy="-22" r="5" fill="#ffe9b0" />
          <circle cx="84" cy="-40" r="6" fill="#ffe9b0" />
          <circle cx="50" cy="-46" r="4" fill="#ffffff" />
        </g>
      )}
      {/* corpo e gargalo */}
      <path d="M38 6 L62 6 L62 66 Q64 88 80 104 Q90 114 90 134 L90 236 Q90 250 76 250 L24 250 Q10 250 10 236 L10 134 Q10 114 20 104 Q36 88 38 66 Z" fill="url(#enzGlass)" stroke="#04150f" strokeWidth="2.5" />
      <path d="M20 134 Q20 120 28 112 L28 236 Q22 236 20 230 Z" fill="rgba(255,255,255,0.22)" />
      {/* cápsula dourada */}
      <path d="M35 4 L65 4 L66 62 Q50 72 34 62 Z" fill="url(#enzFoil)" stroke="#7a5404" strokeWidth="1.6" />
      <path d="M35 22 L65 22 M34.6 40 L65.6 40" stroke="rgba(120,80,0,0.45)" strokeWidth="2" />
      {/* rótulo */}
      <rect x="14" y="146" width="72" height="66" rx="6" fill="#fff8e4" stroke="#d9a520" strokeWidth="3" />
      <text x="50" y="177" textAnchor="middle" fontSize="25" fontWeight="700" fontFamily="Fredoka, sans-serif" fill="#a3123f">2027</text>
      <text x="50" y="197" textAnchor="middle" fontSize="12" fontWeight="700" fontFamily="Fredoka, sans-serif" fill="#7a5404">BRUTO</text>
      {/* rolha */}
      <g className={popped ? 'enz-cork' : undefined}>
        <path d="M39 4 L41 -14 Q36 -28 50 -28 Q64 -28 59 -14 L61 4 Z" fill="#d9a066" stroke="#8a5a2b" strokeWidth="2" />
        <path d="M42 -16 Q50 -12 58 -16" stroke="#8a5a2b" strokeWidth="1.6" fill="none" />
        {!popped && <path d="M40 2 L46 -26 M60 2 L54 -26" stroke="#c0c8d4" strokeWidth="1.6" />}
      </g>
    </svg>
  )
}
