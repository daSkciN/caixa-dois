'use client'

import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { cn } from '@/lib/utils'

const acoes = [
  {
    nome: 'Renda',
    tipo: 'Geral',
    tipoColor: 'text-muted-foreground',
    custo: '—',
    efeito: 'Pega 1 moeda do banco.',
    bloqueio: 'Nao pode ser bloqueada ou contestada.',
  },
  {
    nome: 'Apoio Estrangeiro',
    tipo: 'Geral',
    tipoColor: 'text-muted-foreground',
    custo: '—',
    efeito: 'Pega 2 moedas do banco.',
    bloqueio: 'Pode ser bloqueada pelo Politico.',
  },
  {
    nome: 'Golpe',
    tipo: 'Geral',
    tipoColor: 'text-muted-foreground',
    custo: '7 moedas',
    efeito: 'Escolhe um jogador para eliminar um de seus personagens. Obrigatorio com 10+ moedas.',
    bloqueio: 'Nao pode ser bloqueada.',
  },
  {
    nome: 'Impostos (Chefao)',
    tipo: 'Personagem',
    tipoColor: 'text-primary',
    custo: '—',
    efeito: 'Pega 3 moedas do banco.',
    bloqueio: 'Nao pode ser bloqueada. Pode ser contestada.',
  },
  {
    nome: 'Assassinato (Matador)',
    tipo: 'Personagem',
    tipoColor: 'text-primary',
    custo: '3 moedas',
    efeito: 'Elimina um personagem de qualquer jogador.',
    bloqueio: 'Pode ser bloqueada pelo Politico. Pode ser contestada.',
  },
  {
    nome: 'Desvio (Laranja)',
    tipo: 'Personagem',
    tipoColor: 'text-primary',
    custo: '—',
    efeito: 'Rouba 2 moedas (ou menos se o oponente nao tiver) de outro jogador.',
    bloqueio: 'Pode ser bloqueada pelo Laranja ou pelo Policial Corrupto. Pode ser contestada.',
  },
  {
    nome: 'Revista (Policial Corrupto)',
    tipo: 'Personagem',
    tipoColor: 'text-primary',
    custo: '—',
    efeito: 'Troca 1 ou 2 dos seus personagens com o baralho.',
    bloqueio: 'Pode ser contestada.',
  },
]

const faq = [
  {
    pergunta: 'Posso blefar ser qualquer personagem?',
    resposta: 'Sim! Voce pode agir como qualquer personagem, independente das cartas que tem. O risco e ser contestado e perder um personagem se for apanhado.',
  },
  {
    pergunta: 'O que acontece quando sou contestado com razao?',
    resposta: 'Se voce foi apanhado blefando, revela o personagem que nao tem e o perde. Se estava dizendo a verdade, o contestador e quem perde um personagem.',
  },
  {
    pergunta: 'Posso contestar um bloqueio?',
    resposta: 'Sim! Bloqueios tambem podem ser contestados. Se o bloqueador estava blefando, ele perde um personagem e a acao original acontece.',
  },
  {
    pergunta: 'O que e o Golpe?',
    resposta: 'O Golpe custa 7 moedas e forcosamente elimina um personagem de qualquer jogador. Nao pode ser bloqueado nem contestado. Com 10 moedas, e obrigatorio.',
  },
  {
    pergunta: 'Quando o jogo termina?',
    resposta: 'O jogo termina quando restar apenas um jogador com personagens vivos. Esse jogador vence.',
  },
]

function FaqItem({ pergunta, resposta }: { pergunta: string; resposta: string }) {
  const [open, setOpen] = useState(false)

  return (
    <div className="border-b border-border">
      <button
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between py-5 text-left gap-4"
      >
        <span className="font-heading text-lg tracking-wider text-foreground">{pergunta}</span>
        <ChevronDown
          className={cn('size-4 text-muted-foreground flex-shrink-0 transition-transform', open && 'rotate-180')}
        />
      </button>
      <div className={cn('overflow-hidden transition-all', open ? 'max-h-40 pb-5' : 'max-h-0')}>
        <p className="text-sm text-muted-foreground leading-relaxed">{resposta}</p>
      </div>
    </div>
  )
}

export function RulesSection() {
  return (
    <section id="regras" className="py-24 px-6 border-t border-border">
      <div className="mx-auto max-w-7xl">
        <div className="mb-16">
          <p className="font-mono text-xs uppercase tracking-[0.3em] text-primary mb-4">
            Referencia Completa
          </p>
          <h2 className="font-heading text-[clamp(3rem,8vw,7rem)] leading-none tracking-wider text-foreground text-balance">
            REGRAS
          </h2>
        </div>

        {/* Acoes table */}
        <div className="mb-20">
          <h3 className="font-heading text-3xl tracking-wider text-foreground mb-8">
            TODAS AS ACOES
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left font-mono text-xs uppercase tracking-widest text-muted-foreground py-3 pr-6">Acao</th>
                  <th className="text-left font-mono text-xs uppercase tracking-widest text-muted-foreground py-3 pr-6">Tipo</th>
                  <th className="text-left font-mono text-xs uppercase tracking-widest text-muted-foreground py-3 pr-6">Custo</th>
                  <th className="text-left font-mono text-xs uppercase tracking-widest text-muted-foreground py-3 pr-6">Efeito</th>
                  <th className="text-left font-mono text-xs uppercase tracking-widest text-muted-foreground py-3">Bloqueio / Contestacao</th>
                </tr>
              </thead>
              <tbody>
                {acoes.map((acao, i) => (
                  <tr
                    key={i}
                    className="border-b border-border/50 hover:bg-card transition-colors"
                  >
                    <td className="font-heading text-base tracking-wider text-foreground py-4 pr-6 whitespace-nowrap">
                      {acao.nome}
                    </td>
                    <td className={cn('font-mono text-xs uppercase tracking-wider py-4 pr-6 whitespace-nowrap', acao.tipoColor)}>
                      {acao.tipo}
                    </td>
                    <td className="font-mono text-xs text-muted-foreground py-4 pr-6 whitespace-nowrap">
                      {acao.custo}
                    </td>
                    <td className="text-sm text-muted-foreground py-4 pr-6 max-w-xs">
                      {acao.efeito}
                    </td>
                    <td className="text-sm text-muted-foreground py-4 max-w-xs">
                      {acao.bloqueio}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* FAQ */}
        <div className="grid lg:grid-cols-2 gap-16">
          <div>
            <h3 className="font-heading text-3xl tracking-wider text-foreground mb-8">
              DUVIDAS FREQUENTES
            </h3>
            <div>
              {faq.map((item) => (
                <FaqItem key={item.pergunta} pergunta={item.pergunta} resposta={item.resposta} />
              ))}
            </div>
          </div>

          {/* Quick ref card */}
          <div className="border border-border p-8 h-fit">
            <h3 className="font-heading text-3xl tracking-wider text-foreground mb-6">
              REFERENCIA RAPIDA
            </h3>
            <div className="flex flex-col gap-4">
              <div className="flex justify-between items-start border-b border-border pb-4">
                <span className="font-mono text-xs uppercase tracking-widest text-muted-foreground">Jogadores</span>
                <span className="font-heading text-xl tracking-wider text-foreground">2 — 6</span>
              </div>
              <div className="flex justify-between items-start border-b border-border pb-4">
                <span className="font-mono text-xs uppercase tracking-widest text-muted-foreground">Duracao</span>
                <span className="font-heading text-xl tracking-wider text-foreground">15 — 30 min</span>
              </div>
              <div className="flex justify-between items-start border-b border-border pb-4">
                <span className="font-mono text-xs uppercase tracking-widest text-muted-foreground">Moedas iniciais</span>
                <span className="font-heading text-xl tracking-wider text-foreground">2 por jogador</span>
              </div>
              <div className="flex justify-between items-start border-b border-border pb-4">
                <span className="font-mono text-xs uppercase tracking-widest text-muted-foreground">Personagens iniciais</span>
                <span className="font-heading text-xl tracking-wider text-foreground">2 por jogador</span>
              </div>
              <div className="flex justify-between items-start border-b border-border pb-4">
                <span className="font-mono text-xs uppercase tracking-widest text-muted-foreground">Golpe obrigatorio</span>
                <span className="font-heading text-xl tracking-wider text-primary">10+ moedas</span>
              </div>
              <div className="flex justify-between items-start">
                <span className="font-mono text-xs uppercase tracking-widest text-muted-foreground">Condicao de vitoria</span>
                <span className="font-heading text-xl tracking-wider text-foreground">Ultimo vivo</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
