/**
 * O conteúdo do "Retrato da Virada": praia de réveillon, tio do pavê,
 * caramelo, fila do Uber e o resto do Brasil que rende rabisco, com palavras
 * que dá para desenhar no celular em menos de um minuto.
 *
 * Regras do conteúdo:
 * - toda palavra precisa caber num desenho rápido (nada abstrato);
 * - dentro de uma categoria, nenhuma palavra pode ser confundida com outra
 *   no chute do impostor (o teste confere com o `fuzzyMatch`);
 * - `also` são outros jeitos aceitos no chute ("cachorro" para "Caramelo");
 * - o nome da categoria é lido em voz alta (gravado antes): nada de sigla.
 *
 * O id da categoria é a posição na lista; não reordene no meio da festa.
 */
export type Word = { text: string; also?: readonly string[] }
export type Category = { name: string; icon: string; words: readonly Word[] }

export const CATEGORIES: readonly Category[] = [
  {
    name: 'Praia de réveillon',
    icon: '🏖️',
    words: [
      { text: 'Sete ondinhas', also: ['ondinhas', 'pular ondinha'] },
      { text: 'Guarda-sol' },
      { text: 'Chinelo', also: ['chinelo perdido'] },
      { text: 'Isopor', also: ['cooler'] },
      { text: 'Cadeira de praia' },
      { text: 'Castelo de areia' },
      { text: 'Biquíni' },
      { text: 'Milho na espiga', also: ['milho'] },
      { text: 'Queijo coalho', also: ['queijo na brasa'] },
      { text: 'Caranguejo', also: ['siri'] },
      { text: 'Coqueiro' },
      { text: 'Prancha de surfe', also: ['prancha'] },
      { text: 'Tubarão' },
      { text: 'Água de coco', also: ['coco verde'] },
    ],
  },
  {
    name: 'Noite da virada',
    icon: '🎆',
    words: [
      { text: 'Fogos de artifício', also: ['fogos', 'foguete'] },
      { text: 'Taça de champanhe', also: ['espumante', 'taça'] },
      { text: 'Contagem regressiva' },
      { text: 'Relógio' },
      { text: 'Roupa branca' },
      { text: 'Doze uvas', also: ['uva', 'uvas'] },
      { text: 'Calendário', also: ['folhinha'] },
      { text: 'Beijo' },
      { text: 'Chapéu de festa' },
      { text: 'Confete' },
      { text: 'Banheiro químico', also: ['fila do banheiro'] },
      { text: 'Palco do show', also: ['palco'] },
      { text: 'Óculos de 2027', also: ['óculos da virada'] },
      { text: 'Ressaca' },
    ],
  },
  {
    name: 'Festa da família',
    icon: '👵',
    words: [
      { text: 'Tio do pavê', also: ['pavê', 'pacomê'] },
      { text: 'Churrasqueira', also: ['churrasco'] },
      { text: 'Vovó', also: ['avó'] },
      { text: 'Karaokê', also: ['microfone'] },
      { text: 'Mesa de plástico' },
      { text: 'Baralho', also: ['cartas'] },
      { text: 'Sofá cheio', also: ['sofá'] },
      { text: 'Bebê chorando', also: ['bebê'] },
      { text: 'Pote de sorvete', also: ['pote com feijão'] },
      { text: 'Ventilador' },
      { text: 'Filtro de barro' },
      { text: 'Piscina de plástico', also: ['piscina na laje'] },
      { text: 'Balão', also: ['bexiga'] },
      { text: 'Panela de pressão' },
    ],
  },
  {
    name: 'Bichos que viram meme',
    icon: '🐕',
    words: [
      { text: 'Caramelo', also: ['vira-lata', 'cachorro'] },
      { text: 'Capivara' },
      { text: 'Pombo', also: ['pomba'] },
      { text: 'Gato no notebook', also: ['gato'] },
      { text: 'Bicho-preguiça', also: ['preguiça'] },
      { text: 'Tucano' },
      { text: 'Jacaré' },
      { text: 'Barata voadora', also: ['barata'] },
      { text: 'Galinha' },
      { text: 'Tartaruga' },
      { text: 'Onça' },
      { text: 'Sapo' },
      { text: 'Polvo' },
      { text: 'Mosquito', also: ['pernilongo'] },
    ],
  },
  {
    name: 'Vida de internet',
    icon: '📱',
    words: [
      { text: 'Selfie' },
      { text: 'Grupo da família', also: ['grupo do zap'] },
      { text: 'Figurinha' },
      { text: 'Wi-Fi caiu', also: ['sem internet'] },
      { text: 'Bateria acabando', also: ['bateria fraca'] },
      { text: 'Carregador' },
      { text: 'Dancinha' },
      { text: 'Fone de ouvido', also: ['fone'] },
      { text: 'Robô' },
      { text: 'Carrinho de compras' },
      { text: 'Coração', also: ['curtida'] },
      { text: 'Emoji chorando', also: ['emoji'] },
      { text: 'Senha', also: ['cadeado'] },
      { text: 'Câmera' },
    ],
  },
  {
    name: 'Brasil raiz',
    icon: '🇧🇷',
    words: [
      { text: 'Copo americano' },
      { text: 'Fusca' },
      { text: 'Orelhão' },
      { text: 'Chuveiro elétrico', also: ['chuveiro'] },
      { text: 'Vassoura' },
      { text: 'Bola de futebol', also: ['bola'] },
      { text: 'Pipa', also: ['papagaio'] },
      { text: 'Bilhete da Mega', also: ['loteria'] },
      { text: 'Carro do ovo' },
      { text: 'Rede' },
      { text: 'Trio elétrico' },
      { text: 'Cuscuz' },
      { text: 'Violão' },
      { text: 'Fogão a lenha', also: ['fogão'] },
    ],
  },
  {
    name: 'Comida de festa',
    icon: '🍗',
    words: [
      { text: 'Linguiça' },
      { text: 'Coxinha' },
      { text: 'Brigadeiro' },
      { text: 'Pão de alho' },
      { text: 'Espetinho' },
      { text: 'Pizza' },
      { text: 'Uva-passa', also: ['passas'] },
      { text: 'Pudim' },
      { text: 'Melancia' },
      { text: 'Abacaxi' },
      { text: 'Farofa' },
      { text: 'Picolé' },
      { text: 'Bolo confeitado', also: ['bolo'] },
      { text: 'Pastel' },
    ],
  },
  {
    name: 'Viagem de feriado',
    icon: '🚗',
    words: [
      { text: 'Cruzeiro', also: ['navio'] },
      { text: 'Fila do Uber', also: ['uber', 'táxi'] },
      { text: 'Ônibus lotado', also: ['ônibus'] },
      { text: 'Avião' },
      { text: 'Mala' },
      { text: 'Engarrafamento', also: ['trânsito'] },
      { text: 'Pedágio' },
      { text: 'Barraca', also: ['acampamento'] },
      { text: 'Colchão inflável', also: ['colchão'] },
      { text: 'Passaporte' },
      { text: 'Bicicleta' },
      { text: 'Posto de gasolina', also: ['posto'] },
      { text: 'Placa de estrada', also: ['placa'] },
      { text: 'Pneu furado', also: ['pneu'] },
    ],
  },
  {
    name: 'Promessas de 2027',
    icon: '💪',
    words: [
      { text: 'Academia', also: ['halter'] },
      { text: 'Salada', also: ['dieta'] },
      { text: 'Dormir cedo', also: ['cama'] },
      { text: 'Cofrinho', also: ['porquinho'] },
      { text: 'Corrida', also: ['correr'] },
      { text: 'Beber água', also: ['garrafa de água'] },
      { text: 'Ler um livro', also: ['livro'] },
      { text: 'Dentista', also: ['dente'] },
      { text: 'Ioga', also: ['yoga', 'meditar'] },
      { text: 'Cozinhar' },
      { text: 'Cuidar da planta', also: ['planta'] },
      { text: 'Natação', also: ['nadar'] },
      { text: 'Despertador' },
      { text: 'Faxina', also: ['balde e vassoura'] },
    ],
  },
  {
    name: 'Vida de trabalhador',
    icon: '💼',
    words: [
      { text: 'Crachá' },
      { text: 'Cafezinho', also: ['café'] },
      { text: 'Reunião' },
      { text: 'Boleto' },
      { text: 'Chefe bravo', also: ['chefe'] },
      { text: 'Marmita' },
      { text: 'Fila do banco', also: ['fila'] },
      { text: 'Impressora' },
      { text: 'Computador', also: ['notebook'] },
      { text: 'Gravata' },
      { text: 'Elevador' },
      { text: 'Pilha de papel', also: ['papelada'] },
      { text: 'Salário', also: ['dinheiro'] },
      { text: 'Férias' },
    ],
  },
  {
    name: 'Coisas da TV',
    icon: '📺',
    words: [
      { text: 'Televisão', also: ['tv'] },
      { text: 'Controle remoto', also: ['controle'] },
      { text: 'Casamento de novela', also: ['casamento'] },
      { text: 'Cavalo branco', also: ['cavalo'] },
      { text: 'Mágico' },
      { text: 'Palhaço' },
      { text: 'Rainha' },
      { text: 'Troféu' },
      { text: 'Helicóptero' },
      { text: 'Fantasma' },
      { text: 'Astronauta' },
      { text: 'Piano' },
      { text: 'Detetive', also: ['lupa'] },
      { text: 'Paredão' },
    ],
  },
]

/** A categoria pelo id (posição), com uma de reserva para id estranho. */
export function categoryAt(id: number): Category {
  return CATEGORIES[id] ?? CATEGORIES[0]
}

/** Nome da categoria com o ícone ("🎆 Noite da virada"). */
export function categoryLabel(id: number): string {
  const category = categoryAt(id)
  return `${category.icon} ${category.name}`
}

/** Tudo que vale como acerto para esta palavra da categoria (a própria e os apelidos). */
export function answersFor(categoryId: number, word: string): string[] {
  const entry = categoryAt(categoryId).words.find((candidate) => candidate.text === word)
  return [word, ...(entry?.also ?? [])]
}
