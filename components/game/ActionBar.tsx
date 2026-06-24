import type { ActionType, Player, GameState } from '@/lib/game/types'

interface ActionDef {
  id: ActionType
  label: string
  shortDesc: string
  icon: string
  cost?: number
  needsTarget?: boolean
  color: 'neutral' | 'power' | 'danger'
}

const ACTIONS: ActionDef[] = [
  { id: 'renda',      label: 'Renda',         icon: '💵', shortDesc: '+1 moeda',                  color: 'neutral' },
  { id: 'ajuda',      label: 'Ajuda Externa', icon: '🏦', shortDesc: '+2 moedas',                 color: 'neutral' },
  { id: 'taxar',      label: 'Taxar',         icon: '🎩', shortDesc: '+3 moedas (Chefão)',         color: 'power'   },
  { id: 'roubar',     label: 'Roubar',        icon: '🔫', shortDesc: 'Rouba 2 moedas (Policial)', needsTarget: true, color: 'power' },
  { id: 'trocar',     label: 'Trocar',        icon: '🃏', shortDesc: 'Novas cartas (Laranja)',     color: 'power'   },
  { id: 'assassinar', label: 'Assassinar',    icon: '🗡️', shortDesc: 'Elimina influência',        needsTarget: true, cost: 3, color: 'danger' },
  { id: 'golpe',      label: 'GOLPE',         icon: '💣', shortDesc: 'Elimina influência',        needsTarget: true, cost: 7, color: 'danger' },
]

const COLOR_CLASSES = {
  neutral: {
    base: 'border-border bg-muted/30 hover:bg-muted hover:border-muted-foreground/50 text-foreground',
    label: 'text-foreground',
  },
  power: {
    base: 'border-border bg-muted/30 hover:bg-primary/10 hover:border-primary text-foreground',
    label: 'text-foreground',
  },
  danger: {
    base: 'border-destructive/40 bg-destructive/5 hover:bg-destructive/15 hover:border-destructive text-foreground',
    label: 'text-destructive',
  },
}

export function ActionBar({ myPlayer, state, onAction, targetId, setTargetId }: {
  myPlayer: Player
  state: GameState
  onAction: (action: ActionType, targetId?: string) => void
  targetId: string | null
  setTargetId: (id: string | null) => void
}) {
  const mustGolpe = myPlayer.coins >= 10

  function canAfford(a: ActionDef): boolean {
    return (a.cost ?? 0) <= myPlayer.coins
  }

  function handleClick(a: ActionDef) {
    if (!canAfford(a)) return
    if (mustGolpe && a.id !== 'golpe') return
    if (a.needsTarget && !targetId) return
    onAction(a.id, a.needsTarget ? (targetId ?? undefined) : undefined)
    setTargetId(null)
  }

  return (
    <div className="flex flex-col gap-2">
      {mustGolpe && (
        <div className="bg-destructive/10 border border-destructive/40 rounded-lg px-3 py-2">
          <p className="font-sans text-xs text-destructive">Com 10+ moedas, voce DEVE dar um Golpe!</p>
        </div>
      )}

      {targetId && (
        <div className="bg-primary/10 border border-primary/30 rounded-lg px-3 py-2 flex items-center justify-between">
          <p className="font-sans text-xs text-primary">
            Alvo selecionado: <span className="font-semibold">
              {state.players.find((p) => p.id === targetId)?.nickname}
            </span>
          </p>
          <button onClick={() => setTargetId(null)} className="font-sans text-xs text-muted-foreground hover:text-foreground">
            cancelar
          </button>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3">
        {ACTIONS.map((a) => {
          const disabled = !canAfford(a) || (mustGolpe && a.id !== 'golpe')
          const needsTargetFirst = a.needsTarget && !targetId
          const colors = COLOR_CLASSES[a.color]

          return (
            <button
              key={a.id}
              onClick={() => handleClick(a)}
              disabled={disabled}
              className={`relative flex items-center gap-4 px-4 py-4 rounded-x1 border transition-all text-left min-h-[88px]
                ${colors.base}
                ${disabled ? 'opacity-30 cursor-not-allowed !hover:bg-transparent !hover:border-border' : 'cursor-pointer'}
                ${needsTargetFirst && !disabled ? 'border-dashed opacity-60' : ''}
                ${a.id === 'golpe' ? 'col-span-2' : ''}
              `}
            >
              <span className="text-2xl shrink-0 leading-none">{a.icon}</span>
              <div className="flex-1 min-w-0">
                <p className={`font-heading text-lg md:text-xl leading-none ${colors.label}`}>{a.label}</p>
                <p className="font-sans text-xs md:text-sm text-muted-foreground leading-none mt-1 truncate">
                  {needsTargetFirst && !disabled ? 'Selecione um alvo primeiro' : a.shortDesc}
                  {a.cost ? ` · ${a.cost} moedas` : ''}
                </p>
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}
