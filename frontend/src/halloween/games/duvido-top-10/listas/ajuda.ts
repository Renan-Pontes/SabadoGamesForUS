import type { TopCategory, TopItem, TopList } from './tipos'

/**
 * Lê os itens de uma lista escrita em texto, um por linha, na ordem do ranking:
 *
 *   Estados Unidos | EUA | América = 342 milhões
 *
 * Antes do primeiro "|" vem o nome da TV; depois, os outros jeitos de dizer;
 * depois do " = ", o detalhe. Assim dá para um humano conferir de bater o olho.
 */
export function lerItens(texto: string): TopItem[] {
  return texto
    .split('\n')
    .map((linha) => linha.trim())
    .filter(Boolean)
    .map((linha) => {
      const corte = linha.indexOf(' = ')
      const detail = corte < 0 ? undefined : linha.slice(corte + 3).trim()
      const [name, ...aliases] = (corte < 0 ? linha : linha.slice(0, corte)).split('|').map((parte) => parte.trim())
      return { name, ...(aliases.length > 0 && { aliases }), ...(detail && { detail }) }
    })
}

type Dados = { fonte: string; ano?: number }

/** Fábrica de listas de uma categoria: `const lista = listasDe('mundo')`. */
export function listasDe(category: TopCategory) {
  return (id: string, level: TopList['level'], title: string, { fonte, ano }: Dados, itens: string): TopList => ({
    id,
    title,
    category,
    level,
    items: lerItens(itens),
    source: fonte,
    ...(ano !== undefined && { year: ano }),
  })
}

/** Texto como o leitor ouviria: sem acento, sem maiúscula, sem pontuação. */
export function normalizar(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
}
