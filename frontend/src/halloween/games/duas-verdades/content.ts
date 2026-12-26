/**
 * Conteúdo do "Duas Verdades, Uma Mentira" (pt-BR, original).
 *
 * PROMPTS são as ideias que aparecem como botõezinhos no celular: tocar num
 * deles começa a frase, e a pessoa só completa. As de retrospectiva e virada
 * vêm primeiro (o celular mostra elas antes). BOT_FACTS são frases prontas
 * para os bots dos testes e da prévia (e só para eles).
 */

/** Começos de frase de retrospectiva 2026 e virada. */
export const VIRADA_PROMPTS: readonly string[] = [
  'Uma coisa que eu fiz em 2026 foi',
  'Minha promessa de ano novo que nunca cumpri é',
  'Já passei o réveillon',
  'O maior mico que paguei em 2026 foi',
  'Em 2026 eu gastei dinheiro à toa com',
  'Já pulei sete ondinhas e',
  'Minha simpatia de virada é',
  'Em 2026 eu maratonei',
  'Já paguei academia e fui',
  'Já saí de um grupo do zap porque',
  'Já mandei mensagem errada para',
  'Já perdi na praia',
  'Em 2026 eu aprendi a',
  'Já dormi antes da meia-noite porque',
  'Já usei na virada uma roupa',
  'Em 2026 eu quase',
  'No churrasco da família eu já',
  'Minha meta para 2027 é',
  'Já esperei mais de duas horas na fila de',
  'Meu áudio mais longo no zap foi sobre',
]

/** Começos de frase para qualquer época. */
export const GENERAL_PROMPTS: readonly string[] = [
  'Meu talento secreto é',
  'Já conheci um famoso, foi',
  'Uma vez eu comi',
  'Já adotei um bicho chamado',
  'Tenho medo de',
  'Na escola eu era',
  'Meu primeiro emprego foi',
  'Já dormi em',
  'Já viajei para',
  'Já ganhei um prêmio de',
  'Eu nunca',
  'Já fui expulso(a) de',
  'Sei tocar',
  'Já quebrei',
  'Já fingi que',
  'Já chorei vendo',
]

/** Todas as ideias, virada primeiro. */
export const PROMPTS: readonly string[] = [...VIRADA_PROMPTS, ...GENERAL_PROMPTS]

/** Frases prontas dos bots (testes, simulação e prévia). */
export const BOT_FACTS: readonly string[] = [
  'Paguei academia o ano inteiro e fui duas vezes',
  'Passei um réveillon inteiro dormindo no sofá',
  'Já fui removido(a) do grupo da família por excesso de figurinha',
  'Pulei sete ondinhas e perdi o chinelo na terceira',
  'Já mandei áudio de onze minutos para o chefe sem querer',
  'Um caramelo me seguiu até em casa e hoje manda em mim',
  'Já fiquei três horas na fila do banheiro químico em Copacabana',
  'Sei fazer pavê de olho fechado',
  'Já comi doze pastéis numa feira só',
  'Tenho medo de pombo',
  'Já cantei Evidências num karaokê e pediram bis',
  'Meu primeiro emprego foi vender milho na praia',
  'Já conheci a Xuxa num aeroporto',
  'Sei tocar o plantão da Globo no teclado',
  'Já dormi dentro de um carro numa praia',
  'Na escola eu era a pessoa mais bagunceira da sala',
  'Já quebrei o braço caindo da cama',
  'Já ganhei um concurso de dança em festa junina',
  'Uma vez eu comi formiga',
  'Já fiz carinho numa capivara',
  'Tenho uma coleção de copos de requeijão',
  'Já fui expulso(a) de uma piscina de hotel',
  'Em 2026 eu maratonei uma novela inteira em nove dias',
  'Já apareci na TV atrás de um repórter fazendo tchauzinho',
]
