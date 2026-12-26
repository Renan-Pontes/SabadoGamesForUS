import { normalizeText } from '../../engine/helpers'

/**
 * Conteúdo do "Intruso no Grupo": assuntos secretos, grupos e a zoeira que
 * passa pela conversa. Os assuntos vêm em famílias de seis parecidos: quando
 * o intruso é pego, as opções do chute são a família inteira — todas têm cara
 * de certa. A categoria (o que o intruso recebe) é de propósito mais larga
 * que a família: "Comida" pode ser ceia, comida de rua ou marmita.
 */

export type TopicFamily = { category: string; icon: string; topics: readonly string[] }

/** Cada assunto é "emoji Nome". */
export const FAMILIES: readonly TopicFamily[] = [
  { category: 'Comida', icon: '🍽️', topics: ['🥣 Farofa', '🍮 Pavê', '🥗 Salpicão', '🫘 Lentilha', '🍇 Uva-passa no arroz', '🥔 Maionese da tia'] },
  { category: 'Comida', icon: '🍽️', topics: ['🍗 Coxinha', '🥟 Pastel de feira', '🫐 Açaí', '🧀 Pão de queijo', '🌽 Milho na praia', '🥖 Churros'] },
  { category: 'Comida', icon: '🍽️', topics: ['🍜 Miojo', '🍛 Estrogonofe', '🍲 Feijoada', '🥩 Churrasco', '🍱 Marmita', '🍕 Pizza dormida'] },
  { category: 'Bebida', icon: '🥤', topics: ['☕ Café', '🍋 Caipirinha', '🥤 Guaraná', '🍾 Espumante quente', '🥥 Água de coco', '🍹 Caldo de cana'] },
  { category: 'Família', icon: '👨‍👩‍👧‍👦', topics: ['🍮 Tio do pavê', '📱 Tia do zap', '📈 Primo coach', '🥡 Vó da marmita', '🛋️ Cunhado folgado', '🧒 Criança no tablet'] },
  { category: 'Família', icon: '👨‍👩‍👧‍👦', topics: ['🎁 Amigo secreto', '📸 Foto da família', '🎲 Briga no Banco Imobiliário', '🚪 Visita sem avisar', '💍 E os namoradinhos?', '🎙️ Áudio de sete minutos'] },
  { category: 'Perrengue', icon: '😵', topics: ['💸 Pix errado', '🧾 Boleto vencido', '💳 Fatura do cartão', '🤑 Décimo terceiro', '🍻 Fiado no bar', '🐷 Vaquinha do churrasco'] },
  { category: 'Perrengue', icon: '😵', topics: ['🚕 Uber a trezentos reais', '🚌 Ônibus lotado', '🛞 Pneu furado', '✈️ Perder o voo', '🚗 Engarrafamento no feriado', '🛵 Entregador perdido'] },
  { category: 'Perrengue', icon: '😵', topics: ['🚿 Chuveiro queimado', '📶 Internet caindo', '🪳 Barata voadora', '🔥 Acabou o gás', '🔨 Vizinho da furadeira', '🔌 Falta de luz'] },
  { category: 'Virada do ano', icon: '🎆', topics: ['🌊 Pular sete ondinhas', '👕 Roupa branca', '🍇 Doze uvas da sorte', '🩲 Cueca amarela', '🔟 Contagem regressiva', '👛 Folha de louro na carteira'] },
  { category: 'Virada do ano', icon: '🎆', topics: ['🎇 Queima de fogos', '📺 Show da virada', '🚽 Fila do banheiro químico', '🤗 Abraço em desconhecido', '🏖️ Areia no pé', '😴 Dormir antes da meia-noite'] },
  { category: 'Virada do ano', icon: '🎆', topics: ['🤞 Promessa de ano novo', '🏋️ Academia em janeiro', '🥦 Dieta na segunda', '🎞️ Retrospectiva', '📒 Agenda nova', '🥴 Preguiça do dia primeiro'] },
  { category: 'Bicho', icon: '🐾', topics: ['🐶 Caramelo', '🦫 Capivara', '🐈 Gato no teclado', '🐕 Pinscher bravo', '🐦 Pombo', '🐔 Galinha fujona'] },
  { category: 'Bicho', icon: '🐾', topics: ['🦟 Pernilongo de madrugada', '🦜 Papagaio que xinga', '🐒 Macaco ladrão de lanche', '🐢 Tartaruga', '🐄 Vaca na estrada', '🦎 Lagartixa na parede'] },
  { category: 'Internet', icon: '📲', topics: ['🖼️ Figurinha do zap', '💃 Dancinha', '📜 Textão', '🤳 Selfie no espelho', '🏋️ Story na academia', '🔗 Corrente da sorte'] },
  { category: 'Internet', icon: '📲', topics: ['🔑 Senha esquecida', '🤖 Robô do atendimento', '🏢 Grupo do condomínio', '🗑️ Mensagem apagada', '👀 Visualizar e não responder', '📵 Bateria em um por cento'] },
  { category: 'Internet', icon: '📲', topics: ['📦 Encomenda atrasada', '🛒 Comprar sem precisar', '🔥 Black Friday', '⭐ Avaliação de uma estrela', '🎟️ Cupom de desconto', '🚚 Frete mais caro que o produto'] },
  { category: 'Trabalho', icon: '💼', topics: ['📧 Reunião que era um e-mail', '🪪 Crachá', '🍝 Vale-refeição', '🏖️ Férias', '😩 Segunda-feira', '🛏️ Home office'] },
  { category: 'Trabalho', icon: '💼', topics: ['🎤 Festa da firma', '⏰ Bater o ponto', '📊 Planilha', '📄 Currículo', '👔 Chefe no karaokê', '🙋 Estagiário'] },
  { category: 'Gente famosa', icon: '⭐', topics: ['💃 Ivete Sangalo', '🎤 Anitta', '🎶 Simone', '🍺 Zeca Pagodinho', '🤠 Wesley Safadão', '👢 Xuxa'] },
  { category: 'Gente famosa', icon: '⭐', topics: ['⚽ Neymar', '🇵🇹 Cristiano Ronaldo', '🇦🇷 Messi', '🕺 Vini Jr.', '🎙️ Galvão Bueno', '🤸 Rebeca Andrade'] },
  { category: 'Televisão', icon: '📺', topics: ['💔 Novela das nove', '🏠 Big Brother Brasil', '🛢️ Chaves', '🍿 Sessão da Tarde', '👨‍🍳 Masterchef', '🎤 The Voice'] },
  { category: 'Objeto', icon: '📦', topics: ['🍟 Air fryer', '🌀 Ventilador', '📺 Controle remoto', '🩴 Havaianas', '💧 Filtro de barro', '🛋️ Capa de sofá'] },
  { category: 'Objeto', icon: '📦', topics: ['☂️ Guarda-chuva', '🔌 Carregador de celular', '🔑 Chave de casa', '🕶️ Óculos escuros', '🎧 Fone de ouvido', '🍲 Pote de sorvete com feijão'] },
  { category: 'Esporte', icon: '⚽', topics: ['🥅 Pênalti', '📺 VAR', '🟥 Cartão vermelho', '👟 Pelada de domingo', '🤦 Gol contra', '📔 Álbum da Copa'] },
  { category: 'Infância', icon: '🪁', topics: ['🙈 Esconde-esconde', '🪁 Pipa', '🥪 Merenda da escola', '📝 Prova surpresa', '🏊 Piscina de mil litros', '🎂 Festa com bolo de prestígio'] },
  { category: 'Amor', icon: '💘', topics: ['📩 Ex mandando oi', '🍷 Primeiro encontro', '🫥 Ficar no vácuo', '😍 Crush', '👫 Foto de casal', '🕵️ Ciúme de curtida'] },
]

export type Topic = { id: number; name: string; icon: string; category: string; categoryIcon: string; family: number }

function parse(raw: string): { icon: string; name: string } {
  const cut = raw.indexOf(' ')
  return { icon: raw.slice(0, cut), name: raw.slice(cut + 1) }
}

export const TOPICS: readonly Topic[] = FAMILIES.flatMap((family, f) =>
  family.topics.map((raw, index) => ({
    id: f * 6 + index,
    ...parse(raw),
    category: family.category,
    categoryIcon: family.icon,
    family: f,
  })),
)

/** As opções do chute: a família do assunto (ele e cinco parecidos). */
export function guessPool(topicId: number): Topic[] {
  const topic = TOPICS[topicId] ?? TOPICS[0]
  return TOPICS.filter((other) => other.family === topic.family)
}

/** Palavras que não entregam o assunto sozinhas ("casa", "dia"...). */
const HARMLESS = new Set(['dia', 'casa', 'sem', 'que', 'era', 'nao', 'mais', 'antes', 'mil', 'sete', 'novo', 'nova', 'ano', 'nove', 'primeiro', 'produto', 'celular', 'cento', 'reais', 'the', 'big', 'jr'])
const singular = (word: string) => (word.length > 3 ? word.replace(/s$/, '') : word)

/** A mensagem escreve com todas as letras uma palavra do assunto? (o celular avisa antes de enviar) */
export function givesAway(message: string, topicName: string): string | null {
  const words = normalizeText(topicName)
    .split(' ')
    .filter((word) => word.length >= 3 && !HARMLESS.has(word))
    .map(singular)
  for (const word of message.split(/\s+/)) {
    const plain = normalizeText(word).split(' ').map(singular)
    if (plain.some((piece) => piece && words.includes(piece))) return word.replace(/[^\p{L}\p{N}-]/gu, '')
  }
  return null
}

/** O grupo da rodada: nome, foto, descrição e quem manda. */
export type Group = { name: string; icon: string; about: string; admin: string }

export const GROUPS: readonly Group[] = [
  { name: 'Família Réveillon 2027', icon: '🥂', about: 'Proibido falar de dieta.', admin: 'Tia Cida' },
  { name: 'Só os que devem pro Beto', icon: '💸', about: 'O Beto não pode saber deste grupo.', admin: 'Beto' },
  { name: 'Churras confirmado (dessa vez vai)', icon: '🥩', about: 'Remarcado pela nona vez.', admin: 'Primo Wesley' },
  { name: 'Casa de praia: vinte pessoas, um banheiro', icon: '🏖️', about: 'Fila organizada por ordem de desespero.', admin: 'Dona Neide' },
  { name: 'Sem o Cláudio', icon: '🤫', about: 'Cláudio, se você está lendo isto, foi engano.', admin: 'Cláudio' },
  { name: 'Academia 2027 (agora é sério)', icon: '🏋️', about: 'Ninguém foi ainda.', admin: 'Personal Juninho' },
  { name: 'Condomínio Bloco B — OFICIAL', icon: '🏢', about: 'Não é lugar de bom dia.', admin: 'Síndico Valdir' },
  { name: 'Condomínio Bloco B — sem o síndico', icon: '😈', about: 'Aqui pode tudo, inclusive bom dia.', admin: 'Moça do 302' },
  { name: 'Vaquinha do gelo', icon: '🧊', about: 'Faltam dezessete pessoas pagarem.', admin: 'Tio Sérgio' },
  { name: 'Bom dia, grupo! 🌹', icon: '🌹', about: 'Mensagens de paz às cinco da manhã.', admin: 'Tia Cida' },
  { name: 'Viagem que nunca sai', icon: '🧳', about: 'Desde 2014 escolhendo a data.', admin: 'Prima Jéssica' },
  { name: 'Formandos de 2009 (reencontro)', icon: '🎓', about: 'Quarenta membros, dois confirmados.', admin: 'Representante Karen' },
  { name: 'Quem levou meu chinelo?', icon: '🩴', about: 'Investigação aberta no dia primeiro.', admin: 'Tio Sérgio' },
  { name: 'Uber compartilhado da virada', icon: '🚕', about: 'Vinte e dois passageiros, um porta-malas.', admin: 'Prima Jéssica' },
  { name: 'Os que dormem antes da meia-noite', icon: '😴', about: 'Grupo silenciado por todos.', admin: 'Vô Osvaldo' },
  { name: 'Bolão da Mega da Virada', icon: '🍀', about: 'Se ganhar, ninguém conhece ninguém.', admin: 'Beto' },
  { name: 'Fofoca com responsabilidade', icon: '☕', about: 'Aqui não se fofoca: aqui se informa.', admin: 'Moça do 302' },
  { name: 'Aniversário surpresa da Duda', icon: '🎂', about: 'A Duda foi adicionada sem querer.', admin: 'Primo Wesley' },
  { name: 'Emprestei e não voltou', icon: '🥡', about: 'Memorial dos potes perdidos.', admin: 'Vó Lourdes' },
  { name: 'Ano que vem eu começo', icon: '🤞', about: 'Motivação até o dia dois de janeiro.', admin: 'Personal Juninho' },
  { name: 'Pelada de quinta (falta goleiro)', icon: '🧤', about: 'Sempre falta goleiro.', admin: 'Primo Wesley' },
  { name: 'Família sem a tia Cida', icon: '🤐', about: 'Paz, silêncio e nenhuma corrente.', admin: 'Tia Cida' },
  { name: 'Grupo do grupo', icon: '🌀', about: 'Para combinar em qual grupo falar.', admin: 'Prima Jéssica' },
  { name: 'Ceia: cada um leva um prato', icon: '🍲', about: 'Doze farofas confirmadas, zero talheres.', admin: 'Vó Lourdes' },
]

/** Avisos cinza que passam entre as mensagens (a família do grupo em ação). */
export const SYSTEM_LINES: readonly string[] = [
  'Tia Cida enviou um áudio de 7 minutos',
  'Tio Sérgio silenciou o grupo por 8 horas',
  'Primo Wesley está gravando áudio há 4 minutos',
  'Vô Osvaldo mandou uma foto do próprio dedo',
  'Prima Jéssica mudou a foto do grupo para ela mesma',
  'Tia Cida encaminhou muitas vezes: “bom dia com paz”',
  'Beto saiu do grupo. Beto voltou para o grupo',
  'Dona Neide reagiu com 🙏 a uma cobrança',
  'Vó Lourdes está digitando com um dedo só',
  'Síndico Valdir lembra: silêncio após as 22h',
  'Cláudio pediu para entrar no grupo “Sem o Cláudio”',
  'Personal Juninho lembrou da academia. Ninguém respondeu',
  'Tio Sérgio perguntou quem vai pagar o gelo',
  'Tia Cida curtiu a própria mensagem',
  'Primo Wesley apagou uma mensagem. Todo mundo viu',
  'Vô Osvaldo fez uma chamada de vídeo sem querer',
  'Moça do 302 está só observando',
  'Prima Jéssica: “gente, qual a data mesmo?”',
  'O caramelo pisou no celular e mandou: kjhgfd',
  'Dona Neide perguntou se é pra levar farofa',
]

/** Pergunta que o admin joga na conversa, destacando a mensagem de alguém. */
export const ADMIN_PROMPTS: readonly string[] = [
  'explica essa aqui pra tia, meu bem',
  'isso é mensagem de quem sabe do que está falando?',
  'traduz pra gente, por gentileza',
  'mandou isso e achou que ninguém ia notar?',
  'printei. Agora se explica',
  'defina “isso” em uma frase',
  'essa serve pra qualquer assunto, hein',
  'respira e explica com calma',
  'bonito. Mas e o assunto?',
  'você leu o nome do grupo antes?',
]

/** Exemplos do campo de mensagem no celular (não ajudam nem atrapalham). */
export const PLACEHOLDERS: readonly string[] = ['kkkk lembrei daquele dia…', 'minha mãe odeia isso', 'nunca mais, gente', 'com chuva fica melhor', 'todo mundo tem um primo assim', 'ano que vem eu paro']

/** Mensagens dos bots (testes e prévia). */
export const BOT_MESSAGES: readonly string[] = [
  'kkkkk isso me lembra o réveillon de 2019',
  'minha tia não vive sem',
  'no calor fica pior ainda',
  'prometi que nunca mais',
  'quem nunca, né gente',
  'paguei caro e me arrependi',
  'com limão fica ótimo',
  'isso devia ser proibido depois das 22h',
  'meu vizinho faz isso todo domingo',
  'o caramelo aprova',
  'chorei na hora, não vou mentir',
  'só presta em dezembro',
  'dá trabalho mas vale a pena',
  'eu fingindo que gosto',
]
export const BOT_REPLIES: readonly string[] = [
  'tá estranho isso aí, hein',
  'concordo demais!!',
  'fala isso na frente da vó',
  'kkkk melhor mensagem do grupo',
  'você nunca viu um na vida',
  'exatamente isso, sem tirar nem pôr',
  'depende do tamanho, né',
  'explica melhor que eu não entendi',
  'essa foi pra mim, certeza',
  'só quem viveu sabe',
]

/** Reações rápidas do celular: sobem na TV com o avatar de quem mandou. */
export const REACTIONS = ['😂', '🤨', '🔥', '👀', '💀', '🧢'] as const
