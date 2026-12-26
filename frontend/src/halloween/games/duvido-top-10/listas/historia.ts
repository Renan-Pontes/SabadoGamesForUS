import { listasDe } from './ajuda'

const lista = listasDe('historia')

export const HISTORIA = [
  lista('primeiros-presidentes-brasil', 2, '10 primeiros presidentes do Brasil', { fonte: 'Biblioteca da Presidência' }, `
    Deodoro da Fonseca | Marechal Deodoro = 1889–1891
    Floriano Peixoto | Marechal Floriano = 1891–1894
    Prudente de Morais = 1894–1898
    Campos Sales = 1898–1902
    Rodrigues Alves = 1902–1906
    Afonso Pena = 1906–1909
    Nilo Peçanha = 1909–1910
    Hermes da Fonseca | Marechal Hermes = 1910–1914
    Venceslau Brás | Wenceslau Braz = 1914–1918
    Delfim Moreira = 1918–1919
  `),
  lista('ultimos-presidentes-brasil', 1, '10 últimas pessoas a presidir o Brasil (até 2026)', { fonte: 'Biblioteca da Presidência', ano: 2026 }, `
    Lula | Luiz Inácio Lula da Silva = 2003–2010 e desde 2023
    Jair Bolsonaro | Bolsonaro = 2019–2022
    Michel Temer | Temer = 2016–2018
    Dilma Rousseff | Dilma = 2011–2016
    Fernando Henrique Cardoso | FHC | Fernando Henrique = 1995–2002
    Itamar Franco | Itamar = 1992–1994
    Fernando Collor | Collor | Collor de Mello = 1990–1992
    José Sarney | Sarney = 1985–1990
    João Figueiredo | Figueiredo = 1979–1985
    Ernesto Geisel | Geisel = 1974–1979
  `),
  lista('primeiros-presidentes-eua', 3, '10 primeiros presidentes dos Estados Unidos', { fonte: 'Casa Branca' }, `
    George Washington | Washington = 1789–1797
    John Adams = 1797–1801
    Thomas Jefferson | Jefferson = 1801–1809
    James Madison | Madison = 1809–1817
    James Monroe | Monroe = 1817–1825
    John Quincy Adams | Quincy Adams = 1825–1829
    Andrew Jackson | Jackson = 1829–1837
    Martin Van Buren | Van Buren = 1837–1841
    William Henry Harrison | Harrison = 1841, só 31 dias
    John Tyler | Tyler = 1841–1845
  `),
  lista('ultimos-presidentes-eua', 1, '10 últimas pessoas a presidir os Estados Unidos (até 2026)', { fonte: 'Casa Branca', ano: 2026 }, `
    Donald Trump | Trump = 2017–2021 e desde 2025
    Joe Biden | Biden = 2021–2025
    Barack Obama | Obama = 2009–2017
    George W. Bush | Bush filho = 2001–2009
    Bill Clinton | Clinton = 1993–2001
    George H. W. Bush | Bush pai = 1989–1993
    Ronald Reagan | Reagan = 1981–1989
    Jimmy Carter | Carter = 1977–1981
    Gerald Ford | Ford = 1974–1977
    Richard Nixon | Nixon = 1969–1974
  `),
  lista('ultimos-papas', 1, '10 últimos papas (até 2026)', { fonte: 'Vaticano', ano: 2026 }, `
    Leão XIV | Leão 14 | Robert Prevost = desde 2025
    Francisco | Papa Francisco | Bergoglio = 2013–2025
    Bento XVI | Bento 16 | Ratzinger = 2005–2013
    João Paulo II | João Paulo Segundo | Karol Wojtyla = 1978–2005
    João Paulo I | João Paulo Primeiro = 1978, só 33 dias
    Paulo VI | Paulo Sexto = 1963–1978
    João XXIII | João 23 = 1958–1963
    Pio XII | Pio 12 = 1939–1958
    Pio XI | Pio 11 = 1922–1939
    Bento XV | Bento 15 = 1914–1922
  `),
  lista('primeiros-livros-da-biblia', 1, '10 primeiros livros da Bíblia', { fonte: 'Bíblia (Antigo Testamento)' }, `
    Gênesis
    Êxodo
    Levítico
    Números
    Deuteronômio
    Josué
    Juízes
    Rute
    1 Samuel | Primeiro Samuel | I Samuel | Primeira de Samuel
    2 Samuel | Segundo Samuel | II Samuel | Segunda de Samuel
  `),
  lista('primeiros-livros-novo-testamento', 2, '10 primeiros livros do Novo Testamento', { fonte: 'Bíblia (Novo Testamento)' }, `
    Mateus | São Mateus
    Marcos | São Marcos
    Lucas | São Lucas
    João | São João
    Atos dos Apóstolos | Atos
    Romanos | Carta aos Romanos
    1 Coríntios | Primeira aos Coríntios | I Coríntios
    2 Coríntios | Segunda aos Coríntios | II Coríntios
    Gálatas | Carta aos Gálatas
    Efésios | Carta aos Efésios
  `),
  lista('dez-mandamentos', 1, 'Os 10 Mandamentos, na versão da Igreja Católica', { fonte: 'Catecismo da Igreja Católica' }, `
    Amar a Deus sobre todas as coisas | Amar a Deus = 1º
    Não tomar seu santo nome em vão | Não usar o nome de Deus em vão = 2º
    Guardar domingos e festas | Guardar o domingo | Guardar o sábado = 3º
    Honrar pai e mãe = 4º
    Não matar | Não matarás = 5º
    Não pecar contra a castidade | Não cometer adultério = 6º
    Não roubar | Não furtar | Não roubarás = 7º
    Não levantar falso testemunho | Não mentir = 8º
    Não desejar a mulher do próximo = 9º
    Não cobiçar as coisas alheias | Não invejar = 10º
  `),
  lista('dez-pragas-do-egito', 2, 'As 10 pragas do Egito, na ordem da Bíblia', { fonte: 'Bíblia (Êxodo 7 a 12)' }, `
    Água virou sangue | Sangue | Rio de sangue = 1ª
    Rãs | Sapos = 2ª
    Piolhos | Mosquitos = 3ª
    Moscas = 4ª
    Morte dos rebanhos | Peste nos animais | Morte do gado = 5ª
    Úlceras | Feridas | Chagas | Sarna = 6ª
    Granizo | Chuva de pedra | Saraiva = 7ª
    Gafanhotos = 8ª
    Trevas | Escuridão = 9ª
    Morte dos primogênitos | Morte dos filhos mais velhos = 10ª
  `),
  lista('primeiros-imperadores-romanos', 3, '10 primeiros imperadores romanos', { fonte: 'História de Roma' }, `
    Augusto | Otaviano | Otávio Augusto = 27 a.C.–14 d.C.
    Tibério = 14–37
    Calígula = 37–41
    Cláudio = 41–54
    Nero = 54–68
    Galba = 68–69
    Otão | Oto = 69, só três meses
    Vitélio = 69
    Vespasiano = 69–79
    Tito = 79–81
  `),
  lista('ultimos-monarcas-britanicos', 3, '10 últimos reis e rainhas do Reino Unido (até 2026)', { fonte: 'Família Real Britânica', ano: 2026 }, `
    Charles III | Rei Charles | Carlos III = desde 2022
    Elizabeth II | Rainha Elizabeth | Isabel II = 1952–2022
    George VI | Jorge VI = 1936–1952
    Edward VIII | Eduardo VIII = 1936, abdicou
    George V | Jorge V = 1910–1936
    Edward VII | Eduardo VII = 1901–1910
    Vitória | Victoria | Rainha Vitória = 1837–1901
    William IV | Guilherme IV = 1830–1837
    George IV | Jorge IV = 1820–1830
    George III | Jorge III = 1760–1820
  `),
  lista('primeiros-na-lua', 3, '10 primeiras pessoas a pisar na Lua', { fonte: 'NASA' }, `
    Neil Armstrong | Armstrong = Apollo 11, 1969
    Buzz Aldrin | Aldrin = Apollo 11, 1969
    Pete Conrad | Charles Conrad | Conrad = Apollo 12, 1969
    Alan Bean | Bean = Apollo 12, 1969
    Alan Shepard | Shepard = Apollo 14, 1971
    Edgar Mitchell | Mitchell = Apollo 14, 1971
    David Scott | Scott = Apollo 15, 1971
    James Irwin | Jim Irwin | Irwin = Apollo 15, 1971
    John Young | Young = Apollo 16, 1972
    Charles Duke | Charlie Duke | Duke = Apollo 16, 1972
  `),
  lista('primeiros-estados-dos-eua', 3, '10 primeiros estados a entrar nos Estados Unidos', { fonte: 'Ratificação da Constituição, 1787–1788' }, `
    Delaware = 7/12/1787
    Pensilvânia | Pennsylvania = 12/12/1787
    Nova Jersey | New Jersey = 18/12/1787
    Geórgia = 2/1/1788
    Connecticut = 9/1/1788
    Massachusetts = 6/2/1788
    Maryland = 28/4/1788
    Carolina do Sul | South Carolina = 23/5/1788
    New Hampshire | Nova Hampshire = 21/6/1788
    Virgínia = 25/6/1788
  `),
  lista('primeiros-paises-uniao-europeia', 2, '10 primeiros países da União Europeia, por entrada', { fonte: 'União Europeia (fundadores e entradas de 1973 e 1981)' }, `
    Alemanha = fundadora, 1958
    Bélgica = fundadora, 1958
    França = fundadora, 1958
    Itália = fundadora, 1958
    Luxemburgo = fundador, 1958
    Holanda | Países Baixos = fundadora, 1958
    Dinamarca = 1973
    Irlanda = 1973
    Reino Unido | Inglaterra | Grã-Bretanha = 1973, saiu em 2020
    Grécia = 1981
  `),
  lista('ultimos-livros-novo-testamento', 3, '10 últimos livros da Bíblia', { fonte: 'Bíblia (Novo Testamento)' }, `
    Filemom | Filemon = 18º do Novo Testamento
    Hebreus
    Tiago
    1 Pedro | Primeira de Pedro | I Pedro
    2 Pedro | Segunda de Pedro | II Pedro
    1 João | Primeira de João | I João
    2 João | Segunda de João | II João
    3 João | Terceira de João | III João
    Judas
    Apocalipse = o último
  `),
  lista('primeiros-reis-de-portugal', 3, '10 primeiros reis de Portugal', { fonte: 'História de Portugal' }, `
    Afonso Henriques | Afonso I = 1143
    Sancho I = 1185
    Afonso II = 1211
    Sancho II = 1223
    Afonso III = 1248
    Dinis | Dom Dinis = 1279
    Afonso IV = 1325
    Pedro I | O de Inês de Castro = 1357
    Fernando I | Dom Fernando = 1367
    João I | Mestre de Avis = 1385
  `),
  lista('apostolos', 1, '10 primeiros apóstolos na lista do Evangelho de Mateus', { fonte: 'Bíblia, Mateus 10, 2-4' }, `
    Pedro | Simão Pedro
    André
    Tiago, filho de Zebedeu | Tiago Maior | Tiago
    João
    Filipe | Felipe
    Bartolomeu | Natanael
    Tomé
    Mateus
    Tiago, filho de Alfeu | Tiago Menor
    Judas Tadeu | Tadeu | Lebeu
  `),
  lista('trabalhos-de-hercules', 3, '10 primeiros trabalhos de Hércules, dos 12', { fonte: 'Mitologia grega, ordem de Apolodoro' }, `
    Leão de Nemeia | Leão
    Hidra de Lerna | Hidra
    Corça de Cerineia | Corça | Cerva
    Javali de Erimanto | Javali
    Estábulos de Áugias | Limpar os estábulos | Estábulos
    Aves do Estínfalo | Aves | Pássaros
    Touro de Creta | Touro
    Éguas de Diomedes | Cavalos de Diomedes | Éguas
    Cinturão de Hipólita | Cinturão da amazona | Cinto
    Bois de Gerião | Gado de Gerião | Bois
  `),
]
