import { listasDe } from './ajuda'

const lista = listasDe('esporte')

export const ESPORTE = [
  lista('primeiras-sedes-copa', 2, 'Sedes das 10 primeiras Copas do Mundo', { fonte: 'FIFA' }, `
    Uruguai = 1930
    Itália = 1934
    França = 1938
    Brasil = 1950
    Suíça = 1954
    Suécia = 1958
    Chile = 1962
    Inglaterra = 1966
    México = 1970
    Alemanha | Alemanha Ocidental = 1974
  `),
  lista('ultimas-sedes-olimpiadas', 1, 'Sedes das 10 últimas Olimpíadas de verão (até 2024)', { fonte: 'Comitê Olímpico Internacional', ano: 2024 }, `
    Paris | França = 2024
    Tóquio | Japão = 2020, disputada em 2021
    Rio de Janeiro | Rio | Brasil = 2016
    Londres | Inglaterra = 2012
    Pequim | China = 2008
    Atenas | Grécia = 2004
    Sydney | Austrália = 2000
    Atlanta | Estados Unidos = 1996
    Barcelona | Espanha = 1992
    Seul | Coreia do Sul = 1988
  `),
  lista('selecao-2002-camisas', 1, 'Seleção do penta, em 2002: camisas 1 a 10', { fonte: 'FIFA / CBF' }, `
    Marcos = camisa 1
    Cafu = camisa 2
    Lúcio = camisa 3
    Roque Júnior = camisa 4
    Edmílson = camisa 5
    Roberto Carlos = camisa 6
    Ricardinho = camisa 7
    Gilberto Silva = camisa 8
    Ronaldo | Ronaldo Fenômeno | Fenômeno = camisa 9
    Rivaldo = camisa 10
  `),
  lista('selecao-1994-camisas', 2, 'Seleção do tetra, em 1994: camisas 1 a 10', { fonte: 'FIFA / CBF' }, `
    Taffarel = camisa 1
    Jorginho = camisa 2
    Ricardo Rocha = camisa 3
    Ronaldão = camisa 4
    Mauro Silva = camisa 5
    Branco = camisa 6
    Bebeto = camisa 7
    Dunga = camisa 8
    Zinho = camisa 9
    Raí = camisa 10
  `),
  lista('selecao-1970-camisas', 3, 'Seleção do tri, em 1970: camisas 1 a 10', { fonte: 'FIFA / CBF' }, `
    Félix = camisa 1
    Brito = camisa 2
    Wilson Piazza | Piazza = camisa 3
    Carlos Alberto Torres | Carlos Alberto | Capita = camisa 4
    Clodoaldo = camisa 5
    Marco Antônio = camisa 6
    Jairzinho = camisa 7
    Gérson = camisa 8
    Tostão = camisa 9
    Pelé = camisa 10
  `),
  lista('selecao-2014-camisas', 1, 'Seleção da Copa de 2014: camisas 1 a 10', { fonte: 'FIFA / CBF' }, `
    Jefferson = camisa 1
    Daniel Alves | Dani Alves = camisa 2
    Thiago Silva = camisa 3
    David Luiz = camisa 4
    Fernandinho = camisa 5
    Marcelo = camisa 6
    Hulk = camisa 7
    Paulinho = camisa 8
    Fred = camisa 9
    Neymar = camisa 10
  `),
  lista('decatlo', 3, 'As 10 provas do decatlo masculino, na ordem', { fonte: 'World Athletics' }, `
    100 metros rasos | 100 metros | Cem metros = 1º dia
    Salto em distância = 1º dia
    Arremesso de peso | Peso = 1º dia
    Salto em altura = 1º dia
    400 metros rasos | 400 metros | Quatrocentos metros = 1º dia
    110 metros com barreiras | Barreiras = 2º dia
    Lançamento de disco | Disco = 2º dia
    Salto com vara | Vara = 2º dia
    Lançamento de dardo | Dardo = 2º dia
    1500 metros | Mil e quinhentos metros = 2º dia
  `),
  lista('primeiros-campeoes-brasileiros', 3, '10 primeiros clubes diferentes a ganhar o Campeonato Brasileiro', { fonte: 'CBF (títulos unificados)' }, `
    Atlético Mineiro | Atlético-MG | Galo = 1937
    Bahia = 1959
    Palmeiras = 1960
    Santos = 1961
    Cruzeiro = 1966
    Botafogo = 1968
    Fluminense = 1970
    Vasco | Vasco da Gama = 1974
    Internacional | Inter = 1975
    São Paulo = 1977
  `),
  lista('clubes-titulos-nacionais', 1, 'Clubes brasileiros com mais títulos nacionais (até 2026)', { fonte: 'CBF, via Wikipédia', ano: 2026 }, `
    Palmeiras = 19 títulos
    Flamengo | Mengão = 18, ou 19 contando 1987
    Corinthians | Timão = 13
    Cruzeiro = 10
    Santos = 9
    Grêmio = 8
    São Paulo = 8
    Atlético Mineiro | Atlético-MG | Galo = 7
    Vasco | Vasco da Gama = 5
    Fluminense | Flu = 5
  `),
  lista('clubes-titulos-internacionais', 1, 'Clubes brasileiros com mais títulos internacionais (até 2026)', { fonte: 'FIFA e CONMEBOL, via Wikipédia', ano: 2026 }, `
    São Paulo = 12 títulos
    Santos = 8
    Flamengo | Mengão = 8
    Cruzeiro = 7
    Internacional | Inter = 7
    Palmeiras = 7
    Grêmio = 6
    Vasco | Vasco da Gama = 4
    Corinthians | Timão = 4
    Atlético Mineiro | Atlético-MG | Galo = 4
  `),
  lista('selecoes-mais-copas', 1, 'Seleções com mais participações em Copas do Mundo (até 2026)', { fonte: 'FIFA', ano: 2026 }, `
    Brasil = 23, todas
    Alemanha = 21
    Argentina = 19
    Itália = 18
    México = 18
    Espanha = 17
    Inglaterra = 17
    França = 17
    Bélgica = 15
    Uruguai = 15
  `),
  lista('selecoes-mais-pontos-copas', 1, 'Seleções com mais pontos somando todas as Copas (até 2026)', { fonte: 'FIFA (3 pontos por vitória)', ano: 2026 }, `
    Brasil = 257 pontos
    Alemanha = 232
    Argentina = 179
    Itália = 156
    França = 149
    Inglaterra = 137
    Espanha = 132
    Holanda | Países Baixos = 112
    Uruguai = 90
    Bélgica = 84
  `),
  lista('gols-por-selecao', 1, 'Homens com mais gols por seleções de futebol (até 2026)', { fonte: 'FIFA / RSSSF', ano: 2026 }, `
    Cristiano Ronaldo | CR7 = Portugal, 146 gols
    Lionel Messi | Messi = Argentina, 126
    Ali Daei = Irã, 108
    Sunil Chhetri | Chhetri = Índia, 95
    Romelu Lukaku | Lukaku = Bélgica, 94
    Harry Kane | Kane = Inglaterra, 93
    Robert Lewandowski | Lewandowski = Polônia, 92
    Mokhtar Dahari = Malásia, 89
    Ali Mabkhout | Mabkhout = Emirados Árabes, 85
    Ferenc Puskás | Puskás = Hungria, 84
  `),
  lista('ouros-olimpiadas-verao', 1, 'Países com mais ouros na história das Olimpíadas de verão (até 2024)', { fonte: 'COI (União Soviética em separado)', ano: 2024 }, `
    Estados Unidos | EUA = 1.106 ouros
    União Soviética | URSS = 395
    Reino Unido | Grã-Bretanha | Inglaterra = 303
    China = 303, com menos pratas
    França = 243
    Itália = 229
    Alemanha = 214
    Japão = 189
    Hungria = 187
    Austrália = 180
  `),
  lista('ouros-olimpiadas-inverno', 3, 'Países com mais ouros nas Olimpíadas de inverno (até 2026)', { fonte: 'COI (União Soviética em separado)', ano: 2026 }, `
    Noruega = 166 ouros
    Estados Unidos | EUA = 126
    Alemanha = 113
    Canadá = 82
    União Soviética | URSS = 78
    Áustria = 76
    Suécia = 73
    Suíça = 69
    Holanda | Países Baixos = 63
    Itália = 52
  `),
  lista('bola-de-ouro-ultimos', 1, 'Últimos 10 jogadores diferentes a ganhar a Bola de Ouro (até 2026)', { fonte: 'France Football', ano: 2026 }, `
    Harry Kane | Kane = 2026
    Ousmane Dembélé | Dembélé = 2025
    Rodri = 2024
    Lionel Messi | Messi = a última em 2023
    Karim Benzema | Benzema = 2022
    Luka Modrić | Modric = 2018
    Cristiano Ronaldo | CR7 = a última em 2017
    Kaká = 2007
    Fabio Cannavaro | Cannavaro = 2006
    Ronaldinho Gaúcho | Ronaldinho = 2005
  `),
  lista('campeoes-f1-ultimos', 2, 'Últimos 10 pilotos diferentes campeões da Fórmula 1 (até 2026)', { fonte: 'FIA', ano: 2026 }, `
    Kimi Antonelli | Antonelli = 2026
    Lando Norris | Norris = 2025
    Max Verstappen | Verstappen = o último em 2024
    Lewis Hamilton | Hamilton = o último em 2020
    Nico Rosberg | Rosberg = 2016
    Sebastian Vettel | Vettel = o último em 2013
    Jenson Button | Button = 2009
    Kimi Räikkönen | Raikkonen = 2007
    Fernando Alonso | Alonso = o último em 2006
    Michael Schumacher | Schumacher = o último em 2004
  `),
  lista('primeiros-campeoes-da-europa', 3, '10 primeiros clubes diferentes a ganhar a Champions League', { fonte: 'UEFA (desde a Copa dos Campeões)' }, `
    Real Madrid = 1956
    Benfica = 1961
    Milan = 1963
    Inter de Milão | Inter | Internazionale = 1964
    Celtic = 1967
    Manchester United = 1968
    Feyenoord = 1970
    Ajax = 1971
    Bayern de Munique | Bayern = 1974
    Liverpool = 1977
  `),
  lista('brasileirao-2026', 1, 'Os 10 primeiros colocados do Brasileirão de 2026', { fonte: 'CBF', ano: 2026 }, `
    Flamengo | Mengão = campeão, 82 pontos
    Palmeiras = 75 pontos
    Cruzeiro = 72
    Fluminense | Flu = 63
    Bahia = 60
    Athletico Paranaense | Athletico-PR | Athletico | Furacão = 58
    Santos = 56
    Bragantino | Red Bull Bragantino = 53
    Vasco | Vasco da Gama = 53
    Atlético Mineiro | Atlético-MG | Galo = 52
  `),
  lista('brasileirao-2025', 1, 'Os 10 primeiros colocados do Brasileirão de 2025', { fonte: 'CBF', ano: 2025 }, `
    Flamengo | Mengão = campeão, 79 pontos
    Palmeiras = 76 pontos
    Cruzeiro = 70
    Mirassol = 67
    Fluminense | Flu = 64
    Botafogo = 63
    Bahia = 60
    São Paulo = 51
    Grêmio = 49
    Bragantino | Red Bull Bragantino = 48
  `),
  lista('selecao-2026-camisas', 1, 'Seleção da Copa de 2026: camisas 1 a 10', { fonte: 'FIFA / CBF', ano: 2026 }, `
    Alisson = camisa 1
    Éderson | Éderson Silva = camisa 2, o volante da Atalanta
    Gabriel Magalhães = camisa 3
    Marquinhos = camisa 4
    Casemiro = camisa 5
    Alex Sandro = camisa 6
    Vini Jr. | Vinícius Júnior | Vinícius Jr | Vini = camisa 7
    Bruno Guimarães = camisa 8
    Matheus Cunha = camisa 9
    Neymar = camisa 10
  `),
  lista('maiores-estadios-brasil', 1, 'Maiores estádios de futebol do Brasil em capacidade', { fonte: 'CBF e clubes, via Wikipédia', ano: 2026 }, `
    Maracanã = Rio de Janeiro, 78.838
    Mané Garrincha = Brasília, 72.788
    Morumbi | MorumBIS = São Paulo, 72.039
    Castelão | Arena Castelão = Fortaleza, 63.903
    Mineirão = Belo Horizonte, 61.846
    Arruda = Recife, 60.044
    Arena do Grêmio = Porto Alegre, 55.662
    Mangueirão = Belém, 53.645
    Parque do Sabiá = Uberlândia, 53.000
    Beira-Rio = Porto Alegre, 50.942
  `),
  lista('brasileiros-campeoes-libertadores', 1, '10 primeiros clubes brasileiros a ganhar a Libertadores', { fonte: 'Conmebol' }, `
    Santos = 1962
    Cruzeiro = 1976
    Flamengo = 1981
    Grêmio = 1983
    São Paulo = 1992
    Vasco | Vasco da Gama = 1998
    Palmeiras = 1999
    Internacional | Inter = 2006
    Corinthians = 2012
    Atlético Mineiro | Atlético-MG | Galo = 2013
  `),
  lista('primeiros-campeoes-copa-do-brasil', 2, '10 primeiros clubes diferentes a ganhar a Copa do Brasil', { fonte: 'CBF' }, `
    Grêmio = 1989
    Flamengo = 1990
    Criciúma = 1991
    Internacional | Inter = 1992
    Cruzeiro = 1993
    Corinthians = 1995
    Palmeiras = 1998
    Juventude = 1999
    Santo André = 2004
    Paulista | Paulista de Jundiaí = 2005
  `),
  lista('bolas-da-copa', 2, 'Bolas das 10 últimas Copas (até 2026)', { fonte: 'FIFA / Adidas', ano: 2026 }, `
    Trionda = 2026
    Al Rihla = 2022
    Telstar 18 | Telstar = 2018
    Brazuca = 2014
    Jabulani = 2010
    Teamgeist = 2006
    Fevernova = 2002
    Tricolore | Tricolor = 1998
    Questra = 1994
    Etrusco | Etrusco Unico = 1990
  `),
  lista('mascotes-da-copa', 2, 'Mascotes das 10 últimas Copas (até 2026)', { fonte: 'FIFA', ano: 2026 }, `
    Maple, Zayu e Clutch | Maple | Zayu | Clutch = 2026, vale qualquer um dos três
    La'eeb | Laib = 2022, o lenço
    Zabivaka = 2018, o lobo
    Fuleco = 2014, o tatu-bola
    Zakumi = 2010, o leopardo
    Goleo | Goleo VI | Pille = 2006, o leão
    Ato, Kaz e Nik | Ato | Kaz | Nik | Spheriks = 2002, os bonecos do futuro
    Footix = 1998, o galo
    Striker = 1994, o cachorro
    Ciao = 1990, o boneco de cubos
  `),
  lista('selecao-2022-camisas', 1, 'Seleção da Copa de 2022: camisas 1 a 10', { fonte: 'FIFA / CBF' }, `
    Alisson = camisa 1
    Danilo = camisa 2
    Thiago Silva = camisa 3
    Marquinhos = camisa 4
    Casemiro = camisa 5
    Alex Sandro = camisa 6
    Lucas Paquetá | Paquetá = camisa 7
    Fred = camisa 8
    Richarlison | Pombo = camisa 9
    Neymar = camisa 10
  `),
  lista('selecao-2006-camisas', 1, 'Seleção da Copa de 2006: camisas 1 a 10', { fonte: 'FIFA / CBF' }, `
    Dida = camisa 1
    Cafu = camisa 2
    Lúcio = camisa 3
    Juan = camisa 4
    Emerson = camisa 5
    Roberto Carlos = camisa 6
    Adriano | Imperador = camisa 7
    Kaká = camisa 8
    Ronaldo | Fenômeno | Ronaldo Fenômeno = camisa 9
    Ronaldinho Gaúcho | Ronaldinho = camisa 10
  `),
  lista('selecao-1982-camisas', 3, 'Seleção da Copa de 1982: camisas 1 a 10', { fonte: 'FIFA / CBF' }, `
    Waldir Peres = camisa 1
    Leandro = camisa 2
    Oscar = camisa 3
    Luizinho = camisa 4
    Toninho Cerezo | Cerezo = camisa 5
    Júnior = camisa 6
    Paulo Isidoro = camisa 7
    Sócrates | Doutor Sócrates = camisa 8
    Serginho Chulapa | Serginho = camisa 9
    Zico | Galinho = camisa 10
  `),
  lista('ranking-fifa', 1, 'Melhores seleções do ranking da FIFA no fim de 2026', { fonte: 'FIFA, ranking masculino de novembro', ano: 2026 }, `
    Espanha = 1º
    Argentina = 2º
    França = 3º
    Inglaterra = 4º
    Marrocos = 5º
    Portugal = 6º
    Brasil = 7º
    Bélgica = 8º
    Holanda | Países Baixos = 9º
    Colômbia = 10º
  `),
  lista('maiores-cestinhas-nba', 2, 'Maiores pontuadores da história da NBA (dezembro de 2026)', { fonte: 'NBA', ano: 2026 }, `
    LeBron James | LeBron = 43.850 pontos
    Kareem Abdul-Jabbar | Kareem = 38.387
    Karl Malone = 36.928
    Kobe Bryant | Kobe = 33.643
    Kevin Durant | Durant = 33.245
    Michael Jordan | Jordan = 32.292
    Dirk Nowitzki | Nowitzki = 31.560
    Wilt Chamberlain = 31.419
    James Harden | Harden = 29.897
    Shaquille O'Neal | Shaq = 28.596
  `),
]
