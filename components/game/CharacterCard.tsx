import Image from 'next/image'
import type { CharacterName } from '@/lib/game/types'

const CHARACTER_LABELS: Record<CharacterName, string> = {
  chefao: 'Chefão',
  matador: 'Matador',
  policial: 'Policial',
  laranja: 'Laranja',
  politico: 'Político',
}

interface CharacterCardProps {
  character: CharacterName
  revealed?: boolean
  hidden?: boolean     // carta do oponente — frente oculta
  small?: boolean
  onClick?: () => void
  selected?: boolean
  dimmed?: boolean
}

export function CharacterCard({ character, revealed, hidden, small, onClick, selected, dimmed }: CharacterCardProps) {
  const size = small ? 'w-[72px] h-[104px]' : 'w-32 h-48 md:w-36 md:h-52'

  if (hidden) {
    return (
      <div className={`${size} rounded-lg border-2 border-border bg-muted flex items-center justify-center ${dimmed ? 'opacity-30' : ''}`}>
        <span className="font-heading text-5xl text-muted-foreground">?</span>
      </div>
    )
  }

  return (
    <button
      onClick={onClick}
      disabled={!onClick}
      className={`${size} rounded-lg overflow-hidden border-2 transition-all relative
        ${revealed ? 'border-muted opacity-40 grayscale' : 'border-border'}
        ${selected ? 'border-primary ring-2 ring-primary scale-105' : ''}
        ${dimmed ? 'opacity-30' : ''}
        ${onClick ? 'cursor-pointer hover:border-primary hover:scale-105' : 'cursor-default'}
      `}
    >
      <Image
        src={`/${character}.png`}
        alt={CHARACTER_LABELS[character]}
        fill
        className="object-cover"
      />
      {revealed && (
        <div className="absolute inset-0 bg-background/60 flex items-end justify-center pb-1">
          <span className="font-sans text-xs text-destructive font-bold uppercase tracking-wider">
            Revelada
          </span>
        </div>
      )}
      {!revealed && !hidden && (
        <div className="absolute bottom-0 inset-x-0 bg-background/70 py-0.5">
          <p className="font-heading text-[20px] text-center text-foreground leading-none">
            {CHARACTER_LABELS[character]}
          </p>
        </div>
      )}
    </button>
  )
}
