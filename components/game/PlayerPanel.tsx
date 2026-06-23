import type { Player } from '@/lib/game/types'
import { CharacterCard } from './CharacterCard'

interface PlayerPanelProps {
  player: Player
  isMe: boolean
  isCurrentTurn: boolean
  isTarget?: boolean
  selectAsTarget?: () => void
}

export function PlayerPanel({ player, isMe, isCurrentTurn, isTarget, selectAsTarget }: PlayerPanelProps) {
  const dead = !player.alive

  return (
    <div
      onClick={selectAsTarget}
      className={`rounded-lg border p-3 flex flex-col gap-2 transition-all
        ${dead ? 'opacity-40 border-muted' : 'border-border'}
        ${isCurrentTurn && !dead ? 'border-primary bg-primary/5' : ''}
        ${isTarget ? 'border-destructive bg-destructive/10 ring-1 ring-destructive' : ''}
        ${selectAsTarget && !dead ? 'cursor-pointer hover:border-primary/70' : ''}
        ${isMe ? 'bg-muted/30' : ''}
      `}
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          {isCurrentTurn && !dead && (
            <span className="size-2 rounded-full bg-primary shrink-0 animate-pulse" />
          )}
          <span className={`font-heading text-base leading-none truncate ${isMe ? 'text-primary' : 'text-foreground'}`}>
            {player.nickname}
            {isMe && <span className="text-muted-foreground font-sans text-xs ml-1">(você)</span>}
          </span>
        </div>
        {/* Moedas */}
        <div className="flex items-center gap-1 shrink-0">
          <span className="font-sans text-xs text-muted-foreground">💰</span>
          <span className="font-heading text-lg text-accent leading-none">{player.coins}</span>
        </div>
      </div>

      {/* Cartas */}
      <div className="flex gap-2">
        {player.cards.map((card, i) => {
          const isHidden = !isMe && !card.revealed && (card as { hidden?: boolean }).hidden
          return (
            <CharacterCard
              key={i}
              character={card.character}
              revealed={card.revealed}
              hidden={isHidden}
              small
              dimmed={dead}
            />
          )
        })}
        {/* Preenche até 2 slots */}
        {player.cards.length < 2 && (
          <div className="w-14 h-20 rounded-lg border border-dashed border-border" />
        )}
      </div>

      {dead && (
        <p className="font-heading text-xs text-destructive tracking-wider text-center">ELIMINADO</p>
      )}
    </div>
  )
}
