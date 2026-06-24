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
  chefao: 'Chefao', matador: 'Matador', policial: 'Policial', laranja: 'Laranja', politico: 'Politico',
}

const ACTION_LABELS: Record<string, string> = {
  renda: 'Renda', ajuda: 'Ajuda Externa', golpe: 'Golpe', taxar: 'Taxar',
  assassinar: 'Assassinar', roubar: 'Roubar', trocar: 'Trocar Cartas',
}

const ACTION_ICONS: Record<string, string> = {
  renda: '💵', ajuda: '🏦', golpe: '💣', taxar: '🎩',
  assassinar: '🗡️', roubar: '🔫', trocar: '🃏',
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

  // ── Revelação de carta ──
  if (pending.type === 'waiting_reveal' && pending.revealPlayerId === myPlayer.id) {
    const hiddenCards = myPlayer.cards.map((c, i) => ({ ...c, i })).filter((c) => !c.revealed)
    return (
      <div className="bg-destructive/10 border border-destructive rounded-xl p-4 flex flex-col gap-3">
        <div>
          <p className="font-heading text-xl text-destructive leading-none">Voce perdeu uma influencia!</p>
          <p className="font-sans text-xs text-muted-foreground mt-1">Escolha qual carta revelar:</p>
        </div>
        <div className="flex gap-3">
          {hiddenCards.map(({ character, i }) => (
            <CharacterCard key={i} character={character} onClick={() => onReveal(i)} />
          ))}
        </div>
      </div>
    )
  }

  // ── Troca de cartas (Laranja) ──
  if (pending.type === 'waiting_exchange' && isActor) {
    const options = pending.exchangeOptions ?? []
    const toggleCard = (char: CharacterName) => {
      setSelectedExchange((prev) => {
        if (prev.includes(char)) return prev.filter((c) => c !== char)
        if (prev.length >= 2) return [prev[1], char]
        return [...prev, char]
      })
    }
    return (
      <div className="bg-card border border-primary rounded-xl p-4 flex flex-col gap-3">
        <div>
          <p className="font-heading text-xl text-primary leading-none">🃏 Escolha 2 cartas para manter:</p>
          <p className="font-sans text-xs text-muted-foreground mt-1">
            Selecionadas: {selectedExchange.length}/2
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {options.map((char, i) => (
            <CharacterCard
              key={i}
              character={char}
              selected={selectedExchange.includes(char)}
              onClick={() => toggleCard(char)}
            />
          ))}
        </div>
        <button
          disabled={selectedExchange.length !== 2}
          onClick={() => onExchange(selectedExchange as [CharacterName, CharacterName])}
          className="bg-primary text-primary-foreground font-heading text-lg py-2.5 px-6 rounded-lg disabled:opacity-40 self-start transition-all active:scale-[0.98]"
        >
          CONFIRMAR TROCA
        </button>
      </div>
    )
  }

  // ── Aguardando resposta ao bloqueio ──
  if (pending.type === 'waiting_block_response') {
    const blocker = state.players.find((p) => p.id === pending.blockerId)
    if (isActor && !alreadyResponded) {
      return (
        <div className="bg-card border border-accent rounded-xl p-4 flex flex-col gap-3">
          <div>
            <p className="font-heading text-xl text-accent leading-none">
              {blocker?.nickname} bloqueou!
            </p>
            <p className="font-sans text-xs text-muted-foreground mt-1">
              Com {pending.blockerCharacter ? CHARACTER_LABELS[pending.blockerCharacter] : '?'}. O que voce faz?
            </p>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => onBlockResponse('aceitar_bloqueio')}
              className="bg-muted hover:bg-muted/70 border border-border text-foreground font-heading text-lg py-3 rounded-lg transition-all active:scale-[0.98]"
            >
              ACEITAR
            </button>
            <button
              onClick={() => onBlockResponse('contestar_bloqueio')}
              className="bg-destructive/10 hover:bg-destructive/20 border border-destructive text-destructive font-heading text-lg py-3 rounded-lg transition-all active:scale-[0.98]"
            >
              CONTESTAR
            </button>
          </div>
        </div>
      )
    }
    const blocker2 = state.players.find((p) => p.id === pending.blockerId)
    return (
      <div className="bg-muted/20 border border-border rounded-xl px-4 py-3 flex items-center gap-2">
        <span className="size-2 rounded-full bg-muted-foreground animate-pulse shrink-0" />
        <p className="font-sans text-sm text-muted-foreground">
          {isActor
            ? 'Aguarde...'
            : `${actor?.nickname} esta respondendo ao bloqueio de ${blocker2?.nickname}...`}
        </p>
      </div>
    )
  }

  // ── Aguardando resposta à ação ──
  if (pending.type === 'waiting_responses') {
    const myResponse = pending.responses?.[myPlayer.id]
    const blockOptions = BLOCK_MAP[pending.action] ?? []
    const actionLabel = ACTION_LABELS[pending.action] ?? pending.action
    const actionIcon = ACTION_ICONS[pending.action] ?? '🎴'

    // Sou o ator — aguardando respostas
    if (isActor) {
      const waiting = Object.values(pending.responses ?? {}).filter((r) => r === null).length
      return (
        <div className="bg-muted/20 border border-border rounded-xl px-4 py-3 flex items-center gap-3">
          <span className="text-lg">{actionIcon}</span>
          <div>
            <p className="font-sans text-sm text-foreground font-medium">{actionLabel}</p>
            <p className="font-sans text-xs text-muted-foreground">
              Aguardando {waiting} jogador{waiting !== 1 ? 'es' : ''}...
            </p>
          </div>
        </div>
      )
    }

    // Ainda nao respondi
    if (!alreadyResponded && myResponse === null) {
      return (
        <div className="bg-card border-2 border-accent rounded-xl p-4 flex flex-col gap-3">
          <div>
            <p className="font-heading text-xl text-accent leading-none">
              {actionIcon} {actor?.nickname} quer {actionLabel}!
            </p>
            {target && (
              <p className="font-sans text-xs text-muted-foreground mt-1">
                Alvo: <span className="text-foreground font-semibold">{target.nickname}</span>
              </p>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => onResponse('aceitar')}
              className="flex-1 bg-muted hover:bg-muted/70 border border-border text-foreground font-heading text-base py-2.5 rounded-lg transition-all active:scale-[0.98]"
            >
              ACEITAR
            </button>
            <button
              onClick={() => onResponse('contestar')}
              className="flex-1 bg-destructive/10 hover:bg-destructive/20 border border-destructive text-destructive font-heading text-base py-2.5 rounded-lg transition-all active:scale-[0.98]"
            >
              CONTESTAR
            </button>
          </div>

          {blockOptions.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {blockOptions.map((char) => (
                <button
                  key={char}
                  onClick={() => onResponse('bloquear', char)}
                  className="flex-1 bg-primary/10 hover:bg-primary/20 border border-primary text-primary font-heading text-sm py-2.5 px-3 rounded-lg transition-all active:scale-[0.98]"
                >
                  BLOQUEAR com {CHARACTER_LABELS[char]}
                </button>
              ))}
            </div>
          )}
        </div>
      )
    }

    // Ja respondi
    return (
      <div className="bg-muted/20 border border-border rounded-xl px-4 py-3 flex items-center gap-2">
        <span className="size-2 rounded-full bg-muted-foreground animate-pulse shrink-0" />
        <p className="font-sans text-sm text-muted-foreground">Voce respondeu. Aguardando os demais...</p>
      </div>
    )
  }

  return null
}
