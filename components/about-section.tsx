import { Eye, Skull, Zap } from 'lucide-react'

const pillars = [
  {
    icon: Eye,
    title: 'BLEFE',
    description:
      'Voce sempre tem dois personagens na mao. Mas pode agir como qualquer um — mesmo que nao os tenha. O problema e que os outros podem contestar.',
  },
  {
    icon: Zap,
    title: 'PODER',
    description:
      'Cada personagem tem habilidades unicas. Use-as com sabedoria para acumular moedas, roubar dos outros e proteger sua influencia.',
  },
  {
    icon: Skull,
    title: 'ELIMINACAO',
    description:
      'Perca os dois personagens e voce esta fora. O ultimo jogador com influencia no jogo vence — e leva tudo.',
  },
]

export function AboutSection() {
  return (
    <section id="o-jogo" className="py-24 px-6">
      <div className="mx-auto max-w-7xl">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          {/* Left */}
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.3em] text-primary mb-4">
              O Conceito
            </p>
            <h2 className="font-heading text-[clamp(3rem,8vw,7rem)] leading-none tracking-wider text-foreground mb-8 text-balance">
              NINGUEM E O QUE PARECE
            </h2>
            <p className="text-muted-foreground leading-relaxed mb-6">
              Caixa Dois e um jogo de deducao social para 2 a 6 jogadores, inspirado no classico
              Coup. No submundo da mafia brasileira, cada jogador controla dois personagens secretos
              e tenta eliminar a influencia dos rivais.
            </p>
            <p className="text-muted-foreground leading-relaxed">
              O detalhe: voce pode fingir ser qualquer personagem — mesmo que nao o tenha na mao.
              Minta, blefe e desafie os outros. Mas cuidado: uma mentira descoberta tem preco.
            </p>

            <div className="mt-10 border-l-2 border-primary pl-6">
              <p className="font-heading text-2xl tracking-wider text-foreground">
                &ldquo;NA POLITICA BRASILEIRA, TODO MUNDO TEM UMA CAIXA DOIS.&rdquo;
              </p>
            </div>
          </div>

          {/* Right — pillars */}
          <div className="flex flex-col gap-6">
            {pillars.map((pillar) => (
              <div
                key={pillar.title}
                className="flex gap-6 border border-border p-6 hover:border-primary transition-colors group"
              >
                <div className="flex-shrink-0 flex items-center justify-center size-12 border border-border group-hover:border-primary group-hover:bg-primary/10 transition-all">
                  <pillar.icon className="size-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-heading text-2xl tracking-wider text-foreground mb-2">
                    {pillar.title}
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {pillar.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
