import { listasDe } from './ajuda'

const lista = listasDe('cinema-tv')

export const CINEMA_TV = [
  lista('primeiros-filmes-marvel', 1, '10 primeiros filmes do Universo Marvel, por lançamento', { fonte: 'Marvel Studios' }, `
    Homem de Ferro | Homem de Ferro 1 = 2008
    O Incrível Hulk | Hulk = 2008
    Homem de Ferro 2 = 2010
    Thor | Thor 1 = 2011
    Capitão América: O Primeiro Vingador | Capitão América | Capitão América 1 = 2011
    Os Vingadores | Vingadores | Vingadores 1 = 2012
    Homem de Ferro 3 = 2013
    Thor: O Mundo Sombrio | Thor 2 = 2013
    Capitão América: O Soldado Invernal | Soldado Invernal | Capitão América 2 = 2014
    Guardiões da Galáxia | Guardiões 1 = 2014
  `),
  lista('filmes-marvel-11-a-20', 1, 'Filmes 11 ao 20 do Universo Marvel, por lançamento', { fonte: 'Marvel Studios' }, `
    Vingadores: Era de Ultron | Era de Ultron | Vingadores 2 = 2015
    Homem-Formiga | Homem-Formiga 1 = 2015
    Capitão América: Guerra Civil | Guerra Civil | Capitão América 3 = 2016
    Doutor Estranho = 2016
    Guardiões da Galáxia Vol. 2 | Guardiões 2 = 2017
    Homem-Aranha: De Volta ao Lar | De Volta ao Lar | Homem-Aranha = 2017
    Thor: Ragnarok | Ragnarok | Thor 3 = 2017
    Pantera Negra = 2018
    Vingadores: Guerra Infinita | Guerra Infinita | Vingadores 3 = 2018
    Homem-Formiga e a Vespa | Homem-Formiga 2 = 2018
  `),
  lista('primeiros-filmes-pixar', 1, '10 primeiros filmes da Pixar, por lançamento', { fonte: 'Pixar' }, `
    Toy Story | Toy Story 1 = 1995
    Vida de Inseto = 1998
    Toy Story 2 = 1999
    Monstros S.A. | Monstros SA = 2001
    Procurando Nemo | Nemo = 2003
    Os Incríveis | Incríveis = 2004
    Carros | Carros 1 = 2006
    Ratatouille = 2007
    WALL-E | Wally = 2008
    Up: Altas Aventuras | Up = 2009
  `),
  lista('primeiras-animacoes-disney', 2, '10 primeiros longas de animação da Disney, por lançamento', { fonte: 'Walt Disney Animation Studios' }, `
    Branca de Neve e os Sete Anões | Branca de Neve = 1937
    Pinóquio = 1940
    Fantasia = 1940
    Dumbo = 1941
    Bambi = 1942
    Alô, Amigos = 1942, estreia do Zé Carioca
    Você Já Foi à Bahia? | Os Três Cavaleiros = 1944
    Música, Maestro! = 1946
    Como É Bom se Divertir | Bongo = 1947
    Tempo de Melodia | Ritmo e Melodia = 1948
  `),
  lista('renascimento-disney', 1, 'Animações clássicas da Disney dos anos 90: de Ariel a Tarzan, em ordem', { fonte: 'Renascimento da Disney, 1989–1999' }, `
    A Pequena Sereia | Pequena Sereia | Ariel = 1989
    Bernardo e Bianca na Terra dos Cangurus | Bernardo e Bianca = 1990
    A Bela e a Fera | Bela e a Fera = 1991
    Aladdin = 1992
    O Rei Leão | Rei Leão = 1994
    Pocahontas = 1995
    O Corcunda de Notre Dame | Corcunda de Notre Dame = 1996
    Hércules = 1997
    Mulan = 1998
    Tarzan = 1999
  `),
  lista('animacoes-disney-desde-enrolados', 1, 'Animações dos estúdios Disney: 10 a partir de Enrolados (sem Pixar)', { fonte: 'Walt Disney Animation Studios' }, `
    Enrolados | Rapunzel = 2010
    O Ursinho Pooh | Ursinho Pooh | Ursinho Puff = 2011
    Detona Ralph = 2012
    Frozen: Uma Aventura Congelante | Frozen | Frozen 1 = 2013
    Operação Big Hero | Big Hero | Baymax = 2014
    Zootopia | Zootopia 1 = 2016
    Moana | Moana 1 = 2016
    WiFi Ralph | Detona Ralph 2 = 2018
    Frozen 2 = 2019
    Raya e o Último Dragão | Raya = 2021
  `),
  lista('primeiras-princesas-disney', 1, '10 primeiras princesas oficiais da Disney, por filme', { fonte: 'Linha Disney Princesa' }, `
    Branca de Neve = 1937
    Cinderela = 1950
    Aurora | Bela Adormecida = 1959
    Ariel | Pequena Sereia = 1989
    Bela | Bela da Bela e a Fera = 1991
    Jasmine = 1992
    Pocahontas = 1995
    Mulan = 1998
    Tiana | A Princesa e o Sapo = 2009
    Rapunzel = 2010
  `),
  lista('primeiros-filmes-dreamworks', 1, '10 primeiras animações da DreamWorks no cinema, por lançamento', { fonte: 'DreamWorks' }, `
    FormiguinhaZ | Formiguinha Z | Antz = 1998
    O Príncipe do Egito | Príncipe do Egito = 1998
    O Caminho para El Dorado | El Dorado = março de 2000
    A Fuga das Galinhas | Fuga das Galinhas = junho de 2000
    Shrek | Shrek 1 = 2001
    Spirit: O Corcel Indomável | Spirit = 2002
    Sinbad: A Lenda dos Sete Mares | Sinbad = 2003
    Shrek 2 = maio de 2004
    O Espanta Tubarões | Espanta Tubarões = outubro de 2004
    Madagascar | Madagascar 1 = 2005
  `),
  lista('primeiros-filmes-illumination', 1, '10 primeiros filmes da Illumination (o estúdio dos Minions)', { fonte: 'Illumination' }, `
    Meu Malvado Favorito | Meu Malvado Favorito 1 = 2010
    Hop: Rebelde sem Páscoa | Hop = 2011
    O Lorax: Em Busca da Trúfula Perdida | Lorax | O Lorax = 2012
    Meu Malvado Favorito 2 = 2013
    Minions | Minions 1 = 2015
    Pets: A Vida Secreta dos Bichos | Pets | Pets 1 = julho de 2016
    Sing: Quem Canta Seus Males Espanta | Sing | Sing 1 = dezembro de 2016
    Meu Malvado Favorito 3 = 2017
    O Grinch | Grinch = 2018
    Pets 2 | Pets: A Vida Secreta dos Bichos 2 = 2019
  `),
  lista('filmes-star-wars', 1, '10 primeiros Star Wars com atores no cinema, por lançamento', { fonte: 'Lucasfilm' }, `
    Uma Nova Esperança | Episódio 4 | Episódio IV | Guerra nas Estrelas = 1977
    O Império Contra-Ataca | Episódio 5 | Episódio V = 1980
    O Retorno de Jedi | Episódio 6 | Episódio VI = 1983
    A Ameaça Fantasma | Episódio 1 | Episódio I = 1999
    Ataque dos Clones | O Ataque dos Clones | Episódio 2 | Episódio II = 2002
    A Vingança dos Sith | Episódio 3 | Episódio III = 2005
    O Despertar da Força | Episódio 7 | Episódio VII = 2015
    Rogue One = 2016
    Os Últimos Jedi | Episódio 8 | Episódio VIII = 2017
    Han Solo | Solo = 2018
  `),
  lista('filmes-mundo-bruxo', 1, '10 primeiros filmes do mundo de Harry Potter, por lançamento', { fonte: 'Warner Bros.' }, `
    Pedra Filosofal | Harry Potter 1 | Harry Potter e a Pedra Filosofal = 2001
    Câmara Secreta | Harry Potter 2 = 2002
    Prisioneiro de Azkaban | Harry Potter 3 | Azkaban = 2004
    Cálice de Fogo | Harry Potter 4 = 2005
    Ordem da Fênix | Harry Potter 5 = 2007
    Enigma do Príncipe | Harry Potter 6 = 2009
    Relíquias da Morte: Parte 1 | Harry Potter 7 | Relíquias da Morte = 2010
    Relíquias da Morte: Parte 2 | Harry Potter 8 = 2011
    Animais Fantásticos e Onde Habitam | Animais Fantásticos | Animais Fantásticos 1 = 2016
    Os Crimes de Grindelwald | Animais Fantásticos 2 = 2018
  `),
  lista('filmes-tarantino', 2, '10 filmes dirigidos por Quentin Tarantino, em ordem', { fonte: 'Filmografia (Kill Bill conta como dois)' }, `
    Cães de Aluguel = 1992
    Pulp Fiction | Tempo de Violência = 1994
    Jackie Brown = 1997
    Kill Bill: Volume 1 | Kill Bill 1 | Kill Bill = 2003
    Kill Bill: Volume 2 | Kill Bill 2 = 2004
    À Prova de Morte = 2007
    Bastardos Inglórios = 2009
    Django Livre | Django = 2012
    Os Oito Odiados | Oito Odiados = 2015
    Era Uma Vez em... Hollywood | O de Hollywood = 2019
  `),
  lista('filmes-nolan', 2, '10 primeiros filmes de Christopher Nolan, em ordem', { fonte: 'Filmografia' }, `
    Following | Seguinte = 1998
    Amnésia | Memento = 2000
    Insônia = 2002
    Batman Begins | Batman 1 = 2005
    O Grande Truque | Grande Truque = 2006
    Batman: O Cavaleiro das Trevas | Cavaleiro das Trevas | O do Coringa = 2008
    A Origem | Inception = 2010
    O Cavaleiro das Trevas Ressurge | Batman 3 | O do Bane = 2012
    Interestelar = 2014
    Dunkirk = 2017
  `),
  lista('filmes-miyazaki', 3, '10 primeiros longas de Hayao Miyazaki, em ordem', { fonte: 'Filmografia' }, `
    O Castelo de Cagliostro | Cagliostro | Lupin III = 1979
    Nausicaä do Vale do Vento | Nausicaä = 1984
    O Castelo no Céu | Laputa = 1986
    Meu Amigo Totoro | Totoro = 1988
    O Serviço de Entregas da Kiki | Kiki = 1989
    Porco Rosso = 1992
    Princesa Mononoke | Mononoke = 1997
    A Viagem de Chihiro | Chihiro = 2001
    O Castelo Animado | Castelo Animado = 2004
    Ponyo: Uma Amizade que Veio do Mar | Ponyo = 2008
  `),
  lista('primeiros-filmes-007', 3, '10 primeiros filmes de 007 da série oficial', { fonte: 'Eon Productions' }, `
    O Satânico Dr. No | Dr. No | 007 Contra o Satânico Dr. No = 1962
    Moscou Contra 007 = 1963
    007 Contra Goldfinger | Goldfinger = 1964
    007 Contra a Chantagem Atômica | Chantagem Atômica | Thunderball = 1965
    Com 007 Só Se Vive Duas Vezes | Só se vive duas vezes = 1967
    A Serviço Secreto de Sua Majestade = 1969
    Os Diamantes São Eternos = 1971
    Viva e Deixe Morrer = 1973
    O Homem com a Pistola de Ouro = 1974
    O Espião que Me Amava = 1977
  `),
  lista('campeoes-bbb-primeiros', 1, '10 primeiros campeões do Big Brother Brasil', { fonte: 'TV Globo (BBB 1 ao 10)' }, `
    Kleber Bambam | Bambam = BBB 1, 2002
    Rodrigo Leonel | Rodrigo Cowboy | Caubói = BBB 2, 2002
    Dhomini | Dhomini Ferreira = BBB 3, 2003
    Cida | Cida dos Santos = BBB 4, 2004
    Jean Wyllys | Jean = BBB 5, 2005
    Mara | Mara Viana = BBB 6, 2006
    Diego Alemão | Alemão | Diego Gasques = BBB 7, 2007
    Rafinha | Rafinha Ribeiro = BBB 8, 2008
    Max Porto | Max = BBB 9, 2009
    Marcelo Dourado | Dourado = BBB 10, 2010
  `),
  lista('novelas-das-nove-2012-2017', 2, 'Novelas das nove da Globo: 10 a partir de Avenida Brasil, em ordem', { fonte: 'Memória Globo' }, `
    Avenida Brasil = 2012
    Salve Jorge = 2012
    Amor à Vida = 2013
    Em Família = fevereiro de 2014
    Império = julho de 2014
    Babilônia = março de 2015
    A Regra do Jogo | Regra do Jogo = agosto de 2015
    Velho Chico = março de 2016
    A Lei do Amor | Lei do Amor = outubro de 2016
    A Força do Querer | Força do Querer = 2017
  `),
  lista('cavaleiros-de-ouro', 2, 'Cavaleiros do Zodíaco: guardiões das 10 primeiras casas, em ordem', { fonte: 'Os Cavaleiros do Zodíaco (saga das 12 casas)' }, `
    Mu | Áries = Áries
    Aldebaran | Touro = Touro
    Saga | Gêmeos = Gêmeos
    Máscara da Morte | Câncer = Câncer
    Aiolia | Aioria | Leão = Leão
    Shaka | Virgem = Virgem
    Dohko | Mestre Ancião | Libra = Libra
    Milo | Miro | Escorpião = Escorpião
    Aiolos | Aioros | Sagitário = Sagitário
    Shura | Capricórnio = Capricórnio
  `),
  lista('bijuus-naruto', 3, 'As 10 bestas com cauda de Naruto, de uma a dez caudas', { fonte: 'Naruto Shippuden' }, `
    Shukaku | Uma cauda | Ichibi = guaxinim do Gaara
    Matatabi | Duas caudas | Nibi = gato
    Isobu | Três caudas | Sanbi = tartaruga
    Son Goku | Quatro caudas | Yonbi = macaco
    Kokuo | Cinco caudas | Gobi = cavalo com corpo de golfinho
    Saiken | Seis caudas | Rokubi = lesma
    Chomei | Sete caudas | Nanabi = besouro
    Gyuki | Oito caudas | Hachibi = touro com polvo
    Kurama | Nove caudas | Kyuubi | Raposa = raposa do Naruto
    Dez Caudas | Juubi = junta todas as outras
  `),
  lista('campeoes-bbb-ultimos', 1, '10 últimos campeões do Big Brother Brasil (até 2026)', { fonte: 'TV Globo (BBB 17 ao 26)', ano: 2026 }, `
    Ana Paula Renault | Ana Paula = BBB 26
    Renata Saldanha | Renata = BBB 25
    Davi Brito | Davi = BBB 24
    Amanda Meirelles | Amanda = BBB 23
    Arthur Aguiar | Arthur = BBB 22
    Juliette | Juliette Freire = BBB 21
    Thelma Assis | Thelma | Thelminha = BBB 20
    Paula von Sperling | Paula = BBB 19
    Gleici Damasceno | Gleici = BBB 18
    Emilly Araújo | Emilly = BBB 17
  `),
  lista('maiores-bilheterias', 1, 'Filmes com maior bilheteria da história, no mundo', { fonte: 'Box Office Mojo / The Numbers, via Wikipédia', ano: 2026 }, `
    Vingadores: Ultimato | Ultimato = 2019, US$ 2,94 bilhões
    Avatar | Avatar 1 = 2009, US$ 2,92 bilhões
    Homem-Aranha: Um Novo Dia | Um Novo Dia = 2026, US$ 2,54 bilhões
    Avatar: O Caminho da Água | Avatar 2 = 2022, US$ 2,33 bilhões
    Titanic = 1997, US$ 2,26 bilhões
    Ne Zha 2 = 2025, US$ 2,22 bilhões
    Star Wars: O Despertar da Força | O Despertar da Força | Star Wars 7 = 2015, US$ 2,07 bilhões
    Vingadores: Guerra Infinita | Guerra Infinita = 2018, US$ 2,05 bilhões
    Homem-Aranha: Sem Volta para Casa | Sem Volta para Casa = 2021, US$ 1,92 bilhão
    Zootopia 2 = 2025, US$ 1,87 bilhão
  `),
  lista('maiores-bilheterias-animacao', 1, 'Animações com maior bilheteria da história, no mundo', { fonte: 'Box Office Mojo / The Numbers, via Wikipédia', ano: 2026 }, `
    Ne Zha 2 = 2025, US$ 2,22 bilhões
    Zootopia 2 = 2025, US$ 1,87 bilhão
    Divertida Mente 2 = 2024, US$ 1,70 bilhão
    O Rei Leão | Rei Leão de 2019 | Rei Leão realista = versão de 2019, US$ 1,66 bilhão
    Frozen 2 = 2019, US$ 1,45 bilhão
    Super Mario Bros.: O Filme | Super Mario | Mario = 2023, US$ 1,36 bilhão
    Frozen | Frozen 1 = 2013, US$ 1,29 bilhão
    Os Incríveis 2 = 2018, US$ 1,24 bilhão
    Minions = 2015, US$ 1,16 bilhão
    Toy Story 5 = 2026, US$ 1,15 bilhão
  `),
  lista('maiores-publicos-cinema-nacional', 1, 'Filmes brasileiros com mais público no cinema', { fonte: 'Ancine, via Wikipédia', ano: 2026 }, `
    Nada a Perder = 2018, 12,2 milhões
    Os Dez Mandamentos | Dez Mandamentos = 2016, 11,3 milhões
    Tropa de Elite 2 = 2010, 11,1 milhões
    Minha Mãe É uma Peça 3 = 2019, 11,0 milhões
    Dona Flor e Seus Dois Maridos | Dona Flor = 1976, 10,7 milhões
    Minha Mãe É uma Peça 2 = 2016, 9,2 milhões
    A Dama do Lotação | Dama do Lotação = 1978, 6,5 milhões
    Nada a Perder 2 = 2019, 6,19 milhões
    Minha Melhor Amiga = 2026, 6,19 milhões
    Se Eu Fosse Você 2 = 2009, 6,1 milhões
  `),
  lista('novelas-das-nove-ultimas', 1, '10 últimas novelas das nove da Globo (até 2026)', { fonte: 'TV Globo', ano: 2026 }, `
    Quem Ama Cuida = estreou em maio de 2026
    Três Graças = 2025
    Vale Tudo = 2025, a nova versão
    Mania de Você = 2024
    Renascer = 2024, a nova versão
    Terra e Paixão = 2023
    Travessia = 2022
    Pantanal = 2022, a nova versão
    Um Lugar ao Sol = 2021
    Amor de Mãe = 2019
  `),
  lista('filmes-marvel-21-a-30', 2, 'Filmes 21 ao 30 do Universo Marvel, por lançamento', { fonte: 'Marvel Studios' }, `
    Capitã Marvel = 2019
    Vingadores: Ultimato | Ultimato | Vingadores 4 = 2019
    Homem-Aranha: Longe de Casa | Longe de Casa = 2019
    Viúva Negra = 2021
    Shang-Chi e a Lenda dos Dez Anéis | Shang-Chi = 2021
    Eternos = 2021
    Homem-Aranha: Sem Volta para Casa | Sem Volta para Casa = 2021
    Doutor Estranho no Multiverso da Loucura | Doutor Estranho 2 | Multiverso da Loucura = 2022
    Thor: Amor e Trovão | Thor 4 | Amor e Trovão = 2022
    Pantera Negra: Wakanda para Sempre | Wakanda para Sempre | Pantera Negra 2 = 2022
  `),
  lista('filmes-pixar-11-a-20', 1, 'Filmes 11 ao 20 da Pixar, por lançamento', { fonte: 'Pixar' }, `
    Toy Story 3 = 2010
    Carros 2 = 2011
    Valente | Merida = 2012
    Universidade Monstros | Monstros S.A. 2 = 2013
    Divertida Mente | Divertidamente = 2015
    O Bom Dinossauro | Bom Dinossauro = 2015
    Procurando Dory | Dory = 2016
    Carros 3 = 2017
    Viva: A Vida É uma Festa | Viva | Coco = 2017
    Os Incríveis 2 | Incríveis 2 = 2018
  `),
  lista('filmes-velozes-e-furiosos', 1, '10 primeiros filmes de Velozes e Furiosos, com o Hobbs & Shaw', { fonte: 'Universal' }, `
    Velozes e Furiosos | O primeiro | Velozes 1 = 2001
    Mais Velozes, Mais Furiosos | Velozes 2 | + Velozes + Furiosos = 2003
    Desafio em Tóquio | Velozes 3 = 2006
    Velozes e Furiosos 4 | Velozes 4 = 2009
    Operação Rio | Velozes 5 | Velozes e Furiosos 5 = 2011
    Velozes e Furiosos 6 | Velozes 6 = 2013
    Velozes e Furiosos 7 | Velozes 7 = 2015
    Velozes e Furiosos 8 | Velozes 8 = 2017
    Hobbs & Shaw | Hobbs e Shaw = 2019
    Velozes e Furiosos 9 | Velozes 9 = 2021
  `),
  lista('filmes-x-men', 3, '10 primeiros filmes do universo X-Men na Fox, por lançamento', { fonte: '20th Century Fox' }, `
    X-Men: O Filme | X-Men | X-Men 1 = 2000
    X-Men 2 = 2003
    X-Men: O Confronto Final | Confronto Final | X-Men 3 = 2006
    X-Men Origens: Wolverine | Origens | Wolverine Origens = 2009
    X-Men: Primeira Classe | Primeira Classe = 2011
    Wolverine: Imortal | O do Japão = 2013
    Dias de um Futuro Esquecido = 2014
    Deadpool | Deadpool 1 = fevereiro de 2016
    X-Men: Apocalipse | Apocalipse = maio de 2016
    Logan = 2017
  `),
  lista('ultimos-filmes-007', 2, '10 últimos filmes de 007 (até 2026)', { fonte: 'Eon Productions', ano: 2026 }, `
    007: Sem Tempo para Morrer | Sem Tempo para Morrer = 2021
    007 Contra Spectre | Spectre = 2015
    007: Operação Skyfall | Skyfall = 2012
    007: Quantum of Solace | Quantum of Solace = 2008
    007: Cassino Royale | Cassino Royale = 2006
    Um Novo Dia para Morrer = 2002
    O Mundo Não É o Bastante = 1999
    O Amanhã Nunca Morre = 1997
    007 Contra GoldenEye | GoldenEye = 1995
    007: Permissão para Matar | Permissão para Matar = 1989
  `),
  lista('campeoes-bbb-11-a-20', 1, 'Campeões do BBB 11 ao BBB 20', { fonte: 'TV Globo' }, `
    Maria Melilo | Maria = BBB 11
    Fael | Fael Cordeiro = BBB 12
    Fernanda Keulla | Fernanda = BBB 13
    Vanessa Mesquita | Vanessa = BBB 14
    Cézar Lima | Cézar = BBB 15
    Munik Nunes | Munik = BBB 16
    Emilly Araújo | Emilly = BBB 17
    Gleici Damasceno | Gleici = BBB 18
    Paula von Sperling | Paula = BBB 19
    Thelma Assis | Thelma | Thelminha = BBB 20
  `),
  lista('melhores-filmes-do-oscar', 2, '10 últimos vencedores do Oscar de melhor filme (até 2026)', { fonte: 'Academia de Hollywood', ano: 2026 }, `
    Uma Batalha Após a Outra = Oscar de 2026
    Anora = 2025
    Oppenheimer = 2024
    Tudo em Todo Lugar ao Mesmo Tempo | Tudo em Todo Lugar = 2023
    No Ritmo do Coração | CODA = 2022
    Nomadland = 2021
    Parasita = 2020
    Green Book | Green Book: O Guia = 2019
    A Forma da Água = 2018
    Moonlight | Moonlight: Sob a Luz do Luar = 2017
  `),
  lista('filmes-jogos-mortais', 2, '10 filmes da série Jogos Mortais (até 2023)', { fonte: 'Lionsgate', ano: 2023 }, `
    Jogos Mortais | O primeiro = 2004
    Jogos Mortais 2 | Jogos Mortais II = 2005
    Jogos Mortais 3 | Jogos Mortais III = 2006
    Jogos Mortais 4 | Jogos Mortais IV = 2007
    Jogos Mortais 5 | Jogos Mortais V = 2008
    Jogos Mortais 6 | Jogos Mortais VI = 2009
    Jogos Mortais: O Final | Jogos Mortais 7 = 2010
    Jogos Mortais: Jigsaw | Jigsaw = 2017
    Espiral = 2021, o do Chris Rock
    Jogos Mortais X | Jogos Mortais 10 = 2023
  `),
  lista('filmes-planeta-dos-macacos', 3, '10 filmes de Planeta dos Macacos no cinema (até 2024)', { fonte: '20th Century Studios', ano: 2024 }, `
    O Planeta dos Macacos | O original = 1968
    De Volta ao Planeta dos Macacos | De Volta = 1970
    Fuga do Planeta dos Macacos | Fuga = 1971
    A Conquista do Planeta dos Macacos | Conquista = 1972
    Batalha do Planeta dos Macacos | Batalha = 1973
    Planeta dos Macacos de Tim Burton | O do Tim Burton = 2001
    Planeta dos Macacos: A Origem | A Origem = 2011
    Planeta dos Macacos: O Confronto | O Confronto = 2014
    Planeta dos Macacos: A Guerra | A Guerra = 2017
    Planeta dos Macacos: O Reinado | O Reinado = 2024
  `),
  lista('aliens-do-ben-10', 1, 'Os 10 primeiros alienígenas do Ben 10', { fonte: 'Cartoon Network, primeira temporada' }, `
    Chama = pega fogo
    Besta = sem olhos, só no faro
    Diamante = corpo de cristal
    XLR8 | Acelerado = o velocista
    Massa Cinzenta = o baixinho gênio
    Quatro Braços = o fortão vermelho
    Insectoide | Inseto = o que voa e fede
    Aquático = o peixe
    Ultra-T | Upgrade = o que entra em máquinas
    Fantasmático | Fantasma = o que atravessa paredes
  `),
  lista('chapeus-de-palha', 1, 'Os 10 Chapéus de Palha de One Piece', { fonte: 'Mangá de Eiichiro Oda' }, `
    Luffy | Monkey D. Luffy = o capitão
    Zoro | Roronoa Zoro = o espadachim
    Nami = a navegadora
    Usopp = o atirador
    Sanji = o cozinheiro
    Chopper | Tony Tony Chopper = o médico
    Robin | Nico Robin = a arqueóloga
    Franky = o carpinteiro
    Brook = o músico
    Jinbe | Jimbei | Jinbei = o timoneiro
  `),
  lista('sailors-de-sailor-moon', 3, 'As 10 guerreiras do Sistema Solar em Sailor Moon', { fonte: 'Mangá de Naoko Takeuchi' }, `
    Sailor Moon | Serena | Usagi
    Sailor Mercúrio | Mercúrio | Ami
    Sailor Marte | Marte | Rei
    Sailor Júpiter | Júpiter | Lita | Makoto
    Sailor Vênus | Vênus | Mina | Minako
    Sailor Chibi Moon | Chibi Moon | Rini | Chibiusa
    Sailor Urano | Urano | Haruka
    Sailor Netuno | Netuno | Michiru
    Sailor Plutão | Plutão | Setsuna
    Sailor Saturno | Saturno | Hotaru
  `),
  lista('filmes-mais-vistos-netflix', 1, 'Filmes originais mais vistos da Netflix (dezembro de 2026)', { fonte: 'Netflix, 91 primeiros dias', ano: 2026 }, `
    Guerreiras do K-pop | KPop Demon Hunters = 325 milhões de visualizações
    Alerta Vermelho | Red Notice = 231 milhões
    Bagagem de Risco | Carry-On = 172 milhões
    Não Olhe para Cima | Don't Look Up = 171 milhões
    O Projeto Adam | Projeto Adam = 158 milhões
    Bird Box | Caixa de Pássaros = 157 milhões
    De Volta à Ação | Back in Action = 147 milhões
    Swapped = 145 milhões, animação de 2026
    O Mundo Depois de Nós | Leave the World Behind = 143 milhões
    Máquina de Guerra | War Machine = 140 milhões
  `),
]
