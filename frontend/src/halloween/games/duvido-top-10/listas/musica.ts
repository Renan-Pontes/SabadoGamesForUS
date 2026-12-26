import { listasDe } from './ajuda'

const lista = listasDe('musica')

export const MUSICA = [
  lista('albuns-taylor-swift', 2, '10 primeiros álbuns da Taylor Swift, por lançamento', { fonte: 'Discografia oficial (sem as regravações)' }, `
    Taylor Swift | O disco com o nome dela = 2006
    Fearless = 2008
    Speak Now = 2010
    Red = 2012
    1989 = 2014
    Reputation = 2017
    Lover = 2019
    Folklore = julho de 2020
    Evermore = dezembro de 2020
    Midnights = 2022
  `),
  lista('albuns-michael-jackson', 2, 'Os 10 álbuns de estúdio do Michael Jackson, em ordem', { fonte: 'Discografia oficial (lançados em vida)' }, `
    Got to Be There = 1972
    Ben = 1972
    Music & Me | Music and Me = 1973
    Forever, Michael = 1975
    Off the Wall = 1979
    Thriller = 1982
    Bad = 1987
    Dangerous = 1991
    HIStory = 1995
    Invincible = 2001
  `),
  lista('albuns-coldplay', 2, '10 primeiros álbuns do Coldplay, por lançamento', { fonte: 'Discografia oficial' }, `
    Parachutes = 2000
    A Rush of Blood to the Head | A Rush of Blood = 2002
    X&Y | X and Y = 2005
    Viva la Vida | Viva la Vida or Death and All His Friends = 2008
    Mylo Xyloto = 2011
    Ghost Stories = 2014
    A Head Full of Dreams = 2015
    Everyday Life = 2019
    Music of the Spheres = 2021
    Moon Music = 2024
  `),
  lista('albuns-queen', 3, '10 primeiros álbuns de estúdio do Queen', { fonte: 'Discografia oficial' }, `
    Queen | Queen I = 1973
    Queen II | Queen 2 = março de 1974
    Sheer Heart Attack = novembro de 1974
    A Night at the Opera = 1975, tem Bohemian Rhapsody
    A Day at the Races = 1976
    News of the World = 1977, tem We Will Rock You
    Jazz = 1978
    The Game = 1980
    Flash Gordon = dezembro de 1980
    Hot Space = 1982
  `),
  lista('albuns-iron-maiden', 3, '10 primeiros álbuns de estúdio do Iron Maiden', { fonte: 'Discografia oficial' }, `
    Iron Maiden = 1980
    Killers = 1981
    The Number of the Beast | Number of the Beast = 1982
    Piece of Mind = 1983
    Powerslave = 1984
    Somewhere in Time = 1986
    Seventh Son of a Seventh Son | Seventh Son = 1988
    No Prayer for the Dying = 1990
    Fear of the Dark = 1992
    The X Factor | X Factor = 1995
  `),
  lista('albuns-metallica', 3, '10 primeiros álbuns de estúdio do Metallica', { fonte: 'Discografia oficial (sem covers nem parcerias)' }, `
    Kill 'Em All = 1983
    Ride the Lightning = 1984
    Master of Puppets = 1986
    ...And Justice for All | Justice = 1988
    Metallica | Black Album | Álbum Preto = 1991
    Load = 1996
    Reload = 1997
    St. Anger = 2003
    Death Magnetic = 2008
    Hardwired... to Self-Destruct | Hardwired = 2016
  `),
  lista('albuns-u2', 3, '10 primeiros álbuns de estúdio do U2', { fonte: 'Discografia oficial' }, `
    Boy = 1980
    October = 1981
    War = 1983
    The Unforgettable Fire | Unforgettable Fire = 1984
    The Joshua Tree | Joshua Tree = 1987
    Rattle and Hum = 1988
    Achtung Baby = 1991
    Zooropa = 1993
    Pop = 1997
    All That You Can't Leave Behind = 2000
  `),
  lista('albuns-madonna', 3, '10 primeiros álbuns de estúdio da Madonna', { fonte: 'Discografia oficial' }, `
    Madonna = 1983
    Like a Virgin = 1984
    True Blue = 1986
    Like a Prayer = 1989
    Erotica = 1992
    Bedtime Stories = 1994
    Ray of Light = 1998
    Music = 2000
    American Life = 2003
    Confessions on a Dance Floor | Confessions = 2005
  `),
  lista('albuns-pink-floyd', 3, '10 primeiros álbuns de estúdio do Pink Floyd', { fonte: 'Discografia oficial' }, `
    The Piper at the Gates of Dawn = 1967
    A Saucerful of Secrets = 1968
    More = 1969
    Ummagumma = 1969
    Atom Heart Mother | O disco da vaca = 1970
    Meddle = 1971
    Obscured by Clouds = 1972
    The Dark Side of the Moon | Dark Side = 1973
    Wish You Were Here = 1975
    Animals = 1977
  `),
  lista('musicas-mais-ouvidas-spotify', 1, 'Músicas mais tocadas da história do Spotify', { fonte: 'Spotify, via Wikipédia', ano: 2026 }, `
    Blinding Lights = The Weeknd, 5,74 bilhões
    Shape of You = Ed Sheeran, 5,25 bilhões
    Sweater Weather = The Neighbourhood, 5,13 bilhões
    Starboy = The Weeknd, 4,94 bilhões
    As It Was = Harry Styles, 4,76 bilhões
    One Dance = Drake, 4,63 bilhões
    Sunflower = Post Malone, 4,61 bilhões
    Someone You Loved = Lewis Capaldi, 4,54 bilhões
    Die With a Smile = Lady Gaga e Bruno Mars, 4,239 bilhões
    Perfect = Ed Sheeran, 4,234 bilhões
  `),
  lista('discos-mais-vendidos', 2, 'Discos mais vendidos da história', { fonte: 'Vendas divulgadas, via Wikipédia', ano: 2026 }, `
    Thriller = Michael Jackson, 70 milhões
    Back in Black = AC/DC, 50 milhões
    O Guarda-Costas | The Bodyguard | Trilha de O Guarda-Costas = Whitney Houston, 45 milhões
    The Dark Side of the Moon | Dark Side = Pink Floyd, 45 milhões
    Their Greatest Hits | Greatest Hits dos Eagles = Eagles, 44 milhões
    Hotel California = Eagles, 42 milhões
    Come On Over = Shania Twain, 40 milhões
    Rumours = Fleetwood Mac, 40 milhões
    Bat Out of Hell = Meat Loaf, 40 milhões
    Embalos de Sábado à Noite | Saturday Night Fever | Bee Gees = Bee Gees, 40 milhões
  `),
  lista('palavras-do-hino-nacional', 1, '10 primeiras palavras do Hino Nacional', { fonte: 'Letra de Osório Duque-Estrada' }, `
    Ouviram = 1ª
    do = 2ª
    Ipiranga = 3ª
    as = 4ª
    margens = 5ª
    plácidas = 6ª
    de = 7ª
    um = 8ª
    povo = 9ª
    heroico = 10ª
  `),
  lista('albuns-eminem', 3, '10 primeiros álbuns de estúdio do Eminem', { fonte: 'Discografia oficial' }, `
    Infinite = 1996
    The Slim Shady LP | Slim Shady LP = 1999
    The Marshall Mathers LP | Marshall Mathers LP = 2000
    The Eminem Show = 2002
    Encore = 2004
    Relapse = 2009
    Recovery = 2010
    The Marshall Mathers LP 2 | Marshall Mathers LP 2 = 2013
    Revival = 2017
    Kamikaze = 2018
  `),
  lista('albuns-red-hot', 3, '10 primeiros álbuns do Red Hot Chili Peppers', { fonte: 'Discografia oficial' }, `
    The Red Hot Chili Peppers | O disco com o nome da banda = 1984
    Freaky Styley = 1985
    The Uplift Mofo Party Plan | Uplift Mofo = 1987
    Mother's Milk = 1989
    Blood Sugar Sex Magik | Blood Sugar = 1991
    One Hot Minute = 1995
    Californication = 1999
    By the Way = 2002
    Stadium Arcadium = 2006
    I'm with You = 2011
  `),
  lista('faixas-dos-mamonas', 1, '10 primeiras faixas do disco dos Mamonas Assassinas', { fonte: 'Disco Mamonas Assassinas, 1995' }, `
    1406 = faixa 1
    Vira-Vira = faixa 2
    Pelados em Santos | Brasília Amarela = faixa 3
    Chopis Centis = faixa 4
    Jumento Celestino = faixa 5
    Sabão Crá-Crá = faixa 6
    Uma Arlinda Mulher | Arlinda Mulher = faixa 7
    Cabeça de Bagre II | Cabeça de Bagre = faixa 8
    Mundo Animal = faixa 9
    Robocop Gay = faixa 10
  `),
  lista('albuns-beatles', 2, '10 primeiros discos dos Beatles lançados no Reino Unido', { fonte: 'Discografia britânica' }, `
    Please Please Me = 1963
    With the Beatles = 1963
    A Hard Day's Night = 1964
    Beatles for Sale = 1964
    Help! = 1965
    Rubber Soul = 1965
    Revolver = 1966
    Sgt. Pepper's | Sgt. Pepper's Lonely Hearts Club Band | Sargento Pimenta = 1967
    Álbum Branco | White Album | The Beatles = 1968
    Yellow Submarine = 1969
  `),
]
