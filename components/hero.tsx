import { ChevronDown } from 'lucide-react'

export function Hero() {
  return (
    <section className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-6 pt-20">
      {/* Background pattern */}
      <div
        className="absolute inset-0 opacity-5"
        style={{
          backgroundImage: `repeating-linear-gradient(
            0deg,
            transparent,
            transparent 60px,
            oklch(0.95 0 0 / 0.3) 60px,
            oklch(0.95 0 0 / 0.3) 61px
          ),
          repeating-linear-gradient(
            90deg,
            transparent,
            transparent 60px,
            oklch(0.95 0 0 / 0.3) 60px,
            oklch(0.95 0 0 / 0.3) 61px
          )`,
        }}
      />

      {/* Red accent line */}
      <div className="absolute top-0 left-0 right-0 h-0.5 bg-primary" />

      <div className="relative z-10 flex flex-col items-center text-center">
        <p className="mb-4 font-mono text-xs uppercase tracking-[0.3em] text-primary">
          Mafia Brasileira — Jogo de Cartas
        </p>

        <h1 className="font-heading text-[clamp(5rem,20vw,18rem)] leading-none tracking-widest text-foreground glitch-text">
          CAIXA
        </h1>
        <h1 className="font-heading text-[clamp(5rem,20vw,18rem)] leading-none tracking-widest text-primary glitch-text -mt-4 md:-mt-8">
          DOIS
        </h1>

        <p className="mt-8 max-w-xl font-sans text-base leading-relaxed text-muted-foreground text-balance">
          Blefe, traicao e poder. No submundo brasileiro, so os mais espertos sobrevivem.
          Use seus personagens, minta sem culpa e elimine todos os rivais.
        </p>

        <div className="mt-10 flex flex-col sm:flex-row items-center gap-4">
          <a
            href="/jogar"
            className="inline-flex items-center gap-2 bg-primary px-10 py-4 font-heading text-2xl tracking-widest text-primary-foreground hover:bg-primary/80 transition-all"
          >
            JOGAR AGORA
          </a>
          <a
            href="#personagens"
            className="inline-flex items-center gap-2 border border-border px-8 py-4 font-mono text-sm uppercase tracking-widest text-foreground hover:border-primary hover:text-primary transition-all"
          >
            Ver Personagens
          </a>
        </div>

        <div className="mt-16 flex items-center gap-8 font-mono text-xs uppercase tracking-widest text-muted-foreground">
          <span>2–6 Jogadores</span>
          <span className="h-4 w-px bg-border" />
          <span>15–30 Min</span>
          <span className="h-4 w-px bg-border" />
          <span>+12 Anos</span>
        </div>
      </div>

      <a
        href="#o-jogo"
        className="absolute bottom-8 flex flex-col items-center gap-2 text-muted-foreground hover:text-primary transition-colors"
        aria-label="Rolar para baixo"
      >
        <span className="font-mono text-xs uppercase tracking-widest">Descubra</span>
        <ChevronDown className="size-4 animate-bounce" />
      </a>
    </section>
  )
}
