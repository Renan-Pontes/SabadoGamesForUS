import { useEffect, useRef } from 'react'
import { Box, Typography } from '@mui/material'
import { FESTIVE_ROUND_FONT, VIRADA_COLORS, withAlpha } from '../../ui'
import type { Result } from './engine'
import { BID_MARK, fmt, gaugeAt, giantSize, risingAnswer } from './view'

const C = VIRADA_COLORS
const TITLE = { fontFamily: FESTIVE_ROUND_FONT, fontWeight: 700, lineHeight: 1 } as const
const u = (n: number) => `calc(var(--u) * ${n})`

/**
 * A resposta subindo, com a régua do palpite. O número é escrito direto no DOM
 * (uns 30 por segundo): redesenhar a cena inteira a cada passo pesaria na TV.
 */
export default function SwingNumber({ result, unit, swingAt, now, rising, done }: { result: Result; unit: string; swingAt: number; now: () => number; rising: boolean; done: boolean }) {
  const number = useRef<HTMLSpanElement>(null)
  const bar = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!rising) return
    const draw = () => {
      const value = done ? result.answer : risingAnswer(result, now() - swingAt)
      if (number.current) number.current.textContent = fmt(value)
      if (bar.current) bar.current.style.transform = `scaleX(${gaugeAt(value, result.bid)})`
    }
    draw()
    if (done) return
    const timer = setInterval(draw, 33)
    return () => clearInterval(timer)
  }, [result, swingAt, now, rising, done])

  // O tamanho sai do palpite até o número parar: largura também entrega segredo.
  const size = giantSize(fmt(done ? Math.max(result.answer, result.bid) : result.bid * 10), 190, 1050)
  return (
    <>
      <Typography sx={{ fontSize: u(34), fontWeight: 700, color: C.champagne }}>{done ? 'A resposta é' : 'A resposta está subindo…'}</Typography>
      <Box className={done ? 'nap-pop' : undefined} key={done ? 'fim' : 'sobe'} sx={{ ...TITLE, display: 'flex', alignItems: 'baseline', gap: u(20), fontSize: u(size), color: done ? C.gold : C.white, textShadow: '0 8px 0 rgba(0,0,0,0.35)', whiteSpace: 'nowrap' }}>
        <span ref={number}>{done ? fmt(result.answer) : '0'}</span>
        <Box component="span" sx={{ fontSize: u(46), color: C.white }}>{unit}</Box>
      </Box>
      <Box sx={{ position: 'relative', width: u(900), height: u(26), mt: u(done ? 8 : 14), borderRadius: '99px', background: withAlpha(C.white, 0.16) }}>
        <Box sx={{ position: 'absolute', inset: 0, borderRadius: '99px', overflow: 'hidden' }}>
          <Box ref={bar} style={{ transform: `scaleX(${done ? gaugeAt(result.answer, result.bid) : 0})` }} sx={{ height: '100%', transformOrigin: 'left', background: `linear-gradient(90deg, ${C.cyan}, ${C.green})` }} />
        </Box>
        <Box sx={{ position: 'absolute', left: `${BID_MARK * 100}%`, top: u(-9), height: u(44), width: u(8), ml: u(-4), borderRadius: '9px', background: C.coral }} />
        <Typography sx={{ ...TITLE, position: 'absolute', left: `${BID_MARK * 100}%`, top: u(42), transform: 'translateX(-50%)', whiteSpace: 'nowrap', fontSize: u(30), color: C.coral, opacity: done ? 0 : 1 }}>
          palpite: {fmt(result.bid)}
        </Typography>
      </Box>
    </>
  )
}
