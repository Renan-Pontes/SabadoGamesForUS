/**
 * As pautas da assembleia: cada pergunta com o troféu e a anotação da ata.
 *
 * Regra do conteúdo: o alvo é um amigo de verdade no sofá. Zoeira só de
 * comportamento (atraso, conta, celular, promessa), nunca de corpo, raça,
 * orientação, religião, doença ou pobreza. A anotação não usa "ele/ela": serve
 * para qualquer pessoa. O id é a posição na lista.
 */
export type Level = 'leve' | 'acido' | 'adulto'
export type Form = 'mais' | 'menos'

export type Question = { text: string; trophy: string; quip: string; level: Level; form: Form }

type Row = readonly [ask: string, trophy: string, quip: string]

const LEVE: readonly Row[] = [
  ['dormir antes da meia-noite no réveillon', 'Travesseiro de Ouro', 'Acordou em 2027 perguntando se já foi.'],
  ['entrar no mar de roupa branca e perder o chinelo', 'Chinelo Solitário', 'O mar devolveu só o pé esquerdo.'],
  ['errar a contagem regressiva', 'Relógio Quebrado', 'Gritou feliz ano novo no sete.'],
  ['comer a lentilha toda e culpar a tradição', 'Panela de Lentilha', 'É pela prosperidade, gente.'],
  ['prometer academia e pagar só a matrícula', 'Halter de Enfeite', 'Já ajudou a pagar o ar-condicionado de lá.'],
  ['chorar com a retrospectiva do ano', 'Lencinho Dourado', 'Chorou até na parte do esporte.'],
  ['mandar o mesmo feliz ano novo para todo mundo', 'Copia e Cola', 'Mandou até para o entregador de 2023.'],
  ['ficar sem bateria bem na hora dos fogos', 'Um Por Cento', 'O carregador ficou em casa, claro.'],
  ['passar a virada na fila do banheiro químico', 'Cabine Premiada', 'Viu os fogos pela frestinha.'],
  ['queimar o arroz da ceia', 'Panela Preta', 'Chamou de arroz defumado.'],
  ['repetir a sobremesa antes de todo mundo servir', 'Colher Ligeira', 'Era só uma provinha. A quarta.'],
  ['levar marmita da festa sem ninguém oferecer', 'Pote Sem Tampa', 'Já trouxe o pote na bolsa.'],
  ['pedir só uma batatinha e comer metade', 'Batatinha Alheia', 'Não quis pedir porque não estava com fome.'],
  ['inventar uma receita e chamar o iFood', 'Chef do Aplicativo', 'O segredo do prato é o cupom.'],
  ['esquecer a própria senha três vezes seguidas', 'Esqueci Minha Senha', 'A nova senha não pode ser igual à anterior.'],
  ['mandar áudio de sete minutos', 'Podcast Particular', 'O assunto começa no minuto cinco.'],
  ['cair em um vídeo claramente falso', 'Selo Tia do Zap', 'Encaminhou com a frase: será?'],
  ['conversar com a inteligência artificial sobre a vida', 'Melhor Amigo Robô', 'Diz por favor para não ser alvo na revolta.'],
  ['assistir dois episódios sem esperar o grupo', 'Spoiler Humano', 'Jurou que não viu. E contou o final.'],
  ['ter trezentas abas abertas no navegador', 'Aba Eterna', 'Uma delas está tocando música desde março.'],
  ['tropeçar no nada e olhar para trás', 'Fiscal de Calçada', 'O chão estava em lugar errado.'],
  ['dizer que está chegando ainda no banho', 'Já Tô Chegando', 'Cinco minutinhos no fuso da casa.'],
  ['se perder com o mapa aberto na mão', 'Bússola Torta', 'Recalculando desde 2019.'],
  ['chegar no aeroporto seis horas antes', 'Portão Fechado Nunca', 'Conhece o segurança pelo nome.'],
  ['levar três malas para um fim de semana', 'Mudança Completa', 'Vai que faz frio na praia.'],
  ['voltar da viagem precisando de férias', 'Descanso Cansado', 'Fez dezoito passeios em dois dias.'],
  ['parar o rolê para fazer carinho em um caramelo', 'Caramelo de Honra', 'O cachorro já tem nome e padrinho.'],
  ['adotar uma capivara e pôr no grupo da família', 'Capivara Oficial', 'Ela responde mais rápido que o seu primo.'],
  ['virar o tio do pavê', 'Pavê ou Pacumê', 'A piada vem com pausa para o riso.'],
  ['perder o próprio óculos na testa', 'Achados na Cara', 'Procurou com a lanterna do celular.'],
  ['falar com a planta e esperar resposta', 'Samambaia Terapeuta', 'Ela nunca discordou.'],
  ['sobreviver ao apocalipse por pura sorte', 'Barata de Ouro', 'Dormiu durante o meteoro.'],
  ['ser a primeira vítima do apocalipse zumbi', 'Lanche de Zumbi', 'Voltou para buscar o carregador.'],
  ['fazer amizade com os alienígenas', 'Embaixada de Varginha', 'Já marcou churrasco com a nave.'],
  ['esquecer por que entrou no cômodo', 'Mente em Branco', 'Voltou com um copo e sem resposta.'],
  ['cantar a música inteira com a letra errada', 'Karaokê Criativo', 'Trocando de biquíni sem parar.'],
  ['gritar gol antes do replay do vizinho', 'Internet Rápida', 'O prédio inteiro já sabe o placar.'],
  ['chutar o pênalti decisivo na lua', 'Bola no Satélite', 'A bola ainda não voltou.'],
  ['ganhar o amigo oculto e reclamar do presente', 'Meia Tamanho Único', 'Adorei, já tenho três.'],
  ['virar meme nacional sem querer', 'Figurinha do Ano', 'A figurinha já chegou no grupo da escola.'],
  ['responder obrigado quando desejam bom apetite no cinema', 'Você Também', 'Pensa nisso toda noite antes de dormir.'],
  ['dar tchau e ficar mais uma hora na porta', 'Tchau Sem Fim', 'O melhor assunto começa no portão.'],
  ['montar o móvel e sobrar peça', 'Parafuso Reserva', 'Se sobrou, é porque não precisava.'],
  ['ouvir a mesma música o ano inteiro', 'Disco Riscado', 'Os vizinhos já sabem a coreografia.'],
]

const ACIDO: readonly Row[] = [
  ['dizer que faz o Pix amanhã', 'Pix Fantasma', 'O amanhã completa dois anos em março.'],
  ['sumir na hora de dividir a conta', 'Sumiço no Boteco', 'Foi ao banheiro e saiu no Uber.'],
  ['parcelar uma coxinha', 'Doze Vezes Sem Juros', 'Falta quitar o catupiry.'],
  ['abrir o boleto e fechar rapidinho', 'Boleto Vencido', 'Se eu não vejo, ele não existe.'],
  ['gastar o décimo terceiro antes de cair', 'Décimo Terceirizado', 'O dinheiro nem conheceu a conta.'],
  ['fingir que caiu a internet na reunião', 'Conexão Instável', 'Congelou de propósito, com a boca aberta.'],
  ['passar mal só na segunda-feira', 'Atestado Honorário', 'Na sexta a recuperação é impressionante.'],
  ['responder e-mail de trabalho na praia', 'Refém do Crachá', 'O notebook tem areia e hora extra.'],
  ['pedir demissão no grito e voltar na terça', 'Crachá Bumerangue', 'Esqueceu a marmita na geladeira.'],
  ['virar coach depois de uma semana boa', 'Mentoria Duvidosa', 'Vagas limitadas à paciência dos amigos.'],
  ['cair em esquema para ganhar dinheiro dormindo', 'Pirâmide de Bronze', 'Dormiu muito e não ganhou nada.'],
  ['ler a mensagem e responder no mês seguinte', 'Visualizado e Ignorado', 'Respondeu mentalmente, conta?'],
  ['mandar print da conversa para a própria pessoa', 'Print Perdido', 'Apagou, mas o amigo já tinha visto.'],
  ['stalkear e curtir foto de 2016 sem querer', 'Dedo Nervoso', 'Jogou o celular longe e ficou em silêncio.'],
  ['postar indireta e dizer que não é para ninguém', 'Indireta Certeira', 'Só faltou marcar com arroba.'],
  ['brigar com desconhecido nos comentários', 'Doutorado em Comentário', 'Perdeu a discussão para um perfil sem foto.'],
  ['sair do grupo da família em grande estilo', 'Fulano Saiu do Grupo', 'A avó adicionou de novo em dois minutos.'],
  ['causar a treta da ceia em cinco minutos', 'Fósforo da Família', 'Perguntou da herança antes da farofa.'],
  ['inventar compromisso para não sair de casa', 'Compromisso com o Sofá', 'O compromisso tem travesseiro e série.'],
  ['aceitar o convite torcendo para cancelarem', 'Tomara que Chova', 'Comemorou o cancelamento com dancinha.'],
  ['contar um segredo começando com não conta para ninguém', 'Cofre Aberto', 'Você é a oitava pessoa que não pode contar.'],
  ['elogiar o presente e revender na mesma semana', 'Desapego Relâmpago', 'Anunciou com a etiqueta e o cartão.'],
  ['mentir que leu os termos de uso', 'Li e Aceito', 'Pode ter vendido a mesa inteira.'],
  ['dar conselho amoroso sem seguir nenhum', 'Terapeuta Sem Diploma', 'Faça o que eu digo, bloqueie quem eu desbloqueio.'],
  ['reclamar do preço e comprar mesmo assim', 'Absurdo, Vou Levar', 'Era promoção: de caro por caro.'],
  ['chegar atrasado e culpar o trânsito a pé', 'Trânsito Imaginário', 'Mora na rua de trás.'],
  ['roubar no baralho e pedir revanche', 'Ás na Manga', 'A quinta carta caiu do bolso.'],
  ['virar outra pessoa quando perde no jogo', 'Controle Voador', 'O controle estava com atraso, claro.'],
  ['trocar o grupo por qualquer contatinho', 'Amizade em Espera', 'Volta na segunda com novidades e desculpas.'],
  ['chamar o ex só para desejar feliz ano novo', 'Oi, Sumido', 'Foi só educação. Às duas da manhã.'],
  ['chorar no Uber de volta para casa', 'Cinco Estrelas de Lágrima', 'O motorista deu conselho e água.'],
  ['vender o grupo inteiro por um lugar no camarote', 'Pulseirinha VIP', 'Negociou por duas fichas de bebida.'],
  ['entregar os amigos no primeiro minuto de interrogatório', 'Delação Premiada', 'Ninguém tinha perguntado nada ainda.'],
  ['começar uma dieta e perder para um brigadeiro', 'Segunda Eu Começo', 'Não disse segunda-feira de qual ano.'],
  ['roubar a coberta e dizer que estava dormindo', 'Cobertor Alheio', 'Enrolou igual a um rocambole.'],
  ['liderar o apocalipse e estragar tudo em um dia', 'Liderança Provisória', 'A primeira ordem foi pedir pizza.'],
  ['fazer promessa às onze e quebrar à meia-noite e dez', 'Promessa Descartável', 'Durou dez minutos: novo recorde pessoal.'],
  ['dar bom dia no grupo depois de brigar com todos', 'Paz e Figurinha', 'Mandou florzinha com glitter.'],
]

const ADULTO: readonly Row[] = [
  ['beijar alguém na virada e perguntar o nome depois', 'Prazer, Quem é Você?', 'Salvou na agenda como Réveillon Praia.'],
  ['ter um contatinho em cada bairro', 'CEP do Amor', 'O Uber já sugere os endereços.'],
  ['recair no ex antes do carnaval', 'Vale a Pena Ver de Novo', 'Mesma temporada, mesmo final.'],
  ['mandar nude no grupo da família', 'Mensagem Apagada', 'A tia viu. A tia sempre vê.'],
  ['esquecer o nome no meio do rala e rola', 'Amor Genérico', 'Salvou a noite chamando de vida.'],
  ['fazer barulho e acordar o prédio inteiro', 'Multa do Condomínio', 'O vizinho aplaudiu na terceira.'],
  ['dormir no meio da sedução', 'Fogo de Palha', 'Acendeu a vela e apagou junto.'],
  ['beber três taças e declarar amor ao garçom', 'Amor de Bandeja', 'Era só para pedir gelo.'],
  ['beber e mandar mensagem para o ex errado', 'Ex Trocado', 'Os dois responderam.'],
  ['jurar que nunca mais bebe e pedir a saideira', 'Saideira Eterna', 'A sétima saideira foi emocionante.'],
  ['acordar com ressaca e uma tatuagem nova', 'Arte Sem Memória', 'Está escrito resiliência, com erro.'],
  ['ter uma gaveta que ninguém pode abrir', 'Gaveta Misteriosa', 'Tem pilha, e não é do controle.'],
  ['levar o ficante para o almoço de família', 'Pavê a Três', 'A avó já chamou pelo nome do anterior.'],
  ['voltar para casa com a roupa do avesso', 'Etiqueta de Fora', 'Disse que é tendência em Paris.'],
  ['quebrar a cama e culpar o marceneiro', 'Estrado Partido', 'A garantia não cobre entusiasmo.'],
  ['marcar um encontro e levar os amigos para avaliar', 'Banca Julgadora', 'As notas saíram no grupo ao vivo.'],
  ['ficar com alguém só pelo ar-condicionado', 'Amor de Verão', 'Dezoito graus de pura paixão.'],
  ['sumir da festa com alguém e voltar sem chinelo', 'Areia no Bolso', 'Foi só ver o mar mais de perto.'],
  ['ter um áudio que não pode tocar no viva-voz', 'Volume Mínimo', 'Tocou no carro, com a sogra atrás.'],
  ['instalar o aplicativo de paquera pela décima vez', 'Match Reincidente', 'Agora é diferente. Igual às outras nove.'],
  ['dizer que é só amizade com a mão na cintura', 'Só Amigos', 'O grupo inteiro fez bolão.'],
  ['usar cantada ruim e mesmo assim dar certo', 'Cantada Premiada', 'Ninguém entendeu, muito menos quem falou.'],
  ['acordar em outro bairro sem lembrar o caminho', 'Turismo Surpresa', 'Conheceu até a padaria de lá.'],
]

const MENOS_LEVE: readonly Row[] = [
  ['chegar na hora marcada', 'Pontualidade Zero', 'Chega em 2027 lá para fevereiro.'],
  ['cumprir a promessa de ano novo', 'Promessa de Areia', 'A onda levou antes do café da manhã.'],
  ['guardar segredo por uma hora', 'Megafone de Ouro', 'O bairro já está sabendo.'],
  ['sobreviver um dia sem celular', 'Wi-Fi na Veia', 'Chamou de detox os doze minutos.'],
  ['acordar antes do meio-dia no feriado', 'Bom Dia às Quatro', 'O café virou jantar.'],
  ['aceitar que perdeu o jogo', 'Tapetão Especial', 'Vai recorrer em todas as instâncias.'],
]

const MENOS_ACIDO: readonly Row[] = [
  ['devolver o que pegou emprestado', 'Empréstimo Vitalício', 'O casaco já é da família.'],
  ['pedir desculpa primeiro', 'Orgulho de Granito', 'Desculpa se você entendeu errado.'],
  ['economizar dinheiro por um mês', 'Cofrinho Furado', 'Economizou uma tarde inteira.'],
  ['ficar fora de uma fofoca', 'Só Vim Escutar', 'Trouxe até cadeira e pipoca.'],
]

const build = (rows: readonly Row[], level: Level, form: Form = 'mais'): Question[] =>
  rows.map(([ask, trophy, quip]) => ({
    text: `Quem é ${form} provável de ${ask}?`,
    trophy,
    quip,
    level,
    form,
  }))

export const QUESTIONS: readonly Question[] = [
  ...build(LEVE, 'leve'),
  ...build(ACIDO, 'acido'),
  ...build(ADULTO, 'adulto'),
  ...build(MENOS_LEVE, 'leve', 'menos'),
  ...build(MENOS_ACIDO, 'acido', 'menos'),
]

export type Kind = 'normal' | 'duel' | 'least' | 'open' | 'last'

/** A regra de cada rodada, em uma frase. */
export const KINDS: Record<Kind, { icon: string; title: string; rule: string }> = {
  normal: { icon: '🩴', title: 'Está aberta a assembleia!', rule: 'Leia a pauta e aponte alguém no celular. Vale apontar para si.' },
  duel: { icon: '⚔️', title: 'Duelo!', rule: 'Só dois nomes na urna. A mesa decide qual deles.' },
  least: { icon: '🙃', title: 'O contrário!', rule: 'Atenção: agora aponte quem é MENOS provável.' },
  open: { icon: '👀', title: 'Voto aberto!', rule: 'A TV mostra ao vivo quem está apontando quem.' },
  last: { icon: '🎆', title: 'Última pauta do ano!', rule: 'Mesma regra de sempre, valendo o dobro.' },
}

/** Quem foi lembrado, mas nunca levou: ganha o "Quase…" da pauta em que chegou mais perto. */
export const ALMOST: readonly string[] = [
  'Teve voto, faltou campanha.',
  'A assembleia está de olho.',
  'Por pouco não virou figurinha.',
  'No ano que vem, vem forte.',
  'Bateu na trave e saiu assobiando.',
  'Pediu recontagem. Foi negada.',
  'Os vizinhos ainda comentam.',
  'Falta só um empurrãozinho.',
]

/** Quem não levou nenhum voto a partida inteira. */
export const CLEAN: readonly { trophy: string; quip: string }[] = [
  { trophy: 'Ficha Limpa… por Enquanto', quip: 'Ninguém é tão inocente. Investiguem.' },
  { trophy: 'Ficha Limpa… por Enquanto', quip: 'Nenhum voto. Está escondendo o quê?' },
  { trophy: 'Ficha Limpa… por Enquanto', quip: 'Passou o jogo inteiro em silêncio. Suspeito.' },
]
