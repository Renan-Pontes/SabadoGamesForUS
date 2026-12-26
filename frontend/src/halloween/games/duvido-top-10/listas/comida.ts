import { listasDe } from './ajuda'

const lista = listasDe('comida')

const FAO = { fonte: 'FAO', ano: 2024 }
const IBGE = { fonte: 'IBGE, Produção Agrícola Municipal', ano: 2025 }

export const COMIDA = [
  lista('frutas-mais-colhidas-brasil', 1, 'Frutas mais colhidas no Brasil, em toneladas (sem abacaxi nem coco)', { fonte: 'IBGE (abacaxi e coco são contados por unidade)', ano: 2025 }, `
    Laranja = 16,6 milhões de toneladas
    Banana = 7,3 milhões
    Melancia = 2,25 milhões
    Uva = 2,20 milhões
    Açaí = 2,0 milhões
    Manga = 1,91 milhão
    Limão = 1,86 milhão
    Mamão | Papaia = 1,16 milhão
    Maçã = 1,15 milhão
    Tangerina | Mexerica | Bergamota | Ponkan = 1,0 milhão
  `),
  lista('maiores-franquias-brasil', 1, 'Maiores franquias do Brasil em número de lojas', { fonte: 'Associação Brasileira de Franchising', ano: 2025 }, `
    Cacau Show = 4.713 lojas
    O Boticário | Boticário = 3.898
    McDonald's | Méqui | Mc = 2.774, com quiosques
    Ortobom | Colchões Ortobom = 2.387
    Lubrax+ = 1.632, troca de óleo
    AM/PM | Ampm = 1.539, posto Ipiranga
    BR Mania = 1.517, posto Petrobras
    Óticas Carol = 1.408
    CVC = 1.361
    Oggi Sorvetes | Oggi = 1.312
  `),
  lista('maiores-supermercados-brasil', 1, 'Maiores redes de supermercado do Brasil em faturamento', { fonte: 'Ranking ABRAS (vendas de 2025)', ano: 2026 }, `
    Carrefour | Atacadão | Sam's Club = R$ 124 bilhões, com o Atacadão
    Assaí = R$ 85 bilhões
    Grupo Mateus | Mateus = R$ 44 bilhões
    Supermercados BH = R$ 26 bilhões
    GPA | Pão de Açúcar | Extra = R$ 20,6 bilhões
    Muffato | Max Atacadista = R$ 20,4 bilhões
    Grupo Pereira | Fort Atacadista | Comper = R$ 17,5 bilhões
    Koch | Komprão = R$ 12,9 bilhões
    Novo Mateus = R$ 12,5 bilhões, de Pernambuco
    Mart Minas | Dom Atacadista = R$ 12,5 bilhões
  `),
  lista('produtores-cafe', 1, 'Países que mais produzem café', FAO, `
    Brasil = 3,39 milhões de toneladas
    Vietnã = 2,02 milhões
    Colômbia = 840 mil
    Indonésia = 808 mil
    Etiópia = 576 mil
    Uganda = 402 mil
    Índia = 363 mil
    Peru = 359 mil
    República Centro-Africana = 325 mil
    Honduras = 324 mil
  `),
  lista('produtores-banana', 2, 'Países que mais produzem banana', FAO, `
    Índia = 37,6 milhões de toneladas
    China = 11,8 milhões
    Indonésia = 9,3 milhões
    Equador = 7,6 milhões
    Brasil = 7,0 milhões
    Nigéria = 6,9 milhões
    Filipinas = 5,6 milhões
    Angola = 5,2 milhões
    Tanzânia = 3,3 milhões
    Guatemala = 2,8 milhões
  `),
  lista('produtores-laranja', 1, 'Países que mais produzem laranja', FAO, `
    Brasil = 15,7 milhões de toneladas
    China = 7,6 milhões
    México = 4,8 milhões
    Egito = 4,2 milhões
    Índia = 3,9 milhões
    Espanha = 2,9 milhões
    Indonésia = 2,58 milhões
    Estados Unidos | EUA = 2,50 milhões
    Irã = 2,2 milhões
    Vietnã = 1,9 milhão
  `),
  lista('produtores-soja', 1, 'Países que mais produzem soja', FAO, `
    Brasil = 144 milhões de toneladas
    Estados Unidos | EUA = 119 milhões
    Argentina = 48 milhões
    China = 21 milhões
    Índia = 15 milhões
    Paraguai = 11 milhões
    Canadá = 7,6 milhões
    Rússia = 7,0 milhões
    Ucrânia = 6,6 milhões
    Bolívia = 3,2 milhões
  `),
  lista('produtores-cacau', 3, 'Países que mais produzem cacau', FAO, `
    Costa do Marfim = 1,89 milhão de toneladas
    Indonésia = 633 mil
    Gana = 530 mil
    Equador = 404 mil
    Nigéria = 350 mil
    Camarões = 320 mil
    Brasil = 298 mil
    Peru = 157 mil
    Serra Leoa = 94 mil
    Colômbia = 68 mil
  `),
  lista('produtores-carne-bovina', 1, 'Países que mais produzem carne de boi', { fonte: 'FAO (com carne de búfalo)', ano: 2024 }, `
    Estados Unidos | EUA = 12,3 milhões de toneladas
    Brasil = 10,2 milhões
    China = 7,8 milhões
    Índia = 4,6 milhões, quase tudo búfalo
    Argentina = 3,2 milhões
    Paquistão = 2,64 milhões
    Austrália = 2,59 milhões
    México = 2,3 milhões
    Rússia = 1,7 milhão
    Turquia = 1,5 milhão
  `),
  lista('produtores-frango', 1, 'Países que mais produzem carne de frango', FAO, `
    Estados Unidos | EUA = 20,2 milhões de toneladas
    China = 15,4 milhões
    Brasil = 13,7 milhões
    Rússia = 5,5 milhões
    Índia = 5,0 milhões
    Indonésia = 4,2 milhões
    México = 4,0 milhões
    Egito = 2,6 milhões
    Turquia = 2,5 milhões
    Japão = 2,47 milhões
  `),
  lista('produtores-arroz', 1, 'Países que mais produzem arroz', FAO, `
    Índia = 218 milhões de toneladas
    China = 208 milhões
    Bangladesh = 61 milhões
    Indonésia = 53 milhões
    Vietnã = 43 milhões
    Tailândia = 34 milhões
    Mianmar | Birmânia = 28 milhões
    Filipinas = 19 milhões
    Paquistão = 14,6 milhões
    Camboja = 14,2 milhões
  `),
  lista('produtores-batata', 2, 'Países que mais produzem batata', FAO, `
    China = 95 milhões de toneladas
    Índia = 57 milhões
    Ucrânia = 21 milhões
    Estados Unidos | EUA = 19 milhões
    Rússia = 18 milhões
    Alemanha = 12,7 milhões
    Bangladesh = 10,6 milhões
    França = 9,2 milhões
    Paquistão = 8,4 milhões
    Egito = 8,1 milhões
  `),
  lista('produtores-tomate', 2, 'Países que mais produzem tomate', FAO, `
    China = 61,6 milhões de toneladas
    Índia = 21,3 milhões
    Turquia = 14,6 milhões
    Estados Unidos | EUA = 10,7 milhões
    Egito = 7,5 milhões
    Itália = 6,0 milhões
    Espanha = 4,6 milhões
    México = 4,42 milhões
    Brasil = 4,41 milhões
    Nigéria = 3,7 milhões
  `),
  lista('produtores-vinho', 1, 'Países que mais produzem vinho', { fonte: 'FAO', ano: 2023 }, `
    França = 4,8 milhões de toneladas
    Itália = 4,3 milhões
    Espanha = 2,9 milhões
    Estados Unidos | EUA = 2,1 milhões
    China = 1,8 milhão
    Chile = 1,1 milhão
    Austrália = 964 mil
    África do Sul = 922 mil
    Argentina = 881 mil
    Portugal = 737 mil
  `),
  lista('produtores-abacate', 2, 'Países que mais produzem abacate', FAO, `
    México = 2,8 milhões de toneladas
    Colômbia = 1,27 milhão
    República Dominicana = 1,23 milhão
    Peru = 920 mil
    Indonésia = 920 mil
    Quênia = 585 mil
    Brasil = 427 mil
    Israel = 247 mil
    Etiópia = 202 mil
    Haiti = 197 mil
  `),
  lista('produtores-maca', 2, 'Países que mais produzem maçã', FAO, `
    China = 51,3 milhões de toneladas
    Estados Unidos | EUA = 4,9 milhões
    Turquia = 4,4 milhões
    Polônia = 3,4 milhões
    Índia = 2,6 milhões
    Itália = 2,4 milhões
    Irã = 2,3 milhões
    Rússia = 2,01 milhões
    França = 1,96 milhão
    Uzbequistão | Usbequistão = 1,5 milhão
  `),
  lista('produtores-cana', 1, "Países que mais produzem cana-de-açúcar", FAO, `
    Brasil = 760 milhões de toneladas
    Índia = 453 milhões
    China = 102 milhões
    Paquistão = 84 milhões
    Tailândia = 82 milhões
    México = 53 milhões
    Indonésia = 32,0 milhões
    Colômbia = 31,9 milhões
    Estados Unidos | EUA = 31,6 milhões
    Austrália = 29,9 milhões
  `),
  lista('produtores-leite', 2, 'Países que mais produzem leite', FAO, `
    Índia = 248 milhões de toneladas
    Estados Unidos | EUA = 102 milhões
    Paquistão = 67 milhões
    China = 45 milhões
    Brasil = 37 milhões
    Alemanha = 34 milhões
    Rússia = 33 milhões
    França = 25 milhões
    Turquia = 22,5 milhões
    Nova Zelândia = 21,5 milhões
  `),
  lista('estados-mais-soja', 1, 'Estados que mais produzem soja no Brasil', IBGE, `
    Mato Grosso | MT = 50,2 milhões de toneladas
    Paraná | PR = 21,3 milhões
    Goiás | GO = 20,3 milhões
    Rio Grande do Sul | RS = 13,7 milhões
    Mato Grosso do Sul | MS = 13,1 milhões
    Minas Gerais | Minas | MG = 9,2 milhões
    Bahia | BA = 8,6 milhões
    Tocantins | TO = 5,1 milhões
    São Paulo | SP = 4,7 milhões
    Maranhão | MA = 4,4 milhões
  `),
  lista('estados-mais-banana', 3, 'Estados que mais produzem banana no Brasil', IBGE, `
    São Paulo | SP = 970 mil toneladas
    Bahia | BA = 912 mil
    Minas Gerais | Minas | MG = 872 mil
    Santa Catarina | SC = 746 mil
    Pernambuco | PE = 649 mil
    Ceará | CE = 496 mil
    Espírito Santo | ES = 428 mil
    Pará | PA = 418 mil
    Rio Grande do Norte | RN = 251 mil
    Amazonas | AM = 168 mil
  `),
  lista('estados-mais-leite', 2, 'Estados que mais produzem leite no Brasil', { fonte: 'IBGE, Pesquisa da Pecuária Municipal', ano: 2025 }, `
    Minas Gerais | Minas | MG = 10,1 bilhões de litros
    Paraná | PR = 4,8 bilhões
    Rio Grande do Sul | RS = 4,2 bilhões
    Santa Catarina | SC = 3,4 bilhões
    Goiás | GO = 2,9 bilhões
    Pernambuco | PE = 1,53 bilhão
    São Paulo | SP = 1,50 bilhão
    Ceará | CE = 1,3 bilhão
    Bahia | BA = 1,2 bilhão
    Sergipe | SE = 701 milhões
  `),
  lista('marcas-de-fast-food-lojas', 1, 'Redes de fast food e café com mais lojas no mundo', { fonte: 'Dados das redes, via Wikipédia', ano: 2026 }, `
    Mixue = 53 mil, sorvete e chá da China
    McDonald's | Mc | Méqui = 45 mil
    Starbucks = 41 mil
    Luckin Coffee | Luckin = 35 mil, café da China
    Subway = 35 mil
    KFC = 32 mil
    Domino's = 21 mil
    Wallace = 20 mil, frango da China
    Burger King | BK = 20 mil
    Pizza Hut = 20 mil
  `),
  lista('paises-mais-cerveja', 1, 'Países que mais bebem cerveja, no total', { fonte: 'Kirin, relatório mundial da cerveja', ano: 2024 }, `
    China = 40,5 bilhões de litros
    Estados Unidos | EUA = 22,3 bilhões
    Brasil = 15,3 bilhões
    México = 10,8 bilhões
    Rússia = 9,5 bilhões
    Alemanha = 7,2 bilhões
    África do Sul = 4,59 bilhões
    Vietnã = 4,58 bilhões
    Reino Unido | Inglaterra = 4,5 bilhões
    Espanha = 4,4 bilhões
  `),
  lista('produtores-milho', 1, 'Países que mais produzem milho', { fonte: 'FAO', ano: 2024 }, `
    Estados Unidos | EUA = 378 milhões de toneladas
    China = 295 milhões
    Brasil = 115 milhões
    Argentina = 57 milhões
    Índia = 40 milhões
    Ucrânia = 27 milhões
    México = 24 milhões
    Canadá = 15,3 milhões
    Indonésia = 15,1 milhões
    França = 14,7 milhões
  `),
  lista('produtores-trigo', 2, 'Países que mais produzem trigo', { fonte: 'FAO', ano: 2024 }, `
    China = 140 milhões de toneladas
    Índia = 113 milhões
    Rússia = 83 milhões
    Estados Unidos | EUA = 54 milhões
    Canadá = 36 milhões
    Austrália = 34 milhões
    Paquistão = 32 milhões
    França = 27 milhões
    Ucrânia = 22 milhões
    Turquia = 21 milhões
  `),
  lista('produtores-uva', 2, 'Países que mais produzem uva', { fonte: 'FAO', ano: 2024 }, `
    China = 16,8 milhões de toneladas
    Itália = 7,6 milhões
    Espanha = 5,4 milhões
    Estados Unidos | EUA = 4,9 milhões
    França = 4,7 milhões
    Índia = 3,9 milhões
    Turquia = 3,5 milhões
    Chile = 2,5 milhões
    Argentina = 1,92 milhão
    África do Sul = 1,87 milhão
  `),
  lista('produtores-ovos', 1, 'Países que mais produzem ovos', { fonte: 'FAO', ano: 2024 }, `
    China = 36 milhões de toneladas
    Índia = 8,1 milhões
    Indonésia = 6,8 milhões
    Estados Unidos | EUA = 6,5 milhões
    Brasil = 3,7 milhões
    México = 3,3 milhões
    Rússia = 2,6 milhões
    Japão = 2,5 milhões
    Turquia = 1,32 milhão
    Bangladesh = 1,28 milhão
  `),
  lista('produtores-carne-porco', 1, 'Países que mais produzem carne de porco', { fonte: 'FAO', ano: 2024 }, `
    China = 57 milhões de toneladas
    Estados Unidos | EUA = 12,6 milhões
    Brasil = 5,4 milhões
    Espanha = 4,96 milhões
    Rússia = 4,94 milhões
    Alemanha = 4,3 milhões
    Vietnã = 3,8 milhões
    Canadá = 2,3 milhões
    França = 2,1 milhões
    Polônia = 1,9 milhão
  `),
  lista('estados-mais-milho', 1, 'Estados que mais produzem milho', { fonte: 'IBGE, produção agrícola municipal', ano: 2025 }, `
    Mato Grosso | MT = 54 milhões de toneladas
    Paraná | PR = 20 milhões
    Goiás | GO = 16 milhões
    Mato Grosso do Sul | MS = 14 milhões
    Minas Gerais | MG | Minas = 7,1 milhões
    Rio Grande do Sul | RS = 5,3 milhões
    São Paulo | SP = 4,2 milhões
    Bahia | BA = 3,0 milhões
    Maranhão | MA = 2,71 milhões
    Pará | PA = 2,70 milhões
  `),
  lista('estados-mais-cafe', 1, 'Estados que mais produzem café', { fonte: 'IBGE, produção agrícola municipal', ano: 2025 }, `
    Minas Gerais | MG | Minas = 1,56 milhão de toneladas
    Espírito Santo | ES = 1,07 milhão
    São Paulo | SP = 316 mil
    Bahia | BA = 280 mil
    Rondônia | RO = 146 mil
    Paraná | PR = 44 mil
    Rio de Janeiro | RJ | Rio = 26 mil
    Goiás | GO = 17 mil
    Mato Grosso | MT = 10 mil
    Acre | AC = 7 mil
  `),
  lista('estados-mais-porcos', 2, 'Estados com mais porcos', { fonte: 'IBGE, pesquisa da pecuária municipal', ano: 2025 }, `
    Santa Catarina | SC = 9,4 milhões
    Paraná | PR = 7,1 milhões
    Rio Grande do Sul | RS = 6,4 milhões
    Minas Gerais | MG | Minas = 5,8 milhões
    Mato Grosso | MT = 2,1 milhões
    Mato Grosso do Sul | MS = 2,0 milhões
    Goiás | GO = 1,6 milhão
    São Paulo | SP = 1,5 milhão
    Ceará | CE = 1,4 milhão
    Bahia | BA = 1,2 milhão
  `),
  lista('estados-mais-galinhas', 1, 'Estados com mais galinhas, frangos e pintos', { fonte: 'IBGE, pesquisa da pecuária municipal', ano: 2025 }, `
    Paraná | PR = 463 milhões
    São Paulo | SP = 196 milhões
    Rio Grande do Sul | RS = 166 milhões
    Santa Catarina | SC = 143 milhões
    Minas Gerais | MG | Minas = 133 milhões
    Goiás | GO = 95 milhões
    Pernambuco | PE = 68 milhões
    Bahia | BA = 48 milhões
    Mato Grosso | MT = 46 milhões
    Ceará | CE = 36 milhões
  `),
]
