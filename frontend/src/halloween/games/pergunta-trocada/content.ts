/**
 * Conteúdo da "Pergunta Trocada": pares de perguntas parecidas.
 *
 * Em cada rodada a mesa recebe uma pergunta do par e o impostor recebe a
 * outra (qual é qual é sorteado na hora, então cada par vale por dois). As
 * duas pedem o MESMO tipo de resposta — um número, um nome ou poucas
 * palavras — e as respostas de uma cabem na outra, para o impostor passar
 * despercebido até a pergunta de verdade aparecer na TV.
 *
 * As duas são lidas em voz alta (gravadas antes): por isso nada de sigla,
 * algarismo ou parênteses. "Big Brother", nunca a sigla.
 */

/** Tipo de resposta: muda a dica e o teclado do celular. */
export type AnswerKind = 'numero' | 'nome' | 'curta'

export type QuestionPair = {
  kind: AnswerKind
  /** As duas perguntas do par (a mesa recebe uma, o impostor a outra). */
  a: string
  b: string
}

const n = (a: string, b: string): QuestionPair => ({ kind: 'numero', a, b })
const p = (a: string, b: string): QuestionPair => ({ kind: 'nome', a, b })
const w = (a: string, b: string): QuestionPair => ({ kind: 'curta', a, b })

export const PAIRS: readonly QuestionPair[] = [
  // --- Números ------------------------------------------------------------
  n('Quantas ondinhas você pula na virada?', 'Quantas vezes você aperta a soneca de manhã?'),
  n('Quantas uvas você come à meia-noite?', 'Quantas fatias de pizza você come de uma vez?'),
  n('Quantas promessas de ano novo você faz?', 'Quantas promessas de ano novo você cumpre?'),
  n('Quantos dias dura a sua dieta de janeiro?', 'Quantos dias você leva para responder uma mensagem?'),
  n('Quantos grupos do zap você deixa no silencioso?', 'Quantas senhas diferentes você usa?'),
  n('Quantos áudios gigantes você recebeu este mês?', 'Quantas vezes você pediu delivery este mês?'),
  n('Quantos reais você pagaria num Uber na noite da virada?', 'Quantos reais você pagaria para ver o seu cantor favorito?'),
  n('Quantas pessoas cabem num apê na Praia Grande?', 'Quantas pessoas tem o churrasco ideal?'),
  n('Até que horas você aguenta na festa da virada?', 'Que horas você vai dormir num sábado comum?'),
  n('Quantas vezes o tio conta a piada do pavê por festa?', 'Quantas vezes por dia você abre a geladeira sem fome?'),
  n('De zero a dez, quanto você dança bem?', 'De zero a dez, quanto você cozinha bem?'),
  n('De zero a dez, quanto você gosta de uva-passa no arroz?', 'De zero a dez, quanto você gosta de acordar cedo?'),
  n('Quantas fotos iguais dos fogos você tira?', 'Quantas mensagens não lidas você tem agora?'),
  n('Quantos minutos dura a fila do banheiro químico?', 'Quantos minutos dura o seu banho?'),
  n('Quantas vezes você foi à academia que você paga?', 'A quantos casamentos você já foi?'),
  n('Em que dia de janeiro o seu dinheiro acaba?', 'Em que dia do mês você nasceu?'),
  n('Quantos reais você gasta na Mega da Virada?', 'Quantos reais tem na sua carteira agora?'),
  n('Quantos mergulhos você dá num dia de praia?', 'Quantos cafés você toma num dia de trabalho?'),
  n('Quantas cadeiras de praia tem na sua casa?', 'Quantos pares de chinelo você tem?'),
  n('Quantas figurinhas do zap você manda por dia?', 'Quantas vezes por dia você olha o celular?'),
  n('Quanto custa um milho na praia no réveillon?', 'Quanto custa um corte de cabelo bom?'),
  n('Quantas pessoas você abraça na virada?', 'Quantas pessoas usam a senha do seu streaming?'),
  n('Com quantos anos você virou a noite pela primeira vez?', 'Com quantos anos você ganhou o primeiro celular?'),
  n('Quantos boletos chegam para você em janeiro?', 'Quantas séries você largou pela metade este ano?'),
  n('Quantos vídeos você vê antes de dormir?', 'Quantos minutos você demora para pegar no sono?'),
  n('Quantos quilos de linguiça vão no churrasco da família?', 'Quantos quilos pesa a sua mala de viagem?'),
  n('Quantas vezes você chorou em 2026?', 'Quantas vezes você viajou em 2026?'),
  n('De zero a dez, que nota você dá para 2026?', 'De zero a dez, que nota você dá para a sua memória?'),
  n('Quantas abas estão abertas no seu celular agora?', 'Quantos contatos você tem que nem lembra quem é?'),
  n('Quantos pastéis você come na feira?', 'Quantos pães de queijo você come de uma vez?'),
  n('Quantas horas você passou no celular ontem?', 'Quantas horas você dormiu ontem?'),
  n('Quantos primos você tem?', 'Quantos amigos você chamaria para ajudar numa mudança?'),
  n('Quantas vezes você mandou mensagem para a pessoa errada?', 'Quantas vezes você já perdeu o celular?'),
  n('Quantos reais você pagaria para pular a segunda-feira?', 'Quantos reais você pagaria para conhecer o seu ídolo?'),
  n('Quantos minutos de atraso são aceitáveis numa festa?', 'Quantos minutos você aguenta falando com telemarketing?'),
  n('Quantos caramelos tem na sua rua?', 'Quantas plantas tem na sua casa?'),

  // --- Nomes --------------------------------------------------------------
  p('Quem aqui choraria no show da virada?', 'Quem aqui chora em final de novela?'),
  p('Quem aqui não larga o microfone do karaokê?', 'Quem aqui puxa o trenzinho na festa?'),
  p('Quem aqui dorme antes da meia-noite?', 'Quem aqui chegaria atrasado no próprio casamento?'),
  p('Quem aqui conta a piada do pavê?', 'Quem aqui ri da própria piada?'),
  p('Quem aqui ganharia o Big Brother?', 'Quem aqui sobreviveria numa ilha deserta?'),
  p('Quem aqui sairia no primeiro paredão?', 'Quem aqui sumiria primeiro num filme de terror?'),
  p('Quem aqui manda áudio que parece podcast?', 'Quem aqui dá mil voltas para contar uma história?'),
  p('Quem aqui visualiza e não responde?', 'Quem aqui vai embora da festa sem avisar?'),
  p('Quem aqui levaria um caramelo da rua para casa?', 'Quem aqui pararia o carro para ver uma capivara?'),
  p('Quem aqui vai pagar academia e não vai?', 'Quem aqui desiste da dieta no primeiro dia?'),
  p('Quem aqui pega a última fatia sem perguntar?', 'Quem aqui belisca a comida antes da hora?'),
  p('Quem aqui vai virar meme em 2027?', 'Quem aqui ficaria famoso primeiro?'),
  p('Que famoso você chamaria para o churrasco na laje?', 'Que famoso você queria ter como vizinho?'),
  p('Que famoso você levaria para pular sete ondinhas?', 'Que famoso você levaria para uma ilha deserta?'),
  p('Que cantor não pode faltar no show da virada?', 'Que cantor você mais canta no chuveiro?'),
  p('Que cantor faria você dormir na fila do show?', 'Que cantor você chamaria para tocar no seu casamento?'),
  p('Que jogador você chamaria para a pelada de domingo?', 'Que jogador você chamaria para ser seu padrinho?'),
  p('Que apresentador devia narrar a sua vida?', 'Que apresentador daria um bom síndico?'),
  p('Que personagem de novela animaria a sua festa?', 'Que personagem de novela seria um bom chefe?'),
  p('Que personagem de desenho é você de manhã cedo?', 'Que personagem de desenho seria seu melhor amigo?'),
  p('Quem da família mais manda bom dia no grupo?', 'Quem da família mais posta foto?'),
  p('Quem da família sempre queima o churrasco?', 'Quem da família dirige pior?'),
  p('Quem da família pergunta dos namoradinhos?', 'Quem da família dá os melhores conselhos?'),
  p('Quem da família começa a briga no grupo?', 'Quem da família odeia perder no baralho?'),
  p('Quem aqui gastaria a Mega da Virada em uma semana?', 'Quem aqui compra bobagem na internet de madrugada?'),
  p('Quem aqui faz amizade na fila do banheiro?', 'Quem aqui conversa a viagem toda com o motorista?'),
  p('Quem aqui perde o chinelo na areia?', 'Quem aqui perderia o avião?'),
  p('Quem aqui seria o pior motorista de aplicativo?', 'Quem aqui seria o pior garçom?'),
  p('Quem aqui faria dancinha no meio da rua?', 'Quem aqui faria um discurso na hora do brinde?'),
  p('Quem aqui pede para chamar o gerente?', 'Quem aqui discute com o juiz da pelada?'),
  p('Quem aqui assume a churrasqueira sem ninguém pedir?', 'Quem aqui você chamaria para montar um guarda-roupa?'),
  p('Quem aqui acredita em corrente do zap?', 'Quem aqui lê o horóscopo todo dia?'),
  p('Quem aqui se perde do grupo em Copacabana?', 'Quem aqui se perde até usando mapa?'),
  p('Quem aqui promete parar de reclamar em 2027?', 'Quem aqui reclama de tudo no restaurante?'),

  // --- Poucas palavras ----------------------------------------------------
  w('Que cor de roupa você usa na virada?', 'Que cor teria o carro dos seus sonhos?'),
  w('O que não pode faltar na mesa da virada?', 'O que não pode faltar num churrasco?'),
  w('O que você faz enquanto espera a meia-noite?', 'O que você faz quando a internet cai?'),
  w('Que promessa você repete todo ano?', 'O que você sempre diz que vai começar na segunda?'),
  w('O que você compraria com a Mega da Virada?', 'O que você pediria para um gênio da lâmpada?'),
  w('Onde seria o réveillon dos seus sonhos?', 'Onde você moraria se pudesse escolher?'),
  w('Que música toca em toda festa de fim de ano?', 'Que música você escolhe no karaokê?'),
  w('O que você grita na contagem regressiva?', 'O que você grita quando seu time faz gol?'),
  w('Qual é a primeira coisa que você faz no ano novo?', 'Qual é a primeira coisa que você faz quando acorda?'),
  w('Que comida sempre sobra na festa?', 'Que comida você nunca come?'),
  w('Qual é a sua desculpa para fugir da festa da família?', 'Qual é a sua desculpa para faltar no trabalho?'),
  w('Que palavra resume o seu 2026?', 'Que palavra resume a sua segunda-feira?'),
  w('Que emoji resume o seu ano?', 'Que emoji você mais usa?'),
  w('Que nome você daria para um caramelo?', 'Que nome você daria para uma capivara?'),
  w('O que você faria com o décimo terceiro?', 'O que você faria se achasse cem reais na rua?'),
  w('O que você leva para a praia e nunca usa?', 'O que mora no fundo da sua mochila?'),
  w('Qual é a pior coisa para perder na areia?', 'Qual é a pior coisa para esquecer em casa?'),
  w('O que você diz quando o presente é ruim?', 'O que você diz quando encontra o ex na rua?'),
  w('Qual é o pior lugar para passar a virada?', 'Qual é o pior lugar para ficar sem bateria?'),
  w('Que mensagem você manda à meia-noite?', 'Que mensagem você manda no aniversário dos outros?'),
  w('Que comida você compra na praia mesmo cara?', 'Que comida você pede quando está triste?'),
  w('Qual é o melhor sabor de pastel?', 'Qual é o melhor sabor de pizza?'),
  w('O que você faria o dia todo no Big Brother?', 'O que você faz num domingo sem nada para fazer?'),
  w('O que estraga uma festa?', 'O que estraga uma viagem?'),
  w('O que estraga um churrasco?', 'O que estraga um primeiro encontro?'),
  w('Que aplicativo você apagaria em 2027?', 'Que aplicativo você abre primeiro de manhã?'),
  w('Que frase teria na sua figurinha do zap?', 'Que frase teria na sua camiseta?'),
  w('Qual é a pior fila que existe?', 'Qual é o pior lugar para encontrar o chefe?'),
  w('O que você levaria escondido para o Big Brother?', 'O que você levaria para uma ilha deserta?'),
  w('O que você faz no primeiro dia de trabalho do ano?', 'O que você faz quando o chefe sai da sala?'),
  w('Que superpoder ajudaria em Copacabana lotada?', 'Que superpoder ajudaria no seu trabalho?'),
  w('Que bicho seria o mascote da sua família?', 'Que bicho você seria?'),
  w('Que notícia você quer ler em 2027?', 'Que notícia faria você pular de alegria?'),
  w('O que a capivara pensa o dia inteiro?', 'O que você pensa antes de dormir?'),
  w('Qual é a melhor coisa de graça que existe?', 'Qual é a melhor parte das férias?'),
  w('O que você vai aprender em 2027?', 'O que você faria se o dia tivesse trinta horas?'),
  w('Qual é a pior música para acordar?', 'Que música não sai da sua cabeça?'),
  w('O que você faz quando chove na praia?', 'O que você faz quando falta luz?'),
  w('O que você repara primeiro na casa dos outros?', 'O que você repara primeiro no perfil de alguém?'),
  w('O que você faz na ressaca de primeiro de janeiro?', 'O que você faz quando fica gripado?'),
]

/** Dica do tipo de resposta (celular e TV). */
export const KIND_HINT: Record<AnswerKind, { icon: string; label: string; placeholder: string }> = {
  numero: { icon: '🔢', label: 'Responda com um número', placeholder: 'Ex.: 7' },
  nome: { icon: '🙋', label: 'Responda com um nome', placeholder: 'Ex.: Tia Cleide' },
  curta: { icon: '✍️', label: 'Responda em poucas palavras', placeholder: 'Ex.: farofa' },
}

/** Respostas dos bots dos testes (plausíveis para os dois lados do par). */
export const BOT_ANSWERS: Record<AnswerKind, readonly string[]> = {
  numero: ['0', '1', '2', '3', '4', '5', '7', '8', '10', '12', '15', '20', '30', '50', 'uns 6', 'mais de 100'],
  nome: ['Tia Cleide', 'Vô Zé', 'o caramelo', 'eu mesmo', 'Roberto Carlos', 'Xuxa', 'Faustão', 'minha mãe', 'o primo Juninho'],
  curta: ['farofa', 'uva-passa', 'dormir', 'pavê', 'chinelo', 'praia', 'branco', 'comer muito', 'nada', 'sei lá', 'viajar'],
}
