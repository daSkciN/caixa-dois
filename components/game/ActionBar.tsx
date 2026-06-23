import type { ActionType, Player, GameState } from '@/lib/game/types'

interface ActionBarProps {
  myPlayer: Player
  state: GameState
  onAction: (action: ActionType, targetId?: string) => void
  targetId: string | null
  setTargetId: (id: string | null) => void
}

const ACTIONS: { id: ActionType; label: string; cost?: number; needsTarget?: boolean; description: string }[] = [
  { id: 'renda', label: 'Renda', description: '+1 moeda. Incontestável.' },
  { id: 'ajuda', label: 'Ajuda Externa', description: '+2 moedas. Bloqueável pelo Chefão.' },
  { id: 'golpe', label: 'GOLPE', cost: 7, needsTarget: true, description: '7 moedas. Elimina influência. Incontestável.' },
  { id: 'taxar', label: 'Taxar', cost: 0, description: '+3 moedas. Requer Chefão (blefável).' },
  { id: 'assassinar', label: 'Assassinar', cost: 3, needsTarget: true, description: '3 moedas. Elimina influência. Requer Matador.' },
  { id: 'roubar', label: 'Roubar', needsTarget: true, description: 'Rouba 2 moedas. Requer Policial.' },
  { id: 'trocar', label: 'Trocar Cartas', description: 'Troca influências. Requer Laranja.' },
]

export function ActionBar({ myPlayer, state, onAction, targetId, setTargetId }: ActionBarProps) {
  const mustGolpe = myPlayer.coins >= 10

  function canAfford(action: typeof ACTIONS[0]): boolean {
    if (action.cost === undefined) return true
    return myPlayer.coins >= (action.cost ?? 0)
  }

  function handleClick(action: typeof ACTIONS[0]) {
    if (!canAfford(action)) return
    if (mustGolpe && action.id !== 'golpe') return

    if (action.needsTarget && !targetId) {
      // Avisar para selecionar alvo
      return
    }
    onAction(action.id, action.needsTarget ? (targetId ?? undefined) : undefined)
    setTargetId(null)
  }

  return (
    <div className="flex flex-col gap-3">
      {mustGolpe && (
        <p className="font-sans text-sm text-destructive bg-destructive/10 border border-destructive/30 rounded px-3 py-2">
          Com 10+ moedas, você DEVE dar um Golpe!
        </p>
      )}

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
        {ACTIONS.map((action) => {
          const disabled = !canAfford(action) || (mustGolpe && action.id !== 'golpe')
          const needsTarget = action.needsTarget && !targetId
          const isGolpe = action.id === 'golpe'

          return (
            <button
              key={action.id}
              onClick={() => handleClick(action)}
              disabled={disabled}
              title={action.description}
              className={`relative flex flex-col items-start px-3 py-2 rounded border transition-all text-left group
                ${isGolpe
                  ? 'border-destructive bg-destructive/10 hover:bg-destructive/20 text-destructive'
                  : 'border-border bg-muted/30 hover:bg-muted hover:border-primary text-foreground'
                }
                ${disabled ? 'opacity-30 cursor-not-allowed hover:bg-transparent hover:border-border' : 'cursor-pointer'}
                ${needsTarget ? 'border-dashed border-accent' : ''}
              `}
            >
              <span className={`font-heading text-base leading-none ${isGolpe ? 'text-destructive' : ''}`}>
                {action.label}
              </span>
              {action.cost !== undefined && action.cost > 0 && (
                <span className="font-sans text-xs text-muted-foreground mt-0.5">{action.cost} moedas</span>
              )}
              {needsTarget && (
                <span className="font-sans text-[10px] text-accent mt-0.5">Selecione um alvo ↑</span>
              )}
              {/* Tooltip */}
              <span className="absolute -top-8 left-0 bg-popover border border-border text-popover-foreground text-xs rounded px-2 py-1 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10 font-sans">
                {action.description}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
