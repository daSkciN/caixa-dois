import type { GameState, Player, CharacterName } from '@/lib/game/types'
import { BLOCK_MAP } from '@/lib/game/engine'
import { CharacterCard } from './CharacterCard'
import { useState } from 'react'

interface PendingPanelProps {
  state: GameState
  myPlayer: Player | undefined
  onResponse: (response: 'aceitar' | 'contestar' | 'bloquear', blockCharacter?: CharacterName) => void
  onBlockResponse: (response: 'aceitar_bloqueio' | 'contestar_bloqueio', cardIndex?: number) => void
  onReveal: (cardIndex: number) => void
  onExchange: (kept: [CharacterName, CharacterName]) => void
}

const CHARACTER_LABELS: Record<CharacterName, string> = {
  chefao: 'Chefão', matador: 'Matador', policial: 'Policial', laranja: 'Laranja', politico: 'Político',
}

const ACTION_LABELS: Record<string, string> = {
  renda: 'Renda', ajuda: 'Ajuda Externa', golpe: 'Golpe', taxar: 'Taxar',
  assassinar: 'Assassinar', roubar: 'Roubar', trocar: 'Trocar Cartas',
}

export function PendingPanel({ state, myPlayer, onResponse, onBlockResponse, onReveal, onExchange }: PendingPanelProps) {
  const pending = state.pending
  const [selectedExchange, setSelectedExchange] = useState<CharacterName[]>([])

  if (!pending || !myPlayer) return null

  const actor = state.players.find((p) => p.id === pending.actorId)
  const target = pending.targetId ? state.players.find((p) => p.id === pending.targetId) : null
  const isActor = myPlayer.id === pending.actorId
  const isTarget = myPlayer.id === pending.targetId
  const alreadyResponded = pending.responses?.[myPlayer.id] !== null && pending.responses?.[myPlayer.id] !== undefined

  // Revelação de carta
  if (pending.type === 'waiting_reveal' && pending.revealPlayerId === myPlayer.id) {
    const hiddenCards = myPlayer.cards.map((c, i) => ({ ...c, i })).filter((c) => !c.revealed)
    return (
      <div className="bg-destructive/10 border border-destructive rounded-lg p-4 flex flex-col gap-3">
        <p className="font-heading text-xl text-destructive">Você perdeu uma influência!</p>
        <p className="font-sans text-sm text-muted-foreground">Escolha qual carta revelar:</p>
        <div className="flex gap-3">
          {hiddenCards.map(({ character, i }) => (
            <button key={i} onClick={() => onReveal(i)}>
              <CharacterCard character={character} onClick={() => onReveal(i)} />
            </button>
          ))}
        </div>
      </div>
    )
  }

  // Troca de cartas (Laranja)
  if (pending.type === 'waiting_exchange' && isActor) {
    const options = pending.exchangeOptions ?? []
    const selectCard = (char: CharacterName) => {
      setSelectedExchange((prev) => {
        if (prev.includes(char)) return prev.filter((c) => c !== char)
        if (prev.length >= 2) return [prev[1], char]
        return [...prev, char]
      })
    }
    return (
      <div className="bg-card border border-primary rounded-lg p-4 flex flex-col gap-3">
        <p className="font-heading text-xl text-primary">Escolha 2 cartas para manter:</p>
        <div className="flex flex-wrap gap-3">
          {options.map((char, i) => (
            <CharacterCard
              key={i}
              character={char}
              selected={selectedExchange.includes(char)}
              onClick={() => selectCard(char)}
            />
          ))}
        </div>
        <button
          disabled={selectedExchange.length !== 2}
          onClick={() => onExchange(selectedExchange as [CharacterName, CharacterName])}
          className="bg-primary text-primary-foreground font-heading text-xl py-2 px-6 rounded disabled:opacity-40 self-start"
        >
          CONFIRMAR TROCA
        </button>
      </div>
    )
  }

  // Aguardando resposta ao bloqueio (só o ator responde)
  if (pending.type === 'waiting_block_response') {
    const blocker = state.players.find((p) => p.id === pending.blockerId)
    if (isActor && !alreadyResponded) {
      return (
        <div className="bg-card border border-accent rounded-lg p-4 flex flex-col gap-3">
          <p className="font-heading text-xl text-accent">
            {blocker?.nickname} bloqueou sua ação com{' '}
            <span className="text-primary">{pending.blockerCharacter ? CHARACTER_LABELS[pending.blockerCharacter] : '?'}</span>!
          </p>
          <div className="flex gap-3">
            <button
              onClick={() => onBlockResponse('aceitar_bloqueio')}
              className="flex-1 bg-muted hover:bg-muted/70 border border-border text-foreground font-heading text-lg py-2 rounded"
            >
              ACEITAR
            </button>
            <button
              onClick={() => onBlockResponse('contestar_bloqueio')}
              className="flex-1 bg-destructive/20 hover:bg-destructive/30 border border-destructive text-destructive font-heading text-lg py-2 rounded"
            >
              CONTESTAR BLOQUEIO
            </button>
          </div>
        </div>
      )
    }
    return (
      <div className="bg-card border border-border rounded-lg p-4">
        <p className="font-sans text-sm text-muted-foreground">
          {isActor ? 'Aguarde...' : `Aguardando ${actor?.nickname} responder ao bloqueio de ${blocker?.nickname}...`}
        </p>
      </div>
    )
  }

  // Aguardando resposta à ação
  if (pending.type === 'waiting_responses') {
    const myResponse = pending.responses?.[myPlayer.id]
    const blockOptions = BLOCK_MAP[pending.action] ?? []

    if (isActor) {
      const otherResponses = Object.entries(pending.responses ?? {})
      const waiting = otherResponses.filter(([, r]) => r === null).length
      return (
        <div className="bg-card border border-primary/40 rounded-lg p-4">
          <p className="font-sans text-sm text-muted-foreground">
            Sua ação <span className="text-primary font-semibold">{ACTION_LABELS[pending.action]}</span> está aguardando resposta...{' '}
            <span className="text-muted-foreground">({waiting} jogador{waiting !== 1 ? 'es' : ''} ainda não responderam)</span>
          </p>
        </div>
      )
    }

    if (!isActor && !alreadyResponded && myResponse === null) {
      return (
        <div className="bg-card border border-accent rounded-lg p-4 flex flex-col gap-3">
          <p className="font-heading text-xl text-accent">
            {actor?.nickname} quer{' '}
            <span className="text-primary">{ACTION_LABELS[pending.action]}</span>
            {target ? ` em ${target.nickname}` : ''}!
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => onResponse('aceitar')}
              className="bg-muted hover:bg-muted/70 border border-border text-foreground font-heading text-base py-2 px-4 rounded"
            >
              ACEITAR
            </button>
            <button
              onClick={() => onResponse('contestar')}
              className="bg-destructive/20 hover:bg-destructive/30 border border-destructive text-destructive font-heading text-base py-2 px-4 rounded"
            >
              CONTESTAR
            </button>
            {blockOptions.map((char) => (
              <button
                key={char}
                onClick={() => onResponse('bloquear', char)}
                className="bg-primary/10 hover:bg-primary/20 border border-primary text-primary font-heading text-base py-2 px-4 rounded"
              >
                BLOQUEAR ({CHARACTER_LABELS[char]})
              </button>
            ))}
          </div>
        </div>
      )
    }

    if (alreadyResponded || (myResponse !== null && myResponse !== undefined)) {
      return (
        <div className="bg-card border border-border rounded-lg p-4">
          <p className="font-sans text-sm text-muted-foreground">
            Você respondeu. Aguardando os demais...
          </p>
        </div>
      )
    }
  }

  return null
}
