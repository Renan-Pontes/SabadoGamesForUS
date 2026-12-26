/**
 * Os lugares do "Espião da Virada": o fim de ano brasileiro (fila do banheiro
 * químico, Uber a 300 reais, academia dia 2 de janeiro), a internet e a vida
 * real que todo mundo do sofá conhece. Cada um tem ícone, 8+ papéis (quem sabe
 * o lugar recebe um deles) e apelidos aceitos no chute digitado do espião.
 *
 * Regras do conteúdo:
 * - nome curto (cabe em duas linhas no celular) e papéis que rendem
 *   perguntas engraçadas ("quanto tempo você está nessa fila?");
 * - os lugares andam em bandos (filas, viagens, festas, TV, praia, trabalho):
 *   a mesma pergunta serve para vários, e é isso que dá chance ao espião;
 * - apelido nunca pode bater com outro lugar — o teste confere, porque chute
 *   que acerta dois lugares de uma vez não vale (senão o espião digitaria a
 *   lista inteira);
 * - nada de apelido curtinho que vira palavra comum com uma letra errada;
 * - "fila" e "virada" sozinhas não são apelido de ninguém (são de todo mundo!);
 * - gente famosa só em piada leve de situação pública.
 *
 * O id do lugar é a posição na lista: não reordene no meio da festa.
 */
export type Place = {
  name: string
  icon: string
  aliases: readonly string[]
  roles: readonly string[]
}

export const PLACES: readonly Place[] = [
  // --- A virada -------------------------------------------------------------
  {
    name: 'Cruzeiro do Neymar',
    icon: '🛳️',
    aliases: ['cruzeiro', 'navio', 'navio do Neymar', 'transatlântico', 'alto-mar'],
    roles: ['Parça número 14', 'Fã que parcelou em 24 vezes', 'Quem enjoou antes de zarpar', 'Garçom do camarote', 'Comandante de óculos espelhado', 'Quem posta story a cada onda', 'Quem perdeu o bote da volta', 'Tiozão dono da hidromassagem', 'DJ que só toca pagode'],
  },
  {
    name: 'Fila do Banheiro Químico',
    icon: '🚽',
    aliases: ['banheiro químico', 'banheiro', 'fila do banheiro'],
    roles: ['Quem está apertado há uma hora', 'Quem furou a fila', 'Amiga que segura a porta', 'Quem só veio ajeitar o cabelo', 'Vendedor de papel higiênico', 'Quem desistiu e foi pro mar', 'Quem achou que era a fila do bar', 'Gringo confuso', 'Quem saiu lá de dentro calado'],
  },
  {
    name: 'Réveillon em Copacabana',
    icon: '🎆',
    aliases: ['Copacabana', 'réveillon', 'queima de fogos', 'virada em Copacabana'],
    roles: ['Quem pula as sete ondinhas', 'Vendedor de espumante quente', 'Gringo de meia e chinelo', 'Quem perdeu a chave na areia', 'Quem só filma e não olha', 'Técnico dos fogos', 'Salva-vidas de plantão', 'Quem combinou de se achar lá', 'Quem estreou a roupa branca'],
  },
  {
    name: 'Show da Virada na TV',
    icon: '📺',
    aliases: ['show da virada', 'especial de fim de ano', 'especial da virada'],
    roles: ['Cantor no playback', 'Apresentadora toda de branco', 'Dançarino que errou o passo', 'Plateia que gravou em novembro', 'Quem errou a contagem', 'Diretor gritando no ponto', 'Maquiadora', 'Sertanejo da terceira música', 'Quem segura a plaquinha palmas'],
  },
  {
    name: 'Fila da Mega da Virada',
    icon: '🍀',
    aliases: ['mega da virada', 'lotérica', 'mega sena', 'loteria', 'casa lotérica'],
    roles: ['Quem já gastou o prêmio', 'Organizador do bolão', 'Quem joga o mesmo número há anos', 'Quem sonhou com os números', 'Atendente sem troco', 'Quem não achou caneta', 'Quem jura que vai dividir', 'Quem esqueceu de pagar o bolão', 'Quem só foi pagar um boleto'],
  },
  {
    name: 'Uber a 300 Reais',
    icon: '🚗',
    aliases: ['Uber', 'carro de aplicativo', 'táxi', 'corrida de aplicativo'],
    roles: ['Motorista que pede cinco estrelas', 'Quem quer dividir em oito', 'Quem vai no banco do meio', 'Quem dormiu na janela', 'Quem pôs o endereço errado', 'Quem quer escolher a música', 'Quem esperou o preço baixar', 'Quem levou a marmita da ceia', 'Quem enjoa na primeira curva'],
  },
  {
    name: 'Ceia com o Tio do Pavê',
    icon: '🍮',
    aliases: ['ceia', 'tio do pavê', 'ceia da família', 'casa da vó'],
    roles: ['Tio do pavê', 'Quem ri da piada por educação', 'Tia que pergunta do namoro', 'Quem comeu antes da meia-noite', 'Criança embaixo da mesa', 'Cunhado que fala de cripto', 'Fiscal das doze uvas', 'Avó que faz marmita pra todos', 'Quem trouxe só refrigerante'],
  },
  {
    name: 'Salão de Beleza Dia 31',
    icon: '💇',
    aliases: ['salão', 'salão de beleza', 'cabeleireiro', 'barbearia'],
    roles: ['Cabeleireira sem almoço', 'Quem marcou escova pras onze', 'Quem pediu só as pontinhas', 'Manicure que sabe de tudo', 'Cliente fofoqueira', 'Quem quer ficar loira em uma hora', 'Barbeiro', 'Quem chegou sem hora marcada', 'Quem dormiu no lavatório'],
  },
  {
    name: 'Supermercado Dia 31',
    icon: '🛒',
    aliases: ['supermercado', 'mercado', 'hipermercado', 'fila do mercado'],
    roles: ['Quem pegou a última lentilha', 'Quem voltou só pelo gelo', 'Caixa contando os minutos', 'Quem furou com um item só', 'Criança dentro do carrinho', 'Moça da degustação', 'Quem ouve o preço e devolve', 'Repositor que não é daquele setor', 'Quem largou o carrinho na fila'],
  },
  {
    name: 'Praia Grande com 14 no Apê',
    icon: '🩴',
    aliases: ['Praia Grande', 'apê na praia', 'apartamento na praia', 'apartamento lotado'],
    roles: ['Quem dorme no corredor', 'Dono do único ventilador', 'Quem acabou com a água quente', 'Quem trouxe mais três amigos', 'Quem cozinha pra todo mundo', 'Síndico desesperado', 'Quem acordou com areia no ouvido', 'Quem controla a fila do chuveiro', 'Quem achou que era só o casal'],
  },
  {
    name: 'Piscina de Plástico na Laje',
    icon: '🏊',
    aliases: ['piscina de plástico', 'piscina', 'laje', 'piscina na laje'],
    roles: ['Quem enche com a mangueira', 'Quem furou a piscina', 'Criança que não sai da água', 'Tio que ocupa metade dela', 'Vizinho olhando da janela', 'Quem dormiu no sol', 'Guardião do isopor', 'Cachorro que pulou junto', 'Quem perdeu o chinelo'],
  },
  {
    name: 'Churrasco Só de Linguiça',
    icon: '🌭',
    aliases: ['churrasco', 'churrasco do tio', 'churrasqueira', 'churras'],
    roles: ['Tio que não larga o pegador', 'Cunhado que não trouxe nada', 'Vegetariano no pão de alho', 'Quem pergunta se sai a picanha', 'Vizinho atraído pela fumaça', 'Cachorro com esperança', 'Quem trouxe gelo e se acha', 'Dono da caixa de som', 'Quem abana com tampa de pote'],
  },
  {
    name: 'Academia Dia 2 de Janeiro',
    icon: '🏋️',
    aliases: ['academia', 'musculação', 'academia em janeiro', 'academia lotada'],
    roles: ['Quem pagou o plano anual', 'Quem só tira foto no espelho', 'Personal sem horário', 'Quem reveza contando história', 'Quem vai sumir em fevereiro', 'Quem não limpa o aparelho', 'Recepcionista que matriculou 80', 'Quem só anda na esteira vendo TV', 'Quem veio de calça jeans'],
  },

  // --- Estrada, fila e perrengue ---------------------------------------------
  {
    name: 'Rodoviária do Tietê Dia 30',
    icon: '🚌',
    aliases: ['rodoviária', 'Tietê', 'ônibus', 'rodoviária do Tietê'],
    roles: ['Quem leva sete malas e um galo', 'Motorista do ônibus das dez', 'Quem perdeu o ônibus das dez', 'Vendedor de pão de queijo', 'Avó com frango na marmita', 'Quem dormiu em cima da mala', 'Quem comprou pro dia errado', 'Fiscal da plataforma', 'Quem chora na despedida'],
  },
  {
    name: 'Aeroporto no Feriado',
    icon: '✈️',
    aliases: ['aeroporto', 'avião', 'sala de embarque'],
    roles: ['Quem chegou seis horas antes', 'Quem chegou seis minutos antes', 'Piloto', 'Quem veste quatro casacos', 'Quem dormiu no portão errado', 'Comissária de bordo', 'Quem aplaude o pouso', 'Quem levanta antes de parar', 'Quem pagou 40 num pão de queijo'],
  },
  {
    name: 'Engarrafamento na Serra',
    icon: '🚙',
    aliases: ['engarrafamento', 'trânsito', 'congestionamento', 'estrada', 'pedágio'],
    roles: ['Motorista sem paciência', 'Quem jurou conhecer um atalho', 'Vendedor de biscoito de polvilho', 'Criança perguntando se já chegou', 'Quem precisa muito ir ao banheiro', 'Copiloto que dormiu', 'Quem leva o isopor no colo', 'Dono da playlist', 'Quem buzina pro nada'],
  },
  {
    name: 'Metrô às Seis da Tarde',
    icon: '🚇',
    aliases: ['metrô', 'trem', 'trem lotado', 'estação de metrô'],
    roles: ['Quem para bem na porta', 'Vendedor de fone e carregador', 'Quem dorme em pé', 'Quem perdeu a estação', 'Quem ouve música sem fone', 'Dono da mochila gigante', 'Cantor do vagão', 'Quem lê o celular do vizinho', 'Maquinista'],
  },
  {
    name: 'Caixa em Dia de Saque',
    icon: '🏦',
    aliases: ['Caixa Econômica', 'caixa', 'banco', 'fila do banco', 'agência bancária'],
    roles: ['Quem chegou às cinco da manhã', 'Quem travou na porta giratória', 'Guarda da porta giratória', 'Senhor que conhece todo mundo', 'Quem esqueceu a senha', 'Vendedor de café na calçada', 'Quem guarda lugar pra cinco', 'Atendente que foi almoçar', 'Quem só queria um extrato'],
  },
  {
    name: 'Cartório Quase Fechando',
    icon: '📄',
    aliases: ['cartório', 'Poupatempo', 'Detran', 'repartição pública'],
    roles: ['Quem esqueceu a cópia', 'Quem pegou a fila errada', 'Senha número 487', 'Atendente na pausa do café', 'Quem veio reconhecer firma', 'Quem trouxe a pasta da vida toda', 'Despachante que fura tudo', 'Quem não gostou da própria foto', 'Dono do carimbo'],
  },
  {
    name: 'Pronto-Socorro Dia Primeiro',
    icon: '🏥',
    aliases: ['pronto-socorro', 'hospital', 'emergência do hospital', 'plantão médico'],
    roles: ['Médica no segundo plantão', 'Quem cortou o dedo no abacaxi', 'Quem comeu a ceia inteira', 'Enfermeiro que acha qualquer veia', 'Quem tropeçou na sétima ondinha', 'Acompanhante dormindo sentado', 'Quem já pesquisou na internet', 'Recepcionista paciente', 'Quem pergunta se vai demorar'],
  },
  {
    name: 'Farmácia de Plantão',
    icon: '💊',
    aliases: ['farmácia', 'drogaria', 'remédio pra ressaca'],
    roles: ['Farmacêutica que virou psicóloga', 'Quem dá o CPF pelo desconto', 'Quem só veio se pesar', 'Quem brigou com a balança', 'Quem saiu só com chocolate', 'Quem não entende a receita', 'Motoboy apressado', 'Quem pede o genérico', 'Quem veio de óculos escuros'],
  },
  {
    name: 'Elevador Parado',
    icon: '🛗',
    aliases: ['elevador', 'elevador quebrado', 'preso no elevador'],
    roles: ['Síndico', 'Quem apertou todos os botões', 'Quem só fala do tempo', 'Entregador com a pizza', 'Vizinha com três cachorros', 'Quem estava indo ao banheiro', 'Quem canta pra acalmar', 'Quem jura que sabe consertar', 'Quem ia de escada e desistiu'],
  },

  // --- Família, vizinhos e celular -------------------------------------------
  {
    name: 'Grupo da Família no Zap',
    icon: '📱',
    aliases: ['grupo da família', 'WhatsApp', 'zap', 'grupo do zap', 'zap da família'],
    roles: ['Tia do bom dia com flor', 'Primo que só manda figurinha', 'Quem silenciou pra sempre', 'Tio do áudio de sete minutos', 'Quem saiu e foi posto de volta', 'Avó que manda joinha pra tudo', 'Quem visualizou e sumiu', 'Cunhado vendendo rifa', 'Quem mandou no grupo errado'],
  },
  {
    name: 'Almoço na Casa da Sogra',
    icon: '👵',
    aliases: ['casa da sogra', 'sogra', 'casa dos sogros', 'almoço de domingo'],
    roles: ['Sogra que repara em tudo', 'Genro lavando a louça', 'Nora que elogiou demais', 'Sogro campeão de dominó', 'Ex que ainda é convidado', 'Quem repetiu três vezes', 'Cunhada fiscal', 'Papagaio que conta tudo', 'Quem esqueceu o nome da tia'],
  },
  {
    name: 'Reunião de Condomínio',
    icon: '🏢',
    aliases: ['condomínio', 'assembleia do prédio', 'reunião do prédio', 'prédio'],
    roles: ['Síndico há doze anos', 'Vizinho da furadeira', 'Quem é contra tudo', 'Quem só quer falar da vaga', 'Quem veio pelo café', 'Dona do cachorro que late', 'Zelador que sabe de tudo', 'Quem quer que conste em ata', 'Quem dormiu na segunda pauta'],
  },
  {
    name: 'Festa de Criança no Buffet',
    icon: '🎈',
    aliases: ['buffet infantil', 'festa infantil', 'festa de criança', 'aniversário de criança'],
    roles: ['Aniversariante emburrado', 'Animador suado', 'Tio preso no brinquedão', 'Mãe com brigadeiro na bolsa', 'Quem só espera o bolo pra ir', 'Palhaço dos balões', 'Criança movida a refrigerante', 'Quem segura a vela', 'Garçom do mini cachorro-quente'],
  },
  {
    name: 'Casamento com Open Bar',
    icon: '💒',
    aliases: ['casamento', 'festa de casamento', 'open bar'],
    roles: ['Noiva atrasada', 'Noivo suando', 'Tia do bem-casado na bolsa', 'Padrinho que perdeu a aliança', 'DJ que já tocou Evidências', 'Quem veio sem convite', 'Quem chora na entrada', 'Quem quer pegar o buquê', 'Fotógrafo na frente de todos'],
  },
  {
    name: 'Festa Junina da Escola',
    icon: '🌽',
    aliases: ['festa junina', 'quadrilha', 'arraiá', 'São João'],
    roles: ['Noiva da quadrilha', 'Quem queimou a língua no quentão', 'Sanfoneiro', 'Quem grita olha a cobra', 'Quem só quer milho', 'Criança com bigode de lápis', 'Dono da barraca da pesca', 'Pai filmando com o tablet', 'Quem ganhou no correio elegante'],
  },
  {
    name: 'Pet Shop do Caramelo',
    icon: '🐕',
    aliases: ['pet shop', 'veterinário', 'banho e tosa', 'cachorro caramelo'],
    roles: ['Caramelo de gravatinha', 'Tosador corajoso', 'Gato em fúria', 'Papagaio boca suja', 'Dono que fala com voz fina', 'Veterinária', 'Hamster fugitivo', 'Quem só ia comprar ração', 'Salsicha de roupinha'],
  },

  // --- Trabalho e estudo -----------------------------------------------------
  {
    name: 'Festa da Firma',
    icon: '🥳',
    aliases: ['confraternização', 'festa da empresa', 'confraternização da firma'],
    roles: ['Estagiário no karaokê', 'Chefe que resolveu dançar', 'RH de olho em tudo', 'Quem pediu aumento na pista', 'Quem levou a família inteira', 'Quem só foi pela comida', 'Quem chorou abraçado no TI', 'Quem prometeu não beber', 'Quem vai faltar na segunda'],
  },
  {
    name: 'Reunião que Era um E-mail',
    icon: '💻',
    aliases: ['reunião', 'reunião de trabalho', 'home office', 'videochamada', 'escritório'],
    roles: ['Quem esqueceu o microfone aberto', 'Quem mostrou a tela errada', 'Quem está de pijama embaixo', 'Quem disse que ia ser breve', 'Quem caiu e ninguém notou', 'Quem só concorda com o colega', 'Gato em cima do teclado', 'Estagiário fazendo a ata', 'Quem faz pergunta no fim'],
  },
  {
    name: 'Portão do Enem Fechando',
    icon: '📝',
    aliases: ['Enem', 'prova do Enem', 'vestibular', 'portão do Enem'],
    roles: ['Quem correu nos últimos segundos', 'Fiscal com cara de paisagem', 'Quem abre salgadinho na prova', 'Quem só trouxe caneta azul', 'Quem marcou tudo na letra C', 'Quem estudou na véspera', 'Repórter esperando atrasado', 'Mãe torcendo do lado de fora', 'Quem saiu em vinte minutos'],
  },
  {
    name: 'Lan House em 2006',
    icon: '🖱️',
    aliases: ['lan house', 'cyber café', 'fliperama', 'internet discada'],
    roles: ['Quem pediu mais meia hora', 'Dono que derruba a máquina', 'Quem grita no joguinho', 'Quem ficou online no MSN', 'Quem escreve depoimento no Orkut', 'Quem baixou música com vírus', 'Quem só veio imprimir', 'Quem devia estar na aula', 'Quem só olha os outros jogarem'],
  },

  // --- TV, internet e famosos ------------------------------------------------
  {
    name: 'Casa do BBB',
    icon: '👁️',
    aliases: ['BBB', 'Big Brother', 'reality show', 'casa mais vigiada'],
    roles: ['Planta da edição', 'Líder da semana', 'Quem chora no confessionário', 'Quem só dorme', 'Quem conversa com a câmera', 'Quem está na xepa', 'Quem voltou do paredão falso', 'Quem não lavou a louça', 'Quem perdeu a prova sentado'],
  },
  {
    name: 'Gravação da Novela',
    icon: '🎬',
    aliases: ['novela', 'novela das nove', 'set de gravação', 'gravação de novela'],
    roles: ['Vilã que fala sozinha', 'Mocinha que descobre tudo', 'Gêmea malvada', 'Figurante que finge conversar', 'Galã que perdeu a memória', 'Quem escuta atrás da porta', 'Roteirista mudando o final', 'Quem rola da escada', 'Diretor sem paciência'],
  },
  {
    name: 'Live do Casimiro',
    icon: '🎥',
    aliases: ['Casimiro', 'Cazé', 'CazéTV'],
    roles: ['Casimiro comendo ao vivo', 'Quem fica até as quatro', 'Quem dá sub e pede salve', 'Quem reage ao react', 'Dono da mansão do vídeo', 'Moderador', 'Quem só veio pelo jogo', 'Quem manda meteu essa', 'Quem trabalha às sete'],
  },
  {
    name: 'Live de Influencer',
    icon: '🤳',
    aliases: ['live', 'influencer', 'TikTok', 'live no TikTok'],
    roles: ['Influencer que acorda pronta', 'Quem segura a luz', 'Quem vende curso de vender curso', 'Hater que não perde uma', 'Quem pede beijo pra mãe', 'Dono da publi estranha', 'Moderador com sono', 'Pet mais famoso que o dono', 'Quem comenta primeiro'],
  },
  {
    name: 'Cozinha do MasterChef',
    icon: '👨‍🍳',
    aliases: ['MasterChef', 'cozinha', 'programa de culinária', 'restaurante chique'],
    roles: ['Jurado que não disfarça', 'Quem esqueceu o sal', 'Quem chora por causa da cebola', 'Quem inventou uma espuma', 'Quem correu e não achou o ovo', 'Quem fez miojo gourmet', 'Quem monta o prato com pinça', 'Quem gritou faltam dois minutos', 'Quem conta a história da avó'],
  },
  {
    name: 'Karaokê do Evidências',
    icon: '🎤',
    aliases: ['karaokê', 'videokê', 'Evidências'],
    roles: ['Quem só canta Evidências', 'Quem chora no refrão', 'Quem canta em inglês inventado', 'Quem não larga o microfone', 'Quem bate palma fora do tempo', 'Garçom que já decorou tudo', 'Quem escolheu música de 9 minutos', 'Segunda voz da mesa', 'Quem foi só pela porção'],
  },
  {
    name: 'Disco Voador em Varginha',
    icon: '🛸',
    aliases: ['ET de Varginha', 'Varginha', 'disco voador', 'nave espacial'],
    roles: ['ET que errou o caminho', 'Comandante da nave', 'Quem foi levado e gostou', 'Fazendeiro que viu tudo', 'Repórter de madrugada', 'ET estagiário', 'Cientista empolgado', 'Vaca que subiu junto', 'ET que aprendeu a dizer uai'],
  },

  // --- Futebol, festa e rua --------------------------------------------------
  {
    name: 'Final no Maracanã',
    icon: '🏟️',
    aliases: ['Maracanã', 'estádio', 'estádio de futebol', 'jogo de futebol'],
    roles: ['Juiz que foi ver o vídeo', 'Técnico de arquibancada', 'Gandula enrolado', 'Vendedor de amendoim', 'Goleiro reserva', 'Quem chora em todo jogo', 'Quem está no lugar errado', 'Narrador rouco', 'Quem comemorou impedido'],
  },
  {
    name: 'Vestiário do Sete a Um',
    icon: '🥶',
    aliases: ['sete a um', '7 a 1', 'vestiário', 'Mineirão'],
    roles: ['Zagueiro olhando pro nada', 'Roupeiro', 'Quem perguntou quanto estava', 'Massagista', 'Quem pegou camisa do alemão', 'Técnico sem prancheta', 'Quem foi buscar água e perdeu 3', 'Repórter na porta', 'Quem ainda acreditava'],
  },
  {
    name: 'Pelada no Campinho',
    icon: '⚽',
    aliases: ['pelada', 'campinho', 'campo de várzea', 'pelada de domingo'],
    roles: ['Dono da bola', 'Quem só joga no ataque', 'Goleiro obrigado', 'Quem cansou em cinco minutos', 'Juiz que também joga', 'Quem pede falta de tudo', 'Quem mandou a bola na vizinha', 'Zagueiro de chinelo', 'Quem diz que quase foi jogador'],
  },
  {
    name: 'Desfile na Sapucaí',
    icon: '🥁',
    aliases: ['Sapucaí', 'sambódromo', 'escola de samba', 'desfile de escola de samba'],
    roles: ['Mestre de bateria', 'Quem não decorou o samba', 'Porta-bandeira', 'Quem empurra o carro alegórico', 'Passista', 'Jurado do nove vírgula nove', 'Quem perdeu metade da fantasia', 'Comentarista emocionado', 'Quem dormiu na arquibancada'],
  },
  {
    name: 'Bloco de Carnaval',
    icon: '🎊',
    aliases: ['carnaval', 'trio elétrico', 'bloquinho', 'bloco de rua'],
    roles: ['Cantora em cima do trio', 'Quem perdeu o grupo', 'Quem segura a corda', 'Vendedor de latão', 'Quem veio de banana', 'Quem apaixonou em dez minutos', 'Quem inventou de vir de salto', 'Quem guarda dinheiro no tênis', 'Quem ainda está no de ontem'],
  },
  {
    name: 'Rodeio de Barretos',
    icon: '🤠',
    aliases: ['rodeio', 'Barretos', 'festa do peão', 'show sertanejo'],
    roles: ['Peão', 'Locutor que não respira', 'Primeira voz da dupla', 'Segunda voz da dupla', 'Quem comprou a bota ontem', 'Touro de mau humor', 'Dona do chapéu rosa', 'Vendedor de maçã do amor', 'Quem veio atrás do modão'],
  },
  {
    name: 'Farofada na Praia',
    icon: '🏖️',
    aliases: ['praia', 'farofada', 'dia de praia', 'areia da praia'],
    roles: ['Vendedor de queijo coalho', 'Quem trouxe a casa inteira', 'Dono do guarda-sol voador', 'Quem virou camarão', 'Criança do castelo de areia', 'Quem só entra até o joelho', 'Vendedor de mate', 'Caramelo de olho na farofa', 'Quem sacode a canga em todos'],
  },
  {
    name: 'Feira de Domingo',
    icon: '🥟',
    aliases: ['feira', 'feira livre', 'pastel de feira', 'pastelaria'],
    roles: ['Pasteleiro', 'Quem pede chorinho no caldo', 'Quem aperta todo mamão', 'Vendedor que rima', 'Quem chega só pra xepa', 'Dono da kombi', 'Quem prova uva e vai embora', 'Quem atropela com o carrinho', 'Quem veio curar a ressaca'],
  },
  {
    name: 'Boteco da Esquina',
    icon: '🍺',
    aliases: ['boteco', 'botequim', 'barzinho', 'bar da esquina', 'bar'],
    roles: ['Garçom que sabe seu nome', 'Filósofo da terceira rodada', 'Quem pediu a saideira às nove', 'Dono do fiado', 'Quem some na hora da conta', 'Rei da sinuca', 'Caramelo da porta', 'Quem defende o ovo colorido', 'Quem ia ficar só dez minutos'],
  },
  {
    name: 'Shopping na Black Friday',
    icon: '🛍️',
    aliases: ['shopping', 'Black Friday', 'shopping lotado', 'liquidação'],
    roles: ['Quem abraçou a televisão', 'Vendedor de olho na comissão', 'Quem só foi olhar', 'Quem pagou metade do dobro', 'Segurança', 'Quem procura vaga há uma hora', 'Marido sentado no banquinho', 'Quem almoçou casquinha', 'Quem parcelou em 18'],
  },
  {
    name: 'Loja de 1,99',
    icon: '🪣',
    aliases: ['1,99', 'loja de um real', 'lojinha de bugiganga', 'bazar'],
    roles: ['Quem só ia comprar pregador', 'Dona que vigia pelo espelho', 'Quem quebrou o elefantinho', 'Quem pergunta o preço de tudo', 'Criança com quarenta bexigas', 'Quem comprou os óculos de 2027', 'Caixa que dá bala de troco', 'Quem saiu com seis potes', 'Quem testou a corneta'],
  },
  {
    name: 'Parque de Diversões',
    icon: '🎢',
    aliases: ['montanha-russa', 'parque de diversão', 'Hopi Hari', 'roda-gigante'],
    roles: ['Quem desistiu na hora H', 'Quem gritou antes de andar', 'Quem perdeu o boné na descida', 'Quem segura a bolsa de todos', 'Operador entediado', 'Quem enjoou na xícara', 'Criança sem altura mínima', 'Mascote derretendo no calor', 'Quem quer ir de novo'],
  },
  {
    name: 'Lagoa das Capivaras',
    icon: '🦫',
    aliases: ['capivaras', 'capivara', 'lagoa', 'parque das capivaras'],
    roles: ['Capivara chefe', 'Capivara tomando sol', 'Passarinho na capivara', 'Quem quer uma foto de perto', 'Corredor que desviou', 'Bióloga calmíssima', 'Pato que paga aluguel', 'Criança que quer levar uma', 'Quem veio relaxar e conseguiu'],
  },
  {
    name: 'Camping na Chuva',
    icon: '⛺',
    aliases: ['camping', 'acampamento', 'barraca de camping', 'acampamento na chuva'],
    roles: ['Quem esqueceu a barraca', 'Quem trouxe violão', 'Quem só sabe três acordes', 'Banquete dos mosquitos', 'Quem queimou o miojo', 'Quem jurou que não ia chover', 'Guia que também se perdeu', 'Quem quer ir embora', 'Quem achou um sapo no tênis'],
  },
  {
    name: 'Dentista na Segunda',
    icon: '🦷',
    aliases: ['dentista', 'consultório', 'consultório do dentista', 'sala de espera'],
    roles: ['Dentista que puxa assunto', 'Paciente de boca aberta', 'Quem jura que passa fio dental', 'Quem ouviu o motorzinho', 'Recepcionista', 'Quem lê revista de 2009', 'Quem veio só pela limpeza', 'Criança atrás do pirulito', 'Quem remarcou seis vezes'],
  },

  // --- Memes, games e internet (sempre no fim: o id é a posição) ----------------
  {
    name: 'Show do Roberto Carlos',
    icon: '🌹',
    aliases: ['Roberto Carlos', 'show do Roberto', 'especial do Roberto Carlos', 'show do Rei'],
    roles: ['O próprio Rei, todo de azul', 'Tia que quer a rosa', 'Quem deu cotovelada pela rosa', 'Quem chora em Emoções', 'Maestro há quarenta anos', 'Neto arrastado pela avó', 'Quem veio de marrom e foi barrado', 'Garçom do cruzeiro dele', 'Quem só conhece a do calhambeque'],
  },
  {
    name: 'Reunião da Daily',
    icon: '🧑‍💻',
    aliases: ['daily', 'scrum', 'reunião de sprint'],
    roles: ['Quem diz que ontem foi só reunião', 'Scrum master cronometrando', 'Quem está bloqueado há 3 semanas', 'Dev que fala por vinte minutos', 'Quem entrou só pra dar bom dia', 'Estagiário que derrubou o banco', 'Quem diz que na máquina dele roda', 'PO que mudou tudo ontem', 'Quem responde sem ter ouvido'],
  },
  {
    name: 'Show do Matuê',
    icon: '🎤',
    aliases: ['Matuê', 'show de trap', 'trap'],
    roles: ['Matuê no meio da fumaça', 'Quem veio de Juliet', 'Quem abriu a roda', 'Quem perdeu o celular na roda', 'Quem só sabe o refrão', 'Quem está em outro planeta', 'Mãe que veio de acompanhante', 'Segurança tossindo', 'Quem grita antes da hora'],
  },
  {
    name: 'Show da Ivete Sangalo',
    icon: '🎶',
    aliases: ['Ivete', 'Ivete Sangalo', 'show da Ivete'],
    roles: ['Ivete em pessoa', 'Quem grita que vai sair do chão', 'Quem não tira o pé do chão', 'Quem subiu no palco e travou', 'Percussionista', 'Quem perdeu o abadá', 'Quem está rouco desde a primeira', 'Segurança dançando escondido', 'Quem achou que era a Daniela'],
  },
  {
    name: 'Praça da Sé',
    icon: '⛪',
    aliases: ['praça', 'catedral da Sé', 'marco zero', 'estação Sé'],
    roles: ['Pregador com caixa de som', 'Quem compra ouro', 'Turista segurando a mochila', 'Estátua viva com calor', 'Pombo dono do pedaço', 'Quem marcou encontro no marco zero', 'Vendedor de chip', 'Quem desceu na estação errada', 'Quem ficou sem o celular'],
  },
  {
    name: 'Balada com Comanda Perdida',
    icon: '🪩',
    aliases: ['balada', 'boate', 'comanda', 'pista de dança'],
    roles: ['Quem perdeu a comanda', 'Quem pagou 80 numa vodca', 'Segurança de cara fechada', 'DJ que ignora pedido', 'Quem chora no banheiro', 'Amigo que sumiu às duas', 'Quem está de óculos escuros', 'Quem conhece o promoter', 'Quem só quer ir pro Méqui'],
  },
  {
    name: 'Fila do Show do BTS',
    icon: '💜',
    aliases: ['BTS', 'show do BTS', 'k-pop'],
    roles: ['Quem acampou por dois meses', 'Pai que guarda lugar', 'Quem fez coreografia na calçada', 'Quem chora só de ver o cartaz', 'Vendedor de leque', 'Quem aprendeu coreano pra isso', 'Quem comprou de cambista', 'Namorado que não sabe o nome', 'Quem desmaiou antes de abrir'],
  },
  {
    name: 'Deploy na Sexta-Feira',
    icon: '🚀',
    aliases: ['deploy', 'produção fora do ar', 'bug em produção'],
    roles: ['Quem apertou o botão', 'Quem disse que era rapidinho', 'Dev que já estava no bar', 'Cliente ligando sem parar', 'Quem deu o rollback errado', 'Chefe perguntando se já voltou', 'Quem não testou', 'Estagiário inocente', 'Quem pediu ajuda pra IA'],
  },
  {
    name: 'Apresentação do TCC',
    icon: '🎓',
    aliases: ['TCC', 'banca do TCC', 'faculdade'],
    roles: ['Quem não dormiu há três dias', 'Professor que não leu', 'Quem usou o ChatGPT em tudo', 'Orientador sumido', 'Mãe chorando na plateia', 'Quem lê o slide inteiro', 'Quem pergunta só pra aparecer', 'Quem fez tudo na véspera', 'Projetor que não liga'],
  },
  {
    name: 'Trabalho em Grupo',
    icon: '📚',
    aliases: ['trabalho da faculdade', 'grupo do trabalho', 'seminário'],
    roles: ['Quem fez tudo sozinho', 'Quem sumiu e voltou no dia', 'Quem só fez a capa', 'Quem mandou o arquivo final_v7', 'Quem diz que tá quase pronto', 'Quem se ofereceu pra imprimir', 'Quem copiou da internet', 'Quem discute a fonte do slide', 'Quem pediu pra pôr o nome'],
  },
  {
    name: 'Chopada da Atlética',
    icon: '🍻',
    aliases: ['chopada', 'atlética', 'calourada'],
    roles: ['Calouro pintado de tinta', 'Veterano no décimo ano', 'Bateria fora do ritmo', 'Quem perdeu o tênis', 'Quem grita o hino do curso', 'Quem tem prova amanhã', 'Mascote suado', 'Quem vendeu ingresso falso', 'Ambulância de prontidão'],
  },
  {
    name: 'Chá de Bebê em Taubaté',
    icon: '🤰',
    aliases: ['Taubaté', 'grávida de Taubaté', 'chá de bebê'],
    roles: ['Barriga de quatro andares', 'Quem desconfiou do enchimento', 'Quem deu quatro pacotes de fralda', 'Repórter que acreditou', 'Costureira da barriga', 'Pai mais confuso do Brasil', 'Quem pediu pra sentir o chute', 'Quem fez quatro bolos', 'Dono da loja que doou tudo'],
  },
  {
    name: 'Treino do Luva de Pedreiro',
    icon: '🧤',
    aliases: ['Luva de Pedreiro', 'receba', 'treino do Luva'],
    roles: ['Quem grita receba', 'Quem busca a bola no mato', 'Goleiro que nem se mexe', 'Quem filma com o pé torto', 'Traves de madeira', 'Quem agradece a Deus no fim', 'Empresário novo', 'Fã gringo que não entende nada', 'Quem tentou igual e se machucou'],
  },
  {
    name: 'República Estudantil',
    icon: '🧦',
    aliases: ['república', 'república da faculdade', 'kitnet'],
    roles: ['Quem não lava a louça desde março', 'Dono do miojo sumido', 'Quem deve três aluguéis', 'Quem leva visita todo dia', 'Quem etiqueta até o ovo', 'Gato que ninguém assume', 'Quem mora no sofá', 'Quem estuda no meio da festa', 'Vizinho que odeia todos'],
  },
  {
    name: 'A Fazenda',
    icon: '🐓',
    aliases: ['fazenda', 'reality rural', 'roça da Fazenda'],
    roles: ['Peão que nunca viu uma vaca', 'Quem jogou a comida no lixo', 'Quem só conversa com a cabra', 'Quem está na roça', 'Quem dorme na baia', 'Lhama que cuspiu em todos', 'Quem grita às seis da manhã', 'Quem gastou a água quente', 'Subcelebridade indignada'],
  },
  {
    name: 'Retiro do Coach na Montanha',
    icon: '⛰️',
    aliases: ['coach', 'montanha', 'palestra do coach', 'mentoria'],
    roles: ['Coach descalço na brasa', 'Quem pagou em doze vezes', 'Quem acordou às cinco pra vencer', 'Quem só queria um emprego', 'Bombeiro que foi resgatar todos', 'Quem largou tudo e se arrependeu', 'Quem chorou abraçando árvore', 'Quem vende o próximo curso', 'Quem subiu de chinelo'],
  },
  {
    name: 'Fila do Morango do Amor',
    icon: '🍓',
    aliases: ['morango do amor', 'confeitaria', 'doceria'],
    roles: ['Quem quebrou o dente na casquinha', 'Confeiteira sem dormir', 'Quem pagou trinta reais', 'Quem só quer filmar a mordida', 'Dentista distribuindo cartão', 'Quem levou o último', 'Quem fez em casa e queimou', 'Quem ainda prefere a maçã', 'Dono da plantação sorrindo'],
  },
  {
    name: 'Camelô da 25 de Março',
    icon: '🧸',
    aliases: ['25 de Março', 'camelô', 'rua 25 de março'],
    roles: ['Vendedor do presente misterioso', 'Quem comprou o Labubu falso', 'Vigia que grita olha o rapa', 'Quem negocia dois reais', 'Quem comprou tênis com 4 listras', 'Dono do carregador que explode', 'Turista esmagado', 'Quem veio revender', 'Quem perdeu a tia na multidão'],
  },
  {
    name: 'Compras no Paraguai',
    icon: '🧳',
    aliases: ['Paraguai', 'Ponte da Amizade', 'Ciudad del Este'],
    roles: ['Quem trouxe três TVs no colo', 'Fiscal que já ouviu essa história', 'Quem comprou perfume de água', 'Vendedor que fala cinco línguas', 'Quem veste cinco jaquetas', 'Motorista da van', 'Quem jura que é uso pessoal', 'Quem achou um tijolo na caixa', 'Mototáxi com uma geladeira'],
  },
  {
    name: 'Central do Golpe do Pix',
    icon: '📞',
    aliases: ['golpe do Pix', 'call center', 'telemarketing', 'golpe'],
    roles: ['Quem diz oi mãe troquei de número', 'Estagiário do golpe', 'Avó que enrola o golpista', 'Quem faz voz de gerente', 'Quem caiu no próprio golpe', 'Quem bate a meta do mês', 'Dono da musiquinha de espera', 'Quem ia transferir e o app caiu', 'Polícia chegando de mansinho'],
  },
  {
    name: 'Perícia do INSS',
    icon: '🪑',
    aliases: ['INSS', 'perícia', 'aposentadoria'],
    roles: ['Quem entrou na fila jovem', 'Perito que não olha pra cara', 'Quem veio provar que está vivo', 'Atendente em sistema fora do ar', 'Quem melhorou de repente', 'Neto procurador da avó', 'Quem trouxe exame de 1998', 'Quem falta um documento', 'Senhora do tricô quilométrico'],
  },
  {
    name: 'Baile Funk',
    icon: '🔊',
    aliases: ['baile', 'pancadão', 'funk'],
    roles: ['MC', 'Quem desce até o chão', 'Quem não consegue subir de volta', 'Dono do paredão', 'DJ do beat bolha', 'Quem veio de Juliet', 'Vizinho ligando pra polícia', 'Quem perdeu a chinela dançando', 'Mãe procurando o filho'],
  },
  {
    name: 'Motel com Cupom',
    icon: '🏩',
    aliases: ['motel', 'suíte do motel', 'pernoite'],
    roles: ['Quem dividiu no Pix', 'Recepcionista que não vê nada', 'Quem deu nome falso', 'Quem só queria a hidro', 'Quem dormiu nos dez primeiros', 'Quem ficou preso na garagem', 'Quem pediu o misto quente', 'Quem encontrou o chefe na saída', 'Camareira que já viu de tudo'],
  },
  {
    name: 'Velório Errado',
    icon: '⚰️',
    aliases: ['velório', 'enterro', 'funeral', 'cemitério'],
    roles: ['Quem chora por um desconhecido', 'Viúva desconfiada', 'Quem veio pelo cafezinho', 'Tio contando piada', 'Quem descobriu outra família', 'Padre que trocou o nome', 'Quem esqueceu o celular no volume', 'Quem devia dinheiro pro falecido', 'Coveiro olhando o relógio'],
  },
  {
    name: 'Bingo da Igreja',
    icon: '🎱',
    aliases: ['bingo', 'quermesse', 'igreja'],
    roles: ['Senhora com doze cartelas', 'Quem gritou bingo sem ter', 'Padre cantando os números', 'Quem só quer o frango assado', 'Quem ganhou o liquidificador', 'Senhora que marca com feijão', 'Neto que lê os números pra avó', 'Quem falta só uma pedra', 'Quem desconfia do sorteio'],
  },
  {
    name: 'Rodízio de Pizza',
    icon: '🍕',
    aliases: ['rodízio', 'pizzaria', 'pizza'],
    roles: ['Quem não comeu o dia inteiro', 'Garçom que só traz calabresa', 'Quem esconde a borda', 'Quem pulou direto pra doce', 'Quem disputa por fatias', 'Quem abriu o botão da calça', 'Quem pediu catupiry em tudo', 'Dono fazendo as contas', 'Quem diz que cabe mais uma'],
  },
  {
    name: 'Posto às Três da Manhã',
    icon: '⛽',
    aliases: ['posto de gasolina', 'loja de conveniência', 'conveniência', 'posto'],
    roles: ['Frentista filósofo', 'Quem quer a coxinha das seis', 'Quem perdeu a carona', 'Dono do carro com som alto', 'Boneco inflável', 'Quem só veio usar o banheiro', 'Quem encheu com vinte reais', 'Quem brigou e fez as pazes ali', 'Motoboy no último café'],
  },
  {
    name: 'Largados e Pelados',
    icon: '🌿',
    aliases: ['largados', 'selva', 'sobrevivência na selva'],
    roles: ['Quem levou o objeto errado', 'Quem desistiu no primeiro dia', 'Câmera de casaco e lanche', 'Quem não acende o fogo', 'Mosquito mais feliz do mundo', 'Quem comeu a larva', 'Quem só reclama da dupla', 'Quem fez roupa de folha', 'Quem sentou no formigueiro'],
  },
  {
    name: 'Servidor do Discord às 4h',
    icon: '🎧',
    aliases: ['Discord', 'call do Discord', 'call de madrugada'],
    roles: ['Quem mastiga no microfone', 'Quem dormiu na call', 'Mãe gritando no fundo', 'Quem jura que é a última', 'Quem está mutado falando sozinho', 'Dono com poder demais', 'Quem coloca música no bot', 'Quem trabalha às sete', 'Ventilador de alguém'],
  },
  {
    name: 'Mundo do Minecraft',
    icon: '⛏️',
    aliases: ['Minecraft', 'servidor de Minecraft', 'casa de terra'],
    roles: ['Creeper chegando por trás', 'Quem cavou reto pra baixo', 'Aldeão que cobra caro', 'Quem mora na casa de terra', 'Quem caiu na lava com diamante', 'Lobo de estimação', 'Quem só faz fazenda', 'Quem explodiu a casa do amigo', 'Galinha presa no buraco'],
  },
  {
    name: 'Rua do CJ no GTA',
    icon: '🚲',
    aliases: ['GTA', 'San Andreas', 'GTA San Andreas', 'Grove Street'],
    roles: ['CJ na bicicleta', 'Big Smoke pedindo o lanche', 'Quem segue o maldito trem', 'Quem digitou o código do tanque', 'Policial com cinco estrelas', 'Pedestre que revida', 'Quem só fica na academia', 'Dono do carro roubado', 'Quem comprou a versão com Goku'],
  },
  {
    name: 'Vila do Chaves',
    icon: '🛢️',
    aliases: ['Chaves', 'Seu Madruga', 'barril do Chaves'],
    roles: ['Quem mora no barril', 'Quem deve catorze meses de aluguel', 'Dono da vila levando pancada', 'Quem chora encostado na parede', 'Mãe de bobes que dá tapa', 'Quem trouxe flores e quer café', 'Bochechudo da bola quadrada', 'Carteiro cansado', 'Quem foi sem querer querendo'],
  },
  {
    name: 'Casa do Julius',
    icon: '🧮',
    aliases: ['Julius', 'Todo Mundo Odeia o Chris', 'casa do Chris'],
    roles: ['Pai de dois empregos', 'Quem deixou a luz acesa', 'Quem derramou 49 centavos de leite', 'Mãe que não precisa disso', 'Irmão que pegou a sua cama', 'Irmã que nunca leva a culpa', 'Vizinho que pede um dólar', 'Quem comprou sem desconto', 'Dono da mercearia'],
  },
  {
    name: 'Siri Cascudo',
    icon: '🍔',
    aliases: ['Bob Esponja', 'Fenda do Biquíni', 'hambúrguer de siri'],
    roles: ['Cozinheiro que ama segunda-feira', 'Caixa que odeia tudo', 'Patrão que cobra o ar', 'Plâncton disfarçado', 'Estrela que esqueceu o pedido', 'Esquilo de capacete', 'Cliente do picles sumido', 'Baleia adolescente', 'Quem ainda está pronto'],
  },
  {
    name: 'Lollapalooza na Lama',
    icon: '🎪',
    aliases: ['Lollapalooza', 'Lolla', 'festival de música'],
    roles: ['Quem pagou 25 na água', 'Quem veio só pelo look', 'Quem perdeu o show na fila', 'Quem está de tênis branco', 'Influencer de pulseira vip', 'Quem dorme na canga', 'Quem finge conhecer a banda', 'Quem vendeu o rim pelo ingresso', 'Quem não acha mais o grupo'],
  },
  {
    name: 'Round 6',
    icon: '🦑',
    aliases: ['Round Seis', 'Squid Game', 'batatinha frita', 'jogo da lula'],
    roles: ['Jogador 456', 'Boneca que vira a cabeça', 'Quem se mexeu na batatinha', 'Velhinho suspeito', 'Guarda de macacão rosa', 'Quem lambeu o biscoito', 'Quem pegou o guarda-chuva', 'Quem só queria pagar o boleto', 'Rico entediado de máscara'],
  },
  {
    name: 'Hogwarts em Semana de Prova',
    icon: '⚡',
    aliases: ['Hogwarts', 'Harry Potter', 'escola de magia'],
    roles: ['Quem sobreviveu', 'Quem perdeu a vassoura', 'Coruja com boleto', 'Professor que odeia todo mundo', 'Quem caiu na casa que não queria', 'Quadro que faz fofoca', 'Quem colou com feitiço', 'Elfo que quer uma meia', 'Quem errou a plataforma'],
  },
  {
    name: 'Titanic Afundando',
    icon: '🧊',
    aliases: ['Titanic', 'iceberg', 'Jack e Rose'],
    roles: ['Violinista que não parou', 'Quem cabia na porta', 'Quem não deu espaço na porta', 'Capitão que não viu o gelo', 'Quem abriu os braços na proa', 'Quem reclamou do balde de gelo', 'Quem ganhou a passagem no baralho', 'Quem salvou o colar', 'Quem perguntou se tem reembolso'],
  },
  {
    name: 'Arca de Noé',
    icon: '🦒',
    aliases: ['Noé', 'arca', 'dilúvio'],
    roles: ['Noé sem GPS', 'Girafa com torcicolo', 'Quem limpa tudo', 'Cupim que quase estragou tudo', 'Preguiça que chegou por último', 'Mosquito que podia ter ficado', 'Casal de coelhos que virou 40', 'Leão de dieta', 'Unicórnio que perdeu a hora'],
  },
  {
    name: 'Área 51',
    icon: '👽',
    aliases: ['Área Cinquenta e Um', 'base secreta', 'Roswell'],
    roles: ['Guarda que não viu nada', 'ET com crachá', 'Quem invadiu correndo de anime', 'Cientista que assinou sigilo', 'Quem veio pelo Wi-Fi', 'Faxineira que sabe demais', 'Quem apaga memória', 'Piloto da nave com defeito', 'Quem posta tudo no fórum'],
  },
  {
    name: 'Mansão Maromba',
    icon: '💪',
    aliases: ['Toguro', 'maromba', 'casa dos marombas'],
    roles: ['Quem treina às três da manhã', 'Dono do pote de whey', 'Quem grita na última série', 'Quem só veio gravar vídeo', 'Cozinheiro de frango e batata', 'Quem pula o treino de perna', 'Quem dorme na esteira', 'Quem toma energético no café', 'Vizinho ouvindo o peso cair'],
  },
  {
    name: 'Duelo de Aura no Shopping',
    icon: '🗿',
    aliases: ['aura', 'farmar aura', 'duelo de aura'],
    roles: ['Quem farmou mil de aura', 'Quem tropeçou e perdeu tudo', 'Quem faz a cara do meme', 'Juiz da aura', 'Segurança que não entendeu', 'Quem está filmando', 'Quem fez o seis sete', 'Tia presa no meio da roda', 'Quem só queria comprar meia'],
  },
  {
    name: 'Podcast de Três Horas',
    icon: '🎙️',
    aliases: ['podcast', 'Podpah', 'mesa de podcast'],
    roles: ['Quem chama todo mundo de mano', 'Convidado que nunca foi convidado', 'Quem só ri', 'Quem fala longe do microfone', 'Quem corta pro TikTok', 'Quem faz a pergunta do chat', 'Quem bebeu demais no ao vivo', 'Dono da mesa de madeira', 'Quem conta história de fantasia'],
  },
  {
    name: 'Ranqueada do LoL',
    icon: '🕹️',
    aliases: ['League of Legends', 'LoL ranqueada', 'CBLOL'],
    roles: ['Jungler que nunca aparece', 'Quem foi mid sem pedir', 'Quem está zero e dez', 'Quem culpa o time', 'Quem caiu no minuto três', 'Suporte que rouba abate', 'Quem digita mais que joga', 'Quem jurou que é a última', 'Quem está preso no ferro'],
  },
  {
    name: 'Roube um Brainrot',
    icon: '🦈',
    aliases: ['brainrot', 'Roblox', 'tralalero tralala'],
    roles: ['Tubarão de tênis', 'Crocodilo avião', 'Quem deixou a base aberta', 'Quem roubou e saiu do jogo', 'Quem gastou a mesada em Robux', 'Quem chora no microfone', 'Quem tem um Secret', 'Bailarina de xícara', 'Pai que não entende nada'],
  },
  {
    name: 'Nave do Among Us',
    icon: '📮',
    aliases: ['Among Us', 'nave do impostor', 'reunião de emergência'],
    roles: ['Quem é sus', 'Quem estava na elétrica', 'Quem viu entrar no duto', 'Quem acusa sem prova', 'Quem finge fazer tarefa', 'Quem apertou o botão à toa', 'Quem foi ejetado inocente', 'Quem só segue os outros', 'Quem defende demais'],
  },
  {
    name: 'Pizzaria do Freddy',
    icon: '🐻',
    aliases: ['Freddy', 'FNAF', 'Five Nights at Freddys'],
    roles: ['Vigia no primeiro dia', 'Freddy', 'Raposa correndo no corredor', 'Quem gastou toda a energia', 'Quem olha a câmera sem parar', 'Galinha com fome', 'Quem aceitou esse salário', 'Quem jura que ouviu passos', 'Técnico do ursinho'],
  },
  {
    name: 'Backrooms',
    icon: '🟨',
    aliases: ['salas amarelas', 'nível zero', 'labirinto amarelo'],
    roles: ['Quem caiu pelo chão', 'Quem só ouve a lâmpada chiar', 'Quem já passou aqui três vezes', 'Quem achou um carpete molhado', 'Bicho no fim do corredor', 'Quem tenta achar sinal', 'Quem marca a parede com caneta', 'Faxineiro do infinito', 'Quem se acostumou e gostou'],
  },
  {
    name: 'Primeiro Encontro do Tinder',
    icon: '❤️‍🔥',
    aliases: ['Tinder', 'primeiro encontro', 'date'],
    roles: ['Quem não parece com a foto', 'Quem só fala do ex', 'Amiga pronta pra ligar', 'Quem mentiu a altura', 'Garçom apostando no casal', 'Quem levou a mãe', 'Quem quer dividir a conta', 'Quem já escolheu o nome do cão', 'Quem foi ao banheiro e fugiu'],
  },
  {
    name: 'iFood no Endereço Errado',
    icon: '🛵',
    aliases: ['iFood', 'entregador do iFood', 'delivery'],
    roles: ['Quem espera há duas horas', 'Entregador na portaria', 'Quem não atende o interfone', 'Vizinho que recebeu e comeu', 'Quem pediu sem cebola', 'Quem não sabe o código', 'Quem mora no fim da rua sem nome', 'Quem só usa com cupom', 'Lanche que chegou de lado'],
  },
  {
    name: 'Live do Tigrinho',
    icon: '🐯',
    aliases: ['tigrinho', 'jogo do tigrinho', 'bet'],
    roles: ['Quem jura que agora vai', 'Influencer de conta falsa', 'Quem perdeu o aluguel', 'Quem conhece o horário bom', 'Tigre rindo de todos', 'Quem ganhou cinco reais', 'Quem vende grupo de sinais', 'Esposa que descobriu', 'Quem parou de jogar ontem'],
  },
  {
    name: 'Méqui às Quatro da Manhã',
    icon: '🍟',
    aliases: ['Méqui', 'McDonalds', 'drive-thru'],
    roles: ['Quem está sem sapato', 'Atendente sem alma', 'Máquina de sorvete quebrada', 'Quem pede nugget pra oito', 'Quem dormiu no totem', 'Quem chegou a pé no drive', 'Quem chora com a batata', 'Quem brigou pelo molho', 'Motorista da rodada'],
  },
  {
    name: 'Cinema do Chicken Jockey',
    icon: '🍿',
    aliases: ['cinema', 'sessão de cinema', 'chicken jockey'],
    roles: ['Quem jogou pipoca pro alto', 'Quem trouxe uma galinha', 'Lanterninha desesperado', 'Quem fala o filme inteiro', 'Quem pagou 60 no combo', 'Quem atendeu o celular', 'Casal que não viu o filme', 'Quem limpa a sala depois', 'Quem sentou no lugar errado'],
  },
  {
    name: 'Corrida de Rua no Domingo',
    icon: '🏃',
    aliases: ['corrida de rua', 'maratona', 'clube de corrida'],
    roles: ['Quem só veio pela foto', 'Quem corre pra postar no Strava', 'Quem saiu forte e morreu', 'Quem comprou tênis de dois mil', 'Quem foi pela medalha', 'Quem chama todos de corredor', 'Quem parou na padaria', 'Quem procura namoro no pelotão', 'Quem gritou só mais um'],
  },
  {
    name: 'Cafeteria do Matcha',
    icon: '🍵',
    aliases: ['cafeteria', 'matcha', 'café instagramável'],
    roles: ['Quem pagou 38 no copo', 'Quem odeia mas posta', 'Barista de bigode', 'Quem trabalha ali o dia todo', 'Quem quer só um café preto', 'Quem pergunta a senha do Wi-Fi', 'Quem levou o próprio copo Stanley', 'Quem fotografa o pão', 'Quem achou gosto de grama'],
  },
  {
    name: 'Desafio do MrBeast',
    icon: '💵',
    aliases: ['MrBeast', 'Mr Beast', 'desafio do Mr Beast', 'Beast Games'],
    roles: ['MrBeast gritando o prêmio', 'Último a tirar a mão do carro', 'Quem saiu no primeiro minuto', 'Quem está há cem dias na sala', 'Quem recusou um milhão', 'Cara do dinheiro na maleta', 'Quem dormiu e perdeu tudo', 'Dublador da versão brasileira', 'Quem só queria o chocolate'],
  },
]
