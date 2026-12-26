# Virada 2027 — contrato da temporada

Tema de Ano Novo no app inteiro, piadas de meme brasileiro, TV viva (fogos!),
4 jogos novos e a Cidade Dorme refeita. Leia também
`frontend/src/halloween/README.md` (como escrever um jogo) — vale tudo de lá.

## O que o dono pediu (nas palavras dele)

1. "mude a temática pro ano novo, com contagem e etc"
2. "mudar os jogos pra essa temática com um monte de piadinhas, tipo no detetive
   'Cruzeiro do Neymar' e por aí vai, memes famosos"
3. "outros jogos, como o Make It Meme, ou com impostores mas não necessariamente de lugar"
4. "o cidade dorme reclamaram, melhore pra deixar mais jogável"
5. "reclamaram de algumas vozes de IA"
6. "animações e coisas pra deixar a TV viva! não tem sentido o jumpscare, mas tipo, fogos"

São ~15 amigos brasileiros no sofá, celular na mão, TV na frente. Jogo simples
ganha: regra em 3–5 passos curtos, uma ação clara por tela.

## Visual

- Noite de praia na virada: céu azul-noite/violeta, mar, areia, fogos, ouro de
  champanhe. Paleta: `VIRADA_COLORS` em `halloween/ui` (gold, champagne, pink,
  coral, violet, cyan, green, white, sea, night).
- **Nada de Natal nas telas da temporada**: nem neve, gorro, rena, bengala,
  panetone de decoração, "Feliz Natal". Cada jogo troca arte e texto.
- Sem susto, sem tela cheia barulhenta — exceto fogos de comemoração.
- TV viva: algo sempre se mexe (personagem que respira, bolhas, luzes), entrada
  animada das coisas, comemoração em cada acerto. Só `transform`/`opacity` em
  loop, e respeite `prefers-reduced-motion`. Texto de jogo legível a 3 m.
- Fogos: `launchFireworks({...})` de `src/virada/fireworks.ts` (a TV desenha).
  Use em acerto (`small`), vitória de rodada (`big`) e fim (`finale`).

## Humor

- Brasileiro, de internet, carinhoso. Referência a meme FAMOSO que todo mundo do
  sofá conhece vale mais que piada de nicho. Varie: réveillon (roupa branca,
  sete ondinhas, uva, lentilha, Simone, fila do banheiro químico, Uber a 300
  reais, "ano que vem eu começo a academia"), família (tio do pavê, tia do zap),
  internet, futebol, novela, trabalho CLT × férias, caramelo, capivara.
- Gente famosa pode aparecer em piada leve de situação pública ("Cruzeiro do
  Neymar", "show da virada na Globo"). NUNCA: acusação, crime, doença, vida
  sexual, corpo/aparência, tragédia, menor de idade, frase inventada como se a
  pessoa tivesse dito. Sem política nem religião como alvo. Nada de preconceito.
- Sem marca/personagem protegido como arte (pode citar o nome, não desenhar).
  Nenhuma foto de pessoa famosa.

## Voz da TV (mudou!)

As falas da temporada são **gravadas antes** com voz natural. Por isso:

- Todo texto que a TV fala é FIXO: **sem nome de jogador, sem número sorteado,
  sem montar frase**. Nome fica na tela, grande.
- Cada jogo da temporada tem `voice.ts` com `export const VOICE_LINES: readonly
  string[]` listando TODA fala possível, e a TV só chama `speakFestive(linha)`
  com uma delas. Teste do jogo: rode simulações e confira que toda fala que a TV
  pediria está em `VOICE_LINES`, e que `spokenLineProblems(linha)` é vazio.
- Poucas e curtas (até ~14 palavras), português falado de gente, no máximo uma
  por fase, com variação (3–5 alternativas nos momentos que se repetem).
  Até ~40 linhas por jogo (pergunta que a TV precisa ler não conta no limite).
  Números por extenso. Fala com graça, sem forçar gíria.
- Quem grava é o integrador. Não toque em `voiceManifest.json`.

## Som

Novos: música `virada` (durante), `contagem` (tensão subindo), `festa` (vitória);
sfx `rocket`, `firework`, `cork`, `cheer`, `horn`. Já funcionam (provisórios).
Troque `natal/jingle/wish/sleigh/hohoho` por eles nos jogos.

## Visitas na TV

Os jogos só podem pedir `triggerScare('cameo')` (sorteada) ou
`triggerScare('peek', { name })`. As outras de Natal somem do sorteio.

## Slugs não mudam, nomes sim

espiao-assombrado = "Espião da Virada" · cidade-dorme = "Cidade Dorme" ·
retrato-assombrado = "Retrato da Virada" · abobora-bomba = "Rojão-Bomba" ·
cozinha-da-ceia = "Ceia da Virada" · fabrica-de-presentes = "Fábrica de Fogos" ·
read-my-mind = "Mente da Virada" · pergunta-trocada, duas-verdades e a-cacada
mantêm o nome. Novos: fabrica-de-memes, intruso-no-grupo, finge-que-sabe,
estoura-no-zero, quem-e-mais-provavel ("Quem É Mais Provável?"),
foi-sem-querer ("Foi Sem Querer", 18+),
duvido-top-10 ("Duvido! Top 10"), nem-a-pau ("Nem a Pau!"). `meta.name` tem que bater com `seed_games.py` (já atualizado);
min/max também.

## Trabalho em paralelo — regras da casa

- Várias IAs no MESMO diretório e na mesma branch. **Mexa só nos arquivos da sua
  lista.** Precisa de algo fora dela? Diga no relatório final, não edite.
- **Não rode git** que mude algo (add, commit, stash, checkout, reset, restore).
  Só leitura. Quem comita é o integrador.
- Não instale pacote. Disco C: tem ~6 GB: não gere arquivo grande.
- PC ocupado: rode só os testes da sua pasta (`npx vitest run <pasta>`),
  `npx eslint <seus arquivos>` e, no fim, `npx tsc -b` (ignore erro de pasta
  alheia; conserte os seus). Nada de suíte inteira, nada de deixar servidor aberto.
- Não abra janela nem use teclado/mouse da máquina: o dono está usando o PC.
- Arquivos com acento: UTF-8. No Bash daqui, heredoc grande às vezes quebra: use
  a ferramenta Write para criar arquivos.
- Comentários em pt-BR, no estilo do código em volta.
- Relatório final curto: o que mudou, o que foi testado (com números), o que NÃO
  foi testado e o que precisa de alguém de fora da sua lista.
