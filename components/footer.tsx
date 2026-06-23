export function Footer() {
  return (
    <footer className="border-t border-border py-12 px-6">
      <div className="mx-auto max-w-7xl flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex flex-col items-center md:items-start gap-2">
          <span className="font-heading text-3xl tracking-widest text-foreground">CAIXA DOIS</span>
          <span className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
            Mafia Brasileira — Jogo de Cartas
          </span>
        </div>

        <nav className="flex flex-wrap justify-center gap-6">
          {['O Jogo', 'Personagens', 'Como Jogar', 'Regras'].map((item) => (
            <a
              key={item}
              href={`#${item.toLowerCase().replace(' ', '-')}`}
              className="font-mono text-xs uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors"
            >
              {item}
            </a>
          ))}
        </nav>

        <div className="flex flex-col items-center md:items-end gap-1">
          <span className="font-mono text-xs text-muted-foreground">
            Baseado em Coup ( Independence Games)
          </span>
          <span className="font-mono text-xs text-muted-foreground/50">
            Fan-made. Nao comercial.
          </span>
        </div>
      </div>

      <div className="mx-auto max-w-7xl mt-8 border-t border-border pt-8 text-center">
        <p className="font-heading text-[clamp(2rem,8vw,6rem)] leading-none tracking-widest text-border select-none">
          NADA A DECLARAR
        </p>
      </div>
    </footer>
  )
}
