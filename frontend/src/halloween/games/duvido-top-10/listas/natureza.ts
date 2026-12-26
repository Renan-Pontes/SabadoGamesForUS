import { listasDe } from './ajuda'

const lista = listasDe('natureza')

export const NATUREZA = [
  lista('maiores-ilhas', 2, 'Maiores ilhas do mundo em área', { fonte: 'Medição por satélite, via Wikipédia', ano: 2026 }, `
    Groenlândia = 2,1 milhões de km²
    Nova Guiné | Papua | Papua Nova Guiné = 774 mil km²
    Bornéu = 723 mil km²
    Madagascar = 593 mil km²
    Baffin | Ilha de Baffin = Canadá, 507 mil km²
    Sumatra = Indonésia, 428 mil km²
    Honshu = Japão, 228 mil km²
    Vitória | Ilha Vitória | Victoria = Canadá, 219 mil km²
    Grã-Bretanha | Inglaterra | Ilha da Grã-Bretanha = 218,6 mil km²
    Ellesmere = Canadá, 198 mil km²
  `),
  lista('montanhas-mais-altas', 3, 'Montanhas mais altas do mundo', { fonte: 'Altitude oficial' }, `
    Everest | Monte Everest = 8.849 m
    K2 = 8.611 m
    Kangchenjunga | Kanchenjunga = 8.586 m
    Lhotse = 8.516 m
    Makalu = 8.485 m
    Cho Oyu = 8.188 m
    Dhaulagiri = 8.167 m
    Manaslu = 8.163 m
    Nanga Parbat = 8.126 m
    Annapurna = 8.091 m
  `),
  lista('maiores-rios', 2, 'Rios mais compridos do mundo', { fonte: 'Wikipédia (sistemas de rios); a medição varia' }, `
    Nilo = 6.650 km
    Amazonas | Rio Amazonas = 6.400 km
    Yangtzé | Yang-Tsé | Rio Azul = China, 6.300 km
    Mississippi | Mississippi-Missouri | Missouri = Estados Unidos, 6.275 km
    Ienissei | Yenisei = Rússia, 5.539 km
    Amarelo | Rio Amarelo | Huang He = China, 5.464 km
    Ob | Obi | Irtysh = Rússia, 5.410 km
    Paraná | Rio da Prata = América do Sul, 4.880 km
    Congo = África, 4.700 km
    Amur = Rússia e China, 4.444 km
  `),
  lista('maiores-desertos', 2, 'Maiores desertos do mundo, contando os gelados', { fonte: 'Wikipédia (área)' }, `
    Antártida | Antártico | Deserto da Antártida = 14,2 milhões de km²
    Ártico = 13,9 milhões de km²
    Saara | Sahara = 9,2 milhões de km²
    Deserto da Arábia | Arábia | Arábico = 2,33 milhões de km²
    Deserto Australiano | Austrália | Grande Deserto Australiano = 1,37 milhão de km²
    Gobi = China e Mongólia, 1,3 milhão de km²
    Kalahari | Calaari = sul da África, 900 mil km²
    Patagônia | Deserto da Patagônia = Argentina, 673 mil km²
    Deserto da Síria | Sírio = 500 mil km²
    Grande Bacia | Great Basin = Estados Unidos, 492 mil km²
  `),
  lista('maiores-lagos', 3, 'Maiores lagos do mundo em área, contando o Mar Cáspio', { fonte: 'Wikipédia (área)' }, `
    Mar Cáspio | Cáspio = 389 mil km²
    Superior | Lago Superior = América do Norte, 82 mil km²
    Vitória | Lago Vitória = África, 60 mil km²
    Huron = América do Norte, 59,6 mil km²
    Michigan = Estados Unidos, 57,8 mil km²
    Tanganica | Tanganyika = África, 32,9 mil km²
    Baikal = Rússia, 31,7 mil km²
    Grande Lago do Urso | Lago do Urso | Great Bear = Canadá, 31,2 mil km²
    Malawi | Malaui | Niassa = África, 29,6 mil km²
    Grande Lago do Escravo | Lago do Escravo | Great Slave = Canadá, 27,2 mil km²
  `),
  lista('paises-mais-florestas', 1, 'Países com mais floresta do mundo, em área', { fonte: 'FAO', ano: 2025 }, `
    Rússia = 8,3 milhões de km²
    Brasil = 4,9 milhões
    Canadá = 3,7 milhões
    Estados Unidos | EUA = 3,1 milhões
    China = 2,3 milhões
    República Democrática do Congo | Congo | RD Congo = 1,39 milhão
    Austrália = 1,34 milhão
    Indonésia = 960 mil km²
    Índia = 727 mil km²
    Peru = 672 mil km²
  `),
  lista('paises-mais-gado', 1, 'Países com mais cabeças de gado', { fonte: 'FAO', ano: 2024 }, `
    Brasil = 238 milhões
    Índia = 195 milhões
    Estados Unidos | EUA = 87 milhões
    Etiópia = 72 milhões
    China = 70 milhões
    Paquistão = 58 milhões
    Argentina = 53 milhões
    Chade = 39,6 milhões
    Tanzânia = 39,1 milhões
    México = 37 milhões
  `),
  lista('animais-terrestres-mais-pesados', 1, 'Espécies de animais terrestres mais pesadas, em peso médio', { fonte: 'Fichas das espécies, via Wikipédia' }, `
    Elefante-africano | Elefante da savana = 6 toneladas
    Elefante-asiático | Elefante indiano = 4 toneladas
    Elefante-africano-da-floresta | Elefante da floresta = 2,7 toneladas
    Rinoceronte-branco = 2 toneladas
    Rinoceronte-indiano = 1,9 tonelada
    Hipopótamo = 1,8 tonelada
    Rinoceronte-de-java = 1,75 tonelada
    Rinoceronte-negro = 1,1 tonelada
    Girafa = 1 tonelada
    Gauro | Gaur | Bisão-indiano = 950 kg, o boi selvagem da Ásia
  `),
  lista('pontos-mais-altos-do-brasil', 3, 'Pontos mais altos do Brasil', { fonte: 'IBGE, Anuário Estatístico', ano: 2024 }, `
    Pico da Neblina = 2.995 m, Amazonas
    Pico 31 de Março = 2.974 m, Amazonas
    Pico da Bandeira = 2.891 m, ES e MG
    Pedra da Mina = 2.798 m, MG e SP
    Agulhas Negras | Pico das Agulhas Negras = 2.791 m, MG e RJ
    Pico do Cristal = 2.769 m, MG
    Monte Roraima | Roraima = 2.735 m, Roraima
    Morro do Couto = 2.687 m, RJ
    Pedra do Sino de Itatiaia | Pedra do Sino = 2.670 m, MG
    Pico dos Três Estados | Três Estados = 2.665 m, MG, RJ e SP
  `),
  lista('lagos-mais-fundos', 3, 'Lagos mais fundos do mundo, em profundidade máxima', { fonte: 'Medições reunidas pela Wikipédia' }, `
    Baikal = 1.642 m, Rússia
    Tanganica = 1.470 m, África
    Mar Cáspio = 1.025 m
    Vostok = cerca de 900 m, sob o gelo da Antártida
    Viedma = cerca de 900 m, Argentina
    O'Higgins | San Martín = cerca de 800 m, Chile e Argentina
    Lago Argentino = 719 m, Argentina
    Malawi | Malaui | Niassa = 706 m, África
    Issyk-Kul = 668 m, Quirguistão
    Grande Lago do Escravo | Lago do Escravo = 614 m, Canadá
  `),
  lista('estrelas-mais-brilhantes', 3, 'Estrelas mais brilhantes do céu da noite', { fonte: 'Magnitude aparente (tabelas de astronomia)' }, `
    Sirius | Sírio = na constelação do Cão Maior
    Canopus = Carina
    Alfa Centauri | Rigil Kentaurus = a vizinha do Sol
    Arcturus | Arturo = Boieiro
    Vega = Lira
    Capella | Capela = Cocheiro
    Rigel = Órion, a azulada
    Procyon = Cão Menor
    Achernar = Erídano
    Betelgeuse = Órion, a avermelhada
  `),
  lista('gases-do-ar', 3, 'Gases mais presentes no ar seco', { fonte: 'Composição da atmosfera da Terra' }, `
    Nitrogênio = 78%
    Oxigênio = 21%
    Argônio = 0,9%
    Gás carbônico | Dióxido de carbono | CO2 = 0,04%
    Neônio | Neon = 0,0018%
    Hélio = 0,0005%
    Metano = 0,0002%
    Criptônio = 0,0001%
    Hidrogênio = 0,00005%
    Óxido nitroso | Gás do riso = 0,00003%
  `),
  lista('elementos-corpo-humano', 2, 'Elementos químicos mais presentes no corpo humano, em peso', { fonte: 'Livros de química e biologia' }, `
    Oxigênio = 65%
    Carbono = 18%
    Hidrogênio = 10%
    Nitrogênio = 3%
    Cálcio = 1,5%
    Fósforo = 1%
    Potássio
    Enxofre
    Sódio
    Cloro
  `),
  lista('paises-mais-peixe', 2, 'Países que mais produzem peixe e frutos do mar, com criação', { fonte: 'FAO', ano: 2024 }, `
    China = 64 milhões de toneladas
    Índia = 14 milhões
    Indonésia = 13 milhões
    Vietnã = 8 milhões
    Peru = 6,7 milhões
    Rússia = 5,5 milhões
    Estados Unidos | EUA = 4,7 milhões
    Bangladesh = 4,6 milhões
    Noruega = 4,1 milhões
    Japão = 3,7 milhões
  `),
]
