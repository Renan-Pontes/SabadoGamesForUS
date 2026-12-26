/** Dentes da engrenagem: um traço por dente, girado em volta do centro. */
function Gear({ x, y, r, back = false }: { x: number; y: number; r: number; back?: boolean }) {
  return (
    <g className={back ? 'fdm-gear fdm-gear--back' : 'fdm-gear'}>
      {Array.from({ length: 8 }, (_, index) => (
        <rect key={index} x={x - r * 0.18} y={y - r * 1.25} width={r * 0.36} height={r * 2.5} rx={4} fill="#ffd23f" transform={`rotate(${index * 22.5} ${x} ${y})`} />
      ))}
      <circle cx={x} cy={y} r={r} fill="#ffd23f" />
      <circle cx={x} cy={y} r={r * 0.42} fill="#2a2568" />
    </g>
  )
}

/** A máquina de meme: entra foto de um lado, sai piada do outro. */
export default function Machine() {
  return (
    <svg viewBox="0 0 460 480" height="100%" aria-hidden style={{ display: 'block', filter: 'drop-shadow(0 18px 40px rgba(0,0,0,0.55))' }}>
      {/* Fumacinha da chaminé */}
      {[0, 1, 2].map((index) => (
        <circle key={index} className="fdm-puff" style={{ animationDelay: `${index}s` }} cx={352 + index * 6} cy={62} r={20} fill="#ffb6d7" />
      ))}
      <rect x="326" y="66" width="56" height="80" rx="8" fill="#38356f" />
      <rect x="316" y="58" width="76" height="20" rx="10" fill="#ff5fa8" />

      {/* Corpo */}
      <rect x="40" y="130" width="380" height="340" rx="34" fill="#c2266e" />
      <rect x="40" y="130" width="380" height="318" rx="34" fill="#ff5fa8" />
      <rect x="62" y="152" width="336" height="112" rx="20" fill="#2a2568" />
      <text x="230" y="203" textAnchor="middle" fontFamily="'Bebas Neue', Impact, sans-serif" fontSize="50" fill="#ffe9b0">
        MEME-O-MATIC
      </text>
      {[0, 1, 2, 3, 4, 5].map((index) => (
        <circle key={index} className="fdm-lamp" style={{ animationDelay: `${index * -0.2}s` }} cx={110 + index * 48} cy={236} r={10} fill={['#3ee08f', '#ffd23f', '#38d6ff'][index % 3]} />
      ))}

      {/* Boca: a prensa carimba a legenda */}
      <rect x="92" y="286" width="276" height="162" rx="18" fill="#14123a" />
      <g className="fdm-press">
        <rect x="212" y="270" width="36" height="70" fill="#8f8ad6" />
        <rect x="132" y="332" width="196" height="42" rx="10" fill="#ffd23f" />
        <text x="230" y="364" textAnchor="middle" fontFamily="'Bebas Neue', Impact, sans-serif" fontSize="32" fill="#3a2600">
          KKKKKK
        </text>
      </g>
      <Gear x={62} y={330} r={30} />
      <Gear x={398} y={352} r={24} back />
    </svg>
  )
}
