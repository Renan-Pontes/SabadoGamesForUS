import type { Category, Question } from './content'

/**
 * Perguntas a mais do Nem a Pau!, quase todas de número grande e difícil de
 * acreditar. Conferidas na web (ou na conta) em dezembro de 2026; o que muda
 * com o tempo traz o ano no enunciado. Os ids começam com "x-" para nunca
 * bater com os de content.ts, e valem as mesmas regras de lá.
 */

type Row = readonly [id: string, text: string, unit: string, answer: number, fact: string, source: string]

const NOMES = 'IBGE, Nomes no Brasil, Censo 2022'
const PPM = 'IBGE, Pesquisa da Pecuária Municipal 2025'
const PAM = 'IBGE, Produção Agrícola Municipal 2025'
const GUINNESS = 'Guinness World Records'

const ROWS: Record<Category, readonly Row[]> = {
  brasil: [
    ['x-br-marias', 'Quantas pessoas com primeiro nome Maria o Censo de 2022 contou no Brasil?', 'Marias', 12284478, 'Grite Maria na praça e veja a cidade inteira virar o rosto.', NOMES],
    ['x-br-joses', 'Quantas pessoas com primeiro nome José o Censo de 2022 contou no Brasil?', 'Josés', 5164752, 'E quase todos atendem por Zé.', NOMES],
    ['x-br-silvas', 'Quantos brasileiros têm o sobrenome Silva, pelo Censo de 2022?', 'Silvas', 34030104, 'É um em cada seis brasileiros. Churrasco de família, só em estádio.', NOMES],
    ['x-br-enzos', 'Quantos Enzos o Censo de 2022 contou no Brasil?', 'Enzos', 404088, 'Lotava cinco Maracanãs, e ainda sobrava Enzo na fila.', NOMES],
    ['x-br-valentinas', 'Quantas Valentinas o Censo de 2022 contou no Brasil?', 'Valentinas', 193166, 'Para dois Enzos, uma Valentina. A conta do parquinho não fecha.', NOMES],
    ['x-br-romarios', 'Quantos Romários o Censo de 2022 contou no Brasil?', 'Romários', 50538, 'Um tetra rende uma cidade inteira de afilhados.', NOMES],
    ['x-br-neymares', 'Quantas pessoas chamadas Neymar o Censo de 2022 contou no Brasil?', 'Neymares', 2443, 'A maioria nasceu depois de 2010. Coincidência, claro.', NOMES],
    ['x-br-elvis', 'Quantos brasileiros se chamam Elvis, pelo Censo de 2022?', 'Elvis', 23842, 'Elvis não morreu. Está na fila do banco em Goiânia.', NOMES],
    ['x-br-gertrudes', 'Quantas Gertrudes o Censo de 2022 contou no Brasil?', 'Gertrudes', 3991, 'O nome espera a volta triunfal. Um dia ele vem.', NOMES],
    ['x-br-coelhos', 'Quantos brasileiros têm o sobrenome Coelho, pelo Censo de 2022?', 'Coelhos', 639315, 'Fizeram jus ao nome.', NOMES],
    ['x-br-baratas', 'Quantos brasileiros têm o sobrenome Barata, pelo Censo de 2022?', 'Baratas', 15198, 'Nenhuma voa, até onde o IBGE sabe.', NOMES],
    ['x-br-felizes', 'Quantos brasileiros têm o sobrenome Feliz, pelo Censo de 2022?', 'pessoas', 12897, 'Todo ano novo eles recebem parabéns sem querer.', NOMES],
    ['x-br-sobrenome-brasil', 'Quantos brasileiros têm Brasil no sobrenome, pelo Censo de 2022?', 'pessoas', 105065, 'Em dia de jogo, a torcida grita o nome da família.', NOMES],
    ['x-br-centenarios', 'Quantas pessoas com cem anos ou mais o Censo de 2022 contou no Brasil?', 'pessoas', 37814, 'E todas têm uma receita diferente para chegar lá.', 'IBGE, Censo 2022'],
    ['x-br-rocinha', 'Quantos moradores o Censo de 2022 contou na Rocinha, no Rio?', 'moradores', 72021, 'Tem mais gente que a maioria das cidades do Brasil.', 'IBGE, Censo 2022'],
    ['x-br-altamira', 'Quantos quilômetros quadrados tem Altamira, no Pará, o maior município do Brasil?', 'quilômetros quadrados', 159533, 'É maior que Portugal. Ir ali na esquina leva dois dias.', 'IBGE'],
    ['x-br-transito', 'Quantos quilômetros de lentidão São Paulo registrou no recorde de setembro de 2019?', 'quilômetros', 1902, 'Esticada, a fila ia de São Paulo quase até Salvador.', 'CET'],
    ['x-br-gaga', 'Quantas pessoas viram Lady Gaga em Copacabana, em 2025, segundo a Riotur?', 'pessoas', 2100000, 'E todas dizem que estavam na frente do palco.', 'Riotur'],
  ],
  corpo: [
    ['x-co-alveolos', 'Em média, quantos alvéolos, os saquinhos de ar, têm os pulmões de um adulto?', 'alvéolos', 480000000, 'Todos em greve quando o elevador quebra.', 'Ochs e colegas, 2004'],
    ['x-co-coracao', 'Mais ou menos quantas vezes o coração bate num dia?', 'batidas', 100000, 'Sem folga, sem décimo terceiro e sem reclamar.', 'Cleveland Clinic'],
    ['x-co-foliculos', 'Mais ou menos quantos folículos, de onde nasce o pelo, tem o corpo humano?', 'folículos', 5000000, 'Só uns cem mil ficam no couro cabeludo. O resto foi morar em outro lugar.', 'Manual de dermatologia, Taylor e Francis'],
    ['x-co-neuronios', 'Mais ou menos quantos bilhões de neurônios tem o cérebro humano?', 'bilhões', 86, 'Quem contou foi a brasileira Suzana Herculano-Houzel. E você esquece a chave.', 'Azevedo e colegas, 2009'],
  ],
  bichos: [
    ['x-bi-galinhas', 'Quantas galinhas o Brasil tinha em 2025, sem contar galos, frangos e pintos?', 'galinhas', 293326317, 'Tem mais galinha do que gente. Por enquanto, elas não votam.', PPM],
    ['x-bi-bois', 'Quantas cabeças de gado bovino o Brasil tinha em 2025?', 'cabeças', 234251041, 'Mais de um boi por brasileiro. O seu está em algum pasto, esperando notícia.', PPM],
    ['x-bi-codornas', 'Quantas codornas o Brasil criava em 2025?', 'codornas', 16787157, 'Todas trabalhando para o ovinho do bufê a quilo.', PPM],
    ['x-bi-cabras', 'Quantos bodes e cabras o Brasil tinha em 2025?', 'cabeças', 13524707, 'E nenhum varal do sertão está a salvo.', PPM],
    ['x-bi-bufalos', 'Quantos búfalos o Brasil tinha em 2025?', 'búfalos', 1796788, 'Na ilha de Marajó, até a polícia patrulha montada em búfalo.', PPM],
    ['x-bi-xingu', 'Quantas cabeças de gado tinha São Félix do Xingu, no Pará, em 2025?', 'cabeças', 2730818, 'É o município com mais boi do país. São uns quarenta por morador.', PPM],
    ['x-bi-jetiba', 'Santa Maria de Jetibá tem 41 mil moradores. Quantos galos, galinhas e frangos em 2025?', 'aves', 18367648, 'São mais de quatrocentas aves por pessoa. Lá ninguém precisa de despertador.', PPM],
    ['x-bi-milipede', 'Quantas pernas tem o bicho com mais pernas do mundo, um piolho-de-cobra australiano?', 'pernas', 1306, 'Tênis novo para ele é financiado em trinta anos.', 'Scientific Reports, 2021'],
    ['x-bi-fuselo', 'Quantos quilômetros uma avezinha chamada fuselo voou sem parar, no recorde de 2022?', 'quilômetros', 13560, 'Foram onze dias do Alasca à Tasmânia, sem lanchinho e sem banheiro.', GUINNESS],
    ['x-bi-peixe-lua', 'Quantos ovos havia numa só fêmea de peixe-lua, no recorde de fertilidade?', 'ovos', 300000000, 'Imagina decorar o nome de todos.', GUINNESS],
    ['x-bi-ming', 'Quantos anos tinha Ming, o molusco mais velho já encontrado?', 'anos', 507, 'Nasceu perto do descobrimento do Brasil e nunca contou nada a ninguém.', GUINNESS],
    ['x-bi-tubarao', 'Quantos anos teria o tubarão-da-groenlândia mais velho do estudo de 2016?', 'anos', 392, 'E só vira adulto lá pelos cento e cinquenta. Adolescência puxada.', GUINNESS],
    ['x-bi-baleia-fundo', 'A quantos metros de profundidade mergulhou a baleia-bicuda-de-cuvier recordista?', 'metros', 2992, 'Tudo isso por uma lula.', 'PLOS ONE, 2014'],
    ['x-bi-baleia-folego', 'Quantos minutos durou o mergulho mais longo já medido de uma baleia?', 'minutos', 222, 'Dá para ver o filme Titanic inteiro prendendo a respiração.', 'Journal of Experimental Biology, 2020'],
    ['x-bi-ventosas', 'Quantas ventosas tem uma fêmea adulta do polvo-gigante-do-pacífico?', 'ventosas', 2240, 'São duzentas e oitenta por braço. Perder o controle remoto, jamais.', 'Living Planet Aquarium'],
  ],
  comida: [
    ['x-cm-mel', 'Quantos quilos de mel de abelha o Brasil produziu em 2025?', 'quilos', 71329020, 'As abelhas não foram convidadas para a festa da firma.', PPM],
    ['x-cm-chuchu', 'Quantas toneladas de chuchu o Brasil colheu em 2025?', 'toneladas', 448499, 'E ninguém nunca pediu para repetir.', PAM],
    ['x-cm-acai', 'Quantas toneladas de açaí plantado o Brasil colheu em 2025?', 'toneladas', 2018693, 'Metade do país põe granola, a outra metade põe peixe, e as duas brigam.', PAM],
    ['x-cm-cana', 'Quantas toneladas de cana-de-açúcar o Brasil colheu em 2025?', 'toneladas', 766116665, 'Uma parte virou açúcar, outra virou combustível e outra virou arrependimento.', PAM],
    ['x-cm-mandioca', 'Quantas toneladas de mandioca o Brasil colheu em 2025?', 'toneladas', 19961847, 'Ou de aipim. Ou de macaxeira. A briga continua.', PAM],
    ['x-cm-melancia', 'Quantas toneladas de melancia o Brasil colheu em 2025?', 'toneladas', 2251431, 'E todas levaram um tapinha antes de ir para o carrinho.', PAM],
    ['x-cm-alho', 'Quantas toneladas de alho o Brasil colheu em 2025?', 'toneladas', 175084, 'Nenhum vampiro foi visto no período.', PAM],
    ['x-cm-bigmac', 'Quantos Big Macs o americano Donald Gorske já tinha comido até março de 2025?', 'Big Macs', 35000, 'Ele come há mais de cinquenta anos, quase todo dia, e guarda as caixinhas.', GUINNESS],
    ['x-cm-pepperoni', 'Quantas rodelas de pepperoni levou a maior pizza do mundo, feita em 2023?', 'rodelas', 630496, 'E alguém ainda reclamou que faltou na borda.', 'Pizza Hut'],
    ['x-cm-pizza', 'Em quantas fatias foi cortada a maior pizza do mundo, feita em 2023?', 'fatias', 68000, 'E sobrou aquela última que todo mundo finge não querer.', 'Pizza Hut'],
    ['x-cm-omelete', 'Quantos ovos levou a maior omelete do mundo, feita em Portugal em 2012?', 'ovos', 145000, 'Pesou mais de seis toneladas. Virar a omelete ficou para depois.', GUINNESS],
    ['x-cm-mixue', 'Quantas lojas a rede chinesa de sorvetes Mixue tinha no fim de junho de 2026?', 'lojas', 63987, 'É mais que o McDonald’s, e você provavelmente nunca tinha ouvido falar.', 'Mixue, balanço do primeiro semestre de 2026'],
    ['x-cm-mc-brasil', 'Quantas lojas do McDonald’s havia no Brasil no fim de 2025?', 'lojas', 1230, 'E em quantas a máquina de sorvete estava funcionando?', 'McDonald’s'],
    ['x-cm-mc-china', 'Quantas lojas do McDonald’s havia na China no fim de 2025?', 'lojas', 7740, 'Só perde para os Estados Unidos.', 'McDonald’s'],
  ],
  futebol: [
    ['x-fu-copa26-publico', 'Qual foi o público somado de todos os jogos da Copa de 2026?', 'pessoas', 6810966, 'Quase o dobro do recorde antigo, que era da Copa de 1994.', 'FIFA'],
    ['x-fu-copa26-gols', 'Quantos gols saíram na Copa do Mundo de 2026, sem as disputas de pênaltis?', 'gols', 308, 'Foram cento e quatro jogos. O sofá pediu aposentadoria.', 'FIFA'],
    ['x-fu-copa94', 'Qual foi o público somado de todos os jogos da Copa de 1994?', 'pessoas', 3587538, 'E só um deles viu a cobrança do Baggio cair do céu.', 'FIFA'],
    ['x-fu-tom-king', 'De quantos centímetros de distância saiu o gol mais longo do Guinness, em 2021?', 'centímetros', 9601, 'O goleiro Tom King bateu o tiro de meta, o vento ajudou e entrou.', GUINNESS],
    ['x-fu-56', 'Quantas cobranças teve a disputa de pênaltis recordista de maio de 2024, em Israel?', 'cobranças', 56, 'Terminou vinte e três a vinte e dois. O último ônibus já tinha passado.', 'ESPN'],
    ['x-fu-real', 'Quantos milhões de euros o Real Madrid faturou na temporada que acabou em 2025?', 'milhões de euros', 1161, 'E o Pix da pelada de quinta, ninguém paga.', 'Deloitte'],
  ],
  telinha: [
    ['x-tv-tropa', 'Quantos ingressos Tropa de Elite 2 vendeu nos cinemas do Brasil?', 'ingressos', 11146723, 'E ninguém pediu para sair.', 'Ancine'],
    ['x-tv-flor', 'Quantas pessoas viram Dona Flor e Seus Dois Maridos nos cinemas do Brasil?', 'espectadores', 10735524, 'Foi o filme nacional mais visto por mais de trinta anos.', 'Ancine'],
    ['x-tv-sulley', 'Segundo a Pixar, quantos fios de pelo tem o Sulley, o azulão do filme Monstros?', 'fios', 2320413, 'E um ralo de chuveiro muito traumatizado.', 'Pixar'],
    ['x-tv-dalmatas', 'Segundo a Disney, quantas pintas aparecem no desenho dos dálmatas, somando todos os quadros?', 'pintas', 6469952, 'Alguém contou. Alguém foi pago para contar.', 'Disney D23'],
    ['x-tv-up', 'Quantos balões aparecem quando a casa decola em Up, Altas Aventuras?', 'balões', 20622, 'Na vida real precisaria de milhões. E de um vizinho muito paciente.', 'Pixar'],
    ['x-tv-avatar', 'Quantos milhões de dólares o primeiro Avatar rendeu nos cinemas, arredondando?', 'milhões de dólares', 2924, 'E ninguém na sala lembra o nome do personagem principal.', 'Box Office Mojo'],
  ],
  games: [
    ['x-ga-minecraft', 'Mais ou menos quantas cópias o Minecraft já tinha vendido até 2026?', 'cópias', 425000000, 'E em todas alguém cavou reto para baixo.', 'Mojang, via Wikipédia'],
    ['x-ga-tetris', 'Mais ou menos quantas cópias o Tetris já vendeu, somando todas as versões?', 'cópias', 520000000, 'E a peça comprida só chega depois que você perde.', 'The Tetris Company'],
    ['x-ga-gta5', 'Mais ou menos quantas cópias o jogo Grand Theft Auto 5 já tinha vendido até 2026?', 'cópias', 235000000, 'É como se todo brasileiro tivesse comprado um, e uns vinte milhões, dois.', 'Take-Two'],
    ['x-ga-ps2', 'Mais ou menos quantos PlayStation 2 a Sony vendeu na história?', 'aparelhos', 160000000, 'Nenhum veio com o cartão de memória, e todo mundo aprendeu chorando.', 'Sony'],
    ['x-ga-brainrot', 'Mais ou menos quantas pessoas jogaram Steal a Brainrot juntas no recorde de outubro de 2025?', 'jogadores', 25400000, 'Mais gente que Minas Gerais inteira, roubando bicho uns dos outros.', 'Pocket Gamer, sobre o Roblox'],
    ['x-ga-babyshark', 'Quantos milhões de vezes o clipe Baby Shark tinha sido visto até agosto de 2026?', 'milhões de vezes', 17280, 'São mais de duas vezes por habitante do planeta. Desculpa, vai ficar na cabeça.', 'YouTube'],
    ['x-ga-xadrez-4', 'De quantas formas o xadrez pode começar, contando dois lances de cada jogador?', 'formas', 197281, 'E você perdeu em todas elas.', 'Cálculo clássico de computador, perft 4'],
    ['x-ga-poker', 'Quantas mãos diferentes de cinco cartas existem no pôquer?', 'mãos', 2598960, 'E só quatro são o royal flush. Hoje não é seu dia.', 'Análise combinatória'],
    ['x-ga-lotofacil', 'Quantos jogos diferentes de quinze números existem na Lotofácil?', 'jogos', 3268760, 'Fácil é modo de dizer.', 'Caixa'],
    ['x-ga-quina', 'Quantos jogos diferentes de cinco números existem na Quina?', 'jogos', 24040016, 'Mas o do seu tio, ele garante, é o próximo.', 'Caixa'],
    ['x-ga-emojis', 'Quantos emojis oficiais existiam no começo de 2026, contando todas as variações?', 'emojis', 3953, 'E você usa sempre os mesmos seis.', 'Unicode'],
  ],
  historia: [
    ['x-hi-piramide', 'Mais ou menos quantos blocos de pedra tem a Grande Pirâmide de Gizé?', 'blocos', 2300000, 'E o móvel de seis parafusos continua torto na sua sala.', 'Estimativa de egiptólogos, via Wikipédia'],
    ['x-hi-rebites', 'Quantos rebites seguram a Torre Eiffel?', 'rebites', 2500000, 'Se sobrar um no chão, ninguém comenta.', 'Site oficial da Torre Eiffel'],
    ['x-hi-alasca', 'Por quantos dólares a Rússia vendeu o Alasca, em 1867?', 'dólares', 7200000, 'Dá uns dois centavos por acre. Depois acharam ouro, e petróleo.', 'Arquivo Nacional dos Estados Unidos'],
    ['x-hi-zanzibar', 'Pela conta mais conhecida, quantos minutos durou a guerra mais curta da história?', 'minutos', 38, 'Foi entre britânicos e Zanzibar, em 1896. Durou menos que escolher filme.', 'History Today'],
    ['x-hi-titanic-fundo', 'A quantos metros de profundidade está o Titanic, arredondando?', 'metros', 3800, 'E naquela porta ainda cabiam os dois.', 'BBC'],
    ['x-hi-salvator', 'Por quantos milhões de dólares foi vendido em 2017 o quadro mais caro do mundo?', 'milhões de dólares', 450, 'É o Salvator Mundi, e até hoje discutem se é mesmo do Leonardo da Vinci.', 'Christie’s'],
    ['x-hi-independencia', 'Quantos dias se passaram do Grito do Ipiranga até o primeiro dia de 2027?', 'dias', 74626, 'E em todos eles alguém disse que o país começa depois do Carnaval.', 'Conta de calendário'],
  ],
  recordes: [
    ['x-re-domino', 'Quantas pedras de dominó caíram em sequência no recorde de 2009?', 'pedras', 4491863, 'E alguém passou o dia inteiro montando sem poder espirrar.', GUINNESS],
    ['x-re-escada', 'Quantos degraus tem a escada mais longa do mundo, na Suíça?', 'degraus', 11674, 'Uma vez por ano tem gente que sobe correndo, e por querer.', GUINNESS],
    ['x-re-burj-janelas', 'Quantas janelas tem o Burj Khalifa, o prédio mais alto do mundo?', 'janelas', 24348, 'Limpar tudo leva uns três ou quatro meses. Aí começa de novo.', 'Burj Khalifa, via Wikipédia'],
    ['x-re-burj-degraus', 'Quantos degraus tem o Burj Khalifa até o andar cento e sessenta?', 'degraus', 2909, 'Se faltar luz, seu pedido chega frio.', 'Burj Khalifa, via Wikipédia'],
    ['x-re-tenis', 'Quantos games teve a partida de tênis mais longa da história, em Wimbledon?', 'games', 183, 'Isner e Mahut jogaram por três dias, em 2010. O placar eletrônico pifou.', 'Wimbledon'],
    ['x-re-tenis-min', 'Quantos minutos de bola rolando teve a partida de tênis mais longa da história?', 'minutos', 665, 'São onze horas e cinco minutos. E no dia seguinte o vencedor tinha outro jogo.', 'Wimbledon'],
    ['x-re-barras', 'Quantas flexões de barra fez um mexicano em um dia, no recorde de 2026?', 'flexões', 12345, 'O número é esse mesmo. Parece senha, mas é o braço do rapaz.', GUINNESS],
    ['x-re-camisetas', 'Quantas camisetas um homem vestiu ao mesmo tempo para correr, no recorde de 2026?', 'camisetas', 125, 'É assim que se viaja sem despachar mala.', GUINNESS],
    ['x-re-kareem', 'Quantos pontos Kareem Abdul-Jabbar fez na carreira na liga americana de basquete?', 'pontos', 38387, 'O recorde durou quase trinta e nove anos, até o LeBron passar.', 'NBA'],
    ['x-re-patinhos', 'Quantos patinhos de borracha tem a maior coleção do mundo, contada em 2026?', 'patinhos', 12209, 'Falta só a banheira.', GUINNESS],
    ['x-re-bilionarios', 'Quantos bilionários a Forbes contou no mundo em 2026?', 'bilionários', 3428, 'Nenhum deles se ofereceu para pagar a pizza de hoje.', 'Forbes'],
  ],
  reveillon: [
    ['x-rv-fogos', 'Quantos fogos estouraram na virada recordista das Filipinas, em 2016?', 'fogos', 810904, 'Durou uma hora. Todos os cachorros do país foram para baixo da cama.', GUINNESS],
    ['x-rv-bolhas', 'Mais ou menos quantas bolhas sobem numa taça de champanhe, pela ciência?', 'bolhas', 1000000, 'Um físico francês estudou isso a sério. Que emprego.', 'Journal of Physical Chemistry, 2014'],
    ['x-rv-segundos', 'Quantos segundos tem o ano de 2027 inteiro?', 'segundos', 31536000, 'E você vai passar um milhão deles procurando o que assistir.', 'Conta de calendário'],
    ['x-rv-abracos', 'Numa virada com cem pessoas, se todas se abraçam uma vez, quantos abraços acontecem?', 'abraços', 4950, 'Quando acaba, já é Carnaval.', 'Análise combinatória'],
    ['x-rv-dias-2000', 'Quantos dias se passaram da virada do ano 2000 até a virada para 2027?', 'dias', 9862, 'E o bug do milênio continua sem aparecer.', 'Conta de calendário'],
    ['x-rv-mega', 'Quantos milhões de reais, arredondando, pagou a Mega da Virada de 2025?', 'milhões de reais', 1091, 'Seis apostas dividiram. Nenhuma era a sua, senão você não estava aqui.', 'Caixa'],
    ['x-rv-quadra', 'Quantas apostas acertaram a quadra na Mega da Virada de 2025?', 'apostas', 308315, 'Cada uma levou uns duzentos reais e a sensação de quase.', 'Caixa'],
  ],
  cotidiano: [
    ['x-ct-dobro', 'Um real no dia primeiro, dobrando todo dia: quantos reais você ganha no dia trinta?', 'reais', 536870912, 'No dia dez ainda eram quinhentos e doze. O final é que assusta.', 'Matemática'],
    ['x-ct-placa', 'Quantas placas diferentes cabem no modelo Mercosul brasileiro, de quatro letras e três números?', 'placas', 456976000, 'E a do carro que fechou você, ninguém anotou.', 'Análise combinatória'],
    ['x-ct-placa-velha', 'Quantas placas cabiam no modelo antigo, a cinza de três letras e quatro números?', 'placas', 175760000, 'Mais da metade era palavrão em potencial.', 'Análise combinatória'],
    ['x-ct-fila', 'De quantas formas dez amigos podem se arrumar numa fila?', 'formas', 3628800, 'E em todas alguém pede para guardar lugar.', 'Análise combinatória'],
    ['x-ct-sofa', 'De quantas formas oito pessoas podem trocar de lugar num sofá de oito?', 'formas', 40320, 'Mas o canto bom já tem dono, e vocês sabem quem é.', 'Análise combinatória'],
    ['x-ct-motos', 'Quantas motos novas foram emplacadas no Brasil em 2025?', 'motos', 2197308, 'Metade está agora mesmo com o seu lanche.', 'Fenabrave'],
    ['x-ct-strada', 'Mais ou menos quantas Fiat Strada novas foram emplacadas no Brasil em 2025?', 'picapes', 142903, 'E todos os donos já ajudaram em mudança de amigo.', 'K.Lume'],
    ['x-ct-cg', 'Quantas motos Honda CG 160 novas foram emplacadas no Brasil em 2025?', 'motos', 478430, 'É quase uma por minuto, o ano inteiro.', 'Fenabrave'],
    ['x-ct-faculdade', 'Mais ou menos quantos estudantes o Brasil tinha no ensino superior em 2024?', 'estudantes', 10226873, 'E uns dez milhões deixaram o trabalho para a véspera.', 'Inep, Censo da Educação Superior'],
  ],
  mundo: [
    ['x-mu-atlanta', 'Quantos passageiros passaram em 2025 pelo aeroporto de Atlanta, o mais movimentado do mundo?', 'passageiros', 106302208, 'E uma só tomada funcionando, ao lado do banheiro.', 'ACI'],
    ['x-mu-magic', 'Quantas visitas recebeu em 2024 o Magic Kingdom, o parque do castelo da Disney?', 'visitas', 17836000, 'Quinze milhões ainda estão na fila.', 'TEA'],
    ['x-mu-suecia', 'Quantas ilhas tem a Suécia, na contagem oficial de 2013?', 'ilhas', 267570, 'Menos de mil têm gente morando. As outras são para introvertidos.', 'Instituto de estatística da Suécia'],
    ['x-mu-japao', 'Quantas ilhas tem o Japão, na recontagem de 2023?', 'ilhas', 14125, 'Antes eram 6.852. Recontaram no computador e apareceram mais de sete mil.', 'Autoridade Geoespacial do Japão'],
    ['x-mu-linguas', 'Mais ou menos quantas línguas vivas existem no mundo, pelo catálogo Ethnologue de 2026?', 'línguas', 7164, 'E o grupo da família não se entende em nenhuma.', 'Ethnologue'],
    ['x-mu-papua', 'Quantas línguas são faladas na Papua-Nova Guiné, o país campeão?', 'línguas', 840, 'Pedir um café lá é prova de idiomas.', 'Ethnologue'],
    ['x-mu-bangkok', 'Quantas letras tem o nome completo de Bangkok, capital da Tailândia, pelo Guinness?', 'letras', 168, 'Preencher formulário lá leva uma tarde.', GUINNESS],
    ['x-mu-fossa', 'A quantos metros de profundidade fica o ponto mais fundo do mar, arredondando?', 'metros', 10935, 'O Everest cabia lá dentro com dois quilômetros de água por cima.', 'Royal Museums Greenwich'],
    ['x-mu-kola', 'Quantos metros tem o buraco mais fundo já cavado, em Kola, na Rússia?', 'metros', 12262, 'Cavaram quase vinte anos. A tampa cabe num prato.', 'Scientific American'],
    ['x-mu-estacao', 'Quantos quilos tem a Estação Espacial Internacional, segundo a Nasa?', 'quilos', 419725, 'Lá em cima não pesa nada. É a dieta perfeita.', 'Nasa'],
    ['x-mu-sol', 'Mais ou menos quantas Terras caberiam dentro do Sol?', 'Terras', 1300000, 'E ainda assim você saiu sem protetor.', 'Nasa'],
    ['x-mu-saturno', 'Quantas luas confirmadas Saturno tinha em agosto de 2026?', 'luas', 293, 'Só em março de 2025 anunciaram cento e vinte e oito de uma vez.', 'Nasa'],
    ['x-mu-unesco', 'Quantos lugares são Patrimônio Mundial da Unesco, na lista de 2026?', 'lugares', 1273, 'O sofá da sua avó ficou de fora outra vez.', 'Unesco'],
  ],
}

export const EXTRA_QUESTIONS: readonly Question[] = (Object.keys(ROWS) as Category[]).flatMap((cat) =>
  ROWS[cat].map(([id, text, unit, answer, fact, source]) => ({ id, cat, text, unit, answer, fact, source })),
)
