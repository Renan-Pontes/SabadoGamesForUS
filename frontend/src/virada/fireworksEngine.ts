/**
 * Motor dos fogos: rojões que sobem e estouram em partículas. Sem DOM — o
 * `FireworksCanvas` só chama `step` e `draw` a cada quadro.
 *
 * Pensado para TV fraca:
 * - partículas em vetores alocados uma vez, com teto (nada nasce além dele);
 * - o desenho junta tudo que tem a mesma cor e o mesmo brilho num traço só
 *   (umas dezenas de `stroke()` por quadro, com qualquer número de fagulhas);
 * - o brilho do estouro e o reflexo no mar são figurinhas prontas;
 * - se os quadros ficam pesados, `createQualityControl` baixa o teto e a resolução.
 */

export type BurstShape = 'peony' | 'willow' | 'ring' | 'heart' | 'palm' | 'year'

/** Cores que o traço agrupa (índice = cor da partícula). Pedidos com outras cores entram no fim. */
export const FIREWORK_COLORS = [
  '#ffd23f',
  '#ff4f9a',
  '#38d6ff',
  '#9b6bff',
  '#3ee08f',
  '#ff7a59',
  '#fffaf0',
  '#ffe9b0',
] as const

const GOLD = 0
const CHAMPAGNE = 7
/** Teto de cores: além das da casa, até 8 pedidas por jogos. */
const MAX_COLORS = 16

/** Onde o mar encontra o céu no cenário (fração da altura da tela). */
export const SEA_LINE = 0.86

/** Alturas típicas do estouro, em fração da menor medida da tela. */
const RADIUS: Record<'small' | 'big' | 'finale', number> = { small: 0.13, big: 0.2, finale: 0.24 }

export type RocketPlan = {
  /** Espera antes de subir (s). */
  delay: number
  x: number
  y: number
  size: 'small' | 'big' | 'finale'
  shape: BurstShape
  colors: readonly string[]
  /** 0 = mudo. */
  volume: number
  front: boolean
}

type Rocket = RocketPlan & { t: number; rise: number; fromX: number; launched: boolean; trail: number }

type Flash = { x: number; y: number; radius: number; age: number; life: number; color: number; sea: boolean }

export type EngineEvents = {
  onLaunch?: (plan: RocketPlan) => void
  onBurst?: (plan: RocketPlan) => void
}

/** "2027" em pontinhos, 5×7 por algarismo. */
const DIGITS: Record<string, string[]> = {
  '2': ['01110', '10001', '00001', '00010', '00100', '01000', '11111'],
  '0': ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
  '7': ['11111', '00001', '00010', '00100', '00100', '01000', '01000'],
}

/** Pontos do texto, centrados em (0,0), com largura total 2. */
export function textPoints(text: string): { x: number; y: number }[] {
  const columns = text.length * 6 - 1
  const points: { x: number; y: number }[] = []
  ;[...text].forEach((char, index) => {
    DIGITS[char]?.forEach((row, y) => {
      ;[...row].forEach((cell, x) => {
        if (cell === '1') {
          points.push({ x: ((index * 6 + x + 0.5) / columns) * 2 - 1, y: ((y + 0.5 - 3.5) / columns) * 2 })
        }
      })
    })
  })
  return points
}

const YEAR_POINTS = textPoints('2027')

/** Contorno do coração, com meia largura ~1. */
function heartPoint(angle: number) {
  const s = Math.sin(angle)
  return {
    x: s * s * s,
    y: -(13 * Math.cos(angle) - 5 * Math.cos(2 * angle) - 2 * Math.cos(3 * angle) - Math.cos(4 * angle)) / 16,
  }
}

export type FireworksEngine = ReturnType<typeof createFireworksEngine>

export function createFireworksEngine(
  maxParticles: number,
  events: EngineEvents = {},
  random: () => number = Math.random,
) {
  const capacity = Math.max(50, Math.floor(maxParticles))
  let limit = capacity
  const px = new Float32Array(capacity)
  const py = new Float32Array(capacity)
  const vx = new Float32Array(capacity)
  const vy = new Float32Array(capacity)
  const age = new Float32Array(capacity)
  const life = new Float32Array(capacity)
  const drag = new Float32Array(capacity)
  const gravity = new Float32Array(capacity)
  const tail = new Float32Array(capacity)
  const color = new Uint8Array(capacity)
  /** Cintila antes de sumir. */
  const twinkle = new Uint8Array(capacity)
  let alive = 0

  let width = 1280
  let height = 720
  const palette: string[] = [...FIREWORK_COLORS]
  let rockets: Rocket[] = []
  let flashes: Flash[] = []

  const between = (min: number, max: number) => min + random() * (max - min)

  function colorIndex(value: string): number {
    const known = palette.indexOf(value)
    if (known >= 0) return known
    if (palette.length < MAX_COLORS) return palette.push(value) - 1
    return GOLD
  }

  function spawn(
    x: number,
    y: number,
    velocityX: number,
    velocityY: number,
    options: { life: number; drag: number; gravity: number; tail: number; color: number; twinkle?: boolean },
  ) {
    if (alive >= limit) return
    const i = alive
    alive += 1
    px[i] = x
    py[i] = y
    vx[i] = velocityX
    vy[i] = velocityY
    age[i] = 0
    life[i] = options.life
    drag[i] = options.drag
    gravity[i] = options.gravity
    tail[i] = options.tail
    color[i] = options.color
    twinkle[i] = options.twinkle ? 1 : 0
  }

  function kill(i: number) {
    alive -= 1
    if (i === alive) return
    px[i] = px[alive]
    py[i] = py[alive]
    vx[i] = vx[alive]
    vy[i] = vy[alive]
    age[i] = age[alive]
    life[i] = life[alive]
    drag[i] = drag[alive]
    gravity[i] = gravity[alive]
    tail[i] = tail[alive]
    color[i] = color[alive]
    twinkle[i] = twinkle[alive]
  }

  const unit = () => Math.min(width, height)

  function burst(plan: RocketPlan) {
    const x = plan.x * width
    const y = plan.y * height
    const radius = RADIUS[plan.size] * unit()
    const main = colorIndex(plan.colors[0] ?? FIREWORK_COLORS[GOLD])
    const second = colorIndex(plan.colors[1] ?? plan.colors[0] ?? FIREWORK_COLORS[CHAMPAGNE])
    const g = 0.09 * unit()
    // Quanto mais cheia a tela, menos fagulha por estouro: o teto não corta um fogo pela metade.
    const room = Math.max(0.35, 1 - alive / limit)
    const many = (n: number) => Math.max(10, Math.round(n * room))
    /** Velocidade para parar a `distance` px, com arrasto `k`. */
    const reach = (distance: number, k: number) => distance * k

    if (plan.shape === 'year' || plan.shape === 'heart') {
      const k = 2.6
      const half = plan.shape === 'year' ? Math.min(width * 0.3, radius * 2.1) : radius
      const outline = many(64)
      const points =
        plan.shape === 'year'
          ? YEAR_POINTS
          : Array.from({ length: outline }, (_, i) => heartPoint((i / outline) * Math.PI * 2))
      const copies = plan.shape === 'year' ? 2 : 1
      for (const point of points) {
        for (let c = 0; c < copies; c += 1) {
          const jitter = 1 + (random() - 0.5) * 0.02
          spawn(x, y, reach(point.x * half * jitter, k), reach(point.y * half * jitter, k), {
            life: between(2.3, 2.9),
            drag: k,
            gravity: g * 0.16,
            tail: 0.035,
            color: c === 0 ? main : second,
            twinkle: true,
          })
        }
      }
    } else if (plan.shape === 'ring') {
      const n = many(56)
      const tilt = between(0.35, 1)
      const spin = random() * Math.PI
      for (let i = 0; i < n; i += 1) {
        const a = (i / n) * Math.PI * 2
        const rx = Math.cos(a) * radius
        const ry = Math.sin(a) * radius * tilt
        spawn(x, y, reach(rx * Math.cos(spin) - ry * Math.sin(spin), 2.4), reach(rx * Math.sin(spin) + ry * Math.cos(spin), 2.4), {
          life: between(1.4, 1.8),
          drag: 2.4,
          gravity: g * 0.5,
          tail: 0.06,
          color: main,
        })
      }
      sphere(x, y, radius * 0.45, many(26), second, g, 1.2, 0.05)
    } else if (plan.shape === 'willow') {
      const n = many(80)
      for (let i = 0; i < n; i += 1) {
        const a = random() * Math.PI * 2
        const r = Math.sqrt(random()) * radius
        spawn(x, y, reach(Math.cos(a) * r, 1.7), reach(Math.sin(a) * r, 1.7) - radius * 0.25, {
          life: between(2.2, 3.2),
          drag: 1.7,
          gravity: g * 1.5,
          tail: 0.2,
          color: random() < 0.75 ? main : CHAMPAGNE,
          twinkle: true,
        })
      }
    } else if (plan.shape === 'palm') {
      const arms = 9
      for (let arm = 0; arm < arms; arm += 1) {
        const a = (arm / arms) * Math.PI * 2 + between(-0.12, 0.12)
        for (let i = 0; i < many(8); i += 1) {
          const r = radius * (0.55 + i * 0.07)
          spawn(x, y, reach(Math.cos(a) * r, 2), reach(Math.sin(a) * r, 2), {
            life: between(1.5, 2),
            drag: 2,
            gravity: g * 1.2,
            tail: 0.13,
            color: arm % 2 ? second : main,
          })
        }
      }
    } else {
      sphere(x, y, radius, many(74), main, g, 1.7, 0.07)
      sphere(x, y, radius * 0.55, many(34), second, g, 1.3, 0.05)
    }

    flashes.push({ x, y, radius: radius * 1.5, age: 0, life: 0.55, color: main, sea: false })
    flashes.push({ x, y: SEA_LINE * height, radius: radius * 1.2, age: 0, life: 1.6, color: main, sea: true })
    if (flashes.length > 40) flashes = flashes.slice(-40)
  }

  /** Bola de fagulhas (posições na casca de uma esfera, vistas de frente). */
  function sphere(x: number, y: number, radius: number, n: number, paint: number, g: number, seconds: number, tailSeconds: number) {
    for (let i = 0; i < n; i += 1) {
      const z = random() * 2 - 1
      const a = random() * Math.PI * 2
      const r = Math.sqrt(1 - z * z) * radius * between(0.88, 1.06)
      spawn(x, y, Math.cos(a) * r * 2.3, Math.sin(a) * r * 2.3, {
        life: seconds * between(0.8, 1.15),
        drag: 2.3,
        gravity: g,
        tail: tailSeconds,
        color: paint,
        twinkle: random() < 0.3,
      })
    }
  }

  return {
    resize(w: number, h: number) {
      width = Math.max(1, w)
      height = Math.max(1, h)
    },
    /** Teto atual (o controle de qualidade pode baixar). */
    setLimit(value: number) {
      limit = Math.max(50, Math.min(capacity, Math.floor(value)))
    },
    launch(plans: readonly RocketPlan[]) {
      for (const plan of plans) {
        // Teto de rojões: uma rajada de jogos não vira uma nuvem.
        if (rockets.length >= 48) return
        rockets.push({
          ...plan,
          t: -Math.max(0, plan.delay),
          rise: between(0.85, 1.25),
          fromX: plan.x + between(-0.05, 0.05),
          launched: false,
          trail: 0,
        })
      }
    },
    clear() {
      alive = 0
      rockets = []
      flashes = []
    },
    /** Tem algo para desenhar (ou para subir)? */
    active: () => alive > 0 || rockets.length > 0 || flashes.length > 0,
    /** Algum rojão pede para passar por cima do conteúdo? */
    hasFront: () => rockets.some((rocket) => rocket.front),
    count: () => alive,
    pending: () => rockets.length,

    step(seconds: number) {
      const dt = Math.min(0.05, Math.max(0, seconds))
      const exploded: Rocket[] = []
      for (const rocket of rockets) {
        rocket.t += dt
        if (rocket.t < 0) continue
        if (!rocket.launched) {
          rocket.launched = true
          events.onLaunch?.(rocket)
        }
        if (rocket.t >= rocket.rise) {
          exploded.push(rocket)
          continue
        }
        // Rastro de fagulhas douradas.
        rocket.trail += dt
        while (rocket.trail > 0.022) {
          rocket.trail -= 0.022
          const at = rocketPosition(rocket)
          spawn(at.x * width, at.y * height, between(-12, 12), between(10, 50), {
            life: between(0.25, 0.55),
            drag: 1.5,
            gravity: 40,
            tail: 0.05,
            color: CHAMPAGNE,
          })
        }
      }
      if (exploded.length) {
        rockets = rockets.filter((rocket) => !exploded.includes(rocket))
        for (const rocket of exploded) {
          burst(rocket)
          events.onBurst?.(rocket)
        }
      }

      for (let i = alive - 1; i >= 0; i -= 1) {
        age[i] += dt
        if (age[i] >= life[i]) {
          kill(i)
          continue
        }
        const slow = Math.exp(-drag[i] * dt)
        vx[i] *= slow
        vy[i] = vy[i] * slow + gravity[i] * dt
        px[i] += vx[i] * dt
        py[i] += vy[i] * dt
      }
      for (const flash of flashes) flash.age += dt
      if (flashes.some((flash) => flash.age >= flash.life)) flashes = flashes.filter((flash) => flash.age < flash.life)
    },

    draw(ctx: CanvasRenderingContext2D, glow: (color: string) => CanvasImageSource | null) {
      ctx.clearRect(0, 0, width, height)
      ctx.globalCompositeOperation = 'lighter'

      for (const flash of flashes) {
        const image = glow(palette[flash.color])
        if (!image) continue
        const fade = 1 - flash.age / flash.life
        if (flash.sea) {
          // Reflexo no mar: faixas achatadas que tremem com a água.
          for (let band = 0; band < 4; band += 1) {
            const wobble = Math.sin(flash.age * 5 + band * 1.7) * flash.radius * 0.08
            const w = flash.radius * (1.7 - band * 0.3)
            ctx.globalAlpha = fade * (0.4 - band * 0.07)
            ctx.drawImage(image, flash.x - w / 2 + wobble, flash.y + band * height * 0.016, w, height * 0.022)
          }
        } else {
          ctx.globalAlpha = fade * fade * 0.75
          ctx.drawImage(image, flash.x - flash.radius, flash.y - flash.radius, flash.radius * 2, flash.radius * 2)
        }
      }

      // Fagulhas: um traço por (cor, nível de brilho).
      const line = Math.max(1.6, unit() / 380)
      ctx.lineCap = 'round'
      for (let paint = 0; paint < palette.length; paint += 1) {
        for (let level = 0; level < LEVELS.length; level += 1) {
          let any = false
          for (let i = 0; i < alive; i += 1) {
            if (color[i] !== paint) continue
            const left = 1 - age[i] / life[i]
            const own = left > 0.55 ? 0 : left > 0.25 ? 1 : 2
            if (own !== level) continue
            // Cintilar: some em quadros alternados, no fim da vida.
            if (twinkle[i] && level > 0 && ((age[i] * 14 + i) | 0) % 2 === 0) continue
            if (!any) {
              any = true
              ctx.beginPath()
            }
            const x = px[i]
            const y = py[i]
            ctx.moveTo(x - vx[i] * tail[i], y - vy[i] * tail[i])
            // Fagulha parada ainda precisa aparecer: o traço tem no mínimo meio pixel.
            ctx.lineTo(x + 0.5, y)
          }
          if (!any) continue
          ctx.strokeStyle = palette[paint]
          if (level === 0) {
            ctx.globalAlpha = 0.28
            ctx.lineWidth = line * 3
            ctx.stroke()
          }
          ctx.globalAlpha = LEVELS[level]
          ctx.lineWidth = line
          ctx.stroke()
        }
      }

      // Cabeça dos rojões subindo.
      ctx.globalAlpha = 1
      ctx.fillStyle = '#fff6dc'
      for (const rocket of rockets) {
        if (rocket.t < 0) continue
        const at = rocketPosition(rocket)
        ctx.fillRect(at.x * width - line, at.y * height - line, line * 2, line * 3)
      }
      ctx.globalCompositeOperation = 'source-over'
      ctx.globalAlpha = 1
    },
  }
}

const LEVELS = [1, 0.7, 0.34]

/** O rojão sai do mar, sobe freando e chega ao ponto do estouro. */
function rocketPosition(rocket: { t: number; rise: number; fromX: number; x: number; y: number }) {
  const k = Math.min(1, Math.max(0, rocket.t / rocket.rise))
  const eased = 1 - (1 - k) * (1 - k)
  return { x: rocket.fromX + (rocket.x - rocket.fromX) * eased, y: SEA_LINE + (rocket.y - SEA_LINE) * eased }
}

// ---------------------------------------------------------------------------
// Do pedido aos rojões
// ---------------------------------------------------------------------------

const PAIRS: readonly (readonly [string, string])[] = [
  ['#ffd23f', '#fffaf0'],
  ['#ff4f9a', '#ffe9b0'],
  ['#38d6ff', '#fffaf0'],
  ['#9b6bff', '#ff4f9a'],
  ['#3ee08f', '#ffd23f'],
  ['#ff7a59', '#ffd23f'],
]

const SMALL_SHAPES: readonly BurstShape[] = ['peony', 'peony', 'ring', 'palm']
const BIG_SHAPES: readonly BurstShape[] = ['peony', 'willow', 'ring', 'heart', 'palm', 'willow']

type PlanRequest = {
  size: 'small' | 'big' | 'finale'
  count: number
  x?: number
  y?: number
  colors?: readonly string[]
  sound: boolean
  layer?: 'back' | 'front'
}

/**
 * Transforma um pedido em rojões: onde, quando, que forma e que volume.
 *
 * O 'finale' é uma queima de verdade: abre com uma fileira de lado a lado,
 * cresce em pares e corações, escreve 2027 no alto e fecha com os chorões
 * dourados. Uns 8 segundos no total.
 */
export function planFireworks(request: PlanRequest, random: () => number = Math.random): RocketPlan[] {
  const between = (min: number, max: number) => min + random() * (max - min)
  const pick = <T,>(list: readonly T[]): T => list[Math.min(list.length - 1, Math.floor(random() * list.length))]
  const front = (request.layer ?? 'front') === 'front'
  const colorsOf = () => (request.colors?.length ? [pick(request.colors), pick(request.colors)] : pick(PAIRS))
  const clampX = (x: number) => Math.min(0.96, Math.max(0.04, x))
  const clampY = (y: number) => Math.min(0.8, Math.max(0.06, y))

  if (request.size === 'finale') {
    const plans: RocketPlan[] = []
    const count = Math.max(8, request.count)
    const add = (plan: Partial<RocketPlan> & Pick<RocketPlan, 'delay' | 'x' | 'y' | 'shape'>) =>
      plans.push({ size: 'finale', colors: colorsOf(), volume: request.sound ? 0.6 : 0, front, ...plan })
    // Abertura: 5 em leque.
    for (let i = 0; i < 5; i += 1) {
      add({ delay: Math.abs(i - 2) * 0.16, x: 0.12 + i * 0.19, y: 0.34 - Math.abs(i - 2) * -0.03, shape: 'peony', size: 'big' })
    }
    // O ano, no alto e no meio.
    add({ delay: 1.7, x: 0.5, y: 0.26, shape: 'year', colors: request.colors ?? ['#ffd23f', '#fffaf0'], volume: request.sound ? 0.8 : 0 })
    // Miolo: pares dos dois lados.
    const middle = count - 5 - 1 - 4
    for (let i = 0; i < middle; i += 1) {
      const side = i % 2 === 0 ? between(0.08, 0.32) : between(0.68, 0.92)
      add({ delay: 2.3 + i * 0.42 + between(0, 0.15), x: side, y: between(0.18, 0.46), shape: BIG_SHAPES[i % BIG_SHAPES.length], size: 'big' })
    }
    // Fecho: quatro chorões de ouro quase juntos.
    const end = 2.6 + Math.max(0, middle) * 0.42
    for (let i = 0; i < 4; i += 1) {
      add({ delay: end + i * 0.14, x: 0.14 + i * 0.24, y: 0.2 + (i % 2) * 0.07, shape: 'willow', colors: ['#ffd23f', '#ffe9b0'], volume: request.sound ? 0.75 : 0 })
    }
    return plans
  }

  const shapes = request.size === 'big' ? BIG_SHAPES : SMALL_SHAPES
  const offset = Math.floor(random() * shapes.length)
  return Array.from({ length: request.count }, (_, i) => {
    const spread = request.x === undefined ? (request.count > 1 ? 0.1 + ((i + random()) / request.count) * 0.8 : between(0.1, 0.9)) : request.x + (i === 0 ? 0 : between(-0.12, 0.12))
    const high = request.y === undefined ? between(0.14, 0.44) : request.y + (i === 0 ? 0 : between(-0.08, 0.08))
    return {
      delay: i * (request.size === 'big' ? 0.38 : 0.55) + (i ? between(0, 0.2) : 0),
      x: clampX(spread),
      y: clampY(high),
      size: request.size,
      shape: shapes[(offset + i) % shapes.length],
      colors: colorsOf(),
      volume: request.sound ? (request.size === 'big' ? 0.45 : 0.2) : 0,
      front,
    }
  })
}

// ---------------------------------------------------------------------------
// TV fraca: menos fagulha e menos resolução, sozinho
// ---------------------------------------------------------------------------

export type Quality = { particles: number; scale: number }

/** Do melhor para o mais leve. `scale` multiplica a resolução do canvas. */
export const QUALITY_LEVELS: readonly Quality[] = [
  { particles: 1500, scale: 1 },
  { particles: 900, scale: 0.75 },
  { particles: 450, scale: 0.5 },
]

/** Quantos quadros olhar antes de decidir. */
const WINDOW = 24

/**
 * Recebe o tempo entre quadros (ms). Média pior que ~30 fps numa janela de
 * 24 quadros → desce um nível, e não volta a subir (subir e descer pisca).
 */
export function createQualityControl(start = 0) {
  let level = Math.min(QUALITY_LEVELS.length - 1, Math.max(0, start))
  let sum = 0
  let frames = 0
  return {
    level: () => level,
    quality: () => QUALITY_LEVELS[level],
    /** Devolve true se acabou de baixar o nível. */
    frame(intervalMs: number): boolean {
      // Aba que voltou de um cochilo: não é a TV que está lenta.
      if (!(intervalMs > 0) || intervalMs > 500) return false
      sum += intervalMs
      frames += 1
      if (frames < WINDOW) return false
      const average = sum / frames
      sum = 0
      frames = 0
      if (average <= 33 || level >= QUALITY_LEVELS.length - 1) return false
      level += 1
      return true
    },
  }
}

/** Escala do canvas: no máximo Full HD de pixels, seja a TV 4K ou não. */
export function canvasScale(width: number, height: number, ratio: number, quality = 1): number {
  const area = Math.max(1, width * height)
  const limit = Math.sqrt((1920 * 1080) / area)
  return Math.max(0.25, Math.min(Math.max(1, ratio), 1.5, limit) * quality)
}
