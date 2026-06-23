'use client'

import { useState } from 'react'

interface WaitingRoomProps {
  code: string
  players: { id: string; nickname: string; seat: number }[]
  myPlayerId: string
  isHost: boolean
  onStart: () => void
}

export function WaitingRoom({ code, players, myPlayerId, isHost, onStart }: WaitingRoomProps) {
  const [copied, setCopied] = useState(false)
  const [starting, setStarting] = useState(false)

  const shareUrl = typeof window !== 'undefined' ? `${window.location.origin}/jogar?code=${code}` : ''

  async function copyLink() {
    await navigator.clipboard.writeText(shareUrl)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  async function handleStart() {
    setStarting(true)
    await onStart()
    setStarting(false)
  }

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center px-4 py-12">
      {/* Título */}
      <div className="mb-8 text-center">
        <h1 className="font-heading text-5xl md:text-7xl leading-none">
          <span className="text-foreground">CAIXA</span>{' '}
          <span className="text-primary">DOIS</span>
        </h1>
        <p className="font-sans text-muted-foreground text-sm mt-1 tracking-widest uppercase">Sala de espera</p>
      </div>

      <div className="w-full max-w-md flex flex-col gap-4">
        {/* Código da sala */}
        <div className="bg-card border border-border rounded-lg p-5 flex flex-col gap-3">
          <p className="font-sans text-xs text-muted-foreground uppercase tracking-widest">Código da sala</p>
          <div className="flex items-center gap-3">
            <span className="font-heading text-4xl tracking-[0.2em] text-primary flex-1">{code}</span>
            <button
              onClick={copyLink}
              className="bg-muted hover:bg-muted/70 border border-border text-foreground font-sans text-sm px-4 py-2 rounded transition-colors"
            >
              {copied ? 'Copiado!' : 'Copiar link'}
            </button>
          </div>
          <p className="font-sans text-xs text-muted-foreground">
            Compartilhe este código ou link para convidar jogadores.
          </p>
        </div>

        {/* Lista de jogadores */}
        <div className="bg-card border border-border rounded-lg p-5 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <p className="font-sans text-xs text-muted-foreground uppercase tracking-widest">Jogadores</p>
            <p className="font-sans text-xs text-muted-foreground">{players.length}/6</p>
          </div>

          <div className="flex flex-col gap-2">
            {players.map((p) => (
              <div
                key={p.id}
                className={`flex items-center gap-3 px-3 py-2 rounded border ${
                  p.id === myPlayerId ? 'border-primary bg-primary/5' : 'border-border bg-muted/20'
                }`}
              >
                <div className={`size-2 rounded-full ${p.id === myPlayerId ? 'bg-primary' : 'bg-muted-foreground'}`} />
                <span className={`font-heading text-lg leading-none ${p.id === myPlayerId ? 'text-primary' : 'text-foreground'}`}>
                  {p.nickname}
                </span>
                {p.id === myPlayerId && (
                  <span className="font-sans text-xs text-muted-foreground ml-auto">você</span>
                )}
              </div>
            ))}

            {/* Slots vazios */}
            {Array.from({ length: Math.max(0, 2 - players.length) }).map((_, i) => (
              <div key={`empty-${i}`} className="flex items-center gap-3 px-3 py-2 rounded border border-dashed border-border">
                <div className="size-2 rounded-full bg-muted" />
                <span className="font-sans text-sm text-muted-foreground/50 italic">Aguardando jogador...</span>
              </div>
            ))}
          </div>
        </div>

        {/* Ações */}
        {isHost ? (
          <div className="flex flex-col gap-2">
            <button
              onClick={handleStart}
              disabled={players.length < 2 || starting}
              className="bg-primary hover:bg-primary/90 text-primary-foreground font-heading text-2xl tracking-wider py-4 rounded transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {starting ? 'INICIANDO...' : 'INICIAR PARTIDA'}
            </button>
            {players.length < 2 && (
              <p className="font-sans text-xs text-muted-foreground text-center">
                Aguarde pelo menos 1 outro jogador entrar.
              </p>
            )}
          </div>
        ) : (
          <div className="bg-muted/30 border border-border rounded-lg px-5 py-4 text-center">
            <p className="font-sans text-sm text-muted-foreground">
              Aguardando o dono da sala iniciar a partida...
            </p>
          </div>
        )}

        <a href="/" className="text-center font-sans text-xs text-muted-foreground hover:text-foreground transition-colors">
          ← Sair da sala
        </a>
      </div>
    </div>
  )
}
