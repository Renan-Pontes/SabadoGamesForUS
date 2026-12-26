/**
 * As perguntas do Nem a Pau!: todas com resposta em número inteiro.
 *
 * Regras da casa: o enunciado diz a unidade, o fato é estável (ou traz o ano
 * em que o número valia) e tem fonte: a de quem mediu ou contou. Pergunta nova
 * só entra depois de o número ser conferido em fonte boa. A resposta NUNCA sai daqui para o estado
 * da partida antes da revelação — lá só vão o id e o texto (ver engine.ts).
 */

import { EXTRA_QUESTIONS } from './content-extra'

export type Category =
  | 'brasil'
  | 'corpo'
  | 'bichos'
  | 'comida'
  | 'futebol'
  | 'telinha'
  | 'games'
  | 'historia'
  | 'recordes'
  | 'reveillon'
  | 'cotidiano'
  | 'mundo'

export type Question = {
  id: string
  cat: Category
  text: string
  /** Vai ao lado do número: "120 dentes". */
  unit: string
  answer: number
  /** Comentário da revelação. */
  fact: string
  source: string
}

export const CATEGORIES: Record<Category, { icon: string; label: string }> = {
  brasil: { icon: '🦜', label: 'Brasil' },
  corpo: { icon: '🦴', label: 'Corpo humano' },
  bichos: { icon: '🐙', label: 'Bichos' },
  comida: { icon: '🌶️', label: 'Comes e bebes' },
  futebol: { icon: '⚽', label: 'Futebol' },
  telinha: { icon: '🎬', label: 'Cinema e TV' },
  games: { icon: '🎮', label: 'Jogos e internet' },
  historia: { icon: '🏛️', label: 'História' },
  recordes: { icon: '🏆', label: 'Recordes e esporte' },
  reveillon: { icon: '🎆', label: 'Réveillon' },
  cotidiano: { icon: '🧦', label: 'Coisas da vida' },
  mundo: { icon: '🌍', label: 'Mundo e espaço' },
}

type Row = readonly [id: string, text: string, unit: string, answer: number, fact: string, source: string]

const ROWS: Record<Category, readonly Row[]> = {
  brasil: [
    ['br-estados', 'Quantos estados tem o Brasil, sem contar o Distrito Federal?', 'estados', 26, 'E em todos eles tem alguém jurando que mora na melhor cidade do país.', 'IBGE'],
    ['br-minas', 'Quantos municípios tem Minas Gerais?', 'municípios', 853, 'É o estado com mais municípios do Brasil. Um pão de queijo em cada já dava um rodízio.', 'IBGE'],
    ['br-sampa', 'Quantos municípios tem o estado de São Paulo?', 'municípios', 645, 'E na véspera de feriado todos estão na mesma estrada.', 'IBGE'],
    ['br-roraima', 'Quantos municípios tem o estado de Roraima?', 'municípios', 15, 'É o estado com menos municípios. Dá para decorar no elevador.', 'IBGE'],
    ['br-bahia', 'Quantos municípios tem a Bahia?', 'municípios', 417, 'Mais de quatrocentas prefeituras e um só jeito certo de fazer acarajé.', 'IBGE'],
    ['br-acre', 'Quantos municípios tem o Acre?', 'municípios', 22, 'O Acre existe e tem até a lista de presença.', 'IBGE'],
    ['br-cristo', 'Quantos metros de altura tem o Cristo Redentor, sem contar o pedestal?', 'metros', 30, 'Com o pedestal são trinta e oito. Mesmo assim ninguém acerta o enquadramento da foto.', 'Santuário Cristo Redentor'],
    ['br-bandeira', 'Quantas estrelas tem a bandeira do Brasil?', 'estrelas', 27, 'Uma para cada estado e mais uma para o Distrito Federal.', 'Lei 5.700/1971'],
    ['br-fronteira', 'Quantos países da América do Sul fazem fronteira com o Brasil?', 'países', 10, 'Só Chile e Equador ficaram de fora do condomínio. A Guiana Francesa conta pela França.', 'IBGE'],
    ['br-niteroi', 'Quantos metros de comprimento tem a Ponte Rio-Niterói?', 'metros', 13290, 'Em feriado, parece ter o dobro.', 'Ecoponte'],
    ['br-neblina', 'Quantos metros de altitude tem o Pico da Neblina, pela medição de 2016?', 'metros', 2995, 'Faltaram cinco metros para arredondar. Ninguém levou uma escada?', 'IBGE'],
    ['br-senado', 'Quantos senadores tem o Senado brasileiro?', 'senadores', 81, 'Três para cada estado e para o Distrito Federal.', 'Senado Federal'],
    ['br-camara', 'Quantos deputados federais a Câmara tinha em 2025?', 'deputados', 513, 'Imagina marcar um churrasco no grupo com essa turma.', 'Câmara dos Deputados'],
    ['br-notas', 'Somando uma nota de cada valor, de dois a duzentos reais, quanto dá?', 'reais', 387, 'Dois, cinco, dez, vinte, cinquenta, cem e duzentos. O lobo-guará você nunca viu.', 'Banco Central'],
    ['br-masp', 'Quantos metros tem o vão livre do prédio do Masp, em São Paulo?', 'metros', 74, 'Cabe uma feirinha, um protesto e três rodas de samba.', 'Masp'],
    ['br-lacerda', 'Quantos metros de altura tem o Elevador Lacerda, em Salvador?', 'metros', 72, 'Liga a Cidade Alta à Baixa e poupa o joelho de Salvador inteira.', 'Prefeitura de Salvador'],
    ['br-itaipu', 'Quantas turbinas tem a usina de Itaipu?', 'turbinas', 20, 'São dez de cada lado do rio. Divisão de conta mais justa que a do bar.', 'Itaipu Binacional'],
    ['br-noronha', 'Quantas ilhas e ilhotas formam o arquipélago de Fernando de Noronha?', 'ilhas', 21, 'E o seu salário não alcança a diária em nenhuma delas.', 'ICMBio'],
    ['br-pao-acucar', 'Quantos metros de altura tem o morro do Pão de Açúcar, no Rio?', 'metros', 396, 'O bondinho sobe em minutos. A fila, em meia hora.', 'Bondinho Pão de Açúcar'],
    ['br-serra-saudade', 'Quantos moradores o Censo de 2022 contou em Serra da Saudade, em Minas?', 'moradores', 833, 'Foi a menor cidade do Brasil no Censo. Lá não existe fofoca, existe ata.', 'IBGE, Censo 2022'],
    ['br-censo', 'Quantas pessoas o Censo de 2022 contou no Brasil inteiro?', 'pessoas', 203080756, 'E nenhuma delas atende número desconhecido.', 'IBGE, Censo 2022'],
    ['br-copan', 'Quantos apartamentos tem o Edifício Copan, em São Paulo?', 'apartamentos', 1160, 'Tem até código postal próprio. Imagina a assembleia de condomínio.', 'Edifício Copan'],
    ['br-selaron', 'Quantos degraus tem a Escadaria Selarón, no Rio de Janeiro?', 'degraus', 215, 'E em cada um deles tem alguém tirando foto.', 'Time Out e Wikipédia'],
    ['br-penha', 'Quantos degraus tem a escadaria da Igreja da Penha, no Rio?', 'degraus', 382, 'Tem gente que sobe de joelhos. Você cansou só de ler.', 'Basílica da Penha'],
    ['br-palavra', 'Quantas letras tem pneumoultramicroscopicossilicovulcanoconiótico, a maior palavra do dicionário Houaiss?', 'letras', 46, 'É uma doença do pulmão. E um teste de fôlego.', 'Dicionário Houaiss'],
    ['br-amazonas-teatro', 'Quantas peças de cerâmica cobrem a cúpula do Teatro Amazonas, em Manaus?', 'peças', 36000, 'Vieram da Europa de navio. Sem frete grátis.', 'Teatro Amazonas'],
  ],
  corpo: [
    ['co-ossos', 'Quantos ossos tem o corpo de um adulto?', 'ossos', 206, 'E depois dos trinta você sente cada um deles.', 'Gray’s Anatomy'],
    ['co-dentes', 'Quantos dentes tem um adulto com a boca completa, contando os sisos?', 'dentes', 32, 'Os quatro sisos só vêm para dar despesa.', 'Conselho Federal de Odontologia'],
    ['co-leite', 'Quantos dentes de leite tem uma criança com a dentição completa?', 'dentes', 20, 'A fada do dente trabalha com planilha.', 'Conselho Federal de Odontologia'],
    ['co-cromossomos', 'Quantos cromossomos tem uma célula comum do corpo humano?', 'cromossomos', 46, 'Metade de cada lado da família. A teimosia veio dos dois.', 'NIH'],
    ['co-maos', 'Quantos ossos existem nas duas mãos somadas?', 'ossos', 54, 'Mais de um quarto do esqueleto está aí, segurando o celular.', 'Gray’s Anatomy'],
    ['co-pes', 'Quantos ossos existem nos dois pés somados?', 'ossos', 52, 'E o mindinho acerta a quina do sofá com todos.', 'Gray’s Anatomy'],
    ['co-costelas', 'Quantas costelas uma pessoa costuma ter?', 'costelas', 24, 'São doze pares. No churrasco a conta é outra.', 'Gray’s Anatomy'],
    ['co-cranio', 'Quantos ossos formam o crânio humano, contando os da face?', 'ossos', 22, 'Oito protegem o cérebro, catorze seguram a cara de pau.', 'Gray’s Anatomy'],
    ['co-falanges', 'Quantas falanges, os ossinhos dos dedos, têm mãos e pés somados?', 'falanges', 56, 'Catorze em cada mão e em cada pé. Dedão só tem duas e não reclama.', 'Gray’s Anatomy'],
    ['co-ouvido', 'Quantos ossinhos existem dentro dos dois ouvidos somados?', 'ossinhos', 6, 'Martelo, bigorna e estribo, dos dois lados. Parece loja de ferragem.', 'Gray’s Anatomy'],
    ['co-gravidez', 'Quantas semanas os médicos contam numa gravidez completa?', 'semanas', 40, 'O que dá um pouco mais que nove meses. As grávidas sempre souberam.', 'OMS'],
    ['co-pescoco', 'Quantas vértebras tem o pescoço de uma pessoa?', 'vértebras', 7, 'E todas doem se você dorme no sofá da sogra.', 'Gray’s Anatomy'],
  ],
  bichos: [
    ['bi-polvo', 'Quantos corações tem um polvo?', 'corações', 3, 'Três corações e mesmo assim não responde mensagem.', 'Smithsonian'],
    ['bi-girafa', 'Quantas vértebras tem o pescoço de uma girafa?', 'vértebras', 7, 'O mesmo que o seu. As dela é que vieram no tamanho família.', 'Smithsonian'],
    ['bi-cao-dentes', 'Quantos dentes tem um cachorro adulto?', 'dentes', 42, 'E todos já provaram o seu chinelo.', 'American Kennel Club'],
    ['bi-gato-dentes', 'Quantos dentes tem um gato adulto?', 'dentes', 30, 'Ele usa todos quando você acerta o carinho no lugar errado.', 'Cornell Feline Health Center'],
    ['bi-cao-cromo', 'Quantos cromossomos tem um cachorro?', 'cromossomos', 78, 'Bem mais que você. No caramelo, uns dez são só de simpatia.', 'NIH'],
    ['bi-gato-cromo', 'Quantos cromossomos tem um gato?', 'cromossomos', 38, 'Menos que você, mas quem manda na casa é ele.', 'NIH'],
    ['bi-falcao', 'A quantos quilômetros por hora chegou o mergulho recorde de um falcão-peregrino?', 'km/h', 389, 'Mais rápido que carro de corrida e sem pagar pedágio.', 'Guinness World Records'],
    ['bi-creme-puff', 'Quantos anos viveu Creme Puff, a gata mais velha já registrada?', 'anos', 38, 'Já podia ter filhos, neto e carnê de loja.', 'Guinness World Records'],
    ['bi-bluey', 'Quantos anos viveu Bluey, o boiadeiro australiano do recorde de longevidade?', 'anos', 29, 'Trabalhou quase vinte deles tocando gado. Sem décimo terceiro.', 'Guinness World Records'],
    ['bi-aranha', 'Quantos pares de patas tem uma aranha?', 'pares', 4, 'Oito patas correndo na sua direção parecem duzentas.', 'Britannica'],
    ['bi-lagosta', 'Quantas pernas tem uma lagosta, contando as duas pinças?', 'pernas', 10, 'Por isso ela é decápode. E por isso ela é cara.', 'Britannica'],
    ['bi-abelha', 'Quantos olhos tem uma abelha?', 'olhos', 5, 'Dois grandões e três pequenos no alto da cabeça. Ela viu o seu refrigerante.', 'Britannica'],
    ['bi-vaca', 'Quantos dentes tem uma vaca adulta?', 'dentes', 32, 'Nenhum na frente em cima. O sorriso dela é um mistério.', 'Merck Veterinary Manual'],
    ['bi-lula', 'Quantos membros tem uma lula, somando braços e tentáculos?', 'membros', 10, 'Oito braços e dois tentáculos. Na porção, só vem a rodelinha.', 'Smithsonian'],
    ['bi-elefante', 'Quantos meses dura, mais ou menos, a gravidez de uma elefanta?', 'meses', 22, 'Quase dois anos esperando. E o chá de bebê, imagina.', 'Britannica'],
    ['bi-tartaruga', 'Quantas espécies de tartaruga marinha existem no mundo?', 'espécies', 7, 'Cinco delas aparecem no Brasil. Nenhuma sabe artes marciais.', 'Projeto Tamar'],
    ['bi-dalmatas', 'No desenho da Disney, quantos filhotes nascem na ninhada de Pongo e Prenda?', 'filhotes', 15, 'Os outros vieram depois. Ninguém calculou a ração.', 'Disney, 101 Dálmatas'],
    ['bi-cavalo-cromo', 'Quantos cromossomos tem um cavalo?', 'cromossomos', 64, 'O jumento tem sessenta e dois. A mula ficou no meio, com sessenta e três.', 'NIH'],
  ],
  comida: [
    ['cm-heinz', 'Quantas variedades promete o rótulo clássico do ketchup Heinz?', 'variedades', 57, 'O fundador já tinha mais de sessenta produtos. Escolheu o número porque achou bonito.', 'Heinz'],
    ['cm-kfc', 'Quantas ervas e especiarias tem a receita secreta do frango do coronel Sanders?', 'temperos', 11, 'A sua avó usa quatro e também não conta quais.', 'KFC'],
    ['cm-baskin', 'Quantos sabores promete o logotipo da sorveteria Baskin Robbins?', 'sabores', 31, 'Um para cada dia do mês. E você pede chocolate.', 'Baskin-Robbins'],
    ['cm-pepper', 'Quantas unidades na escala de ardência Scoville tem a pimenta Pepper X?', 'unidades', 2693000, 'O jalapeño tem uns oito mil. O arrependimento vem em dobro.', 'Guinness World Records, 2023'],
    ['cm-reaper', 'Quantas unidades na escala Scoville tem, em média, a pimenta Carolina Reaper?', 'unidades', 1641183, 'Foi a mais ardida do mundo por dez anos. O banheiro lembra.', 'Guinness World Records, 2017'],
    ['cm-grosa', 'Quantas unidades tem uma grosa?', 'unidades', 144, 'Uma dúzia de dúzias. Medida perfeita para coxinha de festa.', 'Dicionário Michaelis'],
    ['cm-nabuco', 'Quantas garrafas normais cabem numa garrafa gigante de champanhe chamada Nabucodonosor?', 'garrafas', 20, 'Quinze litros. Servir essa taça conta como treino de braço.', 'Comité Champagne'],
    ['cm-magnum', 'Quantos mililitros tem uma garrafa de vinho do tipo magnum?', 'mililitros', 1500, 'O dobro da normal e metade das desculpas.', 'Britannica'],
    ['cm-miojo', 'Quantos minutos o macarrão instantâneo clássico pede de cozimento?', 'minutos', 3, 'Na prática são cinco. Dois são para achar a panela.', 'Nissin'],
    ['cm-hotdog', 'Quantos cachorros-quentes Joey Chestnut comeu em dez minutos no recorde de 2021?', 'hot dogs', 76, 'Com pão e tudo. No seu prato de ceia cabia menos.', 'Nathan’s Famous, 2021'],
    ['cm-abobora', 'Quantos quilos pesou a abóbora recordista mundial de 2023?', 'quilos', 1247, 'Mais pesada que muito carro popular. Rende doce até a Páscoa.', 'Guinness World Records, 2023'],
    ['cm-melancia', 'Quantos quilos pesa a melancia recordista, colhida em 2013?', 'quilos', 159, 'Você escolhe batendo com o dedo. Essa bate de volta.', 'Guinness World Records, 2013'],
    ['cm-coca', 'Quantos centavos de dólar custava um copo de Coca-Cola em 1886?', 'centavos', 5, 'O preço ficou igual por uns setenta anos. A gente chora.', 'The Coca-Cola Company'],
    ['cm-morango', 'Quantos cromossomos tem o morango comum, aquele do mercado?', 'cromossomos', 56, 'São oito cópias de cada. Mais complicado que a sua família.', 'Nature Genetics, 2019'],
    ['cm-latinha', 'Quantos mililitros tem uma latinha comum de refrigerante no Brasil?', 'mililitros', 350, 'Metade vira espuma se quem serve é o tio.', 'Coca-Cola Brasil'],
    ['cm-leite-moca', 'Quantos gramas tem a lata clássica de leite condensado?', 'gramas', 395, 'Menos a colherada que você roubou antes do brigadeiro.', 'Nestlé'],
  ],
  futebol: [
    ['fu-klose', 'Quantos gols Miroslav Klose fez somando todas as Copas do Mundo que jogou?', 'gols', 16, 'O último passou a marca do Ronaldo no Mineirão. Aquele jogo a gente não comenta.', 'FIFA'],
    ['fu-ronaldo', 'Quantos gols Ronaldo Fenômeno fez somando todas as Copas que jogou?', 'gols', 15, 'Os dois da final de 2002 a gente revê até hoje.', 'FIFA'],
    ['fu-fontaine', 'Quantos gols Just Fontaine fez numa única Copa do Mundo, a de 1958?', 'gols', 13, 'Em seis jogos e com chuteira emprestada.', 'FIFA'],
    ['fu-marta', 'Quantos gols Marta fez em Copas do Mundo, até a de 2023?', 'gols', 17, 'Mais que qualquer homem ou mulher até ali. Rainha é rainha.', 'FIFA'],
    ['fu-messi', 'Quantos gols Messi fez em jogos oficiais no ano de 2012?', 'gols', 91, 'Um gol a cada quatro dias. Você não vai à academia nessa frequência.', 'Guinness World Records'],
    ['fu-ceni', 'Quantos gols fez o goleiro Rogério Ceni, pelas contas do São Paulo?', 'gols', 131, 'Mais do que muito camisa nove aposentado.', 'São Paulo FC'],
    ['fu-ceni-jogos', 'Quantos jogos Rogério Ceni fez pelo São Paulo?', 'jogos', 1237, 'O crachá dele dá acesso até à cozinha.', 'São Paulo FC'],
    ['fu-pele', 'Quantos gols de Pelé o Guinness reconhece na carreira inteira?', 'gols', 1279, 'Contando amistosos, e foram mais de mil e trezentos jogos.', 'Guinness World Records'],
    ['fu-pele-selecao', 'Quantos gols oficiais Pelé fez pela Seleção Brasileira?', 'gols', 77, 'Em só noventa e dois jogos. Reinou de verdade.', 'FIFA'],
    ['fu-trave', 'Quantos centímetros de altura tem um gol oficial de futebol?', 'centímetros', 244, 'São oito pés, medida inglesa. O chute do seu primo passa por cima mesmo assim.', 'IFAB, Regras do Jogo'],
    ['fu-gol-largura', 'Quantos centímetros de largura tem um gol oficial de futebol?', 'centímetros', 732, 'E o atacante do seu time ainda acha a trave.', 'IFAB, Regras do Jogo'],
    ['fu-barreira', 'A quantos centímetros da bola a barreira tem que ficar numa falta?', 'centímetros', 915, 'Dez jardas inglesas. Na várzea, dois passos e olhe lá.', 'IFAB, Regras do Jogo'],
    ['fu-minimo', 'Com quantos jogadores, no mínimo, um time pode seguir jogando?', 'jogadores', 7, 'Menos que isso o juiz encerra. Na pelada de domingo, joga com quatro.', 'IFAB, Regras do Jogo'],
    ['fu-telstar', 'Quantos gomos tinha a bola clássica preta e branca da Copa de 1970?', 'gomos', 32, 'Vinte brancos e doze pretos, para aparecer na TV sem cor.', 'Adidas, bola Telstar'],
    ['fu-maracanazo', 'Quantos pagantes o Maracanã teve na decisão da Copa de 1950?', 'pagantes', 173850, 'E ninguém voltou para casa cantando.', 'FIFA'],
    ['fu-sukur', 'Arredondando, em quantos segundos saiu o gol mais rápido das Copas, em 2002?', 'segundos', 11, 'Foi do turco Hakan Şükür. Muita gente ainda estava abrindo a cerveja.', 'FIFA'],
    ['fu-arbroath', 'Quantos gols o time escocês Arbroath fez no Bon Accord, em 1885?', 'gols', 36, 'E zero sofridos. O goleiro podia ter ido embora no intervalo.', 'Guinness World Records'],
    ['fu-madagascar', 'Quantos gols contra saíram num jogo de protesto em Madagascar, em 2002?', 'gols', 149, 'O time chutou contra a própria trave o jogo inteiro. Birra profissional.', 'Guinness World Records'],
    ['fu-samoa', 'Quantos gols a Austrália fez na Samoa Americana, num só jogo de 2001?', 'gols', 31, 'O placar do estádio se perdeu na conta.', 'FIFA'],
    ['fu-neymar', 'Quantos milhões de euros o clube francês pagou por Neymar, em 2017?', 'milhões de euros', 222, 'Dá uns bons cruzeiros. Com cabine com varanda.', 'FC Barcelona'],
    ['fu-brasileirao', 'Quantas rodadas tem o Campeonato Brasileiro de pontos corridos com vinte times?', 'rodadas', 38, 'Trinta e oito chances de estragar o seu domingo.', 'CBF'],
    ['fu-nuremberg', 'Quantos cartões amarelos teve Portugal contra Holanda, na Copa de 2006?', 'amarelos', 16, 'Mais quatro vermelhos. O juiz saiu com o bolso leve.', 'FIFA'],
    ['fu-cafu', 'Quantos jogos Cafu fez pela Seleção, pela conta mais conhecida?', 'jogos', 142, 'E ainda teve fôlego para levantar a taça em 2002.', 'CBF'],
    ['fu-7a1', 'Aos quantos minutos saiu o primeiro gol da Alemanha no sete a um?', 'minutos', 11, 'Müller. Ainda dava tempo de desligar a TV.', 'FIFA, 2014'],
  ],
  telinha: [
    ['tv-chris', 'Quantos episódios tem a série Todo Mundo Odeia o Chris?', 'episódios', 88, 'E todos já passaram quarenta vezes na sua TV.', 'The CW'],
    ['tv-friends', 'Quantos episódios tem a série Friends?', 'episódios', 236, 'E em nenhum deles alguém explica como pagavam aquele aluguel.', 'NBC'],
    ['tv-office', 'Quantos episódios tem a versão americana de The Office?', 'episódios', 201, 'Mais dias de trabalho mostrados do que trabalho feito.', 'NBC'],
    ['tv-got', 'Quantos episódios tem Game of Thrones?', 'episódios', 73, 'A gente finge que parou no sessenta e sete.', 'HBO'],
    ['tv-bb', 'Quantos episódios tem Breaking Bad?', 'episódios', 62, 'O professor de química que você nunca quis provocar.', 'AMC'],
    ['tv-bbt', 'Quantos episódios tem The Big Bang Theory?', 'episódios', 279, 'E três batidas na porta em quase todos.', 'CBS'],
    ['tv-avenida', 'Quantos capítulos teve a novela Avenida Brasil?', 'capítulos', 179, 'No último, o país inteiro cancelou compromisso. É tudo culpa da Rita.', 'Memória Globo'],
    ['tv-clone', 'Quantos capítulos teve a novela O Clone?', 'capítulos', 221, 'Cada mergulho foi um flash.', 'Memória Globo'],
    ['tv-madruga', 'Quantos meses de aluguel Seu Madruga devia, na conta mais repetida do Chaves?', 'meses', 14, 'E o Senhor Barriga ainda levava pancada na chegada.', 'Chaves, Televisa'],
    ['tv-dbz', 'Quantos episódios tem o anime Dragon Ball Z original?', 'episódios', 291, 'Metade deles é gente gritando para carregar poder.', 'Toei Animation'],
    ['tv-naruto', 'Quantos episódios tem Naruto Shippuden?', 'episódios', 500, 'Se tirar os flashbacks, sobram uns doze.', 'TV Tokyo'],
    ['tv-cdz', 'Quantos episódios tem o anime clássico dos Cavaleiros do Zodíaco, da TV?', 'episódios', 114, 'E as doze casas levaram um ano da nossa infância.', 'Toei Animation'],
    ['tv-hogwarts', 'Nos livros de Harry Potter, quantas escadarias tem o castelo de Hogwarts?', 'escadarias', 142, 'E nenhuma fica parada. Acessibilidade nota zero.', 'Harry Potter e a Pedra Filosofal'],
    ['tv-c3po', 'Em quantas formas de comunicação o robô C-3PO se diz fluente?', 'formas', 6000000, 'E usa todas para reclamar.', 'Star Wars'],
    ['tv-delorean', 'A quantas milhas por hora o carro de De Volta para o Futuro viaja no tempo?', 'milhas por hora', 88, 'Na marginal, às seis da tarde, ele nunca sairia do lugar.', 'De Volta para o Futuro'],
    ['tv-simpsons', 'Qual é o número da casa dos Simpsons na rua Evergreen Terrace?', 'na placa', 742, 'O vizinho Flanders mora no setecentos e quarenta e quatro. Coitado.', 'Os Simpsons'],
    ['tv-bob', 'Na versão original, qual é o número da casa do Bob Esponja?', 'na placa', 124, 'Abacaxi de dois andares, frente para o mar por todos os lados.', 'Nickelodeon'],
    ['tv-sherlock', 'Em qual número da rua Baker, em Londres, morava Sherlock Holmes?', 'na placa', 221, 'Com a letra B no fim. Hoje é museu, e chega carta de verdade.', 'Arthur Conan Doyle'],
    ['tv-nemo', 'Qual número da rua Wallaby a Dory decora em Procurando Nemo?', 'na placa', 42, 'Rua Wallaby, Sydney. Você também decorou e não sabe por quê.', 'Pixar'],
    ['tv-nino', 'Quantos anos tem o Nino, do Castelo Rá-Tim-Bum?', 'anos', 300, 'E ainda não podia ir à escola.', 'TV Cultura'],
    ['tv-castelo', 'Quantos episódios tem o Castelo Rá-Tim-Bum, da TV Cultura?', 'episódios', 90, 'Porque sim não é resposta. Noventa é.', 'TV Cultura'],
    ['tv-bbb', 'Quantos mil reais levou o campeão do primeiro Big Brother Brasil?', 'mil reais', 500, 'Bambam levou também a boneca Maria Eugênia para o coração do país.', 'TV Globo, 2002'],
    ['tv-disney', 'Quantos Oscars Walt Disney ganhou, somando os honorários?', 'Oscars', 26, 'Precisou de estante sob medida.', 'Academia de Hollywood'],
    ['tv-meryl', 'Quantas vezes Meryl Streep foi indicada ao Oscar até 2018?', 'indicações', 21, 'Ganhou três. Nas outras, treinou a cara de feliz pela colega.', 'Academia de Hollywood'],
    ['tv-titanic', 'Quantos Oscars o filme Titanic ganhou?', 'Oscars', 11, 'E nenhum para a porta que cabia dois.', 'Academia de Hollywood'],
    ['tv-quadros', 'Quantos quadros por segundo tem o cinema tradicional?', 'quadros', 24, 'O seu tio liga o modo suave da TV e estraga todos.', 'Academia de Hollywood'],
    ['tv-homer', 'Quantos dedos tem Homer Simpson, somando as duas mãos?', 'dedos', 8, 'Quatro em cada mão. Sobra menos para sujar de rosquinha.', 'Os Simpsons'],
    ['tv-st', 'Quantos episódios têm as cinco temporadas de Stranger Things somadas?', 'episódios', 42, 'E os atores entraram crianças e saíram com boleto.', 'Netflix, 2025'],
  ],
  games: [
    ['ga-pokemon', 'Quantos Pokémon existiam na primeira geração, contando o Mew?', 'Pokémon', 151, 'Hoje passam de mil, e você ainda escolhe o mesmo.', 'The Pokémon Company'],
    ['ga-tetris', 'Quantos quadradinhos cabem na área de jogo clássica do Tetris?', 'quadradinhos', 200, 'Dez por vinte. A peça comprida nunca vem.', 'Tetris Guideline'],
    ['ga-minecraft', 'Quantos blocos iguais cabem num só espaço do inventário do Minecraft?', 'blocos', 64, 'De terra, sempre de terra.', 'Mojang'],
    ['ga-pacman', 'Quantos pontos comestíveis tem o labirinto do Pac-Man, contando os grandes?', 'pontos', 244, 'E ele nunca engordou. Metabolismo de pixel.', 'Namco'],
    ['ga-pacman-max', 'Quantos pontos vale a partida perfeita no fliperama do Pac-Man?', 'pontos', 3333360, 'Leva horas sem perder uma vida. O xixi conta como fantasma.', 'Twin Galaxies'],
    ['ga-pacman-fase', 'Em qual fase o fliperama do Pac-Man quebra e metade da tela vira letrinha?', 'é a fase da pane', 256, 'O contador não cabia mais na memória. Igual você em dezembro.', 'Namco'],
    ['ga-mario', 'Quantas fases tem o Super Mario Bros original, de 1985?', 'fases', 32, 'Oito mundos de quatro. E a princesa sempre em outro castelo.', 'Nintendo'],
    ['ga-sf2', 'Quantos lutadores dava para escolher no primeiro Street Fighter 2 de fliperama?', 'lutadores', 8, 'E todo mundo brigava pelo Ryu ou pelo Ken, que eram iguais.', 'Capcom'],
    ['ga-sonic', 'Quantas argolas o Sonic precisa juntar para ganhar uma vida?', 'argolas', 100, 'E perde todas no espinho da noventa e nove.', 'Sega'],
    ['ga-twitter', 'Quantos caracteres cabiam num tuíte até 2017?', 'caracteres', 140, 'Depois dobrou, e a confusão também.', 'Twitter'],
    ['ga-sms', 'Quantos caracteres cabem numa mensagem comum de celular, o velho torpedo?', 'caracteres', 160, 'Por isso a gente escrevia td bem c vc.', 'Padrão GSM'],
    ['ga-zoo', 'Quantos segundos dura o primeiro vídeo publicado no YouTube?', 'segundos', 19, 'Um rapaz no zoológico falando da tromba do elefante. Auge do conteúdo.', 'YouTube, Me at the zoo'],
    ['ga-minado', 'Quantas minas tem o nível difícil do Campo Minado do Windows?', 'minas', 99, 'E a primeira estava embaixo do seu clique.', 'Microsoft'],
    ['ga-xadrez', 'Contando os de todos os tamanhos, quantos quadrados existem num tabuleiro de xadrez?', 'quadrados', 204, 'Sessenta e quatro casas e mais os quadrados maiores. Pegadinha de professor.', 'Matemática: soma de 1² a 8²'],
    ['ga-sudoku', 'Qual o mínimo de números já preenchidos num sudoku de solução única?', 'números', 17, 'Provado por computador depois de um ano de conta.', 'Universidade de Dublin, 2012'],
    ['ga-iphone', 'Quantos dólares custava o iPhone mais barato no lançamento, em 2007?', 'dólares', 499, 'Já achavam caro. Coitados.', 'Apple, 2007'],
    ['ga-nokia', 'Quantos gramas pesa o Nokia 3310, o tijolão?', 'gramas', 133, 'Mais leve do que a lenda. O chão é que saía machucado.', 'Nokia'],
    ['ga-fortnite', 'Quantos jogadores começam uma partida cheia do Fortnite Battle Royale?', 'jogadores', 100, 'Noventa e nove voltam para o saguão dizendo que foi lag.', 'Epic Games'],
    ['ga-among', 'Até quantos jogadores cabem numa partida de Among Us?', 'jogadores', 15, 'O mesmo que aqui. E tem gente bem suspeita nesta sala.', 'Innersloth'],
    ['ga-konami', 'Quantos comandos tem o Código Konami, contando o B e o A?', 'comandos', 10, 'Cima, cima, baixo, baixo. Seus dedos lembram, você não.', 'Konami'],
    ['ga-kb', 'Quantos bytes tem um kilobyte na conta tradicional dos computadores?', 'bytes', 1024, 'Dois multiplicado por dois dez vezes. Informática é teimosia.', 'IEC'],
    ['ga-domino', 'Quantas peças tem um dominó comum?', 'peças', 28, 'E sempre tem uma perdida atrás do sofá.', 'Britannica'],
    ['ga-uno', 'Quantas cartas tem o baralho clássico do Uno?', 'cartas', 108, 'E quem joga o mais quatro perde uma amizade.', 'Mattel'],
    ['ga-war', 'Quantos territórios tem o tabuleiro do jogo War?', 'territórios', 42, 'E todo mundo quer a Oceania.', 'Grow'],
    ['ga-monopoly', 'Quantas casas tem a volta completa no tabuleiro do Monopoly?', 'casas', 40, 'O jogo acaba quando alguém vira o tabuleiro.', 'Hasbro'],
    ['ga-megasena', 'Quantas combinações de seis números existem na Mega-Sena?', 'combinações', 50063860, 'Mas a sua cunhada tem certeza de que sonhou com a certa.', 'Caixa'],
    ['ga-jenga', 'Quantos blocos tem a torre do Jenga?', 'blocos', 54, 'E o culpado é sempre quem respirou.', 'Hasbro'],
    ['ga-cubo', 'Quantos adesivos coloridos tem um cubo mágico tradicional?', 'adesivos', 54, 'Nove em cada lado. Descolar e colar de novo também é estratégia.', 'Rubik’s'],
    ['ga-roleta', 'Quantas casas numeradas tem uma roleta europeia, contando o zero?', 'casas', 37, 'A americana tem uma a mais. A casa agradece.', 'Britannica'],
    ['ga-lego', 'De quantas formas se encaixam seis peças iguais de Lego de oito pinos?', 'formas', 915103765, 'E a que faltava está debaixo do seu pé.', 'LEGO e Universidade de Copenhague'],
    ['ga-dardo', 'Qual é a maior pontuação possível com três dardos?', 'pontos', 180, 'Três vezes no vinte triplo. No bar, três vezes na parede.', 'Federação Mundial de Dardos'],
    ['ga-googol', 'Quantos zeros tem o número googol, que inspirou o nome do Google?', 'zeros', 100, 'Quem batizou foi um menino de nove anos.', 'Britannica'],
  ],
  historia: [
    ['hi-cem-anos', 'Quantos anos durou a Guerra dos Cem Anos?', 'anos', 116, 'O nome foi dado por quem fez a conta no olho.', 'Britannica'],
    ['hi-eiffel', 'Quantos metros tem a Torre Eiffel desde 2022, contando a antena?', 'metros', 330, 'A antena nova deu seis metros. Quem nunca caprichou no salto?', 'Torre Eiffel'],
    ['hi-eiffel-degraus', 'Quantos degraus tem a escada da Torre Eiffel, do chão ao topo?', 'degraus', 1665, 'O elevador também tem fila, mas não tem câimbra.', 'Torre Eiffel'],
    ['hi-muralha', 'Quantos quilômetros tem a Muralha da China, somando todos os trechos?', 'quilômetros', 21196, 'Medida oficial chinesa de 2012, contando todas as dinastias. Haja tijolo.', 'Governo da China, 2012'],
    ['hi-lua', 'Quantas pessoas já pisaram na Lua até 2025?', 'pessoas', 12, 'Todas entre 1969 e 1972. Ninguém deixou avaliação do lugar.', 'NASA'],
    ['hi-pedras', 'Quantos quilos de rochas da Lua as missões Apollo trouxeram?', 'quilos', 382, 'Bagagem despachada sem pagar excesso.', 'NASA'],
    ['hi-14bis', 'Quantos metros voou o 14-Bis no recorde de novembro de 1906?', 'metros', 220, 'E foi sem catapulta, viu?', 'Federação Aeronáutica Internacional'],
    ['hi-cabral', 'Quantas embarcações saíram de Lisboa na frota de Cabral, em 1500?', 'embarcações', 13, 'E ninguém pediu para parar no caminho? Claro que pediu.', 'Biblioteca Nacional'],
    ['hi-pedro2', 'Com quantos anos Dom Pedro Segundo virou imperador do Brasil?', 'anos', 5, 'Governar mesmo, só aos catorze. Você ainda perdia a lancheira.', 'Museu Imperial'],
    ['hi-pedro2-reino', 'Quantos anos completos durou o reinado de Dom Pedro Segundo, contando a regência?', 'anos', 58, 'Estabilidade no emprego de dar inveja em concursado.', 'Museu Imperial'],
    ['hi-imperio', 'Quantos anos durou o Império do Brasil, de 1822 a 1889?', 'anos', 67, 'Foi embora num quinze de novembro e deixou o feriado.', 'Biblioteca Nacional'],
    ['hi-luis14', 'Quantos anos completos durou o reinado do francês Luís Catorze?', 'anos', 72, 'Começou aos quatro anos de idade. Nem precisou de estágio.', 'Guinness World Records'],
    ['hi-elizabeth', 'Quantos anos completos durou o reinado da rainha Elizabeth Segunda?', 'anos', 70, 'Viu quinze primeiros-ministros passarem pela sala.', 'Família Real Britânica'],
    ['hi-monalisa', 'Quantos centímetros de altura tem o quadro da Mona Lisa?', 'centímetros', 77, 'Todo mundo chega no Louvre e diz: ué, só isso?', 'Museu do Louvre'],
    ['hi-muro', 'Quantos quilômetros tinha o Muro de Berlim, na volta toda?', 'quilômetros', 155, 'Dava uma volta completa em Berlim Ocidental.', 'Memorial do Muro de Berlim'],
    ['hi-titanic', 'Quantos metros de comprimento tinha o navio Titanic?', 'metros', 269, 'Os navios de cruzeiro de hoje passam de trezentos e têm tobogã.', 'Britannica'],
    ['hi-romano', 'Quantas letras tem o número 2027 escrito em algarismos romanos?', 'letras', 7, 'Dois emes, dois xis, um vê e dois is. Fica ótimo na tatuagem errada.', 'Numeração romana'],
    ['hi-liberdade', 'Quantos raios tem a coroa da Estátua da Liberdade?', 'raios', 7, 'Costumam dizer que são os sete continentes. Ou um penteado ousado.', 'National Park Service'],
    ['hi-onu', 'Quantos países fundaram as Nações Unidas, em 1945?', 'países', 51, 'Hoje o grupo tem cento e noventa e três e ninguém silencia.', 'ONU'],
  ],
  recordes: [
    ['re-everest', 'Quantos metros de altitude tem o Monte Everest, na medição de 2020?', 'metros', 8849, 'E lá no topo também tem fila.', 'Governos do Nepal e da China, 2020'],
    ['re-burj', 'Quantos metros de altura tem o Burj Khalifa, em Dubai?', 'metros', 828, 'Esqueceu a carteira no carro? Boa sorte.', 'Burj Khalifa'],
    ['re-wadlow', 'Quantos centímetros tinha Robert Wadlow, o homem mais alto já medido?', 'centímetros', 272, 'Trocava lâmpada sem subir em nada.', 'Guinness World Records'],
    ['re-soluco', 'Quantos anos durou a crise de soluço mais longa da história?', 'anos', 68, 'Charles Osborne tentou de tudo. Até o susto.', 'Guinness World Records'],
    ['re-gardner', 'Quantas horas Randy Gardner ficou acordado em 1964, num recorde famoso?', 'horas', 264, 'Onze dias. E nem era fechamento de trimestre.', 'Journal of Clinical Sleep Medicine'],
    ['re-maratona', 'Quantos metros tem uma maratona oficial?', 'metros', 42195, 'Os últimos cento e noventa e cinco são pura maldade.', 'World Athletics'],
    ['re-phelps', 'Quantas medalhas olímpicas Michael Phelps ganhou?', 'medalhas', 28, 'Vinte e três são de ouro. O pescoço pediu fisioterapia.', 'Comitê Olímpico Internacional'],
    ['re-phelps-ouro', 'Quantas medalhas olímpicas de ouro Michael Phelps ganhou?', 'ouros', 23, 'Mais que muito país somando a história toda.', 'Comitê Olímpico Internacional'],
    ['re-salto-altura', 'Quantos centímetros saltou Javier Sotomayor no recorde mundial de altura?', 'centímetros', 245, 'É a altura de um gol de futebol. Por cima da trave.', 'World Athletics, 1993'],
    ['re-salto-distancia', 'Quantos centímetros saltou Mike Powell no recorde de salto em distância?', 'centímetros', 895, 'Quase nove metros. Você não pulou nem a segunda-feira.', 'World Athletics, 1991'],
    ['re-aro', 'A quantos centímetros do chão fica o aro do basquete profissional?', 'centímetros', 305, 'São dez pés. Na quadra do prédio, depende de quem se pendurou.', 'NBA e FIBA'],
    ['re-wilt', 'Quantos pontos Wilt Chamberlain fez num só jogo da liga americana de basquete?', 'pontos', 100, 'Em 1962, sem TV gravando. A foto dele é com o número num papel.', 'NBA'],
    ['re-calment', 'Quantos anos completos viveu Jeanne Calment, a pessoa mais velha já registrada?', 'anos', 122, 'Dizia ter vendido lápis de cor para Van Gogh.', 'Guinness World Records'],
    ['re-angel', 'Quantos metros de altura tem o Salto Ángel, a maior cachoeira do mundo?', 'metros', 979, 'Fica na Venezuela. O banho lá é de compromisso.', 'Britannica'],
    ['re-harpa', 'Quantas cordas tem uma harpa de concerto?', 'cordas', 47, 'E sete pedais. Afinar isso é um segundo emprego.', 'Britannica'],
    ['re-baumgartner', 'De quantos metros de altitude Felix Baumgartner saltou, em outubro de 2012?', 'metros', 38969, 'Passou da velocidade do som. Você fecha o olho no elevador.', 'Federação Aeronáutica Internacional'],
    ['re-oscar', 'Quantos pontos Oscar Schmidt fez nas cinco Olimpíadas que jogou?', 'pontos', 1093, 'O Mão Santa ainda é o maior cestinha dos Jogos.', 'FIBA'],
    ['re-beisebol', 'Quantos pontos duplos de costura tem uma bola oficial de beisebol?', 'pontos', 108, 'E o nosso taco conhece todas pessoalmente.', 'MLB'],
    ['re-bonds', 'Quantos home runs Barry Bonds rebateu na temporada de 2001?', 'home runs', 73, 'Aqui na sala a gente bate esse recorde até a ceia.', 'MLB'],
    ['re-taco', 'Quantos centímetros, no máximo, pode ter um taco na liga profissional americana de beisebol?', 'centímetros', 107, 'São quarenta e duas polegadas. O da TV tem alvará especial.', 'MLB, regra 3.02'],
  ],
  reveillon: [
    ['rv-uvas', 'Quantas uvas os espanhóis comem nas badaladas da meia-noite?', 'uvas', 12, 'Uma por badalada. No meio, ninguém fala nada, só mastiga.', 'Turespaña'],
    ['rv-sinos', 'Quantas vezes os templos budistas japoneses tocam o sino na virada?', 'badaladas', 108, 'Uma para cada desejo que atrapalha a vida. A academia deve ser a trinta.', 'Organização de Turismo do Japão'],
    ['rv-ondas', 'Quantas ondas manda a tradição pular na praia, na virada?', 'ondinhas', 7, 'E sempre tem uma oitava que leva o chinelo.', 'Tradição brasileira'],
    ['rv-minutos', 'Quantos minutos tem um ano de 365 dias?', 'minutos', 525600, 'E você vai gastar uns vinte mil procurando o que assistir.', 'Conta: 365 × 24 × 60'],
    ['rv-horas', 'Quantas horas tem o ano de 2027?', 'horas', 8760, 'Umas três mil serão dormindo. As melhores.', 'Conta: 365 × 24'],
    ['rv-carnaval', 'Quantos dias separam o primeiro de janeiro da terça de Carnaval de 2027?', 'dias', 39, 'Cai em nove de fevereiro. O ano só começa no dia dez.', 'Calendário 2027'],
    ['rv-saosilvestre', 'Quantos metros tem hoje a corrida de São Silvestre?', 'metros', 15000, 'Quem corre isso no dia trinta e um merece a sobremesa inteira.', 'Fundação Cásper Líbero'],
    ['rv-rodstewart', 'Quantas pessoas foram ao show de Rod Stewart em Copacabana, segundo o Guinness?', 'pessoas', 3500000, 'Na virada para 1995. Muita gente foi só pelos fogos, mas contou.', 'Guinness World Records'],
    ['rv-kiribati', 'Quantas horas antes de Brasília o ano novo chega às ilhas da Linha, em Kiribati?', 'horas', 17, 'Lá já estão no almoço do dia primeiro e você procurando a roupa branca.', 'Fuso UTC+14'],
    ['rv-times-mastro', 'Quantos segundos dura a descida da bola da virada na Times Square?', 'segundos', 60, 'Um minuto de tensão e zero banheiro químico.', 'Times Square Alliance'],
    ['rv-times-cristais', 'Quantos cristais tem a bola da virada da Times Square, na versão de 2025?', 'cristais', 5280, 'E quem limpa isso no dia primeiro?', 'Times Square Alliance, 2025'],
    ['rv-copa-fogos', 'Quantos minutos durou a queima de fogos de Copacabana na virada para 2026?', 'minutos', 12, 'Tempo exato para filmar tudo tremido e nunca mais assistir.', 'Prefeitura do Rio, 2025'],
    ['rv-carrilhao', 'Somando nove, dez, onze e meia-noite, quantas badaladas dá um relógio de torre?', 'badaladas', 42, 'Nove, dez, onze e doze. O vizinho contou todas.', 'Conta: 9 + 10 + 11 + 12'],
    ['rv-ultima-hora', 'Quantos segundos tem a última hora do ano?', 'segundos', 3600, 'E a contagem regressiva começa sempre no segundo errado.', 'Conta: 60 × 60'],
  ],
  cotidiano: [
    ['ct-dia', 'Quantos segundos tem um dia inteiro?', 'segundos', 86400, 'Os cinco da soneca são os melhores.', 'Conta: 24 × 60 × 60'],
    ['ct-semana', 'Quantas horas tem uma semana?', 'horas', 168, 'Quarenta e quatro no trabalho, cinquenta no celular.', 'Conta: 7 × 24'],
    ['ct-semana-min', 'Quantos minutos tem uma semana?', 'minutos', 10080, 'E ninguém achou dez para lavar a louça.', 'Conta: 7 × 24 × 60'],
    ['ct-resma', 'Quantas folhas tem uma resma de papel?', 'folhas', 500, 'E a impressora engole de três em três.', 'Dicionário Michaelis'],
    ['ct-a4', 'Quantos milímetros tem o lado maior de uma folha A4?', 'milímetros', 297, 'O menor tem duzentos e dez. Dobre sete vezes, se conseguir.', 'ISO 216'],
    ['ct-cnh', 'Com quantos pontos em um ano a carteira é suspensa, sem multa gravíssima?', 'pontos', 40, 'Com duas gravíssimas ou mais, o limite cai para vinte.', 'Código de Trânsito Brasileiro'],
    ['ct-cpf', 'Quantos dígitos tem o número do Cadastro de Pessoa Física?', 'dígitos', 11, 'Os dois últimos são só para conferir os nove primeiros.', 'Receita Federal'],
    ['ct-barras', 'Quantos dígitos tem o código de barras comum dos produtos no Brasil?', 'dígitos', 13, 'E a moça do caixa digita todos quando o leitor falha.', 'GS1 Brasil'],
    ['ct-clt', 'Quantas horas por semana é o limite da jornada comum na Constituição de 1988?', 'horas', 44, 'As do trajeto não entram, mas deviam.', 'Constituição Federal de 1988'],
    ['ct-fgts', 'Na demissão sem justa causa, a multa é de quantos por cento do Fundo de Garantia?', 'por cento', 40, 'O único momento em que quarenta por cento anima alguém.', 'Lei 8.036/1990'],
    ['ct-piano', 'Quantas teclas tem um piano comum, somando pretas e brancas?', 'teclas', 88, 'E todo mundo só sabe tocar o bife.', 'Britannica'],
    ['ct-piano-pretas', 'Quantas teclas pretas tem um piano comum?', 'teclas', 36, 'As brancas são cinquenta e duas. As mais usadas são as três do bife.', 'Britannica'],
    ['ct-pare', 'Quantos lados tem a placa de pare?', 'lados', 8, 'Octogonal para ser reconhecida até de costas. Não que adiante.', 'Código de Trânsito Brasileiro'],
    ['ct-soneca', 'Quantos minutos durava a soneca padrão do despertador do iPhone?', 'minutos', 9, 'Herança dos relógios antigos. Cinco sonecas e você perdeu o ônibus.', 'Apple'],
    ['ct-gauss', 'Quanto dá a soma de todos os números de um a cem?', 'no total', 5050, 'Gauss resolveu criança. Você abriu a calculadora.', 'Matemática: 100 × 101 ÷ 2'],
    ['ct-baralho', 'Quantas cartas tem um baralho comum, sem os coringas?', 'cartas', 52, 'E o sete de copas está sempre dobrado.', 'Britannica'],
    ['ct-polegada', 'Quantos milímetros cabem em dez polegadas?', 'milímetros', 254, 'A TV sempre parecia maior na loja.', 'Padrão internacional: 25,4 mm'],
    ['ct-aniversario', 'Com quantas pessoas a chance de dois aniversários iguais passa de metade?', 'pessoas', 23, 'Parece mentira. Façam o teste aqui na sala.', 'Paradoxo do aniversário'],
    ['ct-ferias', 'Quantos dias de férias dá um ano de carteira assinada, sem muitas faltas?', 'dias', 30, 'Que passam em uns quatro.', 'CLT, artigo 130'],
    ['ct-celsius', 'A quantos graus Fahrenheit a água ferve no nível do mar?', 'graus Fahrenheit', 212, 'Gringo olha a previsão de cem graus e acha normal.', 'NIST'],
    ['ct-cartao-milhao', 'Quantos dias inteiros se passam num milhão de segundos?', 'dias', 11, 'Já um bilhão de segundos dá quase trinta e dois anos.', 'Conta: 1.000.000 ÷ 86.400'],
  ],
  mundo: [
    ['mu-onu', 'Quantos países são membros das Nações Unidas?', 'países', 193, 'O último a entrar foi o Sudão do Sul, em 2011.', 'ONU, 2025'],
    ['mu-africa', 'Quantos países da África são membros das Nações Unidas?', 'países', 54, 'Quem chutou que a África é um país leva paulada em dobro.', 'ONU'],
    ['mu-russia', 'Quantos fusos horários tem a Rússia?', 'fusos', 11, 'Lá o Réveillon dura a noite toda, literalmente.', 'Governo da Rússia'],
    ['mu-ue', 'Quantos países tinha a União Europeia em 2025?', 'países', 27, 'Eram vinte e oito até o Reino Unido sair do grupo.', 'União Europeia, 2025'],
    ['mu-eua', 'Quantas listras tem a bandeira dos Estados Unidos?', 'listras', 13, 'Uma para cada colônia do começo.', 'Governo dos Estados Unidos'],
    ['mu-lua', 'Quantos quilômetros separam a Terra da Lua, em média?', 'quilômetros', 384400, 'De Uber, no dia trinta e um, dava o PIB de um país.', 'NASA'],
    ['mu-luz', 'Quantos quilômetros a luz percorre em um segundo, no vácuo?', 'quilômetros', 299792, 'Só perde para fofoca em grupo de família.', 'BIPM'],
    ['mu-som', 'Quantos metros por segundo o som percorre no ar, a vinte graus?', 'metros por segundo', 343, 'Por isso o fogo aparece antes do estouro.', 'Britannica'],
    ['mu-equador', 'Quantos quilômetros tem a volta da Terra pela linha do Equador?', 'quilômetros', 40075, 'Quarenta mil quilômetros e você encontra o ex logo na praia.', 'NASA'],
    ['mu-venus', 'Quantos dias da Terra Vênus leva para girar uma vez em torno de si?', 'dias', 243, 'O dia lá dura mais que o ano. Parece segunda-feira.', 'NASA'],
    ['mu-mercurio', 'Quantos dias da Terra dura um ano em Mercúrio?', 'dias', 88, 'Lá você faria aniversário quatro vezes por ano e ninguém ia.', 'NASA'],
    ['mu-netuno', 'Quantos anos da Terra Netuno leva para dar uma volta no Sol?', 'anos', 165, 'Desde que foi descoberto, completou uma volta só, em 2011.', 'NASA'],
    ['mu-china', 'Quantas estrelas tem a bandeira da China?', 'estrelas', 5, 'Uma grande e quatro pequenas em volta. Parece foto de família.', 'Governo da China'],
    ['mu-canada', 'Quantas pontas tem a folha na bandeira do Canadá?', 'pontas', 11, 'O número não quer dizer nada: só ficava mais bonito no vento.', 'Governo do Canadá'],
    ['mu-elementos', 'Quantos elementos tem a tabela periódica?', 'elementos', 118, 'E você só lembra do cantinho que rimava.', 'IUPAC'],
    ['mu-ouro', 'A quantos graus Celsius o ouro derrete?', 'graus Celsius', 1064, 'A sua aliança aguenta bem mais que o casamento.', 'Royal Society of Chemistry'],
    ['mu-mexico', 'Quantos estados tem o México, sem contar a capital?', 'estados', 31, 'A Cidade do México virou a unidade federativa de número trinta e dois.', 'Governo do México'],
  ],
}

export const QUESTIONS: readonly Question[] = [
  ...(Object.keys(ROWS) as Category[]).flatMap((cat) =>
    ROWS[cat].map(([id, text, unit, answer, fact, source]) => ({ id, cat, text, unit, answer, fact, source })),
  ),
  ...EXTRA_QUESTIONS,
]

/** Grandeza da resposta: o sorteio alterna, para nenhuma partida ser só de milhões. */
export type Size = 'pequena' | 'media' | 'grande'
export function sizeOf(question: Pick<Question, 'answer'>): Size {
  return question.answer < 1000 ? 'pequena' : question.answer < 100_000 ? 'media' : 'grande'
}

/** Perguntas parentes: só uma de cada família por partida. */
const FAMILIES: readonly (readonly string[])[] = [
  ['ga-megasena', 'x-ga-lotofacil', 'x-ga-quina', 'x-rv-mega', 'x-rv-quadra'],
  ['re-burj', 'x-re-burj-janelas', 'x-re-burj-degraus'],
  ['hi-eiffel', 'hi-eiffel-degraus', 'x-hi-rebites'],
  ['hi-titanic', 'tv-titanic', 'x-hi-titanic-fundo'],
  ['x-re-tenis', 'x-re-tenis-min'],
  ['x-ct-placa', 'x-ct-placa-velha'],
  ['x-ct-fila', 'x-ct-sofa'],
  ['x-ct-motos', 'x-ct-cg', 'x-ct-strada'],
  ['x-cm-pizza', 'x-cm-pepperoni'],
  ['x-cm-mc-brasil', 'x-cm-mc-china', 'x-cm-mixue'],
  ['x-fu-copa26-publico', 'x-fu-copa94', 'fu-maracanazo'],
  ['ga-tetris', 'x-ga-tetris'],
  ['ga-minecraft', 'x-ga-minecraft'],
  ['x-mu-suecia', 'x-mu-japao'],
  ['x-mu-linguas', 'x-mu-papua'],
]
const FAMILY_BY_ID = new Map(FAMILIES.flatMap((ids) => ids.map((id) => [id, ids[0]] as const)))

/** Os levantamentos do IBGE (nomes, rebanhos, colheita, Censo) também são famílias. */
export function familyOf(question: Pick<Question, 'id' | 'source'>): string {
  return FAMILY_BY_ID.get(question.id) ?? (question.source.startsWith('IBGE, ') ? question.source : question.id)
}

const BY_ID = new Map(QUESTIONS.map((question) => [question.id, question]))

export function questionById(id: string): Question | null {
  return BY_ID.get(id) ?? null
}
