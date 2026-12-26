import { listasDe } from './ajuda'

const lista = listasDe('cotidiano')

export const COTIDIANO = [
  lista('feriados-nacionais', 1, 'Os 10 feriados nacionais do Brasil, na ordem do ano', { fonte: 'Leis federais e calendário do governo', ano: 2026 }, `
    Ano Novo | Confraternização Universal | Réveillon | Primeiro de janeiro = 1º de janeiro
    Sexta-feira Santa | Paixão de Cristo = março ou abril
    Tiradentes = 21 de abril
    Dia do Trabalho | Dia do Trabalhador = 1º de maio
    Independência | Sete de Setembro = 7 de setembro
    Nossa Senhora Aparecida | Dia das Crianças = 12 de outubro
    Finados = 2 de novembro
    Proclamação da República = 15 de novembro
    Consciência Negra | Zumbi dos Palmares | Dia de Zumbi = 20 de novembro
    Natal = 25 de dezembro
  `),
  lista('primeiros-signos', 1, '10 primeiros signos do zodíaco, em ordem', { fonte: 'Zodíaco ocidental' }, `
    Áries | Carneiro = a partir de 21 de março
    Touro = a partir de 20 ou 21 de abril
    Gêmeos = a partir de 21 de maio
    Câncer | Caranguejo = a partir de 21 de junho
    Leão = a partir de 22 ou 23 de julho
    Virgem = a partir de 23 de agosto
    Libra | Balança = a partir de 23 de setembro
    Escorpião = a partir de 23 de outubro
    Sagitário = a partir de 22 de novembro
    Capricórnio = a partir de 22 de dezembro
  `),
  lista('horoscopo-chines', 2, '10 primeiros animais do horóscopo chinês, em ordem', { fonte: 'Zodíaco chinês' }, `
    Rato
    Boi | Búfalo | Vaca
    Tigre
    Coelho | Gato
    Dragão
    Serpente | Cobra
    Cavalo = 2026 é ano do Cavalo
    Cabra | Ovelha | Carneiro | Bode = 2027 é ano da Cabra
    Macaco
    Galo | Galinha
  `),
  lista('jogo-do-bicho-1-a-10', 1, '10 primeiros animais do jogo do bicho', { fonte: 'Tabela tradicional' }, `
    Avestruz = grupo 1
    Águia = grupo 2
    Burro = grupo 3
    Borboleta = grupo 4
    Cachorro = grupo 5
    Cabra = grupo 6
    Carneiro = grupo 7
    Camelo = grupo 8
    Cobra = grupo 9
    Coelho = grupo 10
  `),
  lista('jogo-do-bicho-11-a-20', 2, 'Animais do 11 ao 20 no jogo do bicho', { fonte: 'Tabela tradicional' }, `
    Cavalo = grupo 11
    Elefante = grupo 12
    Galo = grupo 13
    Gato = grupo 14
    Jacaré = grupo 15
    Leão = grupo 16
    Macaco = grupo 17
    Porco = grupo 18
    Pavão = grupo 19
    Peru = grupo 20
  `),
  lista('alfabeto-aviacao', 2, 'Alfabeto da aviação: palavras de A até J', { fonte: 'OTAN / ICAO' }, `
    Alfa = A
    Bravo = B
    Charlie = C
    Delta = D
    Echo | Eco = E
    Foxtrot = F
    Golf | Golfe = G
    Hotel = H
    Índia = I
    Juliett | Julieta = J
  `),
  lista('maos-do-poker', 2, 'Mãos do pôquer, da mais forte para a mais fraca', { fonte: 'Regras do pôquer' }, `
    Royal flush | Royal straight flush | Sequência real = do 10 ao ás, mesmo naipe
    Straight flush = sequência do mesmo naipe
    Quadra | Four | Four of a kind | Pôquer = quatro cartas iguais
    Full house | Full hand = trinca mais par
    Flush | Cor = cinco do mesmo naipe
    Sequência | Straight = cinco em sequência
    Trinca | Três iguais = três cartas iguais
    Dois pares
    Um par | Par | Par simples
    Carta alta | High card = quando não tem nada
  `),
  lista('cartas-do-truco', 1, 'Cartas do truco paulista, da mais forte à mais fraca, sem a manilha', { fonte: 'Regras do truco paulista' }, `
    3 | Três
    2 | Dois
    Ás | A | Um
    Rei | K
    Valete | J
    Dama | Q | Rainha
    7 | Sete
    6 | Seis
    5 | Cinco
    4 | Quatro
  `),
  lista('carros-mais-vendidos-brasil', 1, 'Carros mais vendidos do Brasil em 2025', { fonte: 'Fenabrave', ano: 2025 }, `
    Fiat Strada | Strada = 142,9 mil
    Volkswagen Polo | Polo = 122,7 mil
    Fiat Argo | Argo = 102,6 mil
    Volkswagen T-Cross | T-Cross = 92,8 mil
    Hyundai HB20 | HB20 = 85,0 mil
    Chevrolet Onix | Onix = 79,9 mil
    Hyundai Creta | Creta = 76,2 mil
    Fiat Mobi | Mobi = 73,0 mil
    Volkswagen Saveiro | Saveiro = 67,8 mil
    Jeep Compass | Compass = 61,3 mil
  `),
  lista('marcas-mais-valiosas', 1, 'Marcas mais valiosas do mundo', { fonte: 'Interbrand', ano: 2026 }, `
    Apple = US$ 515 bilhões
    Microsoft = US$ 444 bilhões
    Google = US$ 389 bilhões
    Amazon = US$ 352 bilhões
    Samsung = US$ 105 bilhões
    Nvidia = US$ 74 bilhões
    Instagram = US$ 65,5 bilhões
    Coca-Cola | Coca = US$ 60,3 bilhões
    Toyota = US$ 59,5 bilhões
    YouTube = US$ 58,9 bilhões
  `),
  lista('mais-ricos-do-mundo', 1, 'Pessoas mais ricas do mundo na lista anual da Forbes de 2026', { fonte: 'Forbes, março', ano: 2026 }, `
    Elon Musk | Musk = US$ 839 bilhões
    Larry Page = Google, US$ 257 bilhões
    Sergey Brin = Google, US$ 237 bilhões
    Jeff Bezos | Bezos = Amazon, US$ 224 bilhões
    Mark Zuckerberg | Zuckerberg = Meta, US$ 222 bilhões
    Larry Ellison = Oracle, US$ 190 bilhões
    Bernard Arnault | Arnault = Louis Vuitton, US$ 171 bilhões
    Jensen Huang = Nvidia, US$ 154 bilhões
    Warren Buffett | Buffett = US$ 149 bilhões
    Amancio Ortega = Zara, US$ 148 bilhões
  `),
  lista('racas-de-cachorro-mais-populares', 1, 'Raças de cachorro mais registradas nos Estados Unidos em 2025', { fonte: 'American Kennel Club', ano: 2025 }, `
    Buldogue francês | Frenchie = 1º
    Labrador | Labrador Retriever = 2º
    Golden | Golden Retriever = 3º
    Pastor alemão = 4º
    Dachshund | Salsicha | Linguicinha = 5º
    Poodle = 6º
    Beagle = 7º
    Rottweiler = 8º
    Braco alemão | Pointer alemão | Braco alemão de pelo curto = 9º
    Buldogue inglês | Buldogue | Bulldog = 10º
  `),
  lista('motos-mais-vendidas-brasil', 1, 'Motos mais vendidas do Brasil em 2025', { fonte: 'Fenabrave', ano: 2025 }, `
    Honda CG 160 | CG | Titan | Fan = 478 mil
    Honda Biz | Biz = 267 mil
    Honda Pop 110i | Pop | Pop 100 = 237 mil
    Honda Bros | Bros | NXR 160 = 199 mil
    Mottu Sport | Mottu | TVS Sport = 99 mil, de aluguel
    Yamaha Factor | Factor | YBR 150 | YBR = 72 mil
    Honda Twister | Twister | CB 300F = 66 mil
    Honda PCX | PCX = 54 mil
    Yamaha Fazer 250 | Fazer | FZ25 = 46 mil
    Honda XRE 190 | XRE = 44 mil
  `),
  lista('nomes-de-meninas-2025', 1, 'Nomes mais registrados para meninas no Brasil em 2025', { fonte: 'Cartórios (Arpen-Brasil)', ano: 2025 }, `
    Helena = 28.271
    Maitê = 20.677
    Cecília = 20.378
    Maria Cecília = 16.889
    Aurora = 16.506
    Alice = 14.777
    Laura = 14.487
    Antonella = 10.436
    Isis = 10.378
    Heloísa = 9.703
  `),
  lista('nomes-de-meninos-2025', 1, 'Nomes mais registrados para meninos no Brasil em 2025', { fonte: 'Cartórios (Arpen-Brasil)', ano: 2025 }, `
    Ravi = 21.982
    Miguel = 21.654
    Heitor = 17.751
    Arthur | Artur = 17.514
    Theo | Téo = 16.766
    Gael = 16.201
    Bernardo = 15.395
    Davi = 14.425
    Noah = 14.182
    Samuel = 14.021
  `),
  lista('emojis-mais-usados', 1, 'Emojis mais usados do mundo', { fonte: 'Unicode, último ranking oficial', ano: 2021 }, `
    😂 Chorando de rir | Rindo com lágrimas | Risada = 1º
    ❤️ Coração | Coração vermelho = 2º
    🤣 Rolando de rir | Rolando no chão = 3º
    👍 Joinha | Positivo | Legal = 4º
    😭 Chorando muito | Chorando | Choro = 5º
    🙏 Mãos juntas | Rezando | Amém | Obrigado = 6º
    😘 Mandando beijo | Beijo | Beijinho = 7º
    🥰 Rosto com corações em volta | Apaixonado | Três corações = 8º
    😍 Olhos de coração | Coração nos olhos = 9º
    😊 Sorriso com bochecha rosada | Sorrindo | Sorriso = 10º
  `),
  lista('bodas-ate-10-anos', 2, 'Bodas de casamento, do 1º ao 10º ano', { fonte: 'Tradição brasileira (há variações)' }, `
    Papel = 1 ano
    Algodão = 2 anos
    Couro | Trigo = 3 anos
    Flores | Frutas | Cera = 4 anos
    Madeira | Ferro = 5 anos
    Açúcar | Perfume = 6 anos
    Lã | Latão = 7 anos
    Barro | Papoula = 8 anos
    Cerâmica | Vime = 9 anos
    Estanho | Zinco = 10 anos
  `),
  lista('ddds-11-a-21', 2, 'Cidades principais dos 10 primeiros DDDs, do 11 ao 21', { fonte: 'Anatel' }, `
    São Paulo = 11
    São José dos Campos | Taubaté | Vale do Paraíba = 12
    Santos | Baixada Santista = 13
    Bauru | Marília | Jaú = 14
    Sorocaba = 15
    Ribeirão Preto | São Carlos | Araraquara | Franca = 16
    São José do Rio Preto | Rio Preto = 17
    Presidente Prudente | Araçatuba = 18
    Campinas | Piracicaba = 19
    Rio de Janeiro | Rio | Niterói = 21
  `),
  lista('numeros-em-ingles', 1, 'Números de 1 a 10 em inglês', { fonte: 'Dicionário' }, `
    One = 1
    Two = 2
    Three = 3
    Four = 4
    Five = 5
    Six = 6
    Seven = 7
    Eight = 8
    Nine = 9
    Ten = 10
  `),
  lista('numeros-em-espanhol', 1, 'Números de 1 a 10 em espanhol', { fonte: 'Dicionário (RAE)' }, `
    Uno | un = 1
    Dos = 2
    Tres = 3
    Cuatro = 4
    Cinco = 5
    Seis = 6
    Siete = 7
    Ocho = 8
    Nueve = 9
    Diez = 10
  `),
  lista('numeros-em-italiano', 2, 'Números de 1 a 10 em italiano', { fonte: 'Dicionário' }, `
    Uno = 1
    Due = 2
    Tre = 3
    Quattro = 4
    Cinque = 5
    Sei = 6
    Sette = 7
    Otto = 8
    Nove = 9
    Dieci = 10
  `),
  lista('numeros-em-frances', 3, 'Números de 1 a 10 em francês', { fonte: 'Dicionário' }, `
    Un | an = 1
    Deux | dê = 2
    Trois | truá = 3
    Quatre | catre = 4
    Cinq | sanc = 5
    Six | sis = 6
    Sept | sét = 7
    Huit | uit = 8
    Neuf | nêf = 9
    Dix | dis = 10
  `),
  lista('numeros-em-japones', 3, 'Números de 1 a 10 em japonês', { fonte: 'Dicionário' }, `
    Ichi = 1
    Ni = 2
    San = 3
    Shi | Yon = 4
    Go = 5
    Roku = 6
    Shichi | Nana = 7
    Hachi = 8
    Kyu | Ku | Kyuu = 9
    Ju | Juu = 10
  `),
  lista('dezenas-em-ordinais', 1, 'Ordinais das dezenas, do 10º ao 100º, por extenso', { fonte: 'Dicionário' }, `
    Décimo = 10º
    Vigésimo = 20º
    Trigésimo = 30º
    Quadragésimo = 40º
    Quinquagésimo = 50º
    Sexagésimo = 60º
    Septuagésimo | Setuagésimo = 70º
    Octogésimo = 80º
    Nonagésimo = 90º
    Centésimo = 100º
  `),
  lista('romanos-das-dezenas', 1, 'Dezenas em números romanos, do 10 ao 100', { fonte: 'Sistema de numeração romano' }, `
    X = 10
    XX = 20
    XXX = 30
    XL = 40
    L = 50
    LX = 60
    LXX = 70
    LXXX = 80
    XC = 90
    C = 100
  `),
  lista('meses-em-ingles', 1, '10 primeiros meses do ano em inglês', { fonte: 'Dicionário' }, `
    January = janeiro
    February = fevereiro
    March = março
    April = abril
    May = maio
    June = junho
    July = julho
    August = agosto
    September = setembro
    October = outubro
  `),
  lista('alfabeto-aviacao-k-a-t', 3, 'Alfabeto da aviação, do K ao T', { fonte: 'OACI (alfabeto fonético)' }, `
    Kilo = K
    Lima = L
    Mike = M
    November = N
    Oscar = O
    Papa = P
    Quebec = Q
    Romeo | Romeu = R
    Sierra = S
    Tango = T
  `),
  lista('teclado-segunda-fileira', 1, 'Teclado: 10 teclas da fileira do meio, a partir do A', { fonte: 'Teclado brasileiro ABNT2' }, `
    A
    S
    D
    F
    G
    H
    J | jota
    K | cá
    L | éle
    Ç | cê-cedilha | cedilha
  `),
  lista('ultimas-letras-do-alfabeto', 1, '10 últimas letras do alfabeto', { fonte: 'Alfabeto português de 26 letras' }, `
    Q | quê
    R | erre
    S | esse
    T | tê
    U
    V | vê
    W | dáblio
    X | xis
    Y | ípsilon
    Z | zê
  `),
  lista('jogo-do-bicho-ultimos', 2, '10 últimos bichos do jogo do bicho, do 16 ao 25', { fonte: 'Tabela tradicional do jogo do bicho' }, `
    Leão = 16
    Macaco = 17
    Porco = 18
    Pavão = 19
    Peru = 20
    Touro = 21
    Tigre = 22
    Urso = 23
    Veado = 24
    Vaca = 25
  `),
  lista('postos-do-exercito', 2, 'Hierarquia do Exército, os 10 primeiros degraus a partir do soldado', { fonte: 'Exército Brasileiro' }, `
    Soldado
    Cabo
    Terceiro-sargento | 3º sargento
    Segundo-sargento | 2º sargento
    Primeiro-sargento | 1º sargento
    Subtenente
    Aspirante a oficial | Aspirante
    Segundo-tenente | 2º tenente
    Primeiro-tenente | 1º tenente
    Capitão
  `),
  lista('bancos-com-mais-clientes', 1, 'Bancos com mais clientes no Brasil (3º trimestre de 2026)', { fonte: 'Banco Central', ano: 2026 }, `
    Caixa | Caixa Econômica Federal = 160,9 milhões
    Nubank | Roxinho = 119,6 milhões
    Bradesco = 110,7 milhões
    Itaú | Itaú Unibanco = 98,4 milhões
    Banco do Brasil | BB = 85,1 milhões
    Mercado Pago | Mercado Livre = 77,5 milhões
    Santander = 72,9 milhões
    PicPay = 72,2 milhões
    Inter | Banco Inter = 45,9 milhões
    C6 Bank | C6 = 36,2 milhões
  `),
  lista('marcas-de-carro-mais-vendidas', 1, 'Marcas de carro que mais venderam no Brasil em 2025', { fonte: 'Fenabrave', ano: 2025 }, `
    Fiat = 534 mil
    Volkswagen | Volks | VW = 436 mil
    Chevrolet | GM = 276 mil
    Hyundai = 204 mil
    Toyota = 171 mil
    Renault = 132 mil
    Jeep = 124 mil
    BYD = 113 mil
    Honda = 103 mil
    Nissan = 78 mil
  `),
  lista('racas-de-gato-mais-populares', 2, 'Raças de gato mais populares de 2026', { fonte: 'CFA, registro internacional de gatos', ano: 2026 }, `
    Maine Coon = 1º
    Ragdoll = 2º
    Persa = 3º
    Exótico | Exótico de pelo curto = 4º
    Devon Rex = 5º
    Abissínio = 6º
    British Shorthair | Inglês de pelo curto | Pelo curto inglês = 7º
    Siberiano = 8º
    American Shorthair | Americano de pelo curto | Pelo curto americano = 9º
    Azul Russo | Russo Azul = 10º
  `),
  lista('marcas-brasileiras-mais-valiosas', 1, 'Marcas brasileiras mais valiosas de 2026', { fonte: 'Kantar BrandZ', ano: 2026 }, `
    Itaú = 13,2 bilhões de dólares
    Nubank = 12 bilhões
    Claro = 3º
    Brahma = 4º
    Vivo = 5º
    Bradesco = 6º
    Skol = 7º
    Petrobras | Postos BR | BR = 8º
    Localiza = 9º
    Antarctica = 10º
  `),
  lista('empresas-mais-valiosas-do-mundo', 1, 'Empresas mais valiosas da bolsa no fim de setembro de 2026', { fonte: 'Valor de mercado, via Wikipédia', ano: 2026 }, `
    Nvidia = 5,5 trilhões de dólares
    Apple = 4,9 trilhões
    Google | Alphabet = 4,2 trilhões
    Microsoft = 3,8 trilhões
    Amazon = 2,7 trilhões
    TSMC = 2,4 trilhões, chips de Taiwan
    SpaceX = 2,0 trilhões
    Meta | Facebook | Instagram | WhatsApp = 1,8 trilhão
    Broadcom = 1,7 trilhão
    Tesla = 1,4 trilhão
  `),
]
