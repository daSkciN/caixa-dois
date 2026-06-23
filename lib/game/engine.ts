import type {
  GameState,
  Player,
  Card,
  CharacterName,
  ActionType,
  PendingAction,
  LogEntry,
} from './types'

// ─── Baralho ─────────────────────────────────────────────────────────────────
const ALL_CHARACTERS: CharacterName[] = [
  'chefao', 'chefao', 'chefao',
  'matador', 'matador', 'matador',
  'policial', 'policial', 'policial',
  'laranja', 'laranja', 'laranja',
  'politico', 'politico', 'politico',
]

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

// ─── Inicializar partida ───────────────────────────────────────────────────────
export function initGame(
  roomCode: string,
  players: { id: string; nickname: string; seat: number; player_token?: string | null }[],
): GameState {
  const deck = shuffle(ALL_CHARACTERS)
  const gamePlayers: Player[] = players.map((p) => {
    const cards: Card[] = [
      { character: deck.pop()!, revealed: false },
      { character: deck.pop()!, revealed: false },
    ]
    return {
      id: p.player_token ?? p.id,  // usar o token do localStorage; fallback no id da tabela
      nickname: p.nickname,
      seat: p.seat,
      coins: 2,
      cards,
      alive: true,
    }
  })

  return {
    roomCode,
    status: 'playing',
    players: gamePlayers,
    deck,
    currentTurn: 0,
    turnNumber: 1,
    pending: null,
    winner: null,
    log: [],
  }
}

// ─── Helpers ─────────────────────────────────────────────────────────────────
export function getPlayer(state: GameState, id: string): Player | undefined {
  return state.players.find((p) => p.id === id)
}

export function getAlivePlayers(state: GameState): Player[] {
  return state.players.filter((p) => p.alive)
}

function currentPlayer(state: GameState): Player {
  return state.players[state.currentTurn]
}

function hasCharacter(player: Player, char: CharacterName): boolean {
  return player.cards.some((c) => c.character === char && !c.revealed)
}

function addLog(
  state: GameState,
  actorId: string,
  action: ActionType,
  description: string,
  targetId?: string,
): void {
  state.log.push({
    turn: state.turnNumber,
    actorId,
    action,
    targetId,
    description,
    timestamp: Date.now(),
  } as LogEntry)
}

function advanceTurn(state: GameState): void {
  const alive = getAlivePlayers(state)
  if (alive.length <= 1) {
    state.status = 'finished'
    state.winner = alive[0]?.id ?? null
    return
  }
  let next = (state.currentTurn + 1) % state.players.length
  while (!state.players[next].alive) {
    next = (next + 1) % state.players.length
  }
  state.currentTurn = next
  state.turnNumber += 1
  state.pending = null
}

/** Retira uma carta revelada de um jogador. Se não sobrar cartas ocultas, elimina. */
function loseInfluence(state: GameState, playerId: string, cardIndex?: number): void {
  const player = getPlayer(state, playerId)
  if (!player) return

  const hidden = player.cards
    .map((c, i) => ({ c, i }))
    .filter(({ c }) => !c.revealed)

  if (hidden.length === 0) return

  const idx = cardIndex !== undefined && !player.cards[cardIndex].revealed
    ? cardIndex
    : hidden[0].i

  player.cards[idx].revealed = true

  const stillHidden = player.cards.filter((c) => !c.revealed)
  if (stillHidden.length === 0) {
    player.alive = false
  }
}

/** Devolve uma carta ao baralho e compra outra */
function exchangeCard(state: GameState, playerId: string, cardIndex: number): void {
  const player = getPlayer(state, playerId)
  if (!player) return
  const card = player.cards[cardIndex]
  if (!card || card.revealed) return
  state.deck.unshift(card.character)
  const newDeck = shuffle(state.deck)
  const drawn = newDeck.pop()!
  state.deck = newDeck
  player.cards[cardIndex] = { character: drawn, revealed: false }
}

// ─── Ação principal ───────────────────────────────────────────────────────────
export function applyAction(
  state: GameState,
  actorId: string,
  action: ActionType,
  targetId?: string,
): GameState {
  const s = structuredClone(state) as GameState
  const actor = getPlayer(s, actorId)
  if (!actor || !actor.alive) return s

  // Golpe obrigatório com 10+ moedas
  if (actor.coins >= 10 && action !== 'golpe') return s

  switch (action) {
    case 'renda': {
      actor.coins += 1
      addLog(s, actorId, action, `${actor.nickname} recebeu renda (+1 moeda)`)
      advanceTurn(s)
      break
    }

    case 'ajuda': {
      // Ajuda Externa pode ser bloqueada pelo Chefão
      s.pending = {
        type: 'waiting_responses',
        actorId,
        action,
        responses: buildResponseMap(s, actorId),
      }
      addLog(s, actorId, action, `${actor.nickname} pediu ajuda externa (+2 moedas)`)
      break
    }

    case 'taxar': {
      // Chefão — pode ser contestado
      s.pending = {
        type: 'waiting_responses',
        actorId,
        action,
        responses: buildResponseMap(s, actorId),
      }
      addLog(s, actorId, action, `${actor.nickname} está taxando (Chefão, +3 moedas)`)
      break
    }

    case 'roubar': {
      if (!targetId) return s
      const target = getPlayer(s, targetId)
      if (!target || !target.alive) return s
      s.pending = {
        type: 'waiting_responses',
        actorId,
        targetId,
        action,
        responses: buildResponseMap(s, actorId),
      }
      addLog(s, actorId, action, `${actor.nickname} quer roubar de ${target.nickname} (Policial)`, targetId)
      break
    }

    case 'assassinar': {
      if (!targetId) return s
      if (actor.coins < 3) return s
      const target = getPlayer(s, targetId)
      if (!target || !target.alive) return s
      actor.coins -= 3
      s.pending = {
        type: 'waiting_responses',
        actorId,
        targetId,
        action,
        responses: buildResponseMap(s, actorId),
      }
      addLog(s, actorId, action, `${actor.nickname} mandou o Matador para ${target.nickname}`, targetId)
      break
    }

    case 'trocar': {
      // Laranja — pode ser contestado; compra 2 cartas e escolhe quais devolver
      if (s.deck.length < 2) return s
      const draw1 = s.deck.pop()!
      const draw2 = s.deck.pop()!
      const hidden = actor.cards.filter((c) => !c.revealed).map((c) => c.character)
      s.pending = {
        type: 'waiting_responses',
        actorId,
        action,
        responses: buildResponseMap(s, actorId),
        exchangeOptions: [...hidden, draw1, draw2],
      }
      addLog(s, actorId, action, `${actor.nickname} quer trocar influências (Laranja)`)
      break
    }

    case 'golpe': {
      if (!targetId) return s
      if (actor.coins < 7) return s
      const target = getPlayer(s, targetId)
      if (!target || !target.alive) return s
      actor.coins -= 7
      s.pending = {
        type: 'waiting_reveal',
        actorId,
        targetId,
        action,
        revealPlayerId: targetId,
        responses: {},
      }
      addLog(s, actorId, action, `${actor.nickname} deu um GOLPE em ${target.nickname}!`, targetId)
      break
    }
  }

  return s
}

function buildResponseMap(
  state: GameState,
  actorId: string,
): Record<string, 'aceitar' | 'contestar' | 'bloquear' | null> {
  const map: Record<string, null> = {}
  for (const p of getAlivePlayers(state)) {
    if (p.id !== actorId) map[p.id] = null
  }
  return map
}

// ─── Resposta dos outros jogadores ────────────────────────────────────────────
export function applyResponse(
  state: GameState,
  responderId: string,
  response: 'aceitar' | 'contestar' | 'bloquear',
  blockCharacter?: CharacterName,
  cardIndex?: number,
): GameState {
  const s = structuredClone(state) as GameState
  if (!s.pending) return s

  const pending = s.pending

  if (pending.type === 'waiting_reveal') {
    // O alvo escolheu qual carta revelar
    if (responderId === pending.revealPlayerId) {
      loseInfluence(s, responderId, cardIndex)
      const loser = getPlayer(s, responderId)
      addLog(s, responderId, pending.action,
        `${loser?.nickname} perdeu uma influência`)
      s.pending = null
      checkWinner(s)
      if (!s.winner) advanceTurn(s)
    }
    return s
  }

  if (pending.type !== 'waiting_responses') return s

  pending.responses[responderId] = response

  if (response === 'contestar') {
    // Contestação imediata: verificar se o ator tem o personagem
    return resolveContest(s, responderId)
  }

  if (response === 'bloquear') {
    // Transformar em espera da resposta ao bloqueio
    pending.type = 'waiting_block_response'
    pending.blockerId = responderId
    pending.blockerCharacter = blockCharacter
    // Resetar respostas para o ator responder
    pending.responses = { [pending.actorId]: null }
    const blocker = getPlayer(s, responderId)
    addLog(s, responderId, pending.action,
      `${blocker?.nickname} bloqueou a ação de ${getPlayer(s, pending.actorId)?.nickname}`)
    return s
  }

  // Todos aceitaram?
  const allResponded = Object.values(pending.responses).every((r) => r !== null)
  if (allResponded) {
    return resolveAction(s)
  }

  return s
}

// ─── Resposta ao bloqueio ─────────────────────────────────────────────────────
export function applyBlockResponse(
  state: GameState,
  actorId: string,
  response: 'aceitar_bloqueio' | 'contestar_bloqueio',
  cardIndex?: number,
): GameState {
  const s = structuredClone(state) as GameState
  if (!s.pending || s.pending.type !== 'waiting_block_response') return s

  const pending = s.pending

  if (response === 'aceitar_bloqueio') {
    // Ação bloqueada — sem efeito, avançar turno
    // Se era assassinato, devolver as moedas
    if (pending.action === 'assassinar') {
      const actor = getPlayer(s, pending.actorId)
      if (actor) actor.coins += 3
    }
    addLog(s, actorId, pending.action, `${getPlayer(s, actorId)?.nickname} aceitou o bloqueio`)
    s.pending = null
    advanceTurn(s)
    return s
  }

  // Contestar bloqueio: verificar se o bloqueador tem o personagem declarado
  return resolveBlockContest(s, cardIndex)
}

// ─── Troca (Laranja) ──────────────────────────────────────────────────────────
export function applyExchange(
  state: GameState,
  actorId: string,
  keptCharacters: [CharacterName, CharacterName],
): GameState {
  const s = structuredClone(state) as GameState
  if (!s.pending || s.pending.type !== 'waiting_exchange') return s

  const actor = getPlayer(s, actorId)
  if (!actor) return s

  const options = [...(s.pending.exchangeOptions ?? [])]
  const newCards: Card[] = []

  for (const kept of keptCharacters) {
    const idx = options.indexOf(kept)
    if (idx !== -1) {
      newCards.push({ character: kept, revealed: false })
      options.splice(idx, 1)
    }
  }

  // Devolver as não escolhidas ao baralho
  s.deck = shuffle([...s.deck, ...options])

  // Atualizar cartas ocultas do jogador
  let newIdx = 0
  for (let i = 0; i < actor.cards.length; i++) {
    if (!actor.cards[i].revealed && newIdx < newCards.length) {
      actor.cards[i] = newCards[newIdx++]
    }
  }

  addLog(s, actorId, 'trocar', `${actor.nickname} trocou suas influências`)
  s.pending = null
  advanceTurn(s)
  return s
}

// ─── Resolvers internos ───────────────────────────────────────────────────────
function resolveAction(s: GameState): GameState {
  const pending = s.pending!
  const actor = getPlayer(s, pending.actorId)!

  switch (pending.action) {
    case 'ajuda':
      actor.coins += 2
      addLog(s, pending.actorId, pending.action, `${actor.nickname} recebeu ajuda externa (+2 moedas)`)
      s.pending = null
      advanceTurn(s)
      break

    case 'taxar':
      actor.coins += 3
      addLog(s, pending.actorId, pending.action, `${actor.nickname} taxou o povo (+3 moedas)`)
      s.pending = null
      advanceTurn(s)
      break

    case 'roubar': {
      const target = getPlayer(s, pending.targetId!)!
      const stolen = Math.min(2, target.coins)
      target.coins -= stolen
      actor.coins += stolen
      addLog(s, pending.actorId, pending.action, `${actor.nickname} roubou ${stolen} moedas de ${target.nickname}`, pending.targetId)
      s.pending = null
      advanceTurn(s)
      break
    }

    case 'assassinar': {
      s.pending = {
        ...pending,
        type: 'waiting_reveal',
        revealPlayerId: pending.targetId,
        responses: {},
      }
      break
    }

    case 'trocar': {
      s.pending = { ...pending, type: 'waiting_exchange' }
      break
    }
  }

  return s
}

function resolveContest(s: GameState, contesterId: string): GameState {
  const pending = s.pending!
  const actor = getPlayer(s, pending.actorId)!
  const contester = getPlayer(s, contesterId)!

  const requiredChar = actionToCharacter(pending.action)
  if (!requiredChar) return s

  const actorHasIt = hasCharacter(actor, requiredChar)

  if (actorHasIt) {
    // Contestação perdida — contester perde influência
    addLog(s, contesterId, pending.action,
      `${contester.nickname} contestou ${actor.nickname}... e perdeu! ${actor.nickname} tinha o personagem.`)
    loseInfluence(s, contesterId)
    // Ator revela carta e compra nova do baralho
    const cardIdx = actor.cards.findIndex((c) => c.character === requiredChar && !c.revealed)
    if (cardIdx !== -1) exchangeCard(s, pending.actorId, cardIdx)
    checkWinner(s)
    if (!s.winner) {
      s.pending = null
      // Ação segue normalmente
      return resolveAction(s)
    }
  } else {
    // Ator blefou — ator perde influência
    addLog(s, contesterId, pending.action,
      `${contester.nickname} contestou ${actor.nickname}... e acertou! Era blefe.`)
    // Se era assassinato, devolver moedas
    if (pending.action === 'assassinar') actor.coins += 3
    loseInfluence(s, pending.actorId)
    checkWinner(s)
    if (!s.winner) {
      s.pending = null
      advanceTurn(s)
    }
  }

  return s
}

function resolveBlockContest(s: GameState, cardIndex?: number): GameState {
  const pending = s.pending!
  const actor = getPlayer(s, pending.actorId)!
  const blocker = getPlayer(s, pending.blockerId!)!
  const blockerChar = pending.blockerCharacter!

  const blockerHasIt = hasCharacter(blocker, blockerChar)

  if (blockerHasIt) {
    // Contestação do bloqueio perdida — ator perde influência
    addLog(s, pending.actorId, pending.action,
      `${actor.nickname} contestou o bloqueio de ${blocker.nickname}... e perdeu!`)
    loseInfluence(s, pending.actorId, cardIndex)
    // Bloqueador revela e compra nova carta
    const cardIdx = blocker.cards.findIndex((c) => c.character === blockerChar && !c.revealed)
    if (cardIdx !== -1) exchangeCard(s, blocker.id, cardIdx)
    checkWinner(s)
    if (!s.winner) {
      s.pending = null
      advanceTurn(s)
    }
  } else {
    // Bloqueador blefou — bloqueador perde influência, ação segue
    addLog(s, pending.actorId, pending.action,
      `${actor.nickname} contestou o bloqueio... e tinha razão! Bloqueio era blefe.`)
    loseInfluence(s, blocker.id)
    checkWinner(s)
    if (!s.winner) {
      // Ação segue
      s.pending!.type = 'waiting_responses'
      s.pending!.responses = {}
      return resolveAction(s)
    }
  }

  return s
}

function checkWinner(s: GameState): void {
  const alive = getAlivePlayers(s)
  if (alive.length === 1) {
    s.status = 'finished'
    s.winner = alive[0].id
  }
}

export function actionToCharacter(action: ActionType): CharacterName | null {
  switch (action) {
    case 'taxar': return 'chefao'
    case 'assassinar': return 'matador'
    case 'roubar': return 'policial'
    case 'trocar': return 'laranja'
    default: return null
  }
}

// Quem pode bloquear qual ação
export const BLOCK_MAP: Record<string, CharacterName[]> = {
  ajuda: ['chefao'],
  assassinar: ['politico'],
  roubar: ['policial', 'laranja'],
}

/** Mascara o game_state para um jogador: esconde cartas não reveladas dos outros */
export function maskStateForPlayer(state: GameState, playerId: string): GameState {
  const masked = structuredClone(state) as GameState
  for (const p of masked.players) {
    if (p.id !== playerId) {
      p.cards = p.cards.map((c) =>
        c.revealed ? c : { character: 'chefao' as CharacterName, revealed: false, hidden: true } as Card & { hidden?: boolean },
      )
    }
  }
  return masked
}
