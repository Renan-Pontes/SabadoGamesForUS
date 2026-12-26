import { listasDe } from './ajuda'

const lista = listasDe('ciencia')

export const CIENCIA = [
  lista('tabela-periodica-1-a-10', 1, '10 primeiros elementos da tabela periódica', { fonte: 'IUPAC' }, `
    Hidrogênio | H = 1 · H
    Hélio | He = 2 · He
    Lítio | Li = 3 · Li
    Berílio | Be = 4 · Be
    Boro | B = 5 · B
    Carbono | C = 6 · C
    Nitrogênio | N | Azoto = 7 · N
    Oxigênio | O = 8 · O
    Flúor | F = 9 · F
    Neônio | Neon | Ne = 10 · Ne
  `),
  lista('tabela-periodica-11-a-20', 2, 'Elementos 11 ao 20 da tabela periódica', { fonte: 'IUPAC' }, `
    Sódio | Na = 11 · Na
    Magnésio | Mg = 12 · Mg
    Alumínio | Al = 13 · Al
    Silício | Si = 14 · Si
    Fósforo | P = 15 · P
    Enxofre | S = 16 · S
    Cloro | Cl = 17 · Cl
    Argônio | Argon | Ar = 18 · Ar
    Potássio | K = 19 · K
    Cálcio | Ca = 20 · Ca
  `),
  lista('tabela-periodica-21-a-30', 3, 'Elementos 21 ao 30 da tabela periódica', { fonte: 'IUPAC' }, `
    Escândio | Sc = 21 · Sc
    Titânio | Ti = 22 · Ti
    Vanádio | V = 23 · V
    Cromo | Crômio | Cr = 24 · Cr
    Manganês | Mn = 25 · Mn
    Ferro | Fe = 26 · Fe
    Cobalto | Co = 27 · Co
    Níquel | Ni = 28 · Ni
    Cobre | Cu = 29 · Cu
    Zinco | Zn = 30 · Zn
  `),
  lista('elementos-gases', 1, '10 primeiros elementos que são gases, por número atômico', { fonte: 'IUPAC (temperatura ambiente)' }, `
    Hidrogênio = nº 1
    Hélio = nº 2
    Nitrogênio | Azoto = nº 7
    Oxigênio = nº 8
    Flúor = nº 9
    Neônio | Neon = nº 10
    Cloro = nº 17
    Argônio | Argon = nº 18
    Criptônio | Kripton = nº 36
    Xenônio | Xenon = nº 54
  `),
  lista('sistema-solar-a-partir-do-sol', 1, 'Planetas e planetas anões: os 10 mais perto do Sol', { fonte: 'NASA / União Astronômica Internacional' }, `
    Mercúrio = 1º a partir do Sol
    Vênus = 2º
    Terra | Planeta Terra = 3º
    Marte = 4º
    Ceres = planeta anão, no cinturão de asteroides
    Júpiter = 5º planeta
    Saturno = 6º planeta
    Urano = 7º planeta
    Netuno = 8º planeta
    Plutão = planeta anão
  `),
  lista('maiores-corpos-sistema-solar', 1, '10 maiores corpos do Sistema Solar, por diâmetro', { fonte: 'NASA' }, `
    Sol = 1,39 milhão de km
    Júpiter = 142.984 km no equador
    Saturno = 120.536 km no equador
    Urano = 51.118 km no equador
    Netuno = 49.528 km no equador
    Terra | Planeta Terra = 12.756 km no equador
    Vênus = 12.104 km
    Marte = 6.792 km no equador
    Ganimedes | Lua de Júpiter Ganimedes = lua de Júpiter, 5.268 km
    Titã | Titan = lua de Saturno, 5.150 km
  `),
  lista('maiores-luas', 3, '10 maiores luas do Sistema Solar, por diâmetro', { fonte: 'NASA' }, `
    Ganimedes = Júpiter, 5.268 km
    Titã | Titan = Saturno, 5.150 km
    Calisto | Callisto = Júpiter, 4.821 km
    Io = Júpiter, 3.643 km
    Lua | Lua da Terra | A nossa Lua = Terra, 3.475 km
    Europa = Júpiter, 3.122 km
    Tritão | Triton = Netuno, 2.707 km
    Titânia = Urano, 1.578 km
    Reia | Rhea = Saturno, 1.527 km
    Oberon = Urano, 1.523 km
  `),
  lista('numeros-primos', 1, '10 primeiros números primos', { fonte: 'Matemática' }, `
    2 | Dois = o único par
    3 | Três
    5 | Cinco
    7 | Sete
    11 | Onze
    13 | Treze
    17 | Dezessete
    19 | Dezenove
    23 | Vinte e três
    29 | Vinte e nove
  `),
  lista('quadrados-perfeitos', 1, 'Resultados de 1² até 10²', { fonte: 'Matemática' }, `
    1 | Um = 1 × 1
    4 | Quatro = 2 × 2
    9 | Nove = 3 × 3
    16 | Dezesseis = 4 × 4
    25 | Vinte e cinco = 5 × 5
    36 | Trinta e seis = 6 × 6
    49 | Quarenta e nove = 7 × 7
    64 | Sessenta e quatro = 8 × 8
    81 | Oitenta e um = 9 × 9
    100 | Cem = 10 × 10
  `),
  lista('potencias-de-dois', 1, 'Potências de 2, do 2 até o 1024', { fonte: 'Matemática' }, `
    2 | Dois = 2¹
    4 | Quatro = 2²
    8 | Oito = 2³
    16 | Dezesseis = 2⁴
    32 | Trinta e dois = 2⁵
    64 | Sessenta e quatro = 2⁶
    128 | Cento e vinte e oito = 2⁷
    256 | Duzentos e cinquenta e seis = 2⁸
    512 | Quinhentos e doze = 2⁹
    1024 | Mil e vinte e quatro = 2¹⁰
  `),
  lista('fibonacci', 3, 'Sequência de Fibonacci: 10 primeiros números diferentes, do 1 em diante', { fonte: 'Matemática' }, `
    1 | Um
    2 | Dois = 1 + 1
    3 | Três = 1 + 2
    5 | Cinco = 2 + 3
    8 | Oito = 3 + 5
    13 | Treze = 5 + 8
    21 | Vinte e um = 8 + 13
    34 | Trinta e quatro = 13 + 21
    55 | Cinquenta e cinco = 21 + 34
    89 | Oitenta e nove = 34 + 55
  `),
  lista('tabuada-do-7', 1, 'Tabuada do 7, do 7 × 1 ao 7 × 10', { fonte: 'Matemática' }, `
    7 | Sete = 7 × 1
    14 | Quatorze | Catorze = 7 × 2
    21 | Vinte e um = 7 × 3
    28 | Vinte e oito = 7 × 4
    35 | Trinta e cinco = 7 × 5
    42 | Quarenta e dois = 7 × 6
    49 | Quarenta e nove = 7 × 7
    56 | Cinquenta e seis = 7 × 8
    63 | Sessenta e três = 7 × 9
    70 | Setenta = 7 × 10
  `),
  lista('poligonos-por-lados', 1, 'Polígonos pelo número de lados, de 3 a 12', { fonte: 'Geometria' }, `
    Triângulo = 3 lados
    Quadrilátero | Quadrado | Retângulo | Losango | Trapézio | Tetrágono = 4 lados
    Pentágono = 5 lados
    Hexágono = 6 lados
    Heptágono | Septágono = 7 lados
    Octógono = 8 lados
    Eneágono | Nonágono = 9 lados
    Decágono = 10 lados
    Undecágono | Hendecágono = 11 lados
    Dodecágono = 12 lados
  `),
  lista('nomes-dos-numeros-grandes', 2, 'Números grandes: de mil em mil, do mil ao nonilhão', { fonte: 'Escala curta, usada no Brasil' }, `
    Mil | Milhar = 3 zeros
    Milhão = 6 zeros
    Bilhão = 9 zeros
    Trilhão = 12 zeros
    Quatrilhão | Quadrilhão = 15 zeros
    Quintilhão = 18 zeros
    Sextilhão = 21 zeros
    Septilhão | Setilhão = 24 zeros
    Octilhão = 27 zeros
    Nonilhão = 30 zeros
  `),
  lista('prefixos-quilo-a-quetta', 2, 'Prefixos de medida, do quilo para cima, de mil em mil', { fonte: 'Sistema Internacional (BIPM)' }, `
    Quilo | Kilo | k = mil
    Mega | M = 1 milhão
    Giga | G = 1 bilhão
    Tera | T = 1 trilhão
    Peta | P = 15 zeros
    Exa | E = 18 zeros
    Zetta | Zeta | Z = 21 zeros
    Yotta | Iota | Y = 24 zeros
    Ronna | Rona | R = 27 zeros
    Quetta | Queta | Q = 30 zeros
  `),
  lista('escala-de-mohs', 3, 'Escala de dureza de Mohs, do mais mole ao mais duro', { fonte: 'Escala de Mohs' }, `
    Talco = dureza 1
    Gipsita | Gesso | Gipso = dureza 2
    Calcita = dureza 3
    Fluorita = dureza 4
    Apatita = dureza 5
    Ortoclásio | Feldspato | Ortósio = dureza 6
    Quartzo = dureza 7
    Topázio = dureza 8
    Coríndon | Corindo | Rubi | Safira = dureza 9
    Diamante = dureza 10
  `),
  lista('alfabeto-grego-primeiras', 2, '10 primeiras letras do alfabeto grego', { fonte: 'Alfabeto grego' }, `
    Alfa | Alpha = α
    Beta = β
    Gama | Gamma = γ
    Delta = δ
    Épsilon = ε
    Zeta | Dzeta = ζ
    Eta = η
    Teta | Theta = θ
    Iota = ι
    Capa | Kappa = κ
  `),
  lista('alfabeto-grego-ultimas', 3, '10 últimas letras do alfabeto grego', { fonte: 'Alfabeto grego' }, `
    Ômicron = ο
    Pi = π
    Rô | Rho = ρ
    Sigma = σ
    Tau = τ
    Ípsilon | Úpsilon = υ
    Fi | Phi = φ
    Qui | Chi | Khi = χ
    Psi = ψ
    Ômega = ω
  `),
  lista('periodos-geologicos', 3, '10 primeiros períodos geológicos a partir do Cambriano', { fonte: 'Comissão Internacional de Estratigrafia' }, `
    Cambriano = começou há 539 milhões de anos
    Ordoviciano = 487 milhões
    Siluriano = 443 milhões
    Devoniano = 420 milhões
    Carbonífero = 359 milhões
    Permiano = 299 milhões
    Triássico = 252 milhões
    Jurássico = 201 milhões
    Cretáceo = 143 milhões
    Paleógeno = 66 milhões
  `),
  lista('elementos-crosta-terrestre', 3, 'Elementos químicos mais comuns na crosta da Terra', { fonte: 'CRC Handbook, via Wikipédia' }, `
    Oxigênio = 46,1%
    Silício = 28,2%
    Alumínio = 8,2%
    Ferro = 5,6%
    Cálcio = 4,2%
    Sódio = 2,4%
    Magnésio = 2,3%
    Potássio = 2,1%
    Titânio = 0,6%
    Hidrogênio = 0,1%
  `),
]
