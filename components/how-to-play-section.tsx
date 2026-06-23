const steps = [
  {
    num: '01',
    title: 'PREPARACAO',
    description:
      'Cada jogador recebe 2 personagens secretos e 2 moedas. As cartas ficam viradas para baixo — so voce sabe quem tem.',
  },
  {
    num: '02',
    title: 'SUA VEZ',
    description:
      'Escolha uma acao: Renda (1 moeda), Apoio Estrangeiro (2 moedas), Golpe (paga 7 moedas para eliminar alguem) ou use o poder de um personagem — mesmo que voce nao o tenha.',
  },
  {
    num: '03',
    title: 'DESAFIO',
    description:
      'Qualquer jogador pode contestar sua acao. Se voce estava blefando, perde um personagem. Se estava falando a verdade, o contestador perde um.',
  },
  {
    num: '04',
    title: 'BLOQUEIO',
    description:
      'Alguns personagens podem bloquear acoes. O bloqueador tambem pode ser contestado — a tensao nunca para.',
  },
  {
    num: '05',
    title: 'ELIMINACAO',
    description:
      'Perde os dois personagens? Voce esta fora do jogo. O ultimo sobrevivente vence e controla tudo.',
  },
  {
    num: '06',
    title: 'GOLPE OBRIGATORIO',
    description:
      'Com 10 ou mais moedas, voce DEVE dar um Golpe na sua proxima vez. Poder demais atrai atencao.',
  },
]

export function HowToPlaySection() {
  return (
    <section id="como-jogar" className="py-24 px-6 border-t border-border bg-card">
      <div className="mx-auto max-w-7xl">
        <div className="mb-16">
          <p className="font-mono text-xs uppercase tracking-[0.3em] text-primary mb-4">
            Aprenda em 5 minutos
          </p>
          <h2 className="font-heading text-[clamp(3rem,8vw,7rem)] leading-none tracking-wider text-foreground text-balance">
            COMO JOGAR
          </h2>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-px bg-border">
          {steps.map((step) => (
            <div key={step.num} className="bg-card p-8 flex flex-col gap-4 group hover:bg-primary/5 transition-colors">
              <span className="font-heading text-6xl leading-none tracking-wider text-border group-hover:text-primary/30 transition-colors">
                {step.num}
              </span>
              <h3 className="font-heading text-2xl tracking-wider text-foreground">
                {step.title}
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
