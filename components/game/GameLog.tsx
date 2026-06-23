import type { LogEntry, Player } from '@/lib/game/types'
import { useEffect, useRef } from 'react'

interface GameLogProps {
  log: LogEntry[]
  players: Player[]
}

export function GameLog({ log, players }: GameLogProps) {
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [log.length])

  return (
    <div className="flex flex-col h-full">
      <h3 className="font-heading text-base text-muted-foreground mb-2 shrink-0">REGISTRO</h3>
      <div className="flex-1 overflow-y-auto flex flex-col gap-1 pr-1">
        {log.length === 0 && (
          <p className="font-sans text-xs text-muted-foreground italic">A partida começou...</p>
        )}
        {log.map((entry, i) => (
          <div key={i} className="font-sans text-xs text-muted-foreground leading-relaxed border-l-2 border-border pl-2">
            <span className="text-muted-foreground/50 mr-1">T{entry.turn}.</span>
            {entry.description}
          </div>
        ))}
        <div ref={bottomRef} />
      </div>
    </div>
  )
}
