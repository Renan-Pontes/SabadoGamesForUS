from django.core.management.base import BaseCommand

from api.models import Game


class Command(BaseCommand):
    help = "Seed initial games."

    def handle(self, *args, **options):
        games = [
            # --- Noite do Terror (Halloween 2026) ---------------------------
            # Os mesmos slugs de api/halloween.py e frontend/src/halloween/slugs.ts.
            # Nome sem emoji: o ícone de cada jogo vem do frontend.
            {
                "slug": "espiao-assombrado",
                "name": "Espião da Virada",
                "description": (
                    "Todo mundo sabe o lugar, menos o espião. Do Cruzeiro do Neymar "
                    "à fila do banheiro químico: perguntem, desconfiem e acusem."
                ),
                "min_players": 3,
                "max_players": 15,
                "is_active": True,
            },
            {
                "slug": "cidade-dorme",
                "name": "Cidade Dorme",
                "description": (
                    "Tem penetra na festa fazendo os convidados dormirem antes da meia-noite. "
                    "Descubram quem é antes da virada."
                ),
                "min_players": 5,
                "max_players": 15,
                "is_active": True,
            },
            {
                "slug": "retrato-assombrado",
                "name": "Retrato da Virada",
                "description": (
                    "Todos desenham a mesma palavra ao mesmo tempo. "
                    "O impostor só sabe a categoria e precisa disfarçar."
                ),
                "min_players": 3,
                "max_players": 15,
                "is_active": True,
            },
            {
                "slug": "mentira-macabra",
                "name": "Mentira Macabra",
                "description": (
                    "Um fato bizarro e verdadeiro com uma lacuna. Invente uma mentira "
                    "que engane a mesa e ache a verdade no meio das mentiras."
                ),
                "min_players": 3,
                "max_players": 15,
                "is_active": True,
            },
            {
                "slug": "resposta-do-alem",
                "name": "Resposta do Além",
                "description": (
                    "Complete a frase com a resposta mais engraçada. "
                    "Depois, vote na melhor sem saber de quem é."
                ),
                "min_players": 3,
                "max_players": 15,
                "is_active": True,
            },
            {
                "slug": "quem-morre-primeiro",
                "name": "Quem Morre Primeiro?",
                "description": (
                    "Quem da galera morreria primeiro num filme de terror? "
                    "Vote em alguém e ganhe ponto se votar com a maioria."
                ),
                "min_players": 3,
                "max_players": 15,
                "is_active": True,
            },
            {
                "slug": "abobora-bomba",
                "name": "Rojão-Bomba",
                "description": (
                    "Batata quente da virada: fale uma palavra do tema e passe o rojão. "
                    "Seu pavio só queima com ele na mão: acabou, POF!"
                ),
                "min_players": 2,
                "max_players": 15,
                "is_active": True,
            },
            {
                "slug": "portas-do-alem",
                "name": "Portas do Além",
                "description": (
                    "Escolha uma porta em segredo. Quem cair na porta do monstro "
                    "vira fantasma e decide onde ele ataca na próxima."
                ),
                "min_players": 2,
                "max_players": 15,
                "is_active": True,
            },
            {
                "slug": "quiz-do-terror",
                "name": "Quiz do Terror",
                "description": (
                    "Perguntas de terror na TV, resposta no celular. "
                    "Acertar rápido vale mais."
                ),
                "min_players": 1,
                "max_players": 15,
                "is_active": True,
            },
            {
                "slug": "pergunta-trocada",
                "name": "Pergunta Trocada",
                "description": (
                    "Um de vocês recebeu a pergunta errada e nem sabe. Ache a resposta "
                    "que não combina — ou disfarce como se fosse a sua."
                ),
                "min_players": 3,
                "max_players": 15,
                "is_active": True,
            },
            {
                "slug": "duas-verdades",
                "name": "Duas Verdades, Uma Mentira",
                "description": (
                    "Escreva três frases sobre você — duas verdades e uma mentira. "
                    "Na sua vez, a mesa conversa e tenta achar a lorota."
                ),
                "min_players": 3,
                "max_players": 15,
                "is_active": True,
            },
            {
                "slug": "cozinha-da-ceia",
                "name": "Ceia da Virada",
                "description": (
                    "Dois times, duas cozinhas na TV: cada um cuida de uma estação pelo celular. "
                    "Corte, cozinhe, tire antes de queimar e entregue a ceia antes do outro time."
                ),
                "min_players": 2,
                "max_players": 15,
                "is_active": True,
            },
            {
                "slug": "fabrica-de-presentes",
                "name": "Fábrica de Fogos",
                "description": (
                    "Time contra time na esteira dos fogos: cada um tem só algumas peças no "
                    "celular. Gritem quem tem o pavio dourado e montem o show antes do outro time."
                ),
                "min_players": 2,
                "max_players": 15,
                "is_active": True,
            },
            {
                "slug": "corrida-de-vassouras",
                "name": "Corrida de Vassouras",
                "description": (
                    "Cinco bruxas apostam corrida na TV. Aposte em quem lidera, "
                    "amaldiçoe uma rival e junte mais doces."
                ),
                "min_players": 2,
                "max_players": 15,
                "is_active": True,
            },
            # --- Virada 2027 ------------------------------------------------
            {
                "slug": "fabrica-de-memes",
                "name": "Fábrica de Memes",
                "description": (
                    "Todo mundo ganha uma imagem e inventa a legenda. A mesa vota no melhor meme."
                ),
                "min_players": 3,
                "max_players": 15,
                "is_active": True,
            },
            {
                "slug": "intruso-no-grupo",
                "name": "Intruso no Grupo",
                "description": (
                    "Um grupo de zap onde todos sabem o assunto, menos o intruso. Descubram quem está fingindo e removam do grupo."
                ),
                "min_players": 3,
                "max_players": 15,
                "is_active": True,
            },
            {
                "slug": "finge-que-sabe",
                "name": "Finge que Sabe",
                "description": (
                    "Três, dois, um, já! Todo mundo faz o gesto da pergunta, menos um que não sabe qual é e tem que fingir."
                ),
                "min_players": 3,
                "max_players": 15,
                "is_active": True,
            },
            {
                "slug": "estoura-no-zero",
                "name": "Estoura no Zero",
                "description": (
                    "A contagem some no meio e só o seu instinto sabe a hora. Estoure a champanhe exatamente no zero."
                ),
                "min_players": 2,
                "max_players": 15,
                "is_active": True,
            },
            {
                "slug": "quem-e-mais-provavel",
                "name": "Quem É Mais Provável?",
                "description": (
                    "Quem da mesa é mais provável de esquecer a própria senha na virada? Todo mundo aponta, a TV entrega."
                ),
                "min_players": 3,
                "max_players": 15,
                "is_active": True,
            },
            {
                "slug": "foi-sem-querer",
                "name": "Foi Sem Querer",
                "description": (
                    "A TV lê a carta preta e vocês completam com a pior carta branca da mão. Vence quem fizer a mesa passar vergonha rindo."
                ),
                "min_players": 3,
                "max_players": 15,
                "is_active": True,
            },
            {
                "slug": "duvido-top-10",
                "name": "Duvido! Top 10",
                "description": (
                    "Cada um fala um item do top 10. Desconfiou? Duvida! Quem errar perde uma vida, e são só cinco."
                ),
                "min_players": 2,
                "max_players": 15,
                "is_active": True,
            },
            {
                "slug": "nem-a-pau",
                "name": "Nem a Pau!",
                "description": (
                    "Cada um chuta um número maior que o anterior. "
                    "Exagerou? Grita NEM A PAU e desce o taco!"
                ),
                "min_players": 2,
                "max_players": 15,
                "is_active": True,
            },
            # --- Catálogo de sempre -----------------------------------------
            {
                "slug": "read-my-mind",
                "name": "Mente da Virada",
                "description": (
                    "Ordene cartas em silêncio. Co-op: sobrevivam até a rodada 10; "
                    "Versus: elimine quem cortar a sequência."
                ),
                "min_players": 2,
                "max_players": 10,
                "is_active": True,
            },
            {
                "slug": "confinamento-solitario",
                "name": "Confinamento Solitario: Valete de Copas",
                "description": (
                    "Descubra seu próprio naipe olhando o dos outros. "
                    "Se errar, você é eliminado. O jogo termina quando o valete sai."
                ),
                "min_players": 3,
                "max_players": 12,
                "is_active": True,
            },
            {
                "slug": "concurso-de-beleza",
                "name": "Concurso de Beleza: Rei de Ouros",
                "description": (
                    "Escolha um número de 0 a 100. A média * 0.8 define o alvo. "
                    "Quem chegar mais perto vence; os demais perdem pontos."
                ),
                "min_players": 3,
                "max_players": 12,
                "is_active": True,
            },
            {
                "slug": "future-sugoroku",
                "name": "Future Sugoroku",
                "description": (
                    "Role os dados, escolha portas e encontre a saída em até 15 turnos."
                ),
                "min_players": 2,
                "max_players": 16,
                "is_active": True,
            },
            {
                "slug": "leilao-de-cem-votos",
                "name": "Leilão de Cem Votos",
                "description": (
                    "Aposte pontos para ganhar o pote da rodada. O excedente aumenta o pote seguinte."
                ),
                "min_players": 2,
                "max_players": 12,
                "is_active": True,
            },
            {
                "slug": "a-cacada",
                "name": "A Caçada",
                "description": (
                    "Cada um recebe uma pista sobre onde a criatura se esconde. "
                    "Só um hexágono do mapa satisfaz todas — encontre-o antes dos outros."
                ),
                "min_players": 3,
                "max_players": 6,
                "is_active": True,
            },
            {
                "slug": "sintonia",
                "name": "Sintonia",
                "description": (
                    "Um espectro, um alvo escondido e uma pista só. "
                    "A mesa discute e cada um aponta onde acha que está."
                ),
                "min_players": 3,
                "max_players": 12,
                "is_active": True,
            },
            {
                "slug": "caveira",
                "name": "Caveira",
                "description": (
                    "Três rosas e uma caveira. Empilhe, blefe e aposte quantas "
                    "cartas consegue virar sem achar a caveira."
                ),
                "min_players": 3,
                "max_players": 6,
                "is_active": True,
            },
            {
                "slug": "resistencia",
                "name": "A Resistência",
                "description": (
                    "Espiões infiltrados sabotam missões em segredo. "
                    "Cinco missões, votação aberta e nenhuma certeza."
                ),
                "min_players": 5,
                "max_players": 10,
                "is_active": True,
            },
            {
                "slug": "palavra-chave",
                "name": "Palavra-Chave",
                "description": (
                    "Dois times, 25 palavras e um espião-mestre que só pode dizer "
                    "uma palavra e um número. Cuidado com o assassino."
                ),
                "min_players": 4,
                "max_players": 15,
                "is_active": True,
            },
            {
                "slug": "o-infiltrado",
                "name": "O Infiltrado",
                "description": (
                    "Todos sabem onde estão, menos um. Perguntem entre si sem "
                    "entregar o local — e descubram quem está blefando."
                ),
                "min_players": 3,
                "max_players": 12,
                "is_active": True,
            },
            {
                "slug": "perfil",
                "name": "Perfil",
                "description": (
                    "Dicas reveladas uma a uma sobre uma pessoa, lugar, coisa, "
                    "ano ou ficção. Quem acerta primeiro leva mais pontos."
                ),
                "min_players": 2,
                "max_players": 12,
                "is_active": True,
            },
            {
                "slug": "camaleao",
                "name": "Camaleão",
                "description": (
                    "Todos sabem a palavra secreta, menos o camaleão. "
                    "Cada um diz uma palavra; descubram quem está blefando."
                ),
                "min_players": 3,
                "max_players": 10,
                "is_active": True,
            },
            {
                "slug": "lobisomem",
                "name": "Lobisomem de Uma Noite",
                "description": (
                    "Uma noite de trocas secretas e uma manhã para descobrir quem é lobisomem. "
                    "O app narra; ninguém precisa dormir."
                ),
                "min_players": 3,
                "max_players": 10,
                "is_active": True,
            },
            {
                "slug": "corrida-de-camelos",
                "name": "Corrida de Camelos",
                "description": (
                    "Cinco camelos, uma pista na TV e ninguém no controle. "
                    "Aposte em quem lidera, em quem vence e arme a pista."
                ),
                "min_players": 2,
                "max_players": 8,
                "is_active": True,
            },
            {
                "slug": "nao-para",
                "name": "Não Para",
                "description": (
                    "Role quatro dados e suba nas colunas da TV. Pare a tempo "
                    "ou perca tudo que avançou na vez. Feche três colunas e vença."
                ),
                "min_players": 2,
                "max_players": 6,
                "is_active": True,
            },
            {
                "slug": "palpite-certo",
                "name": "Palpite Certo",
                "description": (
                    "Ninguém sabe a resposta, todo mundo chuta um número. "
                    "Depois, aposte nos palpites da mesa: o mais longe do meio paga mais."
                ),
                "min_players": 2,
                "max_players": 12,
                "is_active": True,
            },
            {
                "slug": "artista-falso",
                "name": "Artista Falso",
                "description": (
                    "Todos desenham um traço por vez na TV. Um deles não sabe a palavra "
                    "e precisa fingir que sabe."
                ),
                "min_players": 3,
                "max_players": 12,
                "is_active": True,
            },
            {
                "slug": "bomba-relogio",
                "name": "Bomba-Relógio",
                "description": (
                    "Uma categoria na TV, uma bomba passando de mão em mão. "
                    "Fale uma palavra, passe adiante — ela explode sem aviso."
                ),
                "min_players": 2,
                "max_players": 16,
                "is_active": True,
            },
            {
                "slug": "muralhas",
                "name": "Muralhas",
                "description": (
                    "Chegue ao outro lado do tabuleiro antes dos outros. "
                    "A cada vez, ande uma casa ou levante uma muralha no caminho de alguém."
                ),
                "min_players": 2,
                "max_players": 4,
                "is_active": True,
            },
            {
                "slug": "desenha-e-adivinha",
                "name": "Desenha e Adivinha",
                "description": (
                    "Um desenha no celular, aparece ao vivo na TV, os outros chutam. "
                    "Quem acerta mais rápido ganha mais."
                ),
                "min_players": 2,
                "max_players": 12,
                "is_active": True,
            },
            {
                "slug": "so-uma",
                "name": "Só Uma",
                "description": (
                    "Cooperativo: cada um dá UMA palavra de dica, dicas repetidas se cancelam, "
                    "e quem adivinha vê só o que sobrou na TV."
                ),
                "min_players": 3,
                "max_players": 10,
                "is_active": True,
            },
            {
                "slug": "manada",
                "name": "Manada",
                "description": (
                    "Responda igual à maioria para pontuar. Quem fica sozinho leva a vaca rosa, "
                    "e com ela ninguém vence."
                ),
                "min_players": 2,
                "max_players": 12,
                "is_active": True,
            },
            {
                "slug": "quiz-da-mesa",
                "name": "Quiz da Mesa",
                "description": (
                    "Perguntas de múltipla escolha na TV, resposta no celular. "
                    "Acertar rápido vale mais."
                ),
                "min_players": 1,
                "max_players": 16,
                "is_active": True,
            },
            {
                "slug": "blef-jack",
                "name": "Blef Jack",
                "description": (
                    "Receba 2 cartas, blefe o valor e tente adivinhar o vencedor da rodada."
                ),
                "min_players": 2,
                "max_players": 12,
                "is_active": True,
            },
        ]

        for data in games:
            obj, created = Game.objects.update_or_create(slug=data["slug"], defaults=data)
            action = "Created" if created else "Updated"
            self.stdout.write(f"{action} {obj.name}")
