'use client'

import { useState } from 'react'
import Image from 'next/image'
import { cn } from '@/lib/utils'

const characters = [
  {
    id: 'chefao',
    name: 'CHEFAO',
    role: 'O Padrinho',
    image: '/chefao.png',
    color: 'oklch(0.55 0.22 25)',
    colorClass: 'text-primary border-primary',
    bgClass: 'bg-primary/10',
    acao: 'Impostos',
    acaoDesc: 'Cobra 3 moedas do banco — ninguem pode bloquear.',
    bloqueio: 'Extorsao',
    bloqueioDesc: 'Bloqueia qualquer tentativa de Apoio Estrangeiro.',
    frases: ['"Eu nao faco ameacas. Faco promessas."',],
  },
  {
    id: 'matador',
    name: 'MATADOR',
    role: 'O Sicario',
    image: '/matador.png',
    color: 'oklch(0.45 0 0)',
    colorClass: 'text-foreground border-foreground',
    bgClass: 'bg-foreground/5',
    acao: 'Assassinato',
    acaoDesc: 'Paga 3 moedas para eliminar um personagem do oponente.',
    bloqueio: '—',
    bloqueioDesc: 'Nao bloqueia nada. So mata.',
    frases: ['"Trabalho limpo. Sem testemunhas."'],
  },
  {
    id: 'politico',
    name: 'POLITICO',
    role: 'O Vereador',
    image: '/politico.png',
    color: 'oklch(0.72 0.15 85)',
    colorClass: 'text-accent border-accent',
    bgClass: 'bg-accent/10',
    acao: 'Apoio Estrangeiro',
    acaoDesc: 'Pega 2 moedas do banco sem restricoes, via "cooperacao internacional".',
    bloqueio: 'Cpi',
    bloqueioDesc: 'Pode bloquear o Assassinato com um processo judicial.',
    frases: ['"Nao e corrupcao, e otimizacao de recursos."'],
  },
  {
    id: 'laranja',
    name: 'LARANJA',
    role: 'O Testa de Ferro',
    image: '/laranja.png',
    color: 'oklch(0.70 0.18 55)',
    colorClass: 'text-orange-400 border-orange-400',
    bgClass: 'bg-orange-400/10',
    acao: 'Desvio',
    acaoDesc: 'Rouba 2 moedas de outro jogador sem deixar rastros.',
    bloqueio: 'Contador de Blefe',
    bloqueioDesc: 'Pode bloquear o Desvio com documentacao falsa.',
    frases: ['"Meu nome nao esta em nada. Eu juro."'],
  },
  {
    id: 'policial',
    name: 'POLICIAL CORRUPTO',
    role: 'O Delegado',
    image: '/policial.png',
    color: 'oklch(0.55 0.15 250)',
    colorClass: 'text-blue-400 border-blue-400',
    bgClass: 'bg-blue-400/10',
    acao: 'Revista',
    acaoDesc: 'Troca um ou dois personagens com o baralho — "investigacao preventiva".',
    bloqueio: 'Impunidade',
    bloqueioDesc: 'Bloqueia o Desvio com "investigacao em andamento".',
    frases: ['"A lei sou eu. Por enquanto."'],
  },
]

export function CharactersSection() {
  const [active, setActive] = useState(characters[0].id)
  const current = characters.find((c) => c.id === active)!

  return (
    <section id="personagens" className="py-24 px-6 border-t border-border">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-16">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.3em] text-primary mb-4">
              O Elenco
            </p>
            <h2 className="font-heading text-[clamp(3rem,8vw,7rem)] leading-none tracking-wider text-foreground text-balance">
              OS PERSONAGENS
            </h2>
          </div>
          <p className="max-w-sm text-sm text-muted-foreground leading-relaxed">
            Cada personagem tem poderes exclusivos. Voce recebe dois — mas pode fingir ter qualquer um.
          </p>
        </div>

        {/* Character tabs */}
        <div className="flex flex-wrap gap-2 mb-12">
          {characters.map((char) => (
            <button
              key={char.id}
              onClick={() => setActive(char.id)}
              className={cn(
                'font-heading text-lg tracking-wider px-5 py-2 border transition-all',
                active === char.id
                  ? `${char.colorClass} ${char.bgClass}`
                  : 'border-border text-muted-foreground hover:border-foreground hover:text-foreground'
              )}
            >
              {char.name}
            </button>
          ))}
        </div>

        {/* Active character detail */}
        <div className="grid lg:grid-cols-2 gap-12 items-start">
          {/* Image */}
          <div className="relative">
            <div
              className={cn(
                'relative overflow-hidden border-2',
                current.colorClass
              )}
              style={{ aspectRatio: '3/4' }}
            >
              <Image
                src={current.image}
                alt={current.name}
                fill
                className="object-cover object-top card-hover"
                sizes="(max-width: 768px) 100vw, 50vw"
              />
              {/* Overlay bottom */}
              <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-background to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-6">
                <p
                  className={cn('font-mono text-xs uppercase tracking-widest', current.colorClass.split(' ')[0])}
                >
                  {current.role}
                </p>
              </div>
            </div>
            {/* Corner accent */}
            <div
              className={cn('absolute -top-2 -right-2 size-8 border-t-2 border-r-2', current.colorClass.split(' ')[1])}
            />
            <div
              className={cn('absolute -bottom-2 -left-2 size-8 border-b-2 border-l-2', current.colorClass.split(' ')[1])}
            />
          </div>

          {/* Info */}
          <div className="flex flex-col gap-8">
            <div>
              <h3 className="font-heading text-[clamp(3rem,6vw,6rem)] leading-none tracking-wider text-foreground">
                {current.name}
              </h3>
              <p className={cn('font-mono text-sm uppercase tracking-widest mt-2', current.colorClass.split(' ')[0])}>
                {current.role}
              </p>
            </div>

            <blockquote className="border-l-2 pl-6 border-border">
              <p className="font-heading text-xl tracking-wide text-muted-foreground italic">
                {current.frases[0]}
              </p>
            </blockquote>

            <div className="grid grid-cols-1 gap-4">
              <div className={cn('border p-5', current.colorClass.split(' ')[1])}>
                <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground mb-1">
                  Acao
                </p>
                <p className={cn('font-heading text-2xl tracking-wider mb-2', current.colorClass.split(' ')[0])}>
                  {current.acao}
                </p>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {current.acaoDesc}
                </p>
              </div>

              <div className="border border-border p-5">
                <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground mb-1">
                  Bloqueio
                </p>
                <p className="font-heading text-2xl tracking-wider text-foreground mb-2">
                  {current.bloqueio}
                </p>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {current.bloqueioDesc}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* All characters mini cards */}
        <div className="mt-16 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {characters.map((char) => (
            <button
              key={char.id}
              onClick={() => setActive(char.id)}
              className={cn(
                'relative overflow-hidden border text-left transition-all card-hover',
                active === char.id ? `border-2 ${char.colorClass.split(' ')[1]}` : 'border-border',
              )}
              style={{ aspectRatio: '2/3' }}
            >
              <Image
                src={char.image}
                alt={char.name}
                fill
                className="object-cover object-top"
                sizes="200px"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background via-background/30 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-3">
                <p className="font-heading text-sm tracking-wider text-foreground leading-tight">
                  {char.name}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
