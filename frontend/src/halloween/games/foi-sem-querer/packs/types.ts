/** Uma carta preta: só o texto, ou o texto e a fala da TV (quando a automática soa mal). */
export type BlackEntry = string | { t: string; fala: string }

/** Um pacote de cartas. A chave é o id (estável: apagou a carta, o número morre). */
export type Pack = { black: Record<number, BlackEntry>; white: Record<number, string> }
