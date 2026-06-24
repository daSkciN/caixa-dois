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
      role={selectAsTarget ? 'button' : undefined}
      tabIndex={selectAsTarget ? 0 : undefined}
      onKeyDown={(e) => { if (selectAsTarget && (e.key === 'Enter' || e.key === ' ')) selectAsTarget() }}
      aria-pressed={isTarget}
      className={`rounded-xl border p-4 flex flex-col gap-2 transition-all select-none
        ${dead ? 'opacity-40 border-muted' : 'border-border'}
        ${isCurrentTurn && !dead ? 'border-primary bg-primary/5 shadow-[0_0_12px_rgba(var(--primary-rgb),0.15)]' : ''}
        ${isTarget ? 'border-destructive bg-destructive/10 ring-1 ring-destructive' : ''}
        ${selectAsTarget && !dead ? 'cursor-pointer hover:border-primary/70 active:scale-[0.98]' : ''}
        ${isMe ? 'bg-card' : 'bg-muted/10'}
      `}
    >
      {/* Nome + moedas */}
      <div className="flex items-center justify-between gap-1">
        <div className="flex items-center gap-1.5 min-w-0">
          {isCurrentTurn && !dead && (
            <span className="size-1.5 rounded-full bg-primary shrink-0 animate-pulse" />
          )}
          {isTarget && (
            <span className="size-1.5 rounded-full bg-destructive shrink-0" />
          )}
          <span className={`font-heading text-lg leading-none truncate ${isMe ? 'text-primary' : 'text-foreground'}`}>
            {player.nickname}
          </span>
        </div>
        <div className="flex items-center gap-0.5 shrink-0 bg-muted rounded-full px-1.5 py-0.5">
          <span className="font-sans text-[12px]">💰</span>
          <span className="font-heading text-lg text-accent leading-none">{player.coins}</span>
        </div>
      </div>

      {/* Cartas */}
      <div className="flex gap-1.5">
        {player.cards.map((card, i) => {
          const hidden = !isMe && !card.revealed && (card as { hidden?: boolean }).hidden
          return (
            <CharacterCard
              key={i}
              character={card.character}
              revealed={card.revealed}
              hidden={hidden}
              small
              dimmed={dead}
            />
          )
        })}
        {player.cards.length < 2 && (
          <div className="w-12 h-[68px] rounded-lg border border-dashed border-border opacity-30" />
        )}
      </div>

      {/* Status */}
      {dead && (
        <p className="font-heading text-[14px] text-destructive tracking-widest text-center leading-none">
          ELIMINADO
        </p>
      )}
      {isTarget && !dead && (
        <p className="font-sans text-[14px] text-destructive text-center leading-none font-semibold">
          Alvo selecionado
        </p>
      )}
      {selectAsTarget && !dead && !isTarget && (
        <p className="font-sans text-[14px] text-muted-foreground/60 text-center leading-none">
          clique para mirar
        </p>
      )}
    </div>
  )
}
