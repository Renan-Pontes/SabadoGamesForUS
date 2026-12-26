import { useEffect, useRef } from 'react'
import { playSfx } from '../halloween/audio'
import { withAlpha } from '../halloween/ui/color'
import { onFireworks } from './fireworks'
import { QUALITY_LEVELS, canvasScale, createFireworksEngine, createQualityControl, planFireworks } from './fireworksEngine'

/** Atrás do conteúdo (logo acima do cenário). */
const BACK_Z = 0
/** Comemoração: por cima das telas de jogo, abaixo do controle do canto. */
const FRONT_Z = 1240

/** O que o preview e a medição leem (só em desenvolvimento). */
type FireworksStats = { frames: number; workMs: number; worstMs: number; particles: number; peak: number; level: number }

/** Bolinha de luz pronta, uma por cor: desenhar figura é bem mais barato que criar gradiente todo quadro. */
function createGlowCache() {
  const cache = new Map<string, HTMLCanvasElement | null>()
  return (color: string) => {
    const known = cache.get(color)
    if (known !== undefined) return known
    const size = 128
    const sprite = document.createElement('canvas')
    sprite.width = size
    sprite.height = size
    const ctx = sprite.getContext('2d')
    if (ctx) {
      const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
      gradient.addColorStop(0, color)
      gradient.addColorStop(0.35, withAlpha(color, 0.4))
      gradient.addColorStop(1, withAlpha(color, 0))
      ctx.fillStyle = gradient
      ctx.fillRect(0, 0, size, size)
    }
    cache.set(color, ctx ? sprite : null)
    return ctx ? sprite : null
  }
}

/**
 * O único canvas de fogos do app, montado uma vez na camada global. Ouve o
 * barramento (`launchFireworks`) e só trabalha enquanto há fogo no ar: parado,
 * não gasta quadro nenhum. Aba escondida limpa tudo e para.
 *
 * Os pedidos de comemoração sobem para a frente do conteúdo; os ambientes
 * ficam atrás. `zIndex` força a camada (a contagem da virada usa).
 */
export default function FireworksCanvas({ zIndex }: { zIndex?: number }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const forcedZ = useRef(zIndex)

  useEffect(() => {
    forcedZ.current = zIndex
    if (canvasRef.current && zIndex !== undefined) canvasRef.current.style.zIndex = String(zIndex)
  }, [zIndex])

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)')

    const quality = createQualityControl()
    const glow = createGlowCache()
    const engine = createFireworksEngine(QUALITY_LEVELS[0].particles, {
      onLaunch: (plan) => {
        if (plan.volume > 0) playSfx('rocket', { volume: plan.volume * 0.55 })
      },
      onBurst: (plan) => {
        if (plan.volume > 0) playSfx('firework', { volume: plan.volume })
      },
    })
    const stats: FireworksStats = { frames: 0, workMs: 0, worstMs: 0, particles: 0, peak: 0, level: 0 }
    if (import.meta.env.DEV) (window as unknown as { __fogos?: FireworksStats }).__fogos = stats

    let frame = 0
    let last = 0
    let scale = 1

    const resize = () => {
      const { innerWidth, innerHeight } = window
      scale = canvasScale(innerWidth, innerHeight, window.devicePixelRatio, quality.quality().scale)
      canvas.width = Math.round(innerWidth * scale)
      canvas.height = Math.round(innerHeight * scale)
      engine.resize(innerWidth, innerHeight)
      engine.setLimit(quality.quality().particles)
    }

    const stop = () => {
      window.cancelAnimationFrame(frame)
      frame = 0
      last = 0
      engine.clear()
      canvas.style.display = 'none'
    }

    const loop = (time: number) => {
      const interval = last ? time - last : 16
      last = time
      const start = performance.now()
      if (quality.frame(interval)) resize()
      engine.step(interval / 1000)
      ctx.setTransform(scale, 0, 0, scale, 0, 0)
      engine.draw(ctx, glow)
      if (import.meta.env.DEV) {
        const work = performance.now() - start
        stats.frames += 1
        stats.workMs += work
        stats.worstMs = Math.max(stats.worstMs, work)
        stats.particles = engine.count()
        stats.peak = Math.max(stats.peak, stats.particles)
        stats.level = quality.level()
      }
      if (engine.active()) frame = window.requestAnimationFrame(loop)
      else stop()
    }

    const off = onFireworks((request) => {
      if (document.hidden) return
      // Quem pediu menos movimento fica só com o som.
      if (reduced?.matches) {
        if (request.sound) playSfx('firework', { volume: request.size === 'small' ? 0.2 : 0.5 })
        return
      }
      if (!frame) {
        resize()
        canvas.style.display = 'block'
      }
      const front = (request.layer ?? 'front') === 'front'
      // Já tem comemoração no ar? Um fogo ambiente não a manda para trás.
      if (front || !engine.active()) canvas.style.zIndex = String(forcedZ.current ?? (front ? FRONT_Z : BACK_Z))
      engine.launch(planFireworks(request))
      if (!frame) frame = window.requestAnimationFrame(loop)
    })

    const onVisibility = () => {
      if (document.hidden && frame) stop()
    }
    const onResize = () => {
      if (frame) resize()
    }
    document.addEventListener('visibilitychange', onVisibility)
    window.addEventListener('resize', onResize)
    return () => {
      off()
      stop()
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('resize', onResize)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      data-fogos
      style={{ position: 'fixed', inset: 0, width: '100%', height: '100%', pointerEvents: 'none', display: 'none', zIndex: zIndex ?? BACK_Z }}
    />
  )
}
