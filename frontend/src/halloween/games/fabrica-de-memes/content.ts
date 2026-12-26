/**
 * O acervo da Fábrica de Memes: uma ficha por imagem.
 *
 * Tudo em domínio público ou CC0; título, autor, fonte e licença de cada uma
 * em public/memes/CREDITOS.md. Para pôr imagem nova: o webp em public/memes, a
 * linha no CREDITOS.md e uma ficha NO FIM da lista (o índice é o que viaja).
 */

/** Lugar de um balão, em fração da foto (0 a 1), e a boca de quem fala. */
export type Balloon = { x: number; y: number; w: number; h: number; tail: [number, number] }

export type MemeLayoutKind =
  | { kind: 'duplo' }
  | { kind: 'cima' }
  | { kind: 'baixo' }
  | { kind: 'faixa' }
  | { kind: 'balao'; balloons: readonly Balloon[] }

export type MemeImage = {
  /** Nome do arquivo, sem extensão. */
  id: string
  w: number
  h: number
  layout: MemeLayoutKind
  alt: string
  /** Um texto por lugar do molde. A barra separa o começo da ideia do fim da piada. */
  ideas: readonly (readonly string[])[]
}

const DUPLO: MemeLayoutKind = { kind: 'duplo' }
const CIMA: MemeLayoutKind = { kind: 'cima' }
const BAIXO: MemeLayoutKind = { kind: 'baixo' }
const FAIXA: MemeLayoutKind = { kind: 'faixa' }

const balloon = (x: number, y: number, w: number, h: number, tx: number, ty: number): Balloon => ({ x, y, w, h, tail: [tx, ty] })
const balao = (...balloons: Balloon[]): MemeLayoutKind => ({ kind: 'balao', balloons })

/** Ficha: arquivo, tamanho, molde, descrição e ideias (texto só = molde de um lugar). */
function card(id: string, w: number, h: number, layout: MemeLayoutKind, alt: string, ...ideas: (string | [string, string])[]): MemeImage {
  return { id, w, h, layout, alt, ideas: ideas.map((idea) => (typeof idea === 'string' ? [idea] : idea)) }
}

export const IMAGES: readonly MemeImage[] = [
  card('moqueur', 883, 900, DUPLO, 'Pintura de um senhor de chapéu apontando para você e rindo de deboche',
    ['Falou que ia embora cedo', 'foi quem fechou o portão'],
    ['Prometeu academia em janeiro', 'de que ano ninguém perguntou'],
    ['Disse "é só um pedacinho"', 'levou a travessa']),
  card('stanczyk', 900, 864, FAIXA, 'Bobo da corte de vermelho, sentado e pensativo enquanto a festa rola lá atrás',
    'Eu na festa | lembrando que o cartão vira dia 2',
    'O animador do grupo | quando chega em casa',
    'Eu às 23h | já querendo minha cama'),
  card('macacos-criticos', 900, 704, BAIXO, 'Um monte de macacos amontoados encarando com cara de julgamento',
    'A família inteira | olhando você estacionar',
    'O grupo do condomínio | analisando a foto da vaga',
    'Meus parentes quando eu | digo que trabalho com internet'),
  card('cachorros-poquer', 900, 625, balao(balloon(0.02, 0.02, 0.38, 0.26, 0.26, 0.38), balloon(0.62, 0.02, 0.37, 0.26, 0.88, 0.4)), 'Cachorros em volta de uma mesa jogando cartas',
    ['Quem trouxe a carta de Uno?', 'Tá valendo, eu li a regra'],
    ['Truco!', 'Senta, Rex, isso é buraco'],
    ['A dona acha que a gente dorme', 'Disfarça, ela tá filmando']),
  card('desesperado', 900, 737, BAIXO, 'Homem de olhos arregalados puxando os próprios cabelos',
    'Eu quando percebo | que respondi no grupo errado',
    'Minha cara quando | a fatura chega antes do salário',
    'Faltam 5 minutos pra meia-noite | e a roupa branca tá na máquina'),
  card('liotard', 837, 900, CIMA, 'Senhor sorridente aponta para o lado e olha para você',
    'O tio do pavê | mostrando onde está a piada',
    'Olha lá quem disse que | ia ajudar com a louça',
    'O banheiro é ali | mas a fila começa no portão'),
  card('napoleao', 733, 900, BAIXO, 'Napoleão largado na cadeira, exausto e contrariado',
    'Eu depois de | carregar todas as sacolas numa viagem só',
    'O pai de família | depois de montar a churrasqueira',
    'Cheguei na festa às 20h | como combinado. São 22h30'),
  card('cocanha', 900, 509, FAIXA, 'Três homens deitados no chão depois de comer demais',
    'Os primos | dez minutos depois da ceia',
    'Dia primeiro, 15h: | reunião de diretoria',
    'A gente: vamos caminhar depois do almoço. | Depois do almoço:'),
  card('volga', 900, 833, BAIXO, 'Trabalhadores exaustos puxando uma corda na beira do rio',
    'Primeira semana de janeiro | na firma',
    'Nós cinco levando o cooler | que "tava levinho"',
    'A equipe depois que | cortaram o café'),
  card('garconete', 900, 764, BAIXO, 'Atendente de bar com olhar perdido atrás do balcão',
    'Cliente: tem sem glúten, sem açúcar e grátis? | Eu:',
    'Minha alma quando | falam "vai ser rapidinho" às 17h59',
    'Dia 31, faltando uma hora | e ainda pedem coxinha'),
  card('sofa-verde', 720, 600, balao(balloon(0.02, 0.03, 0.42, 0.26, 0.76, 0.22)), 'Mulher de vestido escuro jogada num sofá verde',
    'Acorda a gente | quando for sexta',
    'Só vou descansar o olho | por seis horas',
    'Fala pro pessoal que | eu já tô saindo de casa'),
  card('brinde', 900, 348, FAIXA, 'Grupo de amigos erguendo as taças num brinde animado',
    'Um brinde ao Pix | que ninguém fez até agora',
    'A gente comemorando que | esse ano o plano é o mesmo do ano passado',
    'Todo mundo feliz | até falarem em dividir a conta'),
  card('careta', 821, 900, BAIXO, 'Rapaz de chapéu puxando a boca com os dedos numa careta',
    'Eu tentando fazer | a selfie ficar natural',
    'Minha foto no crachá | que vale por cinco anos',
    'O primo quando | a tia diz "agora uma foto séria"'),
  card('repouso', 900, 752, BAIXO, 'Mulher afundada no sofá, enrolada num xale, sem forças',
    'Eu depois de | dobrar uma peça de roupa',
    'Ligaram o ventilador? | Então daqui não saio',
    'Trabalhei muito hoje: | respondi dois e-mails'),
  card('grito', 751, 900, DUPLO, 'O Grito: figura de mãos no rosto, apavorada, sob um céu laranja',
    ['Alguém falou', '"vamos fazer amigo secreto de novo"'],
    ['Abri o aplicativo do banco', 'sem estar preparado'],
    ['O áudio tem', 'nove minutos']),
  card('vertumno', 860, 900, BAIXO, 'Retrato de um homem todo feito de frutas e legumes',
    'Comecei a dieta | faz quarenta minutos',
    'A tia explicando | o que tem na salada de maionese',
    'Fui na feira | e levei tudo da xepa'),
  card('mae-sentada', 900, 798, balao(balloon(0.27, 0.24, 0.42, 0.2, 0.73, 0.2)), 'Senhora séria sentada de perfil, com as mãos no colo',
    'Não tô brava. | Só tô quieta.',
    'Pode ir na festa. | Você que sabe.',
    'Avisei que ia chover | e ninguém levou casaco'),
  card('fofoqueira', 666, 652, FAIXA, 'Mulher na escada escutando escondida, com o dedo nos lábios',
    'Eu não sou fofoqueira, | eu sou bem informada',
    'Xiu! | A vizinha tá contando a parte boa',
    'Eu descendo a escada devagar | porque falaram meu nome'),
  card('empregada', 640, 890, balao(balloon(0.42, 0.02, 0.56, 0.24, 0.34, 0.12)), 'Mulher sorri e mostra a colega dormindo no meio da louça suja',
    'Ela disse que ia | deixar de molho',
    'Gente, foi ela que | se ofereceu pra lavar',
    'Aqui a nossa estagiária | no primeiro dia'),
  card('onda', 900, 621, DUPLO, 'A Grande Onda de Kanagawa quase engolindo os barcos',
    ['Eu: esse ano vai ser tranquilo', 'O ano:'],
    ['Fui pular só', 'as sete ondinhas'],
    ['As contas de janeiro', 'chegando todas juntas']),
  card('velho-azul', 711, 900, BAIXO, 'Homem de azul numa cadeira, com o rosto entre as mãos',
    'Lembrei às 3 da manhã | do que falei na festa da firma',
    'Quando o síndico diz | "só mais um assunto rápido"',
    'O jogo foi pros pênaltis | e meu time é meu time'),
  card('rei', 900, 848, BAIXO, 'Rei de roupa bordada e chapéu de pluma encarando de frente',
    'Eu com a roupa | que ficou guardada pra ocasião especial',
    'O primo que ganhou | uma rodada e já se acha',
    'O dono do churrasco quando | mexem na grelha dele'),
  card('cacadores', 900, 491, FAIXA, 'Um homem conta uma história exagerada e o outro coça a cabeça, desconfiado',
    'O tio contando que | quase jogou no profissional',
    'O peixe era desse tamanho | e fugiu com o meu celular',
    'E foi assim que eu | montei o guarda-roupa sem ler o manual'),
  card('raiva', 733, 900, FAIXA, 'Três homens de cara fechada, bravos, colados um no outro',
    'Nós três procurando | quem comeu o último pão de alho',
    'O grupo do futebol quando | falta gente em cima da hora',
    'A gente fingindo que | não perdeu pro time das crianças'),
  card('capivara', 900, 600, BAIXO, 'Capivara deitada na grama, tranquila',
    'Zero planos | e todos deram certo',
    'Eu de férias quando | falam a palavra "planilha"',
    'Meta pro ano novo: | ser ela'),
  card('coruja', 833, 817, BAIXO, 'Corujinha de olhos muito arregalados',
    'Tomei um cafezinho às 22h, | por quê?',
    'Eu quando a conversa é | "nem te conto"',
    'A pessoa que disse | "hoje eu durmo cedo"'),
  card('lhama', 900, 599, FAIXA, 'Lhama de olhar atravessado e dentes para fora',
    'Bom dia só se for | pra você',
    'Minha foto 3x4 | tirada sem avisar',
    'Falaram "sorria" | e eu tentei'),
  card('gato-berra', 900, 600, CIMA, 'Gato de boca escancarada, parecendo berrar',
    'TÔ CHEGANDO! | (ainda tô no banho)',
    'A tia chamando todo mundo | pra foto',
    'O karaokê liberou | o refrão'),
  card('gato-cansado', 900, 450, CIMA, 'Gato deitado de lado num banco, bocejando',
    'Dia 1º de janeiro | em uma imagem',
    'Acordei. | Já chega por hoje',
    'Reunião às 14h, | depois da feijoada'),
  card('lulu', 486, 413, BAIXO, 'Cachorrinho peludo com um sorriso torto cheio de dentes',
    'Eu quando cruzo com | alguém da firma no mercado',
    'Sorrindo por fora, | parcelado em doze por dentro',
    'Quem comeu a sobremesa? | Boa pergunta'),
  card('cao-oculos', 900, 750, BAIXO, 'Cachorro de óculos espelhados e fone, com a língua de fora',
    'O tio que comprou | o patinete elétrico',
    'Uber? | É comigo mesmo, pode entrar',
    'Saindo da firma | na sexta às 18h em ponto'),
  card('marmotas', 900, 586, balao(balloon(0.01, 0.02, 0.35, 0.26, 0.15, 0.4), balloon(0.55, 0.01, 0.44, 0.2, 0.45, 0.17)), 'Duas marmotas saindo da toca e olhando para o lado',
    ['É visita?', 'Apaga a luz e fica quieta'],
    ['O vizinho comprou outro carro', 'Com que dinheiro, me diz'],
    ['Já é meia-noite?', 'São nove e quinze']),
  card('camelo', 900, 600, FAIXA, 'Focinho de camelo bem de perto, com um meio sorriso',
    'Quando a pessoa aproxima demais | na chamada de vídeo',
    'Minha avó | abrindo a câmera do celular',
    'Eu vendo a fatura | e fingindo costume'),
  card('guaxinim', 900, 704, BAIXO, 'Guaxinim pendurado numa árvore, com cara de flagrado',
    'Eu às 2 da manhã | indo buscar a sobra da ceia',
    'Não é o que parece, | eu moro aqui',
    'Vim pela festa, | fiquei pela farofa'),
  card('astronauta', 900, 900, DUPLO, 'Astronauta flutuando sozinho no espaço, com a Terra embaixo',
    ['Falei que precisava', 'de um tempo longe do grupo da família'],
    ['Aqui pelo menos', 'ninguém pede pra dividir o Uber'],
    ['Meu foco', 'depois do almoço']),
  card('chimpanze', 900, 716, balao(balloon(0.03, 0.02, 0.56, 0.2, 0.68, 0.3)), 'Chimpanzé sentado à mesa, digitando numa máquina de escrever',
    'Conforme meu último e-mail, | que ninguém leu',
    'Segue em anexo | o anexo que esqueci',
    'Prezados, | cadê minhas férias?'),
  card('cachorro-grita', 900, 809, balao(balloon(0.46, 0.04, 0.52, 0.34, 0.37, 0.34)), 'Escultura de cachorro de pescoço comprido berrando para o alto',
    'Tem moto na rua! | EU PRECISO AVISAR TODO MUNDO!',
    'Ô DE CASA! | Trouxe a maionese!',
    'Quem mexeu | no ar-condicionado?'),
  card('plateia-ri', 900, 530, FAIXA, 'Plateia antiga gargalhando, cada um com uma cara',
    'A família quando eu falo que | esse ano eu junto dinheiro',
    'Todo mundo rindo | menos o dono da história',
    'O grupo depois que | eu caí da rede'),
  card('brinde-43', 755, 900, FAIXA, 'Homens de fraque brindando exaltados enquanto um já caiu debaixo da mesa',
    'Só mais um brinde | e a gente vai embora, eu juro',
    'O discurso do chefe | na confraternização, parte sete',
    'Dez, nove, oito… | gente, são dez e meia ainda'),
  card('urso-ri', 900, 884, BAIXO, 'Ursinho dourado sentado, dando uma gargalhada',
    'Eu rindo da piada | que eu mesmo mandei',
    'Caiu o décimo terceiro! | Já acabou, mas caiu',
    'Quando o chefe conta piada | e o contrato vence em janeiro'),
  card('dancarina', 762, 900, balao(balloon(0.02, 0.03, 0.42, 0.26, 0.5, 0.3)), 'Escultura de dançarina sorridente com o braço levantado',
    'Tocou pisadinha, | segura minha bolsa',
    'Eu não danço. | Eu não danço. Ai, essa é boa',
    'Licença que | essa é a minha música'),
  card('urso-encolhido', 710, 900, BAIXO, 'Ursinho de pedra encolhido, abraçado nos próprios joelhos',
    'Eu esperando | alguém me chamar pra dançar',
    'Ligaram o ar | no dezesseis',
    'Falei que não queria sobremesa | e acreditaram'),
  card('casal-ressaca', 900, 483, FAIXA, 'Casal largado nas cadeiras no dia seguinte da festa, com a casa bagunçada',
    'Quem deu a ideia de | fazer a Virada aqui em casa?',
    'Dia primeiro, meio-dia: | ainda tem visita',
    'A casa ficou limpinha | por onze minutos'),
  card('tigre', 669, 900, balao(balloon(0.5, 0.02, 0.48, 0.22, 0.4, 0.3)), 'Tigre de olhos arregalados cercado de filhotes que não param quietos',
    'Eu falei | CINCO MINUTINHOS de paz',
    'Quem deu refrigerante | pra eles às onze da noite?',
    'Tá tudo sob controle. | Não tá.'),
  card('gato-bola', 900, 801, BAIXO, 'Desenho de um gato tão peludo que virou uma bola',
    'Eu enrolado na coberta | decidindo se levanto',
    'Guardei a energia | pra depois da meia-noite',
    'Modo avião | ativado'),
  card('queixo', 859, 900, FAIXA, 'Busto de um homem de cabeça baixa e testa franzida, emburrado',
    'Eu lendo "ok." | com ponto final',
    'Perdi no par ou ímpar | e fui lavar a louça',
    'Não tô com sono, | tô pensando de olho fechado'),
  card('risada', 900, 854, BAIXO, 'Escultura de rosto sorridente com a mão perto da boca, como quem cochicha',
    'Menina, | você não sabe da maior',
    'Eu contando a fofoca | que prometi guardar',
    'Falei baixinho | pro restaurante inteiro ouvir'),
  card('hipopotamo', 803, 900, CIMA, 'Hipopótamo azul de cerâmica, parado, muito sério',
    'Entrei na piscina | e não saio mais',
    'Vim só acompanhar | e comi três pratos',
    'Eu parado na cozinha | tentando lembrar o que vim buscar'),
  card('plateia-seria', 900, 755, FAIXA, 'Fileiras de homens de terno assistindo a algo com cara de espanto e tédio',
    'Todo mundo assistindo | o primo tocar violão',
    'Reunião que podia ser | um e-mail',
    'A sala quando alguém fala | "eu explico a regra do jogo"'),
  card('teatro-sono', 900, 692, FAIXA, 'Homem tenta passar pela fileira apertada do teatro, por cima dos outros',
    'Licença, licença, | meu lugar é o do meio',
    'Eu saindo da mesa pra ir ao banheiro | pela quarta vez',
    'Ônibus das seis: | sempre cabe mais um'),
  card('buldogue-branco', 900, 794, CIMA, 'Cachorro de porcelana todo torto, mostrando os dentes',
    'Dormi no sofá da visita | e acordei assim',
    'Eu alongando | depois dos trinta',
    'Primeiro dia de academia, | segundo dia de vida'),
  card('pescaria', 900, 552, DUPLO, 'Quatro homens entediados pescando num barquinho, um deles bocejando',
    ['Bora pescar, vai ser animado', 'cinco horas depois:'],
    ['Equipe de quatro pessoas', 'um trabalhando'],
    ['Passeio em família', 'sem sinal de celular']),
  card('berro', 778, 900, DUPLO, 'Desenho de um rosto barbudo gritando com a boca escancarada',
    ['Alguém grita', '"é meia-noite!" com o relógio errado'],
    ['Pisei descalço', 'na pecinha de montar'],
    ['Eu cantando no carro', 'sinal fechado, vidro aberto']),
  card('sapo', 900, 720, BAIXO, 'Sapo de pedra de boca virada para baixo, desanimado',
    'Falaram que tinha open bar. | Era de suco',
    'Segunda-feira | de novo, né',
    'Eu quando abro o pote de sorvete | e é feijão'),
  card('galo-peru', 900, 644, balao(balloon(0.61, 0.02, 0.38, 0.24, 0.45, 0.24), balloon(0.01, 0.3, 0.3, 0.24, 0.35, 0.37)), 'Galo e peru se estranhando no meio do quintal',
    ['Você que mandou "kkk" seco!', 'Era risada!'],
    ['Essa vaga é minha!', 'Tem seu nome?'],
    ['Uva passa no arroz SIM!', 'Nem por cima de mim!']),
  card('fofoca', 763, 900, balao(balloon(0.01, 0.01, 0.47, 0.17, 0.37, 0.25), balloon(0.52, 0.01, 0.47, 0.17, 0.72, 0.25)), 'Duas senhoras cochichando no meio da rua',
    ['Eu não sou de falar, mas…', 'Fala, eu trouxe cadeira'],
    ['Viu quem voltou?', 'Vi, com mala e tudo'],
    ['Te mandei no zap', 'Conta ao vivo que é melhor']),
  card('buldogue-azul', 657, 900, BAIXO, 'Buldogue de cara fechada, plantado no meio da calçada azul',
    'Segurança da festa: | seu nome não tá na lista',
    'Eu na porta da cozinha | cuidando da sobremesa',
    'O porteiro quando | o motoboy interfona errado'),
  card('baralho', 900, 627, BAIXO, 'Mesa de jogo em que todo mundo troca olhares desconfiados',
    'Ninguém confia em ninguém | depois do primeiro mais quatro',
    'A mesa toda quando | alguém pergunta quem vai pagar a pizza',
    'Eu olhando pro meu par: | é agora, bate'),
  card('gatarada', 900, 624, FAIXA, 'Dezenas de gatos espalhados por uma sala chique',
    'Passei só pra ver | um gatinho na feira de adoção',
    'O grupo da família: | cada um olhando pra um lado',
    'Alguém abriu | um sachê'),
  card('cao-chapeu', 900, 691, BAIXO, 'Buldogue de chapéu florido e laço, muito sério, em foto antiga',
    'A tia que chega e diz: | "que calor, né, gente?"',
    'Me arrumei toda | e a festa é na laje',
    'Quero falar com | o gerente deste churrasco'),
  card('galinha', 900, 675, BAIXO, 'Galinha branca de crista vermelha encarando de lado',
    'Falaram em canja | e eu parei pra ouvir',
    'Como assim | eu sou o prato principal?',
    'Eu quando dizem meu nome | na outra mesa'),
]

/** Começos que servem para qualquer imagem, quando as ideias dela acabam. */
export const OPENERS: readonly string[] = [
  'Eu quando ',
  'Minha cara quando ',
  'A tia do zap: ',
  'O tio do churrasco quando ',
  'Eu fingindo que ',
  'Ninguém: … Eu: ',
  'Segunda-feira, 8h: ',
  'O grupo da família quando ',
  'Eu às 23h59: ',
  'Quando o chefe fala ',
  'Meta pro ano novo: ',
  'O estagiário depois de ',
  'Quando acaba o gelo e ',
  'Aquele primo que ',
  'Eu explicando pra minha mãe que ',
  'Quando o Pix cai e ',
  'Expectativa x realidade: ',
  'O síndico descobrindo que ',
  'Só vim pela comida e ',
  'Foto tirada segundos antes de ',
]

export const imageUrl = (image: Pick<MemeImage, 'id'>) => `/memes/${image.id}.webp`

/** O nome de cada lugar de texto do molde, na ordem. */
export function slotsOf(image: Pick<MemeImage, 'layout'>): string[] {
  const { layout } = image
  if (layout.kind === 'duplo') return ['Em cima', 'Embaixo']
  if (layout.kind !== 'balao') return ['Legenda']
  return layout.balloons.length === 1 ? ['Balão'] : layout.balloons.map((_, index) => `Balão ${index + 1}`)
}

/** A ideia pronta, um texto por lugar. */
export const wholeIdea = (idea: readonly string[]): string[] => idea.map((line) => line.replace(/\s*\|\s*/, ' '))

/** Só o começo, para a pessoa terminar: antes da barra, ou o primeiro lugar inteiro. */
export function ideaStart(idea: readonly string[]): string {
  return idea.length > 1 ? idea[0] : `${idea[0].split('|')[0].trim()} `
}
