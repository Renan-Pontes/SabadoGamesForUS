import { listasDe } from './ajuda'
import type { TopList } from './tipos'

/**
 * Listas a mais, conferidas na web em dezembro de 2026. Os ids começam com
 * "x-" para nunca bater com os dos arquivos por categoria.
 */

const mundo = listasDe('mundo')
const brasil = listasDe('brasil')
const natureza = listasDe('natureza')
const esporte = listasDe('esporte')
const cinemaTv = listasDe('cinema-tv')
const games = listasDe('games-internet')
const comida = listasDe('comida')
const cotidiano = listasDe('cotidiano')

const FAO = { fonte: 'FAO, via Our World in Data', ano: 2024 }
const PAM = { fonte: 'IBGE, Produção Agrícola Municipal', ano: 2025 }
const PPM = { fonte: 'IBGE, Pesquisa da Pecuária Municipal', ano: 2025 }
const CENSO = { fonte: 'IBGE, Censo 2022', ano: 2022 }

const DO_BRASIL: readonly TopList[] = [
  brasil('x-nomes-nascidos-anos-90', 1, 'Nomes mais comuns de quem nasceu nos anos 90 no Brasil', CENSO, `
    Maria = 564 mil
    Ana = 499 mil
    Lucas = 442 mil
    José | Zé = 401 mil
    Jéssica = 327 mil
    João = 318 mil
    Rafael | Rafa = 262 mil
    Bruno = 245 mil
    Gabriel | Biel = 238 mil
    Felipe | Filipe = 220 mil
  `),
  brasil('x-nomes-nascidos-anos-50', 1, 'Nomes mais comuns de quem nasceu nos anos 50 no Brasil', CENSO, `
    Maria = 2,26 milhões
    José | Zé = 904 mil
    Antônio | Toninho | Tonho = 407 mil
    João = 325 mil
    Francisco | Chico = 224 mil
    Ana = 164 mil
    Luiz | Luís = 159 mil
    Paulo = 133 mil
    Carlos = 125 mil
    Pedro = 103 mil
  `),
  brasil('x-estados-mais-mel', 3, 'Estados que mais produzem mel de abelha no Brasil', PPM, `
    Rio Grande do Sul | RS = 10,9 mil toneladas
    Paraná | PR = 10,7 mil
    Piauí | PI = 8,6 mil
    Minas Gerais | Minas | MG = 7,0 mil
    São Paulo | SP = 6,5 mil
    Ceará | CE = 5,2 mil
    Santa Catarina | SC = 4,84 mil
    Bahia | BA = 4,79 mil
    Maranhão | MA = 4,6 mil
    Pernambuco | PE = 1,1 mil
  `),
  brasil('x-estados-mais-bufalos', 3, 'Estados com mais búfalos do Brasil', PPM, `
    Pará | PA = 736 mil
    Amapá | AP = 346 mil
    Amazonas | AM = 174 mil
    São Paulo | SP = 113 mil
    Maranhão | MA = 97 mil
    Minas Gerais | Minas | MG = 94 mil
    Paraná | PR = 47 mil
    Rio Grande do Sul | RS = 44 mil
    Bahia | BA = 23 mil
    Goiás | GO = 21 mil
  `),
  brasil('x-estados-mais-mandioca', 2, 'Estados que mais produzem mandioca no Brasil', PAM, `
    Pará | PA = 3,99 milhões de toneladas
    Paraná | PR = 3,96 milhões
    São Paulo | SP = 1,65 milhão
    Mato Grosso do Sul | MS = 1,51 milhão
    Ceará | CE = 963 mil
    Bahia | BA = 951 mil
    Amazonas | AM = 818 mil
    Rio Grande do Sul | RS = 711 mil
    Minas Gerais | Minas | MG = 625 mil
    Alagoas | AL = 527 mil
  `),
  brasil('x-estados-mais-laranja', 2, 'Estados que mais produzem laranja no Brasil', PAM, `
    São Paulo | SP = 12,3 milhões de toneladas
    Minas Gerais | Minas | MG = 1,17 milhão
    Paraná | PR = 729 mil
    Bahia | BA = 698 mil
    Sergipe | SE = 478 mil
    Rio Grande do Sul | RS = 382 mil
    Pará | PA = 310 mil
    Goiás | GO = 182 mil
    Alagoas | AL = 94 mil
    Rio de Janeiro | Rio | RJ = 60 mil
  `),
  brasil('x-lavouras-do-brasil', 2, 'O que o Brasil mais colhe, em toneladas', PAM, `
    Cana-de-açúcar | Cana = 766 milhões de toneladas
    Soja = 165 milhões
    Milho = 141 milhões
    Mandioca | Aipim | Macaxeira = 20 milhões
    Laranja = 16,6 milhões
    Arroz = 12,7 milhões
    Algodão = 9,9 milhões
    Trigo = 7,9 milhões
    Banana = 7,3 milhões
    Sorgo = 5,4 milhões
  `),
]

const DO_MUNDO: readonly TopList[] = [
  mundo('x-paises-menos-populosos', 3, 'Países com menos gente do mundo', { fonte: 'Institutos dos países e ONU, via Wikipédia', ano: 2026 }, `
    Vaticano = 882 pessoas
    Tuvalu = 10,6 mil
    Nauru = 11,7 mil
    Palau = 16,7 mil
    San Marino | São Marinho = 34 mil
    Mônaco = 39 mil
    Liechtenstein = 41 mil
    Ilhas Marshall | Marshall = 42 mil
    São Cristóvão e Névis | São Cristóvão = 51 mil
    Dominica = 65 mil
  `),
  mundo('x-idh-mundo', 2, 'Maiores IDHs do mundo, contando Hong Kong', { fonte: 'ONU (PNUD), relatório de 2026', ano: 2025 }, `
    Islândia = 0,975
    Noruega = 0,973
    Suíça = 0,971
    Hong Kong = 0,970
    Dinamarca = 0,964
    Alemanha = 0,963
    Suécia = 0,962
    Austrália = 0,961
    Holanda | Países Baixos = 0,960
    Bélgica = 0,956
  `),
  mundo('x-europa-populacao', 1, 'Países mais populosos da Europa, sem Turquia nem Cazaquistão', { fonte: 'ONU', ano: 2025 }, `
    Rússia = 144 milhões
    Alemanha = 84 milhões
    Reino Unido | Inglaterra | Grã-Bretanha = 70 milhões
    França = 67 milhões
    Itália = 59 milhões
    Espanha = 48 milhões
    Ucrânia = 39 milhões
    Polônia = 38 milhões
    Romênia = 19 milhões
    Holanda | Países Baixos = 18 milhões
  `),
  mundo('x-portugues-lingua-oficial', 1, 'Os 10 lugares onde o português é língua oficial', { fonte: 'CPLP (nove países) e Macau' }, `
    Brasil = América do Sul
    Portugal = Europa
    Angola = África
    Moçambique = África
    Cabo Verde = África
    Guiné-Bissau = África
    São Tomé e Príncipe | São Tomé = África
    Guiné Equatorial = África, oficial desde 2010
    Timor-Leste | Timor = Ásia
    Macau = região da China
  `),
  mundo('x-patrimonios-unesco', 2, 'Países com mais Patrimônios Mundiais da Unesco', { fonte: 'Unesco', ano: 2026 }, `
    Itália = 62
    China = 61
    França = 56
    Alemanha = 55
    Espanha = 50
    Índia = 45
    México = 36
    Reino Unido | Inglaterra | Grã-Bretanha = 35
    Rússia = 33
    Irã = 30
  `),
  mundo('x-eua-cidades-populosas', 2, 'Cidades mais populosas dos Estados Unidos', { fonte: 'Censo dos Estados Unidos', ano: 2025 }, `
    Nova York | Nova Iorque = 8,58 milhões
    Los Angeles | LA = 3,87 milhões
    Chicago = 2,73 milhões
    Houston = 2,40 milhões
    Phoenix = 1,67 milhão
    Filadélfia | Philadelphia = 1,57 milhão
    San Antonio = 1,55 milhão
    San Diego = 1,41 milhão
    Dallas = 1,33 milhão
    Fort Worth = 1,03 milhão
  `),
  mundo('x-paises-mais-nobel', 2, 'Países com mais ganhadores do Prêmio Nobel (até 2026)', { fonte: 'Fundação Nobel, via Wikipédia', ano: 2026 }, `
    Estados Unidos | EUA | América = 426 ganhadores
    Reino Unido | Inglaterra | Grã-Bretanha = 143
    Alemanha = 116
    França = 78
    Japão = 34
    Suécia = 34
    Rússia | União Soviética = 30
    Canadá = 30
    Suíça = 27
    Áustria = 25
  `),
  mundo('x-paises-mais-petroleo', 1, 'Países que mais produzem petróleo', { fonte: 'Energy Institute', ano: 2024 }, `
    Estados Unidos | EUA | América
    Rússia
    Arábia Saudita
    Canadá
    Irã
    China
    Iraque
    Brasil = 8º, colado nos Emirados
    Emirados Árabes Unidos | Emirados Árabes | Emirados
    Kuwait | Kuaite
  `),
  mundo('x-paises-mais-internautas', 2, 'Países com mais gente usando a internet', { fonte: 'Banco Mundial e UIT, via Our World in Data', ano: 2024 }, `
    China = 1,30 bilhão
    Índia = 942 milhões
    Estados Unidos | EUA | América = 322 milhões
    Indonésia = 206 milhões
    Brasil = 179 milhões
    Paquistão = 144 milhões
    Rússia = 136 milhões
    México = 109 milhões
    Japão = 106 milhões
    Nigéria = 96 milhões
  `),
  mundo('x-paises-mais-energia-solar', 3, 'Países que mais geram energia solar', { fonte: 'Ember, via Our World in Data', ano: 2024 }, `
    China = 839 TWh
    Estados Unidos | EUA | América = 304 TWh
    Índia = 143 TWh
    Japão = 97 TWh
    Alemanha = 74 TWh
    Brasil = 71 TWh
    Espanha = 58 TWh
    Austrália = 50 TWh
    Itália = 36 TWh
    Coreia do Sul | Coreia = 33 TWh
  `),
]

const DE_BICHO: readonly TopList[] = [
  natureza('x-cachorros-mais-inteligentes', 1, 'Raças de cachorro mais inteligentes, no ranking de Stanley Coren', { fonte: 'Livro "A Inteligência dos Cães"' }, `
    Border collie = 1º lugar
    Poodle = 2º
    Pastor-alemão | Capa preta = 3º
    Golden retriever | Golden = 4º
    Doberman | Dobermann = 5º
    Pastor de Shetland | Sheltie = 6º, parece uma mini Lassie
    Labrador | Labrador retriever = 7º
    Papillon = 8º, o das orelhas de borboleta
    Rottweiler = 9º
    Boiadeiro australiano | Blue heeler | Australian cattle dog = 10º, a raça da Bluey
  `),
]

const DE_ESPORTE: readonly TopList[] = [
  esporte('x-copa-2026-classificacao', 2, 'Os 10 primeiros colocados da Copa de 2026', { fonte: 'FIFA (classificação final)', ano: 2026 }, `
    Espanha = campeã
    Argentina = vice
    Inglaterra = 3º lugar
    França = 4º lugar
    Noruega = 5º lugar
    Bélgica = 6º lugar
    Marrocos = 7º lugar
    Suíça = 8º lugar
    México = 9º lugar
    Colômbia = 10º, uma posição acima do Brasil
  `),
  esporte('x-sedes-copa-2002-a-2026', 1, 'Os 10 países que receberam as Copas de 2002 a 2026', { fonte: 'FIFA', ano: 2026 }, `
    Coreia do Sul | Coreia = 2002
    Japão = 2002
    Alemanha = 2006
    África do Sul = 2010
    Brasil = 2014
    Rússia = 2018
    Catar | Qatar = 2022
    Estados Unidos | EUA = 2026
    México = 2026
    Canadá = 2026
  `),
  esporte('x-f1-mais-poles', 2, 'Pilotos com mais poles na Fórmula 1 (até 2026)', { fonte: 'Fórmula 1', ano: 2026 }, `
    Lewis Hamilton | Hamilton = 105 poles
    Michael Schumacher | Schumacher = 68
    Ayrton Senna | Senna = 65
    Sebastian Vettel | Vettel = 57
    Max Verstappen | Verstappen = 51
    Jim Clark | Clark = 33
    Alain Prost | Prost = 33
    Nigel Mansell | Mansell = 32
    Nico Rosberg | Rosberg = 30
    Juan Manuel Fangio | Fangio = 29
  `),
  esporte('x-clubes-mais-finais-champions', 2, 'Clubes com mais finais de Champions League (até 2026)', { fonte: 'UEFA, desde a Copa dos Campeões', ano: 2026 }, `
    Real Madrid = 18 finais, 15 títulos
    Milan = 11 finais, 7 títulos
    Bayern de Munique | Bayern = 11 finais, 6 títulos
    Liverpool = 10 finais, 6 títulos
    Juventus | Juve = 9 finais, 2 títulos
    Barcelona | Barça = 8 finais, 5 títulos
    Benfica = 7 finais, 2 títulos
    Inter de Milão | Inter | Internazionale = 7 finais, 3 títulos
    Ajax = 6 finais, 4 títulos
    Manchester United | United = 5 finais, 3 títulos
  `),
  esporte('x-clubes-mais-ricos', 1, 'Clubes de futebol que mais faturam no mundo', { fonte: 'Deloitte, temporada 2024/25', ano: 2025 }, `
    Real Madrid = 1,16 bilhão de euros
    Barcelona | Barça = 975 milhões
    Bayern de Munique | Bayern = 861 milhões
    Paris Saint-Germain | PSG = 837 milhões
    Liverpool = 836 milhões
    Manchester City | City = 829 milhões
    Arsenal = 822 milhões
    Manchester United | United = 793 milhões
    Tottenham = 673 milhões
    Chelsea = 584 milhões
  `),
  esporte('x-paris-2024-quadro', 1, 'Os 10 primeiros do quadro de medalhas de Paris 2024', { fonte: 'Comitê Olímpico Internacional', ano: 2024 }, `
    Estados Unidos | EUA = 40 ouros, 126 medalhas
    China = 40 ouros, 91 medalhas
    Japão = 20 ouros
    Austrália = 18 ouros
    França = 16 ouros, a dona da casa
    Holanda | Países Baixos = 15 ouros
    Reino Unido | Grã-Bretanha | Inglaterra = 14 ouros
    Coreia do Sul | Coreia = 13 ouros
    Itália = 12 ouros
    Alemanha = 12 ouros
  `),
  esporte('x-rio-2016-quadro', 2, 'Os 10 primeiros do quadro de medalhas da Rio 2016', { fonte: 'Comitê Olímpico Internacional', ano: 2016 }, `
    Estados Unidos | EUA = 46 ouros
    Reino Unido | Grã-Bretanha | Inglaterra = 27 ouros
    China = 26 ouros
    Rússia = 19 ouros
    Alemanha = 17 ouros
    Japão = 12 ouros
    França = 10 ouros
    Coreia do Sul | Coreia = 9 ouros
    Itália = 8 ouros
    Austrália = 8 ouros; o Brasil ficou em 13º, com 7
  `),
]

const DE_TELA: readonly TopList[] = [
  cinemaTv('x-novelas-das-oito-anos-90', 2, 'Novelas das oito da Globo: 10 a partir de A Próxima Vítima, em ordem', { fonte: 'Memória Globo (estreias)' }, `
    A Próxima Vítima = 1995
    Explode Coração = 1995
    O Fim do Mundo = 1996
    O Rei do Gado | Rei do Gado = 1996
    A Indomada = 1997
    Por Amor = 1997
    Torre de Babel = 1998
    Suave Veneno = 1999
    Terra Nostra = 1999
    Laços de Família = 2000
  `),
  cinemaTv('x-novelas-das-oito-anos-2000', 1, 'Novelas das oito da Globo: 10 a partir de O Clone, em ordem', { fonte: 'Memória Globo (estreias)' }, `
    O Clone | Clone = 2001
    Esperança = 2002
    Mulheres Apaixonadas = fevereiro de 2003
    Celebridade = outubro de 2003
    Senhora do Destino = 2004
    América = março de 2005
    Belíssima = novembro de 2005
    Páginas da Vida = 2006
    Paraíso Tropical = março de 2007
    Duas Caras = outubro de 2007
  `),
  cinemaTv('x-filmes-dc', 2, '10 primeiros filmes do universo DC iniciado em O Homem de Aço', { fonte: 'Warner Bros. (sem a versão estendida do Snyder)' }, `
    O Homem de Aço | Homem de Aço = 2013
    Batman vs Superman | Batman vs Superman: A Origem da Justiça = 2016
    Esquadrão Suicida = 2016
    Mulher-Maravilha | Mulher Maravilha 1 = 2017
    Liga da Justiça = 2017
    Aquaman = 2018
    Shazam! = 2019
    Aves de Rapina | Arlequina = fevereiro de 2020
    Mulher-Maravilha 1984 | Mulher Maravilha 2 = dezembro de 2020
    O Esquadrão Suicida | Esquadrão Suicida 2 = 2021
  `),
  cinemaTv('x-series-de-filmes-bilheteria', 2, 'Séries de filmes com maior bilheteria somada da história', { fonte: 'The Numbers, via Wikipédia', ano: 2026 }, `
    Universo Marvel | Marvel | MCU = US$ 36 bilhões
    Homem-Aranha = US$ 13,7 bilhões
    Star Wars | Guerra nas Estrelas = US$ 10,7 bilhões
    Harry Potter | Mundo Bruxo | Animais Fantásticos = US$ 9,7 bilhões
    Vingadores | Os Vingadores = US$ 9,2 bilhões
    James Bond | 007 = US$ 7,8 bilhões
    X-Men | Deadpool | Wolverine = US$ 7,4 bilhões
    Velozes e Furiosos = US$ 7,3 bilhões
    Universo DC | DC | Liga da Justiça = US$ 7,20 bilhões
    Batman = US$ 7,19 bilhões
  `),
  games('x-linguas-da-internet', 2, 'Línguas mais usadas nos sites da internet', { fonte: 'W3Techs, dezembro', ano: 2025 }, `
    Inglês = 49%
    Espanhol | Castelhano = 6,0%
    Alemão = 5,9%
    Japonês = 5,1%
    Francês = 4,5%
    Português = 4,1%
    Russo = 3,7%
    Italiano = 2,8%
    Holandês | Neerlandês = 2,2%
    Polonês = 1,8%
  `),
  games('x-senhas-brasileiras', 3, 'Senhas mais usadas pelos brasileiros em 2025', { fonte: 'NordPass', ano: 2025 }, `
    admin = se for a sua, troque hoje
    123456 | Um a seis
    12345678 | Um a oito
    102030 | Dez vinte trinta
    123456789 | Um a nove
    12345 | Um a cinco
    12345678910 | Um a dez
    123mudar | Um dois três mudar = e ninguém mudou
    10203040 | Dez vinte trinta quarenta
    gvt12345 | GVT = senha antiga de roteador
  `),
]

const DE_MESA_E_DIA_A_DIA: readonly TopList[] = [
  comida('x-marcas-da-despensa', 1, 'Marcas mais escolhidas pelos brasileiros nas compras de casa', { fonte: 'Brand Footprint, Worldpanel', ano: 2026 }, `
    Coca-Cola | Coca = 1º lugar
    Ypê = 2º, limpeza
    Perdigão = 3º
    Sadia = 4º
    Seara = 5º
    Italac = 6º, laticínios
    Colgate = 7º
    Maratá = 8º, café e sucos
    Piracanjuba = 9º, laticínios
    Aurora = 10º
  `),
  comida('x-paises-mais-mcdonalds', 1, "Países com mais lojas do McDonald's", { fonte: "McDonald's, fim de 2025", ano: 2025 }, `
    Estados Unidos | EUA | América = 13.697
    China = 7.740
    Japão = 3.025
    França = 1.629
    Canadá = 1.520
    Reino Unido | Inglaterra | Grã-Bretanha = 1.505
    Alemanha = 1.382
    Brasil = 1.230
    Austrália = 1.076
    Filipinas = 851
  `),
  comida('x-produtores-mandioca', 3, 'Países que mais produzem mandioca', FAO, `
    Nigéria = 62,6 milhões de toneladas
    República Democrática do Congo | Congo | RD Congo = 46,6 milhões
    Tailândia = 28,6 milhões
    Gana = 27,9 milhões
    Brasil = 19,1 milhões
    Indonésia = 15,6 milhões
    Camboja = 14,3 milhões
    Angola = 11,9 milhões
    Vietnã = 10,53 milhões
    Tanzânia = 10,53 milhões
  `),
  cotidiano('x-parques-mais-visitados', 2, 'Parques temáticos mais visitados do mundo', { fonte: 'TEA', ano: 2024 }, `
    Magic Kingdom | Parque do castelo da Disney = Orlando, 17,8 milhões
    Disneyland da Califórnia | Disneyland | Disneylândia = 17,3 milhões
    Universal do Japão | Universal de Osaka | Universal Studios Japan = Osaka, 16 milhões
    Disneyland de Tóquio | Tokyo Disneyland = 15,1 milhões
    Disneyland de Xangai | Shanghai Disneyland = 14,7 milhões
    Chimelong Ocean Kingdom | Chimelong = China, 12,6 milhões
    Tokyo DisneySea | DisneySea = Tóquio, 12,4 milhões
    Epcot = Orlando, 12,1 milhões
    Hollywood Studios = Orlando, 10,3 milhões
    Disneyland de Paris | Euro Disney | Disney Paris = 10,2 milhões
  `),
  cotidiano('x-letras-mais-usadas-portugues', 2, 'Letras mais usadas em textos em português', { fonte: 'Frequência de letras, via Wikipédia' }, `
    A = 14,6%
    E = 12,6%
    O = 10,7%
    S | Esse = 7,8%
    R | Erre = 6,5%
    I = 6,2%
    N | Ene = 5,1%
    D | Dê = 5,0%
    M | Eme = 4,7%
    U = 4,6%
  `),
  cotidiano('x-letras-mais-usadas-ingles', 3, 'Letras mais usadas em textos em inglês', { fonte: 'Frequência de letras, via Wikipédia' }, `
    E = 12,7%
    T | Tê = 9,1%
    A = 8,2%
    O = 7,5%
    I = 7,0%
    N | Ene = 6,7%
    S | Esse = 6,3%
    H | Agá = 6,1%
    R | Erre = 6,0%
    D | Dê = 4,3%
  `),
  cotidiano('x-tabuada-do-9', 1, 'Tabuada do 9, do 9 × 1 ao 9 × 10', { fonte: 'Matemática' }, `
    9 | Nove = 9 × 1
    18 | Dezoito = 9 × 2
    27 | Vinte e sete = 9 × 3
    36 | Trinta e seis = 9 × 4
    45 | Quarenta e cinco = 9 × 5
    54 | Cinquenta e quatro = 9 × 6
    63 | Sessenta e três = 9 × 7
    72 | Setenta e dois = 9 × 8
    81 | Oitenta e um = 9 × 9
    90 | Noventa = 9 × 10
  `),
]

export const EXTRA_LISTS: readonly TopList[] = [
  ...DO_BRASIL,
  ...DO_MUNDO,
  ...DE_BICHO,
  ...DE_ESPORTE,
  ...DE_TELA,
  ...DE_MESA_E_DIA_A_DIA,
]
