import { VIRADA_COLORS } from '../../ui'

/** A arte da assembleia: a síndica, a cadeira de plástico, o aviãozinho e a coroa. */

/** Dona Neide, a síndica: bobes no cabelo, óculos de cordinha e o chinelo no lugar do martelo. */
export function Neide({ height = 340, slam = false, talkKey }: { height?: number; slam?: boolean; talkKey?: string }) {
  const rollers: [number, number, string][] = [
    [72, 62, '#ff4f9a'],
    [103, 42, '#38d6ff'],
    [138, 42, '#ffd23f'],
    [168, 62, '#3ee08f'],
  ]
  return (
    <svg viewBox="0 0 300 340" height={height} width={(height * 300) / 340} aria-hidden style={{ overflow: 'visible', flexShrink: 0 }}>
      <g className="qep-breathe">
        {/* Vestido florido */}
        <path d="M38 340 Q40 214 120 208 Q200 214 202 340 Z" fill="#ff7a59" />
        {[[70, 270], [112, 250], [158, 276], [92, 312], [138, 318], [180, 316]].map(([x, y]) => (
          <g key={`${x}-${y}`} fill="#fffaf0">
            <circle cx={x - 6} cy={y} r={5} />
            <circle cx={x + 6} cy={y} r={5} />
            <circle cx={x} cy={y - 6} r={5} />
            <circle cx={x} cy={y + 6} r={5} />
            <circle cx={x} cy={y} r={4} fill={VIRADA_COLORS.gold} />
          </g>
        ))}
        <rect x={104} y={184} width={32} height={34} rx={14} fill="#c98a5e" />
        {/* Prancheta com a ata */}
        <g transform="rotate(-10 60 280)">
          <rect x={18} y={236} width={74} height={92} rx={7} fill="#8a5a2c" />
          <rect x={25} y={247} width={60} height={75} rx={3} fill="#fffaf0" />
          <rect x={42} y={230} width={26} height={13} rx={4} fill="#c9cede" />
          <path d="M32 262 H78 M32 275 H72 M32 288 H78 M32 301 H62" stroke="#9aa3c2" strokeWidth={4} strokeLinecap="round" />
        </g>
        <circle cx={64} cy={290} r={13} fill="#c98a5e" />
        {/* Cabeça */}
        <path d="M54 112 Q48 44 120 40 Q192 44 186 112 Q190 158 174 168 H66 Q50 158 54 112 Z" fill="#6b3d7a" />
        <ellipse cx={120} cy={128} rx={56} ry={62} fill="#d99a6c" />
        <path d="M66 112 Q78 72 120 74 Q162 72 174 112 Q148 90 120 92 Q92 90 66 112 Z" fill="#6b3d7a" />
        {rollers.map(([x, y, color]) => (
          <g key={x}>
            <rect x={x - 18} y={y - 13} width={36} height={25} rx={12} fill={color} />
            <path d={`M${x - 8} ${y - 12} V${y + 11} M${x + 8} ${y - 12} V${y + 11}`} stroke="rgba(0,0,0,0.22)" strokeWidth={4} />
          </g>
        ))}
        {/* Óculos com cordinha */}
        <path d="M64 130 Q48 170 74 204 M176 130 Q192 170 166 204" stroke={VIRADA_COLORS.gold} strokeWidth={4} fill="none" />
        <g fill="#fffaf0" stroke="#23203a" strokeWidth={6}>
          <circle cx={97} cy={126} r={22} />
          <circle cx={143} cy={126} r={22} />
        </g>
        <path d="M118 124 H122" stroke="#23203a" strokeWidth={6} />
        <circle cx={101} cy={128} r={8} fill="#23203a" />
        <circle cx={147} cy={128} r={8} fill="#23203a" />
        <path d="M80 96 L108 102 M160 96 L132 102" stroke="#4a2856" strokeWidth={7} strokeLinecap="round" />
        <circle cx={80} cy={156} r={9} fill="rgba(255, 79, 154, 0.4)" />
        <circle cx={160} cy={156} r={9} fill="rgba(255, 79, 154, 0.4)" />
        <g key={talkKey} className="qep-mouth">
          <path d="M100 160 Q120 152 140 160 Q138 182 120 182 Q102 182 100 160 Z" fill="#7a1836" />
          <path d="M108 160 Q120 156 132 160 L130 165 H110 Z" fill="#fffaf0" />
        </g>
      </g>
      {/* Braço com o chinelo */}
      <g key={slam ? 'slam' : 'idle'} className={slam ? 'qep-arm qep-arm--slam' : 'qep-arm'}>
        <path d="M178 244 Q232 228 240 160" stroke="#c98a5e" strokeWidth={26} strokeLinecap="round" fill="none" />
        <circle cx={240} cy={154} r={17} fill="#d99a6c" />
        <g transform="rotate(12 244 100)">
          <path d="M244 26 C272 26 274 56 269 82 C266 104 270 118 265 136 C261 152 227 152 223 136 C218 118 222 104 219 82 C214 56 216 26 244 26 Z" fill="#fffaf0" />
          <path d="M244 35 C264 35 265 58 261 82 C258 104 262 118 257 132 C254 143 234 143 231 132 C226 118 230 104 227 82 C223 58 224 35 244 35 Z" fill="#38d6ff" />
          <path d="M244 54 Q224 68 222 96 M244 54 Q264 68 266 96" stroke={VIRADA_COLORS.pink} strokeWidth={9} strokeLinecap="round" fill="none" />
        </g>
      </g>
    </svg>
  )
}

/** A cadeira branca de plástico, patrimônio de toda festa. */
export function PlasticChair({ size }: { size: number }) {
  return (
    <svg viewBox="0 0 140 150" width={size} height={(size * 150) / 140} aria-hidden>
      <path d="M22 94 L14 148 M118 94 L126 148" stroke="#b9c1d8" strokeWidth={11} strokeLinecap="round" />
      <path d="M22 96 Q12 4 70 2 Q128 4 118 96 Z" fill="#eef1fa" />
      <path d="M50 34 V84 M70 28 V84 M90 34 V84" stroke="#aeb7d2" strokeWidth={8} strokeLinecap="round" />
      <path d="M12 66 Q6 92 24 98 H116 Q134 92 128 66" stroke="#ffffff" strokeWidth={12} strokeLinecap="round" fill="none" />
      <rect x={20} y={90} width={100} height={19} rx={9} fill="#ffffff" />
    </svg>
  )
}

/** Aviãozinho de papel na cor de quem votou, com o bico para a direita. */
export function PaperPlane({ color, size = 74 }: { color: string; size?: number }) {
  return (
    <svg viewBox="0 0 80 60" width={size} height={size * 0.75} aria-hidden style={{ display: 'block' }}>
      <path d="M2 6 L78 30 L26 34 Z" fill="#fffaf0" />
      <path d="M26 34 L78 30 L20 56 Z" fill={color} />
      <path d="M26 34 L78 30 L30 44 Z" fill="rgba(0,0,0,0.28)" />
      <path d="M2 6 L78 30 L26 34 Z M26 34 L20 56 L78 30" stroke={color} strokeWidth={3} strokeLinejoin="round" fill="none" />
    </svg>
  )
}

export function Crown({ size }: { size: number }) {
  return (
    <svg viewBox="0 0 120 80" width={size} height={(size * 80) / 120} aria-hidden style={{ display: 'block' }}>
      <path d="M10 72 L4 22 L34 44 L60 6 L86 44 L116 22 L110 72 Z" fill={VIRADA_COLORS.gold} stroke="#b97a08" strokeWidth={4} strokeLinejoin="round" />
      <rect x={10} y={60} width={100} height={14} rx={6} fill="#ffb01f" />
      <circle cx={60} cy={67} r={5} fill={VIRADA_COLORS.pink} />
      <circle cx={34} cy={67} r={4} fill={VIRADA_COLORS.cyan} />
      <circle cx={86} cy={67} r={4} fill={VIRADA_COLORS.cyan} />
      <circle cx={60} cy={7} r={6} fill="#fffaf0" />
    </svg>
  )
}
