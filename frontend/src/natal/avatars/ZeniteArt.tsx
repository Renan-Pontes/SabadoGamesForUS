import { Eye, Spark } from './PersonArt'

/*
 * Zênite, o guardião do céu da virada: personagem nosso, avatar exclusivo.
 * Cabelo em onda que vai da noite ao amanhecer com uma estrela acesa, óculos
 * de aviador na testa, jaqueta coral com uma constelação bordada, sardas de
 * estrela e três foguinhos em órbita. O anel de fora continua na cor da mesa.
 */

const INK = '#1c1838'
const OUT = { stroke: INK, strokeWidth: 1.5, strokeLinejoin: 'round', strokeLinecap: 'round' } as const
const GOLD = '#ffd166'

/** Foguinho de artifício de oito raios, centrado em (x, y). */
function Burst({ x, y, color }: { x: number; y: number; color: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path className="xa-twinkle" d="M0 -4 V-1.9 M0 4 V1.9 M-4 0 H-1.9 M4 0 H1.9 M-2.8 -2.8 L-1.4 -1.4 M2.8 2.8 L1.4 1.4 M-2.8 2.8 L-1.4 1.4 M2.8 -2.8 L1.4 -1.4" stroke={color} strokeWidth={1.3} strokeLinecap="round" />
      <circle r={1} fill="#fffbe6" />
    </g>
  )
}

export default function ZeniteArt({ uid }: { uid: string }) {
  const hair = `url(#${uid}-zh)`
  return (
    <>
      <defs>
        <linearGradient id={`${uid}-zs`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#141a4f" />
          <stop offset="0.55" stopColor="#4a3390" />
          <stop offset="1" stopColor="#e8739a" />
        </linearGradient>
        <linearGradient id={`${uid}-zh`} gradientUnits="userSpaceOnUse" x1="37" y1="5" x2="29" y2="31">
          <stop offset="0" stopColor="#223a9c" />
          <stop offset="0.36" stopColor="#6a45b0" />
          <stop offset="0.62" stopColor="#f27a5c" />
          <stop offset="1" stopColor="#ffc24d" />
        </linearGradient>
        <linearGradient id={`${uid}-zl`} x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0" stopColor="#7be6ff" />
          <stop offset="1" stopColor="#ffb36b" />
        </linearGradient>
      </defs>

      <circle cx={32} cy={32} r={28.4} fill={`url(#${uid}-zs)`} />
      <g fill="#fff6d8">
        <circle cx={12} cy={30} r={0.7} /><circle cx={18} cy={12} r={0.8} /><circle cx={51} cy={36} r={0.7} />
        <circle cx={47} cy={9.6} r={0.7} /><circle cx={9} cy={39} r={0.6} /><circle cx={54.6} cy={26} r={0.8} />
      </g>
      <circle cx={32} cy={27} r={22.4} fill="none" stroke="#fff6d8" strokeWidth={0.7} strokeDasharray="0.1 3.4" strokeLinecap="round" opacity={0.7} />
      <g className="xa-orbit">
        <Burst x={13.6} y={14.4} color="#ffd166" />
        <Burst x={53.8} y={22} color="#ff7ab8" />
        <Burst x={27.4} y={49} color="#6fe3ff" />
      </g>

      {/* Jaqueta */}
      <path d="M7 74 V62 Q8 51.5 21.5 49 L27 46.5 H37 L42.5 49 Q56 51.5 57 62 V74 Z" fill="#ff6b57" {...OUT} />
      <path d="M8 60 Q10 53 21 50.2 L23.4 55 Q15 57 13.6 63 Z M56 60 Q54 53 43 50.2 L40.6 55 Q49 57 50.4 63 Z" fill="#fff1dc" />
      <path d="M32 50 V72" stroke={INK} strokeWidth={2.6} />
      <path d="M32 50 V72" stroke={GOLD} strokeWidth={1.3} strokeDasharray="1.4 1" />
      <path d="M38 63 L41 58.6 L45.4 60.6 L48 57.4 M18.4 58.4 L22.4 61.4 L27 58.6" stroke="#fff1dc" strokeWidth={0.9} fill="none" strokeLinejoin="round" />
      <g fill={GOLD}>
        <circle cx={38} cy={63} r={1} /><circle cx={41} cy={58.6} r={1.3} /><circle cx={45.4} cy={60.6} r={1} /><circle cx={48} cy={57.4} r={1.2} />
        <circle cx={18.4} cy={58.4} r={1.1} /><circle cx={22.4} cy={61.4} r={1.2} /><circle cx={27} cy={58.6} r={1} />
      </g>

      {/* Cabelo de trás, nuca */}
      <path d="M19 24 Q14 31 17.4 36.6 Q19.4 40.6 23.6 39 L41 39 Q45.6 40 47 35.6 Q49.6 30 45 24 Z" fill={hair} {...OUT} />
      <path d="M26.8 38 V48 H37.2 V38 Z" fill="#a4673c" />

      {/* Rosto */}
      <g fill="#c98a58" {...OUT}>
        <circle cx={19.9} cy={31.8} r={2.9} />
        <circle cx={44.1} cy={31.8} r={2.9} />
        <path d="M20 28.6 Q20 16.4 32 16.4 Q44 16.4 44 28.6 Q44 43.6 32 43.6 Q20 43.6 20 28.6 Z" />
      </g>
      <g className="xa-blink">
        <Eye x={27} y={31.4} pupil="#7a3b12" />
        <Eye x={37} y={31.4} pupil="#7a3b12" />
        <path d="M23.8 29.4 Q26.8 27.2 30 29.2 M34 29.2 Q37.2 27.2 40.2 29.4" stroke={INK} strokeWidth={1.5} strokeLinecap="round" fill="none" />
      </g>
      <g fill="#ffe08a">
        <circle cx={22.8} cy={35.6} r={0.75} /><circle cx={24.8} cy={36.9} r={0.75} /><circle cx={26} cy={35.2} r={0.6} />
        <circle cx={41.2} cy={35.6} r={0.75} /><circle cx={39.2} cy={36.9} r={0.75} /><circle cx={38} cy={35.2} r={0.6} />
      </g>
      <path d="M30.8 34.6 Q32 35.7 33.2 34.6" stroke="#7a4524" strokeWidth={1.3} strokeLinecap="round" fill="none" />
      <path d="M28.2 37.8 Q32.4 41 36.4 37" stroke="#8c2f35" strokeWidth={1.8} strokeLinecap="round" fill="none" />

      {/* Gola alta */}
      <path d="M20.4 50.6 Q18.6 43.4 22 39.4 Q25.6 45.4 32 45.6 Q38.4 45.4 42 39.4 Q45.4 43.4 43.6 50.6 Q38 54.6 32 54.6 Q26 54.6 20.4 50.6 Z" fill="#ff8a70" {...OUT} />
      <path d="M21.6 48.6 Q26 52.2 32 52.2 Q38 52.2 42.4 48.6" stroke={GOLD} strokeWidth={1.3} strokeLinecap="round" fill="none" />

      {/* Cabelo: uma onda só, quebrando para o lado do amanhecer */}
      <path
        d="M18.6 30.6 Q14.6 26 17.2 21.4 Q14 16.6 19.4 13.4 Q21 7.4 28 8.8 Q33.4 3.4 39.6 7.4 Q46.4 7.8 46 14 Q50.6 18.4 47 23 Q48.6 27 45.4 30.6 Q44.6 25.8 41.4 23.6 Q38 26.4 34.4 23.4 Q30.6 27 27 23.4 Q24.4 26.6 21.6 25 Q19.6 27.2 18.6 30.6 Z"
        fill={hair}
        {...OUT}
      />
      <path d="M22 13.6 Q26 10.2 30 12 M33.6 9.6 Q38.4 7.8 41.8 11.4" stroke="rgba(255,255,255,0.45)" strokeWidth={1.4} strokeLinecap="round" fill="none" />

      {/* Óculos de aviador */}
      <path d="M17.4 20.6 Q32 14.4 46.6 20.6" stroke={INK} strokeWidth={4} strokeLinecap="round" fill="none" />
      <path d="M17.6 20.4 Q32 14.4 46.4 20.4" stroke="#7a4a35" strokeWidth={2.2} strokeLinecap="round" fill="none" />
      <g stroke={INK} strokeWidth={1.2}>
        <circle cx={26.2} cy={18.4} r={5.1} fill={GOLD} />
        <circle cx={37.8} cy={18.4} r={5.1} fill={GOLD} />
      </g>
      <circle cx={26.2} cy={18.4} r={3.4} fill={`url(#${uid}-zl)`} />
      <circle cx={37.8} cy={18.4} r={3.4} fill={`url(#${uid}-zl)`} />
      <path d="M24.4 17.8 Q25 16.2 26.6 16 M36 17.8 Q36.6 16.2 38.2 16" stroke="#ffffff" strokeWidth={1.1} strokeLinecap="round" fill="none" />

      {/* A estrelinha acesa */}
      <circle cx={43.6} cy={10.6} r={4.6} fill="#ffe9a8" opacity={0.35} />
      <Spark x={43.6} y={10.6} r={5} fill="#fff4c8" className="xa-twinkle" />
    </>
  )
}
