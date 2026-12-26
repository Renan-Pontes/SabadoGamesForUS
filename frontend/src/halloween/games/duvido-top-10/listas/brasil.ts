import { listasDe } from './ajuda'

const lista = listasDe('brasil')

export const BRASIL = [
  lista('estados-mais-populosos', 1, 'Estados mais populosos do Brasil', { fonte: 'IBGE, Censo 2022', ano: 2022 }, `
    São Paulo | SP = 44,4 milhões
    Minas Gerais | Minas | MG = 20,5 milhões
    Rio de Janeiro | Rio | RJ = 16,1 milhões
    Bahia | BA = 14,1 milhões
    Paraná | PR = 11,4 milhões
    Rio Grande do Sul | RS = 10,9 milhões
    Pernambuco | PE = 9,1 milhões
    Ceará | CE = 8,8 milhões
    Pará | PA = 8,1 milhões
    Santa Catarina | SC = 7,6 milhões
  `),
  lista('cidades-brasileiras-mais-populosas', 1, 'Cidades mais populosas do Brasil', { fonte: 'IBGE, Censo 2022', ano: 2022 }, `
    São Paulo = 11,5 milhões
    Rio de Janeiro | Rio = 6,2 milhões
    Brasília = 2,8 milhões
    Fortaleza = 2,43 milhões
    Salvador = 2,42 milhões
    Belo Horizonte | BH = 2,3 milhões
    Manaus = 2,1 milhões
    Curitiba = 1,8 milhão
    Recife = 1,5 milhão
    Goiânia = 1,4 milhão
  `),
  lista('estados-maior-area', 1, 'Maiores estados do Brasil em área', { fonte: 'IBGE' }, `
    Amazonas | AM = 1,56 milhão de km²
    Pará | PA = 1,25 milhão de km²
    Mato Grosso | MT = 903 mil km²
    Minas Gerais | Minas | MG = 587 mil km²
    Bahia | BA = 565 mil km²
    Mato Grosso do Sul | MS = 357 mil km²
    Goiás | GO = 340 mil km²
    Maranhão | MA = 330 mil km²
    Rio Grande do Sul | RS = 282 mil km²
    Tocantins | TO = 277 mil km²
  `),
  lista('estados-menor-area', 1, 'Menores estados do Brasil em área (sem o Distrito Federal)', { fonte: 'IBGE' }, `
    Sergipe | SE = 21,9 mil km²
    Alagoas | AL = 27,8 mil km²
    Rio de Janeiro | Rio | RJ = 43,8 mil km²
    Espírito Santo | ES = 46,1 mil km²
    Rio Grande do Norte | RN = 52,8 mil km²
    Paraíba | PB = 56,5 mil km²
    Santa Catarina | SC = 95,7 mil km²
    Pernambuco | PE = 98,1 mil km²
    Amapá | AP = 142 mil km²
    Ceará | CE = 149 mil km²
  `),
  lista('vizinhos-do-brasil', 1, 'Os 10 vizinhos do Brasil, da maior para a menor fronteira', { fonte: 'IBGE' }, `
    Bolívia = 3.423 km
    Peru = 2.995 km
    Venezuela = 2.199 km
    Colômbia = 1.644 km
    Guiana = 1.606 km
    Paraguai = 1.366 km
    Argentina = 1.261 km
    Uruguai = 1.069 km
    Guiana Francesa | França = 730 km
    Suriname = 593 km
  `),
  lista('capitais-primeiras', 1, '10 primeiras capitais do Brasil em ordem alfabética', { fonte: 'IBGE (Brasília conta)' }, `
    Aracaju = Sergipe
    Belém = Pará
    Belo Horizonte | BH = Minas Gerais
    Boa Vista = Roraima
    Brasília = Distrito Federal
    Campo Grande = Mato Grosso do Sul
    Cuiabá = Mato Grosso
    Curitiba = Paraná
    Florianópolis | Floripa = Santa Catarina
    Fortaleza = Ceará
  `),
  lista('capitais-ultimas', 1, '10 capitais do fim da ordem alfabética, de Porto Alegre a Vitória', { fonte: 'IBGE' }, `
    Porto Alegre = Rio Grande do Sul
    Porto Velho = Rondônia
    Recife = Pernambuco
    Rio Branco = Acre
    Rio de Janeiro | Rio = Rio de Janeiro
    Salvador = Bahia
    São Luís = Maranhão
    São Paulo | Sampa = São Paulo
    Teresina = Piauí
    Vitória = Espírito Santo
  `),
  lista('estados-ordem-alfabetica', 1, '10 primeiros estados do Brasil em ordem alfabética', { fonte: 'IBGE (sem o Distrito Federal)' }, `
    Acre | AC
    Alagoas | AL
    Amapá | AP
    Amazonas | AM
    Bahia | BA
    Ceará | CE
    Espírito Santo | ES
    Goiás | GO
    Maranhão | MA
    Mato Grosso | MT
  `),
  lista('estados-maior-pib', 1, 'Estados com maior PIB do Brasil, contando o Distrito Federal', { fonte: 'IBGE', ano: 2024 }, `
    São Paulo | SP = R$ 3,66 trilhões
    Rio de Janeiro | Rio | RJ = R$ 1,24 trilhão
    Minas Gerais | Minas | MG = R$ 1,07 trilhão
    Paraná | PR = R$ 727 bilhões
    Rio Grande do Sul | RS = R$ 702 bilhões
    Santa Catarina | SC = R$ 584 bilhões
    Bahia | BA = R$ 468 bilhões
    Distrito Federal | DF | Brasília = R$ 382 bilhões
    Goiás | GO = R$ 357 bilhões
    Pernambuco | PE = R$ 295 bilhões
  `),
  lista('estados-maior-idh', 2, 'Estados com maior IDH do Brasil, contando o Distrito Federal', { fonte: 'PNUD, Atlas do Desenvolvimento Humano', ano: 2024 }, `
    Distrito Federal | DF | Brasília = 0,866
    São Paulo | SP = 0,838
    Santa Catarina | SC = 0,833
    Paraná | PR = 0,822
    Rio de Janeiro | Rio | RJ = 0,819
    Rio Grande do Sul | RS = 0,818
    Goiás | GO = 0,815
    Mato Grosso | MT = 0,812
    Minas Gerais | Minas | MG = 0,809
    Espírito Santo | ES = 0,804
  `),
  lista('estados-menos-populosos', 1, 'Estados menos populosos do Brasil, contando o Distrito Federal', { fonte: 'IBGE, Censo 2022', ano: 2022 }, `
    Roraima | RR = 637 mil
    Amapá | AP = 734 mil
    Acre | AC = 830 mil
    Tocantins | TO = 1,51 milhão
    Rondônia | RO = 1,58 milhão
    Sergipe | SE = 2,2 milhões
    Mato Grosso do Sul | MS = 2,76 milhões
    Distrito Federal | DF | Brasília = 2,82 milhões
    Alagoas | AL = 3,1 milhões
    Piauí | PI = 3,27 milhões
  `),
  lista('estados-mais-densos', 3, 'Estados com mais gente por km², contando o Distrito Federal', { fonte: 'IBGE, Censo 2022', ano: 2022 }, `
    Distrito Federal | DF | Brasília = 489 por km²
    Rio de Janeiro | Rio | RJ = 367
    São Paulo | SP = 179
    Alagoas | AL = 112
    Sergipe | SE = 101
    Pernambuco | PE = 92
    Espírito Santo | ES = 83
    Santa Catarina | SC = 80
    Paraíba | PB = 70
    Rio Grande do Norte | RN = 63
  `),
  lista('capitais-menos-populosas', 2, 'Capitais menos populosas do Brasil', { fonte: 'IBGE, Censo 2022', ano: 2022 }, `
    Palmas = 303 mil
    Vitória = 323 mil
    Rio Branco = 365 mil
    Boa Vista = 413 mil
    Macapá = 443 mil
    Porto Velho = 460 mil
    Florianópolis | Floripa = 537 mil
    Aracaju = 603 mil
    Cuiabá = 651 mil
    Natal = 751 mil
  `),
  lista('maiores-cidades-que-nao-sao-capital', 1, 'Cidades mais populosas do Brasil que não são capitais', { fonte: 'IBGE, Censo 2022', ano: 2022 }, `
    Guarulhos = SP, 1,29 milhão
    Campinas = SP, 1,14 milhão
    São Gonçalo = RJ, 897 mil
    São Bernardo do Campo | São Bernardo = SP, 811 mil
    Duque de Caxias | Caxias = RJ, 808 mil
    Nova Iguaçu = RJ, 786 mil
    Santo André = SP, 749 mil
    Osasco = SP, 729 mil
    Sorocaba = SP, 724 mil
    Uberlândia = MG, 713 mil
  `),
  lista('cidades-paulistas', 1, 'Cidades mais populosas do estado de São Paulo', { fonte: 'IBGE, Censo 2022', ano: 2022 }, `
    São Paulo | Capital = 11,5 milhões
    Guarulhos = 1,29 milhão
    Campinas = 1,14 milhão
    São Bernardo do Campo | São Bernardo = 811 mil
    Santo André = 749 mil
    Osasco = 729 mil
    Sorocaba = 724 mil
    Ribeirão Preto = 698,6 mil
    São José dos Campos | São José = 697 mil
    São José do Rio Preto | Rio Preto = 480 mil
  `),
  lista('cidades-fluminenses', 1, 'Cidades mais populosas do estado do Rio de Janeiro', { fonte: 'IBGE, Censo 2022', ano: 2022 }, `
    Rio de Janeiro | Capital | Rio = 6,2 milhões
    São Gonçalo = 897 mil
    Duque de Caxias | Caxias = 808 mil
    Nova Iguaçu = 786 mil
    Campos dos Goytacazes | Campos = 483,5 mil
    Belford Roxo = 483,1 mil
    Niterói = 482 mil
    São João de Meriti = 441 mil
    Petrópolis = 279 mil
    Volta Redonda = 262 mil
  `),
  lista('cidades-mineiras', 2, 'Cidades mais populosas de Minas Gerais', { fonte: 'IBGE, Censo 2022', ano: 2022 }, `
    Belo Horizonte | BH = 2,3 milhões
    Uberlândia = 713 mil
    Contagem = 622 mil
    Juiz de Fora = 541 mil
    Montes Claros = 414 mil
    Betim = 412 mil
    Uberaba = 338 mil
    Ribeirão das Neves = 330 mil
    Governador Valadares | Valadares = 257 mil
    Divinópolis = 231 mil
  `),
  lista('cidades-baianas', 2, 'Cidades mais populosas da Bahia', { fonte: 'IBGE, Censo 2022', ano: 2022 }, `
    Salvador = 2,4 milhões
    Feira de Santana | Feira = 616 mil
    Vitória da Conquista | Conquista = 371 mil
    Camaçari = 300 mil
    Juazeiro = 238 mil
    Lauro de Freitas = 203 mil
    Itabuna = 187 mil
    Ilhéus = 179 mil
    Porto Seguro = 168 mil
    Barreiras = 160 mil
  `),
  lista('cidades-paranaenses', 2, 'Cidades mais populosas do Paraná', { fonte: 'IBGE, Censo 2022', ano: 2022 }, `
    Curitiba = 1,77 milhão
    Londrina = 556 mil
    Maringá = 410 mil
    Ponta Grossa = 358 mil
    Cascavel = 348 mil
    São José dos Pinhais = 330 mil
    Foz do Iguaçu | Foz = 285 mil
    Colombo = 232 mil
    Guarapuava = 182 mil
    Araucária = 152 mil
  `),
  lista('cidades-gauchas', 2, 'Cidades mais populosas do Rio Grande do Sul', { fonte: 'IBGE, Censo 2022', ano: 2022 }, `
    Porto Alegre = 1,33 milhão
    Caxias do Sul | Caxias = 464 mil
    Canoas = 348 mil
    Pelotas = 326 mil
    Santa Maria = 272 mil
    Gravataí = 265 mil
    Novo Hamburgo = 228 mil
    Viamão = 224 mil
    São Leopoldo = 217 mil
    Passo Fundo = 206 mil
  `),
  lista('cidades-catarinenses', 2, 'Cidades mais populosas de Santa Catarina', { fonte: 'IBGE, Censo 2022', ano: 2022 }, `
    Joinville = 616 mil
    Florianópolis | Floripa = 537 mil
    Blumenau = 361 mil
    São José = 270 mil
    Itajaí = 264 mil
    Chapecó = 255 mil
    Palhoça = 223 mil
    Criciúma = 214 mil
    Jaraguá do Sul = 183 mil
    Lages = 165 mil
  `),
  lista('maiores-municipios-area', 3, 'Maiores municípios do Brasil em área', { fonte: 'IBGE' }, `
    Altamira = PA, 159,5 mil km²
    Barcelos = AM, 122 mil km²
    São Gabriel da Cachoeira = AM, 109 mil km²
    Oriximiná = PA, 108 mil km²
    Tapauá = AM, 85 mil km²
    São Félix do Xingu = PA, 84 mil km²
    Atalaia do Norte = AM, 77 mil km²
    Almeirim = PA, 73 mil km²
    Jutaí = AM, 69 mil km²
    Lábrea = AM, 68 mil km²
  `),
  lista('estados-mais-gado', 1, 'Estados com mais cabeças de gado do Brasil', { fonte: 'IBGE, Pesquisa da Pecuária Municipal', ano: 2025 }, `
    Mato Grosso | MT = 31,6 milhões
    Pará | PA = 25,6 milhões
    Goiás | GO = 22,5 milhões
    Minas Gerais | Minas | MG = 22,1 milhões
    Mato Grosso do Sul | MS = 17,9 milhões
    Rondônia | RO = 17,1 milhões
    Bahia | BA = 13,8 milhões
    Tocantins | TO = 11,5 milhões
    Rio Grande do Sul | RS = 11,4 milhões
    Maranhão | MA = 10,32 milhões
  `),
  lista('sobrenomes-mais-comuns', 1, 'Sobrenomes mais comuns do Brasil', { fonte: 'IBGE, Censo 2022', ano: 2022 }, `
    Silva | Da Silva = 34 milhões de pessoas
    Santos | Dos Santos = 21,4 milhões
    Oliveira | De Oliveira = 11,7 milhões
    Souza | De Souza = 9,2 milhões
    Pereira = 6,9 milhões
    Ferreira = 6,2 milhões
    Lima = 6,1 milhões
    Alves = 5,8 milhões
    Rodrigues = 5,4 milhões
    Costa | Da Costa = 4,9 milhões
  `),
  lista('nomes-femininos-mais-comuns', 1, 'Nomes de mulher mais comuns do Brasil', { fonte: 'IBGE, Censo 2022', ano: 2022 }, `
    Maria = 12,2 milhões
    Ana = 3,9 milhões
    Francisca = 662 mil
    Júlia = 646 mil
    Antônia = 553 mil
    Juliana = 537 mil
    Adriana = 534 mil
    Fernanda = 520,7 mil
    Márcia = 520,0 mil
    Patrícia = 499 mil
  `),
  lista('nomes-masculinos-mais-comuns', 1, 'Nomes de homem mais comuns do Brasil', { fonte: 'IBGE, Censo 2022', ano: 2022 }, `
    José | Zé = 5,1 milhões
    João = 3,4 milhões
    Antônio = 2,2 milhões
    Francisco | Chico = 1,66 milhão
    Pedro = 1,61 milhão
    Carlos = 1,47 milhão
    Lucas = 1,332 milhão
    Luiz | Luís = 1,328 milhão
    Paulo = 1,326 milhão
    Gabriel = 1,2 milhão
  `),
  lista('escolas-de-samba-campeas', 1, 'Escolas de samba com mais títulos do carnaval do Rio (até 2026)', { fonte: 'Liesa, via Wikipédia', ano: 2026 }, `
    Portela = 22 títulos
    Mangueira = 20
    Beija-Flor = 15
    Salgueiro = 9
    Império Serrano = 9
    Imperatriz | Imperatriz Leopoldinense = 9
    Mocidade | Mocidade Independente = 6
    Unidos da Tijuca | Tijuca = 4
    Viradouro | Unidos do Viradouro = 4, campeã de 2026
    Vila Isabel | Unidos de Vila Isabel = 3
  `),
  lista('estados-ultimos-alfabetica', 1, '10 estados do fim da ordem alfabética, do Piauí ao Tocantins', { fonte: 'IBGE' }, `
    Piauí | PI
    Rio de Janeiro | RJ
    Rio Grande do Norte | RN
    Rio Grande do Sul | RS
    Rondônia | RO
    Roraima | RR
    Santa Catarina | SC
    São Paulo | SP
    Sergipe | SE
    Tocantins | TO
  `),
  lista('capitais-mais-antigas', 2, '10 capitais mais antigas do Brasil, pela data oficial de fundação', { fonte: 'Prefeituras' }, `
    Recife = 1537
    Salvador = 1549
    Vitória = 1551
    São Paulo = 1554
    Rio de Janeiro | Rio = 1565
    João Pessoa = 1585
    Natal = 1599
    São Luís = 1612
    Belém = 1616
    Manaus = 1669
  `),
  lista('regioes-metropolitanas', 1, 'Regiões metropolitanas mais populosas do Brasil', { fonte: 'IBGE, estimativa', ano: 2026 }, `
    São Paulo = 21,6 milhões
    Rio de Janeiro | Rio = 12,9 milhões
    Belo Horizonte | BH = 6,0 milhões
    Brasília | Distrito Federal | Distrito Federal e Entorno = 4,8 milhões
    Fortaleza = 4,172 milhões
    Porto Alegre = 4,168 milhões
    Recife = 4,0 milhões
    Curitiba = 3,7 milhões
    Salvador = 3,6 milhões
    Campinas = 3,3 milhões
  `),
  lista('aeroportos-mais-movimentados-brasil', 1, 'Aeroportos mais movimentados do Brasil em 2025', { fonte: 'Operadores dos aeroportos, via Wikipédia', ano: 2025 }, `
    Guarulhos | Cumbica = 46 milhões de passageiros
    Congonhas = 24 milhões
    Galeão | Tom Jobim = 17,5 milhões
    Brasília = 16,4 milhões
    Confins | Belo Horizonte = 12,9 milhões
    Viracopos | Campinas = 12,8 milhões
    Recife | Guararapes = 9,7 milhões
    Salvador = 7,8 milhões
    Porto Alegre | Salgado Filho = 7,3 milhões
    Santos Dumont = 6,05 milhões
  `),
  lista('estados-com-mais-municipios', 2, 'Estados com mais municípios', { fonte: 'IBGE' }, `
    Minas Gerais | MG | Minas = 853
    São Paulo | SP = 645
    Rio Grande do Sul | RS = 497
    Bahia | BA = 417
    Paraná | PR = 399
    Santa Catarina | SC = 295
    Goiás | GO = 246
    Piauí | PI = 224
    Paraíba | PB = 223
    Maranhão | MA = 217
  `),
  lista('cidades-pernambucanas', 2, 'Cidades mais populosas de Pernambuco', { fonte: 'IBGE, Censo', ano: 2022 }, `
    Recife = 1,49 milhão
    Jaboatão dos Guararapes | Jaboatão = 644 mil
    Petrolina = 387 mil
    Caruaru = 378 mil
    Olinda = 350 mil
    Paulista = 342 mil
    Cabo de Santo Agostinho | Cabo = 203 mil
    Camaragibe = 148 mil
    Garanhuns = 143 mil
    Vitória de Santo Antão | Vitória = 134 mil
  `),
  lista('cidades-cearenses', 2, 'Cidades mais populosas do Ceará', { fonte: 'IBGE, Censo', ano: 2022 }, `
    Fortaleza = 2,43 milhões
    Caucaia = 356 mil
    Juazeiro do Norte | Juazeiro = 286 mil
    Maracanaú = 235 mil
    Sobral = 203 mil
    Itapipoca = 131.123
    Crato = 131.050
    Maranguape = 105 mil
    Iguatu = 98 mil
    Quixadá = 84 mil
  `),
  lista('cidades-goianas', 2, 'Cidades mais populosas de Goiás', { fonte: 'IBGE, Censo', ano: 2022 }, `
    Goiânia = 1,44 milhão
    Aparecida de Goiânia | Aparecida = 528 mil
    Anápolis = 399 mil
    Rio Verde = 225.696
    Águas Lindas de Goiás | Águas Lindas = 225.693
    Luziânia = 209 mil
    Valparaíso de Goiás | Valparaíso = 199 mil
    Senador Canedo = 156 mil
    Trindade = 142 mil
    Formosa = 116 mil
  `),
  lista('cidades-paraenses', 2, 'Cidades mais populosas do Pará', { fonte: 'IBGE, Censo', ano: 2022 }, `
    Belém = 1,30 milhão
    Ananindeua = 479 mil
    Santarém = 332 mil
    Parauapebas = 268 mil
    Marabá = 267 mil
    Castanhal = 192 mil
    Abaetetuba = 158 mil
    Cametá = 134 mil
    Barcarena = 126.650
    Altamira = 126.279
  `),
  lista('cidades-capixabas', 2, 'Cidades mais populosas do Espírito Santo', { fonte: 'IBGE, Censo', ano: 2022 }, `
    Serra = 521 mil
    Vila Velha = 468 mil
    Cariacica = 353 mil
    Vitória = 323 mil
    Cachoeiro de Itapemirim | Cachoeiro = 186 mil
    Linhares = 167 mil
    Guarapari = 125 mil
    São Mateus = 124 mil
    Colatina = 120 mil
    Aracruz = 95 mil
  `),
  lista('cidades-mais-apertadas', 3, 'Cidades com mais gente por km² do Brasil', { fonte: 'IBGE, Censo', ano: 2022 }, `
    Taboão da Serra | Taboão = 13.417 por km², SP
    Diadema = 12.796, SP
    São João de Meriti | Meriti = 12.522, RJ
    Osasco = 11.217, SP
    Carapicuíba = 11.202, SP
    São Caetano do Sul | São Caetano = 10.805, SP
    Olinda = 8.474, PE
    Fortaleza = 7.776, CE
    Nilópolis = 7.568, RJ
    São Paulo = 7.528, SP
  `),
]
