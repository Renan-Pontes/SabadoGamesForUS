/**
 * Conteúdo do "Finge que Sabe": as ordens secretas, por tipo de gesto, e a
 * zoeira do interrogatório.
 *
 * A TV lê a ordem em voz alta na revelação (fala gravada): por isso cada uma
 * é uma frase fixa, falável, sem sigla nem símbolo. Regras da casa: nada de
 * corpo, dinheiro que constrange, namoro alheio, política ou religião —
 * ninguém pode sair da brincadeira se sentindo mal.
 */

export type GestureKind = 'mao' | 'apontar' | 'dedos' | 'careta' | 'pose'

export const KINDS: readonly GestureKind[] = ['mao', 'apontar', 'dedos', 'careta', 'pose']

export type KindInfo = {
  icon: string
  /** Nome curto do gesto (público: a TV mostra desde o começo). */
  label: string
  /** O que todo mundo faz no "já". */
  how: string
  /** O que o celular do fingidor diz (mesmo tamanho das ordens de verdade). */
  fake: readonly string[]
  /** Perguntas do interrogatório ("Ana, ..."). */
  grill: readonly string[]
}

export const KIND_INFO: Record<GestureKind, KindInfo> = {
  mao: {
    icon: '✋',
    label: 'Mão',
    how: 'Levante a mão ou deixe abaixada.',
    fake: ['Finja! O gesto é levantar a mão. Ou não levantar. Decida e segure firme.', 'Você não sabe a ordem! Levante a mão, ou não, com muita certeza.', 'Finja! Mão para cima ou mão quieta. Faça cara de quem leu.'],
    grill: ['conta a história por trás dessa mão', 'essa mão demorou meio segundo, hein?', 'jura pela sua farofa que é verdade?', 'quando foi a última vez?', 'tem testemunha disso?', 'por que você olhou para os lados antes?'],
  },
  apontar: {
    icon: '👉',
    label: 'Apontar',
    how: 'Aponte para uma pessoa da sala.',
    fake: ['Finja! O gesto é apontar para alguém. Escolha uma vítima com convicção.', 'Você não sabe a ordem! Aponte para alguém como se fosse óbvio.', 'Finja! Aponte para uma pessoa da sala e não mude de ideia.'],
    grill: ['por que logo essa pessoa?', 'dê um exemplo, com data e local', 'você pensou ou só seguiu a maioria?', 'se não fosse essa pessoa, seria quem?', 'esse dedo tremeu. Explique', 'essa pessoa merece uma defesa. Pode acusar'],
  },
  dedos: {
    icon: '✌️',
    label: 'Dedos',
    how: 'Mostre um número com os dedos, de zero a dez.',
    fake: ['Finja! O gesto é mostrar um número com os dedos. Escolha um e sustente.', 'Você não sabe a ordem! Mostre um número de zero a dez, sem piscar.', 'Finja! Mostre alguns dedos, como quem fez a conta direitinho.'],
    grill: ['mostra a conta, por favor', 'esse número inclui hoje?', 'arredondou para cima ou para baixo?', 'ano passado era quanto?', 'por que não um a mais?', 'explica cada dedo'],
  },
  careta: {
    icon: '🤪',
    label: 'Careta',
    how: 'Faça uma careta e segure.',
    fake: ['Finja! O gesto é uma careta. Comece neutro e copie alguém bem rápido.', 'Você não sabe a ordem! Faça uma careta que sirva para tudo na vida.', 'Finja! Faça uma careta caprichada, como se tivesse ensaiado em casa.'],
    grill: ['o que essa cara queria dizer?', 'faz de novo, agora em câmera lenta', 'isso era a careta ou é o seu normal?', 'descreva a cena que passou na sua cabeça', 'copiou de quem?', 'essa cara combina com a ordem?'],
  },
  pose: {
    icon: '🕺',
    label: 'Pose',
    how: 'Faça uma pose e vire estátua.',
    fake: ['Finja! O gesto é uma pose de corpo inteiro. Entregue-se e vire estátua.', 'Você não sabe a ordem! Faça uma pose exagerada e não se mexa.', 'Finja! Faça uma pose de artista e congele, custe o que custar.'],
    grill: ['explique essa obra de arte', 'o que essa mão estava segurando?', 'que barulho fazia essa cena?', 'refaz a pose sem olhar para ninguém', 'isso aí era o quê, exatamente?', 'quem te inspirou nessa pose?'],
  },
}

export const ORDERS: Record<GestureKind, readonly string[]> = {
  mao: [
    'Levante a mão se você já mandou mensagem para a pessoa errada.',
    'Levante a mão se você já dormiu antes da meia-noite na virada.',
    'Levante a mão se você já fingiu que a internet caiu.',
    'Levante a mão se você já comeu pizza gelada no café da manhã.',
    'Levante a mão se você já perdeu o chinelo na praia.',
    'Levante a mão se você já pagou academia e não foi.',
    'Levante a mão se você já cantou alto no chuveiro esta semana.',
    'Levante a mão se você já riu de uma piada sem entender.',
    'Levante a mão se você já esqueceu o nome de alguém na hora de apresentar.',
    'Levante a mão se você já disse que estava chegando sem ter saído de casa.',
    'Levante a mão se você já viu a mesma série mais de duas vezes.',
    'Levante a mão se você já stalkeou alguém e curtiu sem querer.',
    'Levante a mão se você já conversou com um cachorro caramelo.',
    'Levante a mão se você já saiu do grupo da família.',
    'Levante a mão se você já ficou preso no banheiro.',
    'Levante a mão se você já comeu a sobremesa antes do almoço.',
    'Levante a mão se você já acenou de volta para quem não era com você.',
    'Levante a mão se você já repetiu a mesma promessa de ano novo.',
    'Levante a mão se você já guardou um pote de sorvete para pôr feijão.',
    'Levante a mão se você já dançou sozinho na cozinha.',
    'Levante a mão se você já pulou sete ondinhas e levou um caldo.',
    'Levante a mão se você já pôs o alarme para daqui a cinco minutos.',
    'Levante a mão se você já empurrou uma porta escrito puxe.',
    'Levante a mão se você já ouviu um áudio de sete minutos inteiro.',
  ],
  apontar: [
    'Aponte para quem vai dormir antes da meia-noite.',
    'Aponte para quem chegaria atrasado no próprio aniversário.',
    'Aponte para quem comeria a última coxinha sem perguntar.',
    'Aponte para quem ganharia um reality show.',
    'Aponte para quem ia se perder com o mapa na mão.',
    'Aponte para quem choraria vendo comercial de margarina.',
    'Aponte para quem viraria amigo do motorista do aplicativo.',
    'Aponte para quem adotaria uma capivara.',
    'Aponte para quem manda mais figurinha.',
    'Aponte para quem ia organizar a fila do banheiro da festa.',
    'Aponte para quem vai desistir da academia primeiro.',
    'Aponte para quem sobreviveria só com miojo.',
    'Aponte para quem seria o melhor síndico do prédio.',
    'Aponte para quem ia pedir desconto até no pedágio.',
    'Aponte para quem está escondendo o melhor pedaço do churrasco.',
    'Aponte para quem ia tropeçar no tapete vermelho.',
    'Aponte para quem começaria a coreografia na festa.',
    'Aponte para quem ia responder um áudio com outro áudio maior.',
    'Aponte para quem leva travesseiro até em passeio de um dia.',
    'Aponte para quem contaria o final do filme sem querer.',
    'Aponte para quem ia fazer amizade na fila do mercado.',
    'Aponte para quem compraria um jet ski sem saber nadar.',
    'Aponte para quem vai puxar a contagem regressiva errada.',
    'Aponte para quem viraria meme primeiro.',
  ],
  dedos: [
    'Mostre com os dedos quantos boletos vencem esta semana.',
    'Mostre com os dedos quantos copos de café você toma por dia.',
    'Mostre com os dedos quantas pessoas desta sala cozinham bem.',
    'Mostre com os dedos quantas vezes você apertou soneca hoje.',
    'Mostre com os dedos quantos pastéis você come numa feira.',
    'Mostre com os dedos a nota do seu ano.',
    'Mostre com os dedos quantos controles remotos tem na sua casa.',
    'Mostre com os dedos quantos dias dura a sua dieta.',
    'Mostre com os dedos quantos grupos silenciados você tem.',
    'Mostre com os dedos quantas uvas cabem na sua boca.',
    'Mostre com os dedos a nota da sua dança.',
    'Mostre com os dedos quantas abas você deixa abertas.',
    'Mostre com os dedos quantas horas você dormiu esta noite.',
    'Mostre com os dedos quantas pessoas aqui chegam na hora.',
    'Mostre com os dedos quantas fatias de pizza você aguenta.',
    'Mostre com os dedos quantas promessas de ano novo você já quebrou.',
    'Mostre com os dedos quantos guarda-chuvas você já perdeu.',
    'Mostre com os dedos a nota do seu canto no karaokê.',
    'Mostre com os dedos quantos áudios você deixou sem ouvir.',
    'Mostre com os dedos quantas plantas você já deixou morrer.',
    'Mostre com os dedos quantas ondinhas você pula sem cair.',
    'Mostre com os dedos quantos carregadores você já perdeu.',
    'Mostre com os dedos quantos apelidos você já teve.',
    'Mostre com os dedos quantos picolés você come num dia de praia.',
  ],
  careta: [
    'Faça a cara de quem recebeu o décimo terceiro.',
    'Faça a cara de quem abriu a fatura do cartão.',
    'Faça a cara de quem mordeu uma uva-passa achando que era chocolate.',
    'Faça a cara de quem ouviu a piada do pavê pela décima vez.',
    'Faça a cara de quem viu o chefe na praia.',
    'Faça a cara de quem perdeu o pênalti.',
    'Faça a cara de quem pisou descalço num brinquedo.',
    'Faça a cara de quem está segurando um espirro.',
    'Faça a cara de quem mandou o print para a própria pessoa.',
    'Faça a cara de quem achou dinheiro no bolso da calça.',
    'Faça a cara de quem ganhou meia no amigo secreto.',
    'Faça a cara de quem chupou limão.',
    'Faça a cara de quem viu uma barata voando.',
    'Faça a cara de quem acordou atrasado numa segunda-feira.',
    'Faça a cara de quem está fingindo que entendeu a explicação.',
    'Faça a cara de vilã de novela tramando um plano.',
    'Faça a cara de quem encontrou o banheiro ocupado.',
    'Faça a cara de quem está sentindo cheiro de churrasco.',
    'Faça a cara de quem saiu mal na foto do documento.',
    'Faça a cara de quem viu a bateria em um por cento.',
    'Faça a cara de quem comeu pimenta e diz que está tudo bem.',
    'Faça a cara de quem ouviu precisamos conversar.',
    'Faça a cara de capivara tomando sol.',
    'Faça a cara de quem está vendo os fogos pela primeira vez.',
  ],
  pose: [
    'Faça a pose de quem está pulando sete ondinhas.',
    'Faça a pose de quem está abrindo um espumante.',
    'Faça a pose de quem faz selfie no espelho da academia.',
    'Faça a pose de goleiro defendendo o pênalti.',
    'Faça a pose de quem está virando o churrasco.',
    'Faça a pose de quem foge de um pernilongo.',
    'Faça a pose de surfista em ônibus lotado.',
    'Faça a pose de quem procura sinal de celular.',
    'Faça a pose de cantora no fim do show.',
    'Faça a pose de quem carrega vinte sacolas de uma vez.',
    'Faça a pose de estátua de herói em praça.',
    'Faça a pose de quem encolhe para passar na catraca.',
    'Faça a pose de quem dança piseiro com a vassoura.',
    'Faça a pose de quem está tirando foto da família inteira.',
    'Faça a pose de quem escorregou e fingiu que era dança.',
    'Faça a pose de juiz mostrando o cartão vermelho.',
    'Faça a pose de quem está dormindo em pé.',
    'Faça a pose de quem segura a porta do elevador.',
    'Faça a pose de galinha fugindo do almoço.',
    'Faça a pose de quem acabou de matar a barata.',
    'Faça a pose de quem tenta abrir um pote de azeitona.',
    'Faça a pose de comentarista vendo o lance no telão.',
    'Faça a pose de quem está soltando pipa.',
    'Faça a pose de campeão levantando a taça.',
  ],
}

/** Frases que passam no letreiro enquanto a sala lê a ordem. */
export const READ_TICKER: readonly string[] = [
  'Cara de paisagem. Ninguém comenta, ninguém ri.',
  'Celular grudado no peito, igual carta de baralho.',
  'Leia, decore e faça de conta que é normal.',
  'Se você riu, todo mundo viu.',
  'Tem alguém aí suando frio.',
  'Vizinho de sofá: olhos no próprio celular.',
]

export const HOLD_LINES: readonly string[] = ['Segura! Ninguém muda!', 'Congela! Valendo!', 'Estátua! Olhem em volta!', 'Não disfarça agora!']
