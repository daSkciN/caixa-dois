const items = [
  'BLEFE',
  'TRAICAO',
  'PODER',
  'CORRUPCAO',
  'DELACAO',
  'GOLPE',
  'CAIXA DOIS',
  'ESQUEMA',
  'PROPINA',
  'MAFIA',
  'BLEFE',
  'TRAICAO',
  'PODER',
  'CORRUPCAO',
  'DELACAO',
  'GOLPE',
  'CAIXA DOIS',
  'ESQUEMA',
  'PROPINA',
  'MAFIA',
]

export function Ticker() {
  return (
    <div className="border-y border-border bg-primary overflow-hidden py-3">
      <div className="flex ticker-animate whitespace-nowrap">
        {items.map((item, i) => (
          <span
            key={i}
            className="mx-6 font-heading text-xl tracking-widest text-primary-foreground"
          >
            {item}
            <span className="mx-6 text-primary-foreground/50">✦</span>
          </span>
        ))}
      </div>
    </div>
  )
}
