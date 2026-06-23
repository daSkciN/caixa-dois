// ─── Personagens (mapeamento temático) ────────────────────────────────────────
// Chefão     = Duque       → pode taxar (3 moedas), bloqueia ajuda externa
// Matador    = Assassino   → assassina por 3 moedas
// Policial   = Capitão     → rouba 2 moedas, bloqueia roubo
// Laranja    = Embaixador  → troca cartas, bloqueia roubo
// Político   = Condessa    → só bloqueia assassinato

export type CharacterName = 'chefao' | 'matador' | 'policial' | 'laranja' | 'politico'

export type ActionType =
  | 'renda'        // Renda: +1 moeda (incontestável)
  | 'ajuda'        // Ajuda Externa: +2 moedas (bloqueável pelo Chefão)
  | 'golpe'        // Golpe: 7 moedas → elimina influência (incontestável)
  | 'taxar'        // Chefão: +3 moedas
  | 'assassinar'   // Matador: 3 moedas → elimina influência
  | 'roubar'       // Policial: rouba 2 moedas de alvo
  | 'trocar'       // Laranja: troca cartas com o baralho

export type ResponseType =
  | 'aceitar'
  | 'contestar'
  | 'bloquear'
  | 'contestar_bloqueio'
  | 'aceitar_bloqueio'

export interface Card {
  character: CharacterName
  revealed: boolean
}

export interface Player {
  id: string        // UUID salvo no localStorage do cliente
  nickname: string
  seat: number
  coins: number
  cards: Card[]     // mão do jogador
  alive: boolean
}

export type PendingType =
  | 'waiting_responses'   // aguardando contestação/bloqueio da ação
  | 'waiting_block_response' // aguardando contestação do bloqueio
  | 'waiting_exchange'    // Laranja escolhendo quais cartas manter
  | 'waiting_coup_target' // Golpe — escolher alvo
  | 'waiting_reveal'      // jogador precisa revelar uma carta (perdeu contestação)

export interface PendingAction {
  type: PendingType
  actorId: string
  targetId?: string
  action: ActionType
  blockerId?: string      // quem bloqueou
  blockerCharacter?: CharacterName
  responses: Record<string, 'aceitar' | 'contestar' | 'bloquear' | null>
  exchangeOptions?: CharacterName[] // cartas disponíveis para Laranja
  revealPlayerId?: string  // quem deve revelar
}

export interface LogEntry {
  turn: number
  actorId: string
  action: ActionType
  targetId?: string
  description: string
  timestamp: number
}

export interface GameState {
  roomCode: string
  status: 'waiting' | 'playing' | 'finished'
  players: Player[]
  deck: CharacterName[]
  currentTurn: number        // índice do player em players[]
  turnNumber: number         // contador global de turnos
  pending: PendingAction | null
  winner: string | null       // playerId
  log: LogEntry[]
}
