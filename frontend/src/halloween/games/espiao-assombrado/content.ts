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
    name: 'Programa de Auditório',
    icon: '🎡',
    aliases: ['auditório', 'programa de domingo', 'caravana do auditório'],
    roles: ['Chefe da caravana', 'Quem gira a roleta', 'Quem pegou o aviãozinho', 'Assistente de palco', 'Quem mandou beijo pra mãe', 'Banda que toca vinheta', 'Apresentador sem roteiro', 'Quem só veio pelo lanche', 'Quem trocou o carro pela caixa'],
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
]
