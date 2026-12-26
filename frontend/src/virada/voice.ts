import { cleanForSpeech } from '../lib/narrator'
import manifest from './voiceManifest.json'

/**
 * A voz gravada da TV.
 *
 * As falas da temporada são gravadas antes, com voz natural, e viajam como
 * mp3 em `public/voz/`: a TV soa igual em qualquer navegador, sem depender
 * da voz (muitas vezes robótica) que o aparelho tem. Por isso a fala precisa
 * ser um texto FIXO — nome de jogador e número sorteado ficam na tela.
 *
 * Cada jogo lista as próprias falas em `voice.ts` (`VOICE_LINES`); o script
 * `frontend/scripts/gravar-voz.py` grava as que faltam e atualiza o
 * `voiceManifest.json` (chave da fala → duração em segundos).
 */

const RECORDED: Record<string, number> = manifest

/** Chave de uma fala: FNV-1a (32 bits, duas voltas) do texto limpo, em minúsculas. */
export function voiceKey(text: string): string {
  const clean = cleanForSpeech(text).toLocaleLowerCase('pt-BR')
  const hash = (seed: number) => {
    let h = seed >>> 0
    for (const char of clean) {
      h ^= char.codePointAt(0) ?? 0
      h = Math.imul(h, 0x01000193) >>> 0
    }
    return h.toString(16).padStart(8, '0')
  }
  return hash(0x811c9dc5) + hash(0x9747b28c)
}

export function hasRecordedVoice(text: string): boolean {
  return voiceKey(text) in RECORDED
}

/** Endereço do mp3 da fala, ou null se ela não foi gravada. */
export function recordedVoiceUrl(text: string): string | null {
  const key = voiceKey(text)
  return key in RECORDED ? `/voz/${key}.mp3` : null
}

/** Quantas falas estão gravadas (para o controle da TV). */
export const RECORDED_COUNT = Object.keys(RECORDED).length

export type RecordedOptions = {
  /** 0 a 1. */
  volume?: number
  onStart?: () => void
  /** Parou por qualquer motivo: fim, cancelamento ou erro. */
  onStop?: () => void
  /** O mp3 não tocou (rede, autoplay): dá para tentar outra voz. */
  onError?: () => void
}

/** Uma fala por vez, como na voz do navegador: a nova corta a anterior. */
let stopCurrent: (() => void) | null = null

/** Toca a fala gravada. Devolve a função que cancela, ou null se não há gravação. */
export function playRecordedVoice(text: string, options: RecordedOptions = {}): (() => void) | null {
  const url = recordedVoiceUrl(text)
  if (!url || typeof Audio === 'undefined') return null
  stopCurrent?.()

  const audio = new Audio(url)
  audio.volume = Math.min(1, Math.max(0, options.volume ?? 1))
  let done = false
  const finish = () => {
    if (done) return
    done = true
    if (stopCurrent === stop) stopCurrent = null
    options.onStop?.()
  }
  const stop = () => {
    if (done) return
    audio.pause()
    finish()
  }
  const fail = () => {
    if (done) return
    finish()
    options.onError?.()
  }
  audio.onplaying = () => options.onStart?.()
  audio.onended = finish
  audio.onerror = fail
  stopCurrent = stop
  audio.play().catch(fail)
  return stop
}

/** Cala a fala gravada em andamento (se houver). */
export function stopRecordedVoice(): void {
  stopCurrent?.()
}

export function isRecordedVoicePlaying(): boolean {
  return stopCurrent !== null
}
