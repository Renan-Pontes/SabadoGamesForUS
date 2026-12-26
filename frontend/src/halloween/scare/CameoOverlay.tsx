import { useEffect, useRef, useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { scatter, useReducedMotion } from '../ui/motion'
import { playCameoSound } from './cameoSound'
import { CAMEO_INFO, PLANE_BANNERS, SHIP_BANNERS, cameoBubble, cameoLine, onCameo, setCameoShowing } from './cameos'
import type { CameoRequest, LiveCameo } from './cameos'
import './cameos.css'

/**
 * Palco das visitas da Virada (prefixo hwc-): uma visita por vez, pequena,
 * numa beirada ou no céu do cenário — nunca tela cheia, nunca no meio do
 * texto do jogo. Só transform/opacity (as TVs são fracas), arte original em
 * SVG. Com "reduzir movimento", vira um cartãozinho parado no canto.
 *
 * Montado uma única vez pela camada global (HalloweenLayer).
 */

function vars(values: Record<string, string | number>): CSSProperties {
  return values as CSSProperties
}

// ---------------------------------------------------------------------------
// Arte
// ---------------------------------------------------------------------------

const INK = '#23203a'
const GOLD = '#ffd23f'
const SKIN = '#c98a5a'

/** Vira-lata caramelo de óculos de 2027, trotando para a direita. */
function Caramelo() {
  const fur = '#d98c3f'
  const dark = '#b56e29'
  return (
    <svg className="hwc-svg" viewBox="0 0 190 140" aria-hidden>
      <g className="hwc-tail">
        <path d="M34 72 Q10 60 14 32 Q20 26 24 34 Q26 54 46 62 Z" fill={dark} />
      </g>
      <g stroke={dark} strokeWidth={11} strokeLinecap="round">
        <path className="hwc-leg hwc-leg--b" d="M50 92 L44 128" />
        <path className="hwc-leg" d="M106 92 L112 128" />
      </g>
      <ellipse cx="78" cy="78" rx="48" ry="25" fill={fur} />
      <ellipse cx="80" cy="92" rx="34" ry="10" fill="#f0c48c" />
      <g stroke={fur} strokeWidth={12} strokeLinecap="round">
        <path className="hwc-leg" d="M58 92 L62 129" />
        <path className="hwc-leg hwc-leg--b" d="M98 92 L94 129" />
      </g>
      <path d="M100 76 Q112 40 134 44 L140 72 Q124 92 104 90 Z" fill={fur} />
      {/* Bandana branca, que é a cor da noite */}
      <path d="M106 70 Q120 82 138 76 L128 98 Z" fill="#fffaf0" />
      <path d="M112 22 Q98 14 100 40 Q108 48 116 38 Z" fill={dark} />
      <path d="M138 18 Q152 2 156 26 Q152 36 142 34 Z" fill={dark} />
      <ellipse cx="132" cy="42" rx="24" ry="23" fill={fur} />
      <ellipse cx="152" cy="52" rx="17" ry="12" fill="#f0c48c" />
      <ellipse cx="166" cy="47" rx="5" ry="4" fill={INK} />
      <path d="M166 52 Q160 62 146 59" stroke={INK} strokeWidth={2.4} strokeLinecap="round" fill="none" />
      <path className="hwc-tongue" d="M150 60 Q160 60 158 73 Q150 76 148 61 Z" fill="#ff6f8f" />
      {/* Óculos: os zeros são as lentes */}
      <g fontFamily="Fredoka, sans-serif" fontWeight={700} fontSize="26" fill={GOLD} stroke="#8a1a4e" strokeWidth={1.4} paintOrder="stroke">
        <text x="96" y="42">2</text>
        <text x="160" y="36">7</text>
      </g>
      <circle cx="123" cy="35" r="9" fill={INK} stroke={GOLD} strokeWidth={4} />
      <circle cx="148" cy="33" r="9" fill={INK} stroke={GOLD} strokeWidth={4} />
      <path d="M119 32 L123 36 M144 30 L148 34" stroke="#fff" strokeWidth={2.2} strokeLinecap="round" />
    </svg>
  )
}

/** Transatlântico cheio de janelinha acesa, apontado para a direita. */
function CruiseShip() {
  return (
    <svg className="hwc-svg" viewBox="0 0 300 140" aria-hidden>
      <path d="M78 26 h26 l4 26 h-34 Z" fill="#ff4f9a" />
      <path d="M124 26 h26 l4 26 h-34 Z" fill="#ff4f9a" />
      <path d="M77 32 h28 l1 7 h-30 Z M123 32 h28 l1 7 h-30 Z" fill="#fffaf0" />
      <rect x="52" y="50" width="150" height="18" rx="4" fill="#fffaf0" />
      <rect x="38" y="66" width="190" height="18" rx="4" fill="#f1ecff" />
      <path d="M8 84 H290 Q276 126 250 132 H44 Q18 126 8 84 Z" fill="#3b2f86" />
      <path d="M8 84 H290 L286 94 H11 Z" fill={GOLD} />
      {Array.from({ length: 11 }, (_, index) => (
        <rect key={`a${index}`} x={60 + index * 12.4} y="55" width="7" height="7" rx="1.6" fill={index % 4 === 1 ? '#ff8fc0' : '#ffb84d'} />
      ))}
      {Array.from({ length: 14 }, (_, index) => (
        <rect key={`b${index}`} x={46 + index * 12.8} y="71" width="7" height="7" rx="1.6" fill={index % 5 === 2 ? '#38d6ff' : '#ffb84d'} />
      ))}
      {Array.from({ length: 13 }, (_, index) => (
        <circle key={`c${index}`} cx={40 + index * 17} cy="108" r="3.6" fill="#ffe9b0" />
      ))}
      {/* Luzinhas da proa ao mastro */}
      <path d="M12 82 Q50 30 90 22 Q180 6 286 82" stroke="rgba(255,250,240,0.5)" strokeWidth={1.4} fill="none" />
      {[
        [32, 56, '#ff4f9a'],
        [60, 34, '#38d6ff'],
        [118, 18, GOLD],
        [172, 24, '#3ee08f'],
        [222, 44, '#ff4f9a'],
        [258, 63, '#38d6ff'],
      ].map(([cx, cy, fill]) => (
        <circle key={String(cx)} cx={cx} cy={cy} r="3.4" fill={String(fill)} />
      ))}
      {/* Espuma na linha d'água */}
      <path d="M0 132 q12 -8 24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 V140 H0 Z" fill="#5cc4f5" />
    </svg>
  )
}

/** Alguém de branco, de braços para cima, pronto para a próxima onda. */
function Jumper() {
  return (
    <svg className="hwc-svg" viewBox="0 0 90 140" aria-hidden>
      <path d="M36 60 L12 34 M54 60 L78 34" stroke={SKIN} strokeWidth={9} strokeLinecap="round" />
      <path d="M36 98 L30 126 M54 98 L62 122" stroke={SKIN} strokeWidth={10} strokeLinecap="round" />
      <path d="M28 54 Q45 46 62 54 L66 104 Q45 112 24 104 Z" fill="#fffaf0" />
      <path d="M26 82 H64" stroke={GOLD} strokeWidth={5} />
      <circle cx="45" cy="30" r="17" fill={SKIN} />
      <path d="M27 30 Q26 8 46 10 Q66 10 63 32 Q58 20 44 20 Q32 20 27 30 Z" fill="#3a2418" />
      <circle cx="39" cy="31" r="2.3" fill={INK} />
      <circle cx="52" cy="31" r="2.3" fill={INK} />
      <path d="M38 38 Q45 47 53 38 Z" fill="#7a1a3a" />
    </svg>
  )
}

function Wave() {
  return (
    <svg className="hwc-svg" viewBox="0 0 120 50" aria-hidden>
      <path d="M0 50 Q20 48 34 26 Q46 6 66 10 Q80 14 78 24 Q70 18 62 24 Q60 40 84 46 Q100 50 120 50 Z" fill="#2aa3ea" />
      <path d="M34 26 Q46 6 66 10 Q80 14 78 24 Q74 18 68 19 Q66 13 60 16 Q52 12 48 19 Q41 18 34 26 Z" fill="#fff" />
    </svg>
  )
}

/** Celular indo embora na sétima onda. */
function Phone() {
  return (
    <svg className="hwc-svg" viewBox="0 0 40 60" aria-hidden>
      <rect x="4" y="2" width="32" height="56" rx="6" fill={INK} />
      <rect x="7" y="8" width="26" height="42" rx="2" fill="#38d6ff" />
      <path d="M13 24 h3 M24 24 h3 M14 38 Q20 31 26 38" stroke={INK} strokeWidth={2.6} strokeLinecap="round" fill="none" />
    </svg>
  )
}

function Bottle() {
  return (
    <svg className="hwc-svg" viewBox="0 0 70 190" aria-hidden>
      <path d="M10 180 V92 Q10 70 25 58 V22 H45 V58 Q60 70 60 92 V180 Q60 188 50 188 H20 Q10 188 10 180 Z" fill="#1f7a4d" />
      <path d="M17 176 V96 Q18 78 27 70" stroke="rgba(255,255,255,0.35)" strokeWidth={5} strokeLinecap="round" fill="none" />
      <rect x="22" y="18" width="26" height="34" rx="4" fill={GOLD} />
      <rect x="10" y="104" width="50" height="46" fill="#fffaf0" />
      <text x="35" y="134" textAnchor="middle" fontFamily="Fredoka, sans-serif" fontWeight={700} fontSize="19" fill="#c2266e">2027</text>
    </svg>
  )
}

function CorkArt() {
  return (
    <svg className="hwc-svg" viewBox="0 0 40 50" aria-hidden>
      <path d="M10 22 H30 L28 46 Q20 50 12 46 Z" fill="#c9965c" />
      <path d="M4 18 Q4 4 20 4 Q36 4 36 18 Q36 24 30 24 H10 Q4 24 4 18 Z" fill="#e9c08a" />
      <circle cx="15" cy="14" r="2" fill={INK} />
      <circle cx="26" cy="14" r="2" fill={INK} />
      <circle cx="20.5" cy="19.5" r="2.2" fill="#7a1a3a" />
    </svg>
  )
}

/** Pombo de chapéu, óculos escuros e palito no bico. Sério. */
function MobPigeon() {
  return (
    <svg className="hwc-svg" viewBox="0 0 140 160" aria-hidden>
      <path d="M52 146 V158 M44 158 H60 M78 146 V158 M70 158 H86" stroke="#ff8f5a" strokeWidth={5} strokeLinecap="round" />
      <path d="M20 128 L2 146 L36 142 Z" fill="#5d678a" />
      <path d="M18 118 Q18 78 58 74 Q102 72 104 112 Q102 150 62 150 Q24 150 18 118 Z" fill="#7d88a8" />
      <path d="M22 116 Q40 90 70 104 Q62 136 34 138 Q24 130 22 116 Z" fill="#66718f" />
      {/* Terno: colarinho e gravata */}
      <path d="M70 80 L84 108 L98 84 Z" fill="#fffaf0" />
      <path d="M82 88 L77 118 L84 126 L91 118 L87 88 Z" fill="#c2266e" />
      <path d="M60 78 Q82 92 104 78 L102 68 H62 Z" fill="#4fb58a" />
      <g className="hwc-head-bob">
        <circle cx="84" cy="50" r="24" fill="#97a3c2" />
        <path d="M104 50 L126 58 L104 62 Z" fill="#ffb43d" />
        <path d="M100 47 Q106 44 109 49 Q106 54 100 52 Z" fill="#fff" />
        <path d="M118 60 L136 70" stroke="#e9c08a" strokeWidth={2.6} strokeLinecap="round" />
        <path d="M66 40 H106 V47 Q104 56 94 55 Q87 54 86 46 Q84 54 76 55 Q67 55 66 47 Z" fill={INK} />
        <path d="M72 43 L78 49 M94 43 L100 49" stroke="rgba(255,255,255,0.7)" strokeWidth={2.4} strokeLinecap="round" />
        <path d="M50 34 Q84 20 118 34 Q84 42 50 34 Z" fill="#2b2747" />
        <path d="M62 32 Q60 6 78 10 Q84 14 90 10 Q108 6 106 32 Q84 24 62 32 Z" fill="#2b2747" />
        <path d="M62 31 Q84 23 106 31 L106 26 Q84 18 62 26 Z" fill={GOLD} />
      </g>
    </svg>
  )
}

/** Capivara relaxando na boia, com um passarinho de carona. */
function Capybara() {
  return (
    <svg className="hwc-svg" viewBox="0 0 200 130" aria-hidden>
      <path d="M52 78 Q48 46 88 44 L140 46 Q158 50 156 80 Z" fill="#a06a3e" />
      <path d="M118 62 Q112 20 142 18 L166 20 Q184 24 182 44 Q180 60 160 62 L146 66 Z" fill="#a06a3e" />
      <path d="M160 26 Q184 24 182 44 Q180 58 164 58 Q156 44 160 26 Z" fill="#7d4f2c" />
      <circle cx="128" cy="20" r="7" fill="#7d4f2c" />
      <ellipse cx="178" cy="36" rx="2.4" ry="3.2" fill={INK} />
      <path d="M168 50 Q174 53 179 48" stroke={INK} strokeWidth={2} strokeLinecap="round" fill="none" />
      <path d="M132 32 H168 V37 Q165 45 156 44 Q150 43 149 36 Q146 44 139 43 Q132 42 132 36 Z" fill={INK} />
      <path d="M137 34 L141 39 M155 34 L159 39" stroke="rgba(255,255,255,0.75)" strokeWidth={2} strokeLinecap="round" />
      {/* Passarinho */}
      <g className="hwc-head-bob">
        <ellipse cx="146" cy="8" rx="9" ry="7" fill={GOLD} />
        <circle cx="154" cy="3" r="5" fill={GOLD} />
        <path d="M158 2 L164 4 L158 6 Z" fill="#ff7a59" />
        <circle cx="155" cy="2" r="1.2" fill={INK} />
      </g>
      {/* Boia */}
      <ellipse cx="102" cy="88" rx="80" ry="24" fill="#ff4f9a" />
      <path d="M40 73 Q52 68 66 66 L70 88 Q56 92 46 104 Q26 98 22 88 Q26 78 40 73 Z M130 65 Q150 67 166 74 L158 102 Q142 108 130 110 L126 90 Z" fill="#fffaf0" />
      <ellipse cx="102" cy="80" rx="54" ry="11" fill="#c2266e" />
      <path d="M58 80 Q66 62 102 62 Q140 62 148 80 Q126 86 102 86 Q78 86 58 80 Z" fill="#a06a3e" />
      {/* Copo com canudo, na pata */}
      <path d="M128 64 L150 74" stroke="#8a5a34" strokeWidth={10} strokeLinecap="round" />
      <path d="M150 58 H166 L163 78 H153 Z" fill="#ffe9b0" />
      <path d="M158 60 L163 46" stroke="#38d6ff" strokeWidth={3} strokeLinecap="round" />
      <path d="M0 112 q12.5 -9 25 0 t25 0 t25 0 t25 0 t25 0 t25 0 t25 0 t25 0 V130 H0 Z" fill="#2aa3ea" opacity={0.92} />
    </svg>
  )
}

/** O tio: bermuda, óculos no peito, e o pavê na mão. */
function UncleArt() {
  return (
    <svg className="hwc-svg" viewBox="0 0 160 190" aria-hidden>
      <g className="hwc-wave-arm">
        <path d="M118 104 Q144 92 142 62" stroke={SKIN} strokeWidth={15} strokeLinecap="round" fill="none" />
        <circle cx="142" cy="54" r="11" fill={SKIN} />
      </g>
      <path d="M34 106 Q80 82 126 106 L132 190 H28 Z" fill="#fffaf0" />
      {/* Camisa florida */}
      <g>
        {[
          [48, 122, '#ff4f9a'],
          [110, 124, '#38d6ff'],
          [66, 148, '#38d6ff'],
          [104, 158, '#ff4f9a'],
          [44, 168, '#ffb92e'],
          [84, 176, '#ffb92e'],
        ].map(([cx, cy, fill]) => (
          <g key={`${cx}-${cy}`} fill={String(fill)}>
            <circle cx={Number(cx) - 4} cy={cy} r="4.4" />
            <circle cx={Number(cx) + 4} cy={cy} r="4.4" />
            <circle cx={cx} cy={Number(cy) - 4} r="4.4" />
            <circle cx={cx} cy={Number(cy) + 4} r="4.4" />
          </g>
        ))}
      </g>
      <path d="M66 100 L80 122 L94 100 Z" fill={SKIN} />
      <circle cx="80" cy="60" r="34" fill={SKIN} />
      <circle cx="46" cy="62" r="7" fill={SKIN} />
      <circle cx="114" cy="62" r="7" fill={SKIN} />
      <path d="M46 52 Q48 40 56 36 M114 52 Q112 40 104 36" stroke="#8c8aa0" strokeWidth={7} strokeLinecap="round" fill="none" />
      {/* Chapeuzinho de festa */}
      <path d="M60 30 L82 -6 L100 30 Q80 38 60 30 Z" fill="#7c4dff" />
      <path d="M67 20 Q80 26 94 19 M74 8 Q82 12 89 8" stroke={GOLD} strokeWidth={3.4} fill="none" />
      <circle cx="82" cy="-6" r="6" fill={GOLD} />
      <circle cx="67" cy="56" r="3.2" fill={INK} />
      <circle cx="94" cy="56" r="3.2" fill={INK} />
      <path d="M58 47 Q66 42 74 47 M87 47 Q95 42 103 47" stroke="#6d6a80" strokeWidth={4} strokeLinecap="round" fill="none" />
      <path d="M62 72 Q80 62 98 72 Q92 80 80 76 Q68 80 62 72 Z" fill="#6d6a80" />
      <path d="M68 80 Q80 92 92 80 Z" fill="#7a1a3a" />
      {/* O pavê */}
      <path d="M40 116 Q18 128 26 146" stroke={SKIN} strokeWidth={15} strokeLinecap="round" fill="none" />
      <g>
        <path d="M2 134 H60 L55 162 H7 Z" fill="#ffe9b0" />
        <path d="M4 143 H58.4 M5.6 152 H56.6" stroke="#8a5a34" strokeWidth={4.6} />
        <path d="M2 134 Q8 124 16 131 Q22 122 31 130 Q40 122 46 131 Q54 124 60 134 Z" fill="#fff" />
        <circle cx="31" cy="124" r="5" fill="#ff4d6d" />
      </g>
    </svg>
  )
}

/** Carrinho de milho com guarda-sol. A plaquinha muda de preço sozinha. */
function CornStand() {
  return (
    <svg className="hwc-svg" viewBox="0 0 190 200" aria-hidden>
      <path d="M95 40 V120" stroke="#fffaf0" strokeWidth={5} />
      <path d="M14 58 Q24 10 95 8 Q166 10 176 58 Q162 48 149 58 Q136 48 122 58 Q108 48 95 58 Q82 48 68 58 Q54 48 41 58 Q28 48 14 58 Z" fill="#ff4f9a" />
      <path d="M41 58 Q46 16 95 8 Q66 22 68 58 Q54 48 41 58 Z M122 58 Q124 22 95 8 Q144 16 149 58 Q136 48 122 58 Z" fill="#fffaf0" />
      {/* Fumacinha da panela */}
      {[0, 1, 2].map((index) => (
        <circle key={index} className="hwc-steam" cx={48 + index * 13} cy={94} r={6} fill="rgba(255,255,255,0.7)" style={vars({ '--hwc-i': index })} />
      ))}
      {[0, 1, 2].map((index) => (
        <g key={index} transform={`translate(${40 + index * 20} 96) rotate(${-12 + index * 12})`}>
          <path d="M0 -14 Q9 -12 9 4 V22 H-9 V4 Q-9 -12 0 -14 Z" fill="#ffc933" />
          <path d="M-9 2 H9 M-8 -6 H8 M-9 10 H9 M-3 -13 V20 M4 -13 V20" stroke="#dc9410" strokeWidth={1.3} />
          <path d="M-10 24 Q-15 4 -8 0 Q-4 14 -2 24 Z M10 24 Q15 4 8 0 Q4 14 2 24 Z" fill="#4caf50" />
        </g>
      ))}
      <rect x="18" y="112" width="154" height="56" rx="8" fill="#ffb92e" />
      <rect x="18" y="112" width="154" height="12" rx="6" fill="#ff7a59" />
      <circle cx="54" cy="176" r="18" fill={INK} />
      <circle cx="54" cy="176" r="7" fill="#c9bff0" />
      <circle cx="138" cy="176" r="18" fill={INK} />
      <circle cx="138" cy="176" r="7" fill="#c9bff0" />
      {/* Plaquinha */}
      <rect x="100" y="84" width="82" height="58" rx="6" fill="#fffaf0" stroke="#7c4dff" strokeWidth={4} />
      <g textAnchor="middle" fontFamily="Fredoka, sans-serif" fontWeight={700}>
        <text x="141" y="105" fontSize="16" fill={INK}>MILHO</text>
        <text className="hwc-price-old" x="141" y="131" fontSize="24" fill="#1f9e58">R$ 25</text>
        <text className="hwc-price-new" x="141" y="131" fontSize="24" fill="#d81b52">R$ 40</text>
      </g>
    </svg>
  )
}

/** Teco-teco puxando a faixa (voa para a direita). */
function PlaneArt() {
  return (
    <svg className="hwc-svg" viewBox="0 0 150 90" aria-hidden>
      <path d="M8 26 L22 50 L44 46 L26 22 Z" fill="#ff4f9a" />
      <path d="M10 48 Q60 26 116 34 Q142 38 142 52 Q142 66 112 68 Q50 68 10 52 Z" fill="#fffaf0" />
      <path d="M14 53 Q70 58 141 54 Q140 66 112 68 Q50 68 14 53 Z" fill="#ff4f9a" />
      <path d="M84 36 Q94 18 112 24 Q122 28 122 36 Z" fill="#38d6ff" />
      <path d="M58 54 L46 84 Q58 88 68 82 L92 54 Z" fill="#7c4dff" />
      <circle cx="104" cy="30" r="6" fill="#d98c3f" />
      <path d="M98 27 Q104 22 110 27" stroke={INK} strokeWidth={2.6} fill="none" />
      <g className="hwc-prop">
        <ellipse cx="145" cy="50" rx="3" ry="24" fill="rgba(255,255,255,0.75)" />
      </g>
      <circle cx="144" cy="50" r="4.6" fill={INK} />
    </svg>
  )
}

/** O pombo, sem disfarce, espiando da borda: uma sobrancelha lá em cima, a outra franzida. */
function PeekingPigeon() {
  return (
    <svg className="hwc-svg" viewBox="0 0 120 140" aria-hidden>
      <path d="M0 140 Q4 92 52 90 Q100 92 104 140 Z" fill="#7d88a8" />
      <path d="M16 104 Q54 124 90 104 Q86 88 52 86 Q20 88 16 104 Z" fill="#4fb58a" />
      <circle cx="56" cy="58" r="40" fill="#97a3c2" />
      <path d="M84 60 L116 70 L84 80 Z" fill="#ffb43d" />
      <path d="M84 60 Q94 54 100 64 Q92 70 84 68 Z" fill="#fff" />
      <circle cx="42" cy="54" r="12" fill="#fff" />
      <circle cx="74" cy="52" r="14" fill="#fff" />
      <circle cx="46" cy="55" r="5" fill={INK} />
      <circle cx="79" cy="53" r="6" fill={INK} />
      <circle cx="81" cy="51" r="1.8" fill="#fff" />
      {/* Pálpebra apertada de um lado */}
      <path d="M29 52 Q42 38 55 52 Z" fill="#7d88a8" />
      <path d="M28 42 L54 47" stroke={INK} strokeWidth={5} strokeLinecap="round" />
      <g className="hwc-brow">
        <path d="M62 32 Q74 20 90 32" stroke={INK} strokeWidth={5} strokeLinecap="round" fill="none" />
      </g>
    </svg>
  )
}

/** 2027 em pontos: 5x7 por algarismo (o "2" repete). */
const DOT_FONT: Record<string, readonly string[]> = {
  '2': ['.###.', '#...#', '....#', '..##.', '.#...', '#....', '#####'],
  '0': ['.###.', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
  '7': ['#####', '....#', '...#.', '...#.', '..#..', '..#..', '..#..'],
}
const DRONE_COLORS = [GOLD, '#ff4f9a', '#38d6ff', '#3ee08f']

const DRONES = [...'2027'].flatMap((digit, position) =>
  DOT_FONT[digit].flatMap((row, y) =>
    [...row].flatMap((cell, x) => (cell === '#' ? [{ x: 8 + (position * 6.5 + x) * 8, y: 8 + y * 8, color: DRONE_COLORS[position] }] : [])),
  ),
)

function DroneShow() {
  return (
    <svg className="hwc-svg" viewBox="0 0 216 64" aria-hidden>
      {DRONES.map((drone, index) => (
        <circle
          key={index}
          className="hwc-drone"
          cx={drone.x}
          cy={drone.y}
          r={2.9}
          fill={drone.color}
          style={vars({
            '--dx': `${Math.round((scatter(index, 51) - 0.5) * 420)}px`,
            '--dy': `${Math.round(60 + scatter(index, 52) * 180)}px`,
          })}
        />
      ))}
    </svg>
  )
}

// ---------------------------------------------------------------------------
// Cenas
// ---------------------------------------------------------------------------

const NOTES = ['🎵', '🎶', '🎵']
const FOAM = Array.from({ length: 12 }, (_, index) => ({
  dx: `${(-22 + index * 2.2).toFixed(1)}vmin`,
  dy: `${(-16 - scatter(index, 61) * 14).toFixed(1)}vmin`,
}))
const WAVES = [1, 2, 3, 4, 5, 6, 7]

function animatedScene(kind: LiveCameo, name: string | undefined, variant: number): ReactNode {
  switch (kind) {
    case 'caramelo':
      return (
        <div className="hwc-dog">
          <div className="hwc-trot">
            <Caramelo />
          </div>
        </div>
      )
    case 'cruzeiro':
      return (
        <div className="hwc-ship">
          <div className="hwc-bob">
            <div className="hwc-ship-banner">{cameoLine(SHIP_BANNERS, variant)}</div>
            {NOTES.map((note, index) => (
              <span key={index} className="hwc-note" style={vars({ '--hwc-i': index })}>
                {note}
              </span>
            ))}
            <CruiseShip />
          </div>
        </div>
      )
    case 'seteOndas':
      return (
        <div className="hwc-waves">
          <div className="hwc-jumper">
            <Jumper />
          </div>
          <div className="hwc-phone">
            <Phone />
          </div>
          {WAVES.map((wave) => (
            <div key={wave} className={wave === 7 ? 'hwc-wave-roll hwc-wave-roll--big' : 'hwc-wave-roll'} style={vars({ '--hwc-i': wave - 1 })}>
              <Wave />
            </div>
          ))}
          {WAVES.map((wave) => (
            <span key={wave} className="hwc-count" style={vars({ '--hwc-i': wave - 1 })}>
              {wave === 7 ? '7… ops' : wave}
            </span>
          ))}
        </div>
      )
    case 'rolha':
      return (
        <div className="hwc-champagne">
          <div className="hwc-bottle">
            <Bottle />
          </div>
          {FOAM.map((drop, index) => (
            <i key={index} className="hwc-foam" style={vars({ '--dx': drop.dx, '--dy': drop.dy, '--hwc-i': index })} />
          ))}
          <div className="hwc-cork">
            <div className="hwc-cork-spin">
              <CorkArt />
            </div>
          </div>
        </div>
      )
    case 'pombo':
      return (
        <>
          <div className="hwc-pigeon">
            <MobPigeon />
          </div>
          <div className="hwc-bubble hwc-bubble--pigeon">{cameoBubble(kind, name, variant)}</div>
        </>
      )
    case 'capivara':
      return (
        <div className="hwc-capy">
          <div className="hwc-bob">
            <Capybara />
          </div>
        </div>
      )
    case 'tioDoPave':
      return (
        <>
          <div className="hwc-uncle">
            <UncleArt />
          </div>
          <div className="hwc-bubble hwc-bubble--right">{cameoBubble(kind, name, variant)}</div>
        </>
      )
    case 'drones':
      return (
        <div className="hwc-drones">
          <DroneShow />
        </div>
      )
    case 'milho':
      return (
        <div className="hwc-corn">
          <CornStand />
        </div>
      )
    case 'aviao':
      return (
        <div className="hwc-plane">
          <div className="hwc-bob hwc-plane-row">
            <div className="hwc-plane-banner">{cameoLine(PLANE_BANNERS, variant)}</div>
            <div className="hwc-plane-rope" />
            <div className="hwc-plane-art">
              <PlaneArt />
            </div>
          </div>
        </div>
      )
    case 'peek':
      return (
        <>
          <div className="hwc-peek">
            <PeekingPigeon />
          </div>
          <div className="hwc-bubble">{cameoBubble(kind, name)}</div>
        </>
      )
  }
}

type SceneProps = { kind: LiveCameo; name?: string; reduced: boolean; duration: number; variant?: number }

/**
 * Uma visita. Animada: a arte na sua beirada (ou no céu). Calma (reduzir
 * movimento): um cartãozinho parado no canto, com o ícone e uma frase.
 * `variant` escolhe a piada escrita da vez (faixa, balãozinho).
 */
export function CameoScene({ kind, name, reduced, duration, variant = 0 }: SceneProps) {
  const info = CAMEO_INFO[kind]
  if (reduced) {
    return (
      <div className="hwc-root hwc-root--front" style={vars({ '--hwc-dur': `${duration}ms` })}>
        <div className="hwc-calm">
          <span className="hwc-calm-icon">{info.icon}</span>
          <span>{cameoBubble(kind, name, variant) ?? info.caption}</span>
        </div>
      </div>
    )
  }
  return (
    <div className={`hwc-root hwc-root--${info.layer}`} style={vars({ '--hwc-dur': `${duration}ms` })}>
      {animatedScene(kind, name, variant)}
    </div>
  )
}

/** Cada noite começa numa piada diferente; dali em diante, uma por visita. */
const FIRST_VARIANT = Math.floor(Math.random() * 12)

/**
 * Escuta o barramento das visitas e mostra uma por vez. Se outra chega no
 * meio, espera a vez (só a mais recente) e entra logo depois.
 */
export default function CameoOverlay() {
  const [cameo, setCameo] = useState<CameoRequest | null>(null)
  const pending = useRef<CameoRequest | null>(null)
  const busy = useRef(false)
  const reduced = useReducedMotion()

  useEffect(
    () =>
      onCameo((request) => {
        if (busy.current) {
          pending.current = request
          return
        }
        busy.current = true
        setCameoShowing(true)
        setCameo(request)
      }),
    [],
  )

  useEffect(() => {
    if (!cameo) return
    playCameoSound(cameo.kind)
    const timer = window.setTimeout(() => {
      const next = pending.current
      pending.current = null
      if (next) {
        setCameo(next)
        return
      }
      busy.current = false
      setCameoShowing(false)
      setCameo(null)
    }, CAMEO_INFO[cameo.kind].durationMs)
    return () => window.clearTimeout(timer)
  }, [cameo])

  useEffect(
    () => () => {
      busy.current = false
      setCameoShowing(false)
    },
    [],
  )

  if (!cameo || typeof document === 'undefined') return null
  return createPortal(
    <div aria-hidden>
      <CameoScene
        key={cameo.id}
        kind={cameo.kind}
        name={cameo.name}
        reduced={reduced}
        duration={CAMEO_INFO[cameo.kind].durationMs}
        variant={FIRST_VARIANT + cameo.id}
      />
    </div>,
    document.body,
  )
}
