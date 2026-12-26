import { listasDe } from './ajuda'

const lista = listasDe('mundo')

export const MUNDO = [
  lista('paises-mais-populosos', 1, 'Países com maior população do mundo', { fonte: 'Institutos de cada país (na conta da ONU, Etiópia no lugar do México)', ano: 2026 }, `
    Índia = 1,43 bilhão
    China = 1,40 bilhão
    Estados Unidos | EUA | América = 342 milhões
    Indonésia = 290 milhões
    Paquistão = 241 milhões
    Nigéria = 224 milhões
    Brasil = 214 milhões
    Bangladesh = 170 milhões
    Rússia = 146 milhões
    México = 131 milhões
  `),
  lista('paises-maior-area', 1, 'Maiores países do mundo em área', { fonte: 'ONU (área total)' }, `
    Rússia = 17,1 milhões de km²
    Canadá = 9,98 milhões
    China = 9,60 milhões
    Estados Unidos | EUA | América = 9,53 milhões
    Brasil = 8,51 milhões
    Austrália = 7,74 milhões
    Índia = 3,29 milhões
    Argentina = 2,78 milhões
    Cazaquistão = 2,72 milhões
    Argélia = 2,38 milhões
  `),
  lista('linguas-mais-faladas', 1, 'Línguas mais faladas do mundo, somando quem aprendeu depois', { fonte: 'Ethnologue', ano: 2026 }, `
    Inglês = 1,49 bilhão
    Mandarim | Chinês = 1,18 bilhão
    Hindi | Indiano = 611 milhões
    Espanhol | Castelhano = 561 milhões
    Árabe = 335 milhões
    Francês = 334 milhões
    Bengali = 274 milhões
    Português = 269 milhões
    Indonésio = 255 milhões
    Urdu = 246 milhões, no Paquistão
  `),
  lista('paises-maior-pib', 1, 'Países com maior PIB, em dólares', { fonte: 'FMI (PIB nominal)', ano: 2026 }, `
    Estados Unidos | EUA | América = US$ 32,6 trilhões
    China = US$ 21,5 trilhões
    Alemanha = US$ 5,5 trilhões
    Japão = US$ 4,3 trilhões
    Reino Unido | Inglaterra | Grã-Bretanha = US$ 4,3 trilhões
    Índia = US$ 4,1 trilhões
    França = US$ 3,6 trilhões
    Rússia = US$ 2,9 trilhões
    Itália = US$ 2,70 trilhões
    Brasil = US$ 2,65 trilhões
  `),
  lista('paises-mais-visitados', 1, 'Países que mais receberam turistas estrangeiros em 2024', { fonte: 'ONU Turismo', ano: 2024 }, `
    França = 102 milhões
    Espanha = 93,8 milhões
    Estados Unidos | EUA | América = 72,4 milhões
    Turquia = 60,6 milhões
    Itália = 57,7 milhões
    México = 45 milhões
    Reino Unido | Inglaterra | Grã-Bretanha = 41,8 milhões
    Alemanha = 37,5 milhões
    Japão = 36,9 milhões
    Grécia = 36 milhões
  `),
  lista('cidades-mais-populosas', 2, 'Cidades mais populosas do mundo, com a região em volta', { fonte: 'ONU', ano: 2025 }, `
    Jacarta = Indonésia, 41,9 milhões
    Daca | Dhaka = Bangladesh, 36,6 milhões
    Tóquio = Japão, 33,4 milhões
    Nova Délhi | Délhi = Índia, 30,2 milhões
    Xangai = China, 29,6 milhões
    Guangzhou | Cantão = China, 27,6 milhões
    Cairo = Egito, 25,6 milhões
    Manila = Filipinas, 24,7 milhões
    Calcutá = Índia, 22,5 milhões
    Seul = Coreia do Sul, 22,5 milhões
  `),
  lista('america-do-sul-populacao', 1, 'Países mais populosos da América do Sul', { fonte: 'ONU', ano: 2023 }, `
    Brasil = 1º, disparado
    Colômbia = 52 milhões
    Argentina = 46 milhões
    Peru = 34 milhões
    Venezuela = 29 milhões
    Chile = 20 milhões
    Equador = 18 milhões
    Bolívia = 12 milhões
    Paraguai = 7 milhões
    Uruguai = 3,4 milhões
  `),
  lista('africa-populacao', 2, 'Países mais populosos da África', { fonte: 'ONU', ano: 2023 }, `
    Nigéria = 228 milhões
    Etiópia = 129 milhões
    Egito = 115 milhões
    República Democrática do Congo | Congo | RD Congo | Congo-Kinshasa = 106 milhões
    Tanzânia = 67 milhões
    África do Sul = 63 milhões
    Quênia = 55 milhões
    Sudão = 50 milhões
    Uganda = 49 milhões
    Argélia = 46 milhões
  `),
  lista('predios-mais-altos', 3, 'Prédios mais altos do mundo', { fonte: 'CTBUH (altura oficial)', ano: 2026 }, `
    Burj Khalifa = Dubai, 828 m
    Merdeka 118 | Merdeka Maybank Tower | Torre Merdeka = Kuala Lumpur, 679 m
    Torre de Xangai | Shanghai Tower = Xangai, 632 m
    Torre do Relógio de Meca | Relógio de Meca | Abraj Al-Bait = Meca, 601 m
    Ping An | Ping An Finance Centre = Shenzhen, 599 m
    Lotte World Tower | Lotte = Seul, 554 m
    One World Trade Center | World Trade Center | Freedom Tower = Nova York, 541 m
    CTF de Guangzhou | Guangzhou CTF = Guangzhou, 530 m
    CTF de Tianjin | Tianjin CTF = Tianjin, 530 m
    CITIC Tower | China Zun = Pequim, 528 m
  `),
  lista('paises-ordem-alfabetica', 1, '10 primeiros países do mundo em ordem alfabética', { fonte: 'Países-membros da ONU, nomes em português' }, `
    Afeganistão
    África do Sul
    Albânia
    Alemanha
    Andorra
    Angola
    Antígua e Barbuda | Antígua
    Arábia Saudita
    Argélia
    Argentina
  `),
  lista('paises-com-u-v-z', 2, 'Os 10 países que começam com U, V ou Z', { fonte: 'ONU e Vaticano, nomes em português' }, `
    Ucrânia
    Uganda
    Uruguai
    Uzbequistão | Usbequistão
    Vanuatu
    Vaticano
    Venezuela
    Vietnã
    Zâmbia
    Zimbábue
  `),
  lista('estados-eua-ordem-alfabetica', 2, '10 primeiros estados dos EUA em ordem alfabética, em português', { fonte: 'Governo dos Estados Unidos' }, `
    Alabama
    Alasca | Alaska
    Arizona
    Arkansas
    Califórnia
    Carolina do Norte
    Carolina do Sul
    Colorado
    Connecticut
    Dakota do Norte
  `),
  lista('estados-eua-area', 2, 'Maiores estados dos Estados Unidos em área', { fonte: 'Censo dos Estados Unidos' }, `
    Alasca | Alaska = 1,72 milhão de km²
    Texas = 696 mil km²
    Califórnia = 424 mil km²
    Montana = 381 mil km²
    Novo México | New Mexico = 315 mil km²
    Arizona = 295 mil km²
    Nevada = 286 mil km²
    Colorado = 270 mil km²
    Oregon = 255 mil km²
    Wyoming = 253 mil km²
  `),
  lista('paises-com-b', 1, '10 primeiros países com a letra B, em ordem alfabética', { fonte: 'ONU, nomes em português' }, `
    Bahamas
    Bangladesh
    Barbados
    Barein | Bahrein
    Bélgica
    Belize
    Benin
    Bielorrússia | Belarus
    Bolívia
    Bósnia e Herzegovina | Bósnia
  `),
  lista('paises-com-c', 1, '10 primeiros países com a letra C, em ordem alfabética', { fonte: 'ONU, nomes em português' }, `
    Cabo Verde
    Camarões
    Camboja
    Canadá
    Catar | Qatar
    Cazaquistão
    Chade
    Chile
    China
    Chipre
  `),
  lista('paises-com-e', 1, '10 primeiros países com a letra E, em ordem alfabética', { fonte: 'ONU, nomes em português' }, `
    Egito
    El Salvador
    Emirados Árabes Unidos | Emirados
    Equador
    Eritreia
    Eslováquia
    Eslovênia
    Espanha
    Essuatíni | Suazilândia
    Estados Unidos | EUA
  `),
  lista('paises-com-m', 2, '10 primeiros países com a letra M, em ordem alfabética', { fonte: 'ONU, nomes em português' }, `
    Macedônia do Norte | Macedônia
    Madagascar
    Malásia
    Malaui | Malawi
    Maldivas
    Mali
    Malta
    Marrocos
    Maurício | Ilhas Maurício
    Mauritânia
  `),
  lista('uniao-europeia-alfabetica', 1, '10 primeiros países da União Europeia em ordem alfabética', { fonte: 'União Europeia, nomes em português' }, `
    Alemanha
    Áustria
    Bélgica
    Bulgária
    Chipre
    Croácia
    Dinamarca
    Eslováquia
    Eslovênia
    Espanha
  `),
  lista('capitais-dos-mais-populosos', 2, 'Capitais dos 10 países mais populosos do mundo', { fonte: 'Institutos de cada país (na conta da ONU, Etiópia no lugar do México)', ano: 2026 }, `
    Nova Délhi | Délhi = Índia
    Pequim = China
    Washington | Washington D.C. = Estados Unidos
    Jacarta = Indonésia
    Islamabad = Paquistão
    Abuja = Nigéria
    Brasília = Brasil
    Daca | Dhaka = Bangladesh
    Moscou = Rússia
    Cidade do México = México
  `),
  lista('america-do-sul-area', 1, 'Maiores países da América do Sul em área', { fonte: 'ONU' }, `
    Brasil = 8,5 milhões de km²
    Argentina = 2,8 milhões
    Peru = 1,29 milhão
    Colômbia = 1,14 milhão
    Bolívia = 1,10 milhão
    Venezuela = 912 mil km²
    Chile = 756 mil
    Paraguai = 407 mil
    Equador = 257 mil
    Guiana = 215 mil
  `),
  lista('africa-area', 3, 'Maiores países da África em área', { fonte: 'ONU' }, `
    Argélia = 2,38 milhões de km²
    República Democrática do Congo | Congo | RD Congo = 2,34 milhões
    Sudão = 1,87 milhão
    Líbia = 1,76 milhão
    Chade = 1,28 milhão
    Níger = 1,27 milhão
    Angola = 1,247 milhão
    Mali = 1,240 milhão
    África do Sul = 1,22 milhão
    Etiópia = 1,10 milhão
  `),
  lista('paises-de-lingua-espanhola', 1, 'Países de língua espanhola com mais gente', { fonte: 'ONU, estimativas de população', ano: 2025 }, `
    México = 132 milhões
    Colômbia = 53 milhões
    Espanha = 48 milhões
    Argentina = 46 milhões
    Peru = 35 milhões
    Venezuela = 29 milhões
    Chile = 20 milhões
    Guatemala = 19 milhões
    Equador = 18 milhões
    Bolívia = 13 milhões
  `),
  lista('estados-eua-populacao', 1, 'Estados dos EUA com mais gente', { fonte: 'Censo dos EUA, estimativa', ano: 2026 }, `
    Califórnia = 39,2 milhões
    Texas = 31,9 milhões
    Flórida = 23,7 milhões
    Nova York | Nova Iorque = 19,9 milhões
    Pensilvânia = 13,0 milhões
    Illinois = 12,7 milhões, o de Chicago
    Ohio = 11,9 milhões
    Geórgia = 11,4 milhões
    Carolina do Norte = 11,3 milhões
    Michigan = 10,1 milhões
  `),
  lista('america-do-norte-e-central-populacao', 2, 'Países mais populosos da América do Norte, Central e Caribe', { fonte: 'ONU, estimativas de população', ano: 2023 }, `
    Estados Unidos | EUA = 340 milhões
    México = 128 milhões
    Canadá = 39 milhões
    Guatemala = 18 milhões
    Haiti = 11,7 milhões
    República Dominicana = 11,3 milhões
    Cuba = 11,2 milhões
    Honduras = 10,6 milhões
    Nicarágua = 7,0 milhões
    El Salvador = 6,4 milhões
  `),
  lista('asia-populacao', 1, 'Países mais populosos da Ásia, sem contar a Rússia', { fonte: 'ONU, estimativas de população', ano: 2023 }, `
    Índia = 1,43 bilhão
    China = 1,43 bilhão
    Indonésia = 278 milhões
    Paquistão = 240 milhões
    Bangladesh = 173 milhões
    Japão = 123 milhões
    Filipinas = 117 milhões
    Vietnã = 99 milhões
    Irã = 89 milhões
    Turquia = 86 milhões
  `),
  lista('europa-area', 2, 'Maiores países da Europa em área, sem contar Turquia e Cazaquistão', { fonte: 'ONU' }, `
    Rússia = 17 milhões de km² no total
    Ucrânia = 604 mil km²
    França = 552 mil km² na Europa
    Espanha = 506 mil km²
    Suécia = cerca de 450 mil km²
    Noruega = cerca de 385 mil km²
    Alemanha = 358 mil km²
    Finlândia = 338 mil km²
    Polônia = 313 mil km²
    Itália = 302 mil km²
  `),
  lista('menores-paises', 2, 'Menores países do mundo em área', { fonte: 'ONU' }, `
    Vaticano = 0,44 km²
    Mônaco = 2 km²
    Nauru = 21 km²
    Tuvalu = 26 km²
    San Marino = 61 km²
    Liechtenstein = 160 km²
    Ilhas Marshall = 181 km²
    São Cristóvão e Névis = 261 km²
    Maldivas = 300 km²
    Malta = 316 km²
  `),
  lista('paises-mais-felizes', 1, 'Países mais felizes do mundo em 2026', { fonte: 'Relatório Mundial da Felicidade', ano: 2026 }, `
    Finlândia = 1º
    Islândia = 2º
    Dinamarca = 3º
    Costa Rica = 4º
    Suécia = 5º
    Noruega = 6º
    Holanda | Países Baixos = 7º
    Israel = 8º
    Luxemburgo = 9º
    Suíça = 10º
  `),
  lista('paises-com-mais-bilionarios', 1, 'Países com mais bilionários, contando Hong Kong junto da China', { fonte: 'Forbes', ano: 2026 }, `
    Estados Unidos | EUA = 989
    China | Hong Kong = 610
    Índia = 229
    Alemanha = 212
    Rússia = 147
    Itália = 89
    Canadá = 82
    Brasil = 70
    Taiwan = 66
    Reino Unido | Inglaterra = 56
  `),
  lista('aeroportos-mais-movimentados-mundo', 3, 'Aeroportos com mais passageiros do mundo em 2025', { fonte: 'ACI, via Wikipédia', ano: 2025 }, `
    Atlanta = 106 milhões, EUA
    Dubai = 95 milhões
    Haneda | Tóquio = 92 milhões
    Dallas | Dallas Fort Worth = 85,7 milhões, EUA
    Xangai | Pudong = 85,0 milhões, China
    Chicago | O'Hare = 84,9 milhões, EUA
    Heathrow | Londres = 84,5 milhões
    Istambul = 84,4 milhões
    Cantão | Guangzhou = 83,6 milhões, China
    Denver = 82,4 milhões, EUA
  `),
]
