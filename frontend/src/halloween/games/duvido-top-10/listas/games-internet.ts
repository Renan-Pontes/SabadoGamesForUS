import { listasDe } from './ajuda'

const lista = listasDe('games-internet')

export const GAMES_INTERNET = [
  lista('pokedex-1-a-10', 1, '10 primeiros Pokémon da Pokédex', { fonte: 'Pokédex nacional' }, `
    Bulbasaur | Bulbassauro = nº 1
    Ivysaur = nº 2
    Venusaur = nº 3
    Charmander = nº 4
    Charmeleon = nº 5
    Charizard = nº 6
    Squirtle = nº 7
    Wartortle = nº 8
    Blastoise = nº 9
    Caterpie = nº 10
  `),
  lista('pokedex-11-a-20', 2, 'Pokémon do nº 11 ao 20 da Pokédex', { fonte: 'Pokédex nacional' }, `
    Metapod = nº 11
    Butterfree = nº 12
    Weedle = nº 13
    Kakuna = nº 14
    Beedrill = nº 15
    Pidgey = nº 16
    Pidgeotto = nº 17
    Pidgeot = nº 18
    Rattata = nº 19
    Raticate = nº 20
  `),
  lista('pokedex-142-a-151', 2, '10 últimos Pokémon da primeira geração (142 ao 151)', { fonte: 'Pokédex nacional' }, `
    Aerodactyl = nº 142
    Snorlax = nº 143
    Articuno = nº 144
    Zapdos = nº 145
    Moltres = nº 146
    Dratini = nº 147
    Dragonair = nº 148
    Dragonite = nº 149
    Mewtwo = nº 150
    Mew = nº 151
  `),
  lista('pokedex-johto', 3, '10 primeiros Pokémon de Johto (152 ao 161)', { fonte: 'Pokédex nacional' }, `
    Chikorita = nº 152
    Bayleef = nº 153
    Meganium = nº 154
    Cyndaquil = nº 155
    Quilava = nº 156
    Typhlosion = nº 157
    Totodile = nº 158
    Croconaw = nº 159
    Feraligatr = nº 160
    Sentret = nº 161
  `),
  lista('versoes-android', 1, 'Doces do Android: 10 primeiros nomes de versão, do Cupcake em diante', { fonte: 'Google' }, `
    Cupcake = Android 1.5
    Donut | Rosquinha = Android 1.6
    Eclair | Bomba | Bomba de chocolate = Android 2.0
    Froyo | Frozen yogurt = Android 2.2
    Gingerbread | Pão de gengibre | Biscoito de gengibre = Android 2.3
    Honeycomb | Favo de mel = Android 3.0
    Ice Cream Sandwich | Sanduíche de sorvete = Android 4.0
    Jelly Bean | Jujuba = Android 4.1
    KitKat = Android 4.4
    Lollipop | Pirulito = Android 5.0
  `),
  lista('versoes-windows', 1, 'Windows do 95 ao 11, em ordem (sem contar o NT)', { fonte: 'Microsoft' }, `
    Windows 95 | 95 = 1995
    Windows 98 | 98 = 1998
    Windows 2000 | 2000 = fevereiro de 2000
    Windows Me | Me | Millennium = setembro de 2000
    Windows XP | XP = 2001
    Windows Vista | Vista = 2007
    Windows 7 | 7 | Sete = 2009
    Windows 8 | 8 | Oito | 8.1 = 2012
    Windows 10 | 10 | Dez = 2015
    Windows 11 | 11 | Onze = 2021
  `),
  lista('teclado-primeira-fileira', 1, 'As 10 letras da primeira fileira do teclado, da esquerda para a direita', { fonte: 'Teclado QWERTY' }, `
    Q | Quê
    W | Dáblio
    E
    R | Erre
    T | Tê
    Y | Ípsilon
    U
    I
    O
    P | Pê
  `),
  lista('jogos-gta', 1, '10 primeiros jogos da série GTA, por lançamento', { fonte: 'Rockstar Games (sem expansões nem coletâneas)' }, `
    Grand Theft Auto | GTA 1 | GTA | O primeiro = 1997
    GTA 2 = 1999
    GTA III | GTA 3 = 2001
    GTA Vice City | Vice City = 2002
    GTA San Andreas | San Andreas = outubro de 2004
    GTA Advance = outubro de 2004, Game Boy Advance
    GTA Liberty City Stories | Liberty City Stories = 2005
    GTA Vice City Stories | Vice City Stories = 2006
    GTA IV | GTA 4 = 2008
    GTA Chinatown Wars | Chinatown Wars = 2009
  `),
  lista('jogos-call-of-duty', 3, '10 primeiros Call of Duty da série principal', { fonte: 'Activision' }, `
    Call of Duty | Call of Duty 1 | O primeiro = 2003
    Call of Duty 2 = 2005
    Call of Duty 3 = 2006
    Call of Duty 4: Modern Warfare | Call of Duty 4 | Modern Warfare | Modern Warfare 1 = 2007
    World at War = 2008
    Modern Warfare 2 | MW2 = 2009
    Black Ops | Black Ops 1 = 2010
    Modern Warfare 3 | MW3 = 2011
    Black Ops II | Black Ops 2 = 2012
    Ghosts | Call of Duty Ghosts = 2013
  `),
  lista('jogos-assassins-creed', 3, "10 primeiros Assassin's Creed da série principal", { fonte: 'Ubisoft' }, `
    Assassin's Creed | Assassin's Creed 1 | O primeiro = 2007
    Assassin's Creed II | Assassin's Creed 2 = 2009
    Brotherhood = 2010
    Revelations = 2011
    Assassin's Creed III | Assassin's Creed 3 = 2012
    Black Flag | Assassin's Creed IV | Assassin's Creed 4 | O dos piratas = 2013
    Rogue = novembro de 2014
    Unity = novembro de 2014, no mesmo dia do Rogue
    Syndicate = 2015
    Origins = 2017, no Egito
  `),
  lista('consoles-nintendo', 2, '10 consoles da Nintendo em ordem, do NES ao Wii', { fonte: 'Nintendo (lançamento no Japão)' }, `
    NES | Nintendinho | Famicom = 1983
    Game Boy = 1989
    Super Nintendo | SNES | Super Famicom = 1990
    Virtual Boy = 1995
    Nintendo 64 | N64 = 1996
    Game Boy Color = 1998
    Game Boy Advance | GBA = março de 2001
    GameCube = setembro de 2001
    Nintendo DS | DS = 2004
    Wii = 2006
  `),
  lista('jogos-mais-vendidos', 1, 'Videogames mais vendidos da história', { fonte: 'Vendas das empresas, via Wikipédia', ano: 2026 }, `
    Tetris = 520 milhões, em todas as versões
    Minecraft = 425 milhões
    GTA V | GTA 5 = 235 milhões
    Red Dead Redemption 2 | Red Dead 2 | Red Dead = 89 milhões
    Wii Sports = 83 milhões
    Mario Kart 8 | Mario Kart 8 Deluxe | Mario Kart = 80,5 milhões
    PUBG = 80 milhões
    Terraria = 70 milhões
    Skyrim | The Elder Scrolls V = 65 milhões
    The Witcher 3 | Witcher 3 | Witcher = 65 milhões
  `),
  lista('series-de-games-mais-vendidas', 2, 'Séries de videogame mais vendidas da história', { fonte: 'Vendas das empresas, via Wikipédia', ano: 2026 }, `
    Mario | Super Mario = 908 milhões
    Tetris = 520 milhões
    Pokémon = 515 milhões
    Call of Duty | COD = 500 milhões
    GTA | Grand Theft Auto = 480 milhões
    Minecraft = 425 milhões
    FIFA | EA Sports FC = 325 milhões
    Assassin's Creed = 250 milhões
    Resident Evil = 218 milhões
    Final Fantasy = 215 milhões
  `),
  lista('consoles-mais-vendidos', 1, 'Videogames (aparelhos) mais vendidos da história', { fonte: 'Vendas das fabricantes, via Wikipédia', ano: 2026 }, `
    PlayStation 2 | PS2 | Play 2 = 160 milhões
    Nintendo Switch | Switch = 157 milhões
    Nintendo DS | DS = 154 milhões
    Game Boy | Game Boy Color = 119 milhões, com o Color
    PlayStation 4 | PS4 | Play 4 = 117 milhões
    PlayStation 1 | PS1 | Play 1 | PSOne = 102,5 milhões
    Wii | Nintendo Wii = 101,6 milhões
    PlayStation 5 | PS5 | Play 5 = 100 milhões
    PlayStation 3 | PS3 | Play 3 = 87 milhões
    Xbox 360 = 84 milhões
  `),
  lista('pessoas-mais-seguidas-instagram', 1, 'Pessoas com mais seguidores no Instagram', { fonte: 'Instagram, via Wikipédia', ano: 2026 }, `
    Cristiano Ronaldo | CR7 = 681 milhões
    Lionel Messi | Messi = 515 milhões
    Selena Gomez | Selena = 399 milhões
    Dwayne Johnson | The Rock = 380 milhões
    Kylie Jenner | Kylie = 378 milhões
    Ariana Grande | Ariana = 360 milhões
    Kim Kardashian | Kim = 343 milhões
    Beyoncé = 298 milhões
    Khloé Kardashian | Khloé = 291 milhões
    Justin Bieber | Bieber = 285 milhões
  `),
  lista('canais-mais-inscritos-youtube', 2, 'Canais com mais inscritos no YouTube', { fonte: 'YouTube, via Wikipédia', ano: 2026 }, `
    MrBeast | Mister Beast = 530 milhões
    T-Series = Índia, 317 milhões
    Cocomelon = 203 milhões
    SET India = Índia, 190 milhões
    Vlad and Niki | Vlad e Niki = 151 milhões
    Stokes Twins = 151 milhões
    Kids Diana Show | Diana | Diana e Roma = 139 milhões
    KIMPRO | Kim Pro = Coreia do Sul, 135 milhões
    Like Nastya | Nastya = 134 milhões
    Alejo Igoa = Argentina, 127 milhões
  `),
  lista('perfis-mais-seguidos-tiktok', 2, 'Perfis com mais seguidores no TikTok', { fonte: 'TikTok, via Wikipédia', ano: 2026 }, `
    Khaby Lame | Khaby = 163 milhões
    Charli D'Amelio | Charli = 161 milhões
    MrBeast | Mister Beast = 149 milhões
    TikTok | Perfil do próprio TikTok = 97 milhões
    Bella Poarch = 91 milhões
    Addison Rae = 87,5 milhões
    Willie Salim = 86,7 milhões
    Zach King = 86,7 milhões
    Copa do Mundo da FIFA | FIFA | Copa do Mundo = 83,6 milhões
    Kimberly Loaiza = 83,5 milhões
  `),
  lista('sites-mais-visitados', 1, 'Sites mais visitados do mundo', { fonte: 'Similarweb, novembro', ano: 2026 }, `
    Google = 1º
    YouTube = 2º
    Facebook = 3º
    Instagram = 4º
    ChatGPT | Chat GPT = 5º
    X | Twitter = 6º
    TikTok = 7º
    WhatsApp | Zap = 8º
    Bing = 9º
    Reddit = 10º
  `),
  lista('videos-mais-vistos-youtube', 1, 'Vídeos mais vistos do YouTube', { fonte: 'YouTube, via Wikipédia', ano: 2026 }, `
    Baby Shark | Baby Shark Dance = 17,3 bilhões
    Wheels on the Bus | As rodas do ônibus = Cocomelon, 9,3 bilhões
    Despacito = Luis Fonsi, 9,1 bilhões
    Anúncio de Grupos do Facebook | GetInspiredOnGroups | Propaganda do Facebook = 8,0 bilhões
    Bath Song | Música do banho = Cocomelon, 7,6 bilhões
    Johny Johny Yes Papa | Johny Johny = 7,2 bilhões
    Phonics Song | Phonics Song with Two Words | ABC da ChuChu TV = 7,1 bilhões
    See You Again = Wiz Khalifa, 7,1 bilhões
    Shape of You = Ed Sheeran, 6,8 bilhões
    Axel F | Crazy Frog = 6,1 bilhões
  `),
  lista('elos-do-lol', 1, 'Elos do League of Legends, do mais baixo ao mais alto', { fonte: 'Riot Games' }, `
    Ferro = o mais baixo
    Bronze
    Prata
    Ouro
    Platina
    Esmeralda = desde 2023
    Diamante
    Mestre
    Grão-Mestre
    Desafiante | Challenger = o topo
  `),
  lista('jogos-mario-kart', 2, '10 primeiros Mario Kart, por lançamento (sem os de fliperama)', { fonte: 'Nintendo' }, `
    Super Mario Kart = Super Nintendo, 1992
    Mario Kart 64 = Nintendo 64, 1996
    Mario Kart: Super Circuit | Super Circuit = Game Boy Advance, 2001
    Mario Kart: Double Dash | Double Dash = GameCube, 2003
    Mario Kart DS = Nintendo DS, 2005
    Mario Kart Wii = Wii, 2008
    Mario Kart 7 = Nintendo 3DS, 2011
    Mario Kart 8 | Mario Kart 8 Deluxe = Wii U, 2014
    Mario Kart Tour = celular, 2019
    Mario Kart Live | Home Circuit = carrinho de verdade, 2020
  `),
  lista('lutadores-mortal-kombat', 1, 'Os 10 lutadores do primeiro Mortal Kombat, com chefes e secreto', { fonte: 'Midway, fliperama de 1992' }, `
    Liu Kang
    Johnny Cage
    Kano
    Raiden
    Scorpion
    Sub-Zero
    Sonya | Sonya Blade
    Goro = subchefe
    Shang Tsung = chefe
    Reptile = lutador secreto
  `),
  lista('pokedex-21-a-30', 1, 'Pokémon de número 21 a 30 da Pokédex', { fonte: 'Pokémon, Pokédex nacional' }, `
    Spearow = 21
    Fearow = 22
    Ekans = 23
    Arbok = 24
    Pikachu = 25
    Raichu = 26
    Sandshrew = 27
    Sandslash = 28
    Nidoran fêmea | Nidoran = 29
    Nidorina = 30
  `),
  lista('pokedex-hoenn', 3, '10 primeiros Pokémon da 3ª geração, do 252 ao 261', { fonte: 'Pokémon, Pokédex nacional' }, `
    Treecko = 252
    Grovyle = 253
    Sceptile = 254
    Torchic = 255
    Combusken = 256
    Blaziken = 257
    Mudkip = 258
    Marshtomp = 259
    Swampert = 260
    Poochyena = 261
  `),
  lista('recordes-de-jogadores-steam', 2, 'Jogos com maior recorde de gente jogando junto na Steam', { fonte: 'SteamDB, novembro de 2026', ano: 2026 }, `
    PUBG = 3,25 milhões
    Black Myth: Wukong | Wukong = 2,41 milhões
    Palworld = 2,10 milhões
    Counter-Strike 2 | CS2 | CS | Counter-Strike = 1,86 milhão
    Monster Hunter Wilds | Monster Hunter = 1,38 milhão
    Lost Ark = 1,32 milhão
    Dota 2 | Dota = 1,29 milhão
    Cyberpunk 2077 | Cyberpunk = 1,05 milhão
    Elden Ring = 953 mil
    Banana = 917 mil
  `),
  lista('canais-brasileiros-youtube', 1, 'Canais brasileiros com mais inscritos no YouTube em abril de 2026', { fonte: 'Ranking do TecMundo', ano: 2026 }, `
    Bispo Bruno Leonardo | Bruno Leonardo = 72,4 milhões
    KondZilla | Canal KondZilla = 68 milhões
    Luccas Neto = 53,4 milhões
    Maria Clara e JP | Maria Clara & JP = 50,2 milhões
    Felipe Neto = 47,8 milhões
    Você Sabia? = 47,1 milhões
    Enaldinho = 45,9 milhões
    Whindersson Nunes | Whindersson = 44,6 milhões
    GR6 Explode | GR6 = 42,9 milhões
    Natan por Aí = 39,3 milhões
  `),
]
