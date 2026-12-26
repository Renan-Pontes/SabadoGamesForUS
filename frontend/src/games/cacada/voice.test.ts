import { describe, expect, it } from 'vitest'
import { getGameMeta } from '../../lib/gameCatalog'
import { spokenLineProblems } from '../../lib/spokenLines'
import { VOICE_LINES } from './voice'

describe('A Caçada: falas gravadas', () => {
  it('falas e "como jogar" passam nas regras da voz', () => {
    const { howTo, pitch } = getGameMeta('a-cacada')
    for (const line of [...VOICE_LINES, ...howTo]) expect(spokenLineProblems(line), line).toEqual([])
    expect(spokenLineProblems(`A Caçada. ${pitch}`, { maxWords: 26, maxChars: 140 })).toEqual([])
    expect(howTo.length).toBeLessThanOrEqual(5)
  })
})
