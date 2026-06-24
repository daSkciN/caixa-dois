'use client'

import { useState } from 'react'
import Image from 'next/image'

interface WaitingRoomProps {
  code: string
  players: { id: string; nickname: string; seat: number; player_token?: string }[]
  myPlayerId: string
  isHost: boolean
  onStart: () => void
}

const MAX_PLAYERS = 6
// Ângulos para até 6 assentos ao redor do círculo (em graus, começa do topo)
const SEAT_ANGLES = [270, 330, 30, 90, 150, 210]

const AVATARES = ['chefao', 'matador', 'policial', 'laranja', 'politico', 'chefao']

export function WaitingRoom({ code, players, myPlayerId, isHost, onStart }: WaitingRoomProps) {
  const [copied, setCopied] = useState(false)
  const [starting, setStarting] = useState(false)

  const shareUrl = typeof window !== 'undefined' ? `${window.location.origin}/jogar?code=${code}` : ''

  async function copyLink() {
    await navigator.clipboard.writeText(shareUrl)
    setCopied(true)
    setTimeout(() => setCopied(false), 2500)
  }

  async function handleStart() {
    setStarting(true)
    await onStart()
    setStarting(false)
  }

  // Ordena por assento para posicionamento consistente
  const sorted = [...players].sort((a, b) => a.seat - b.seat)

  // Raio do círculo (relativo ao container 400x400)
  const R = 150
  const CX = 200
  const CY = 200

  return (
    <div className="h-screen bg-background flex flex-col items-center justify-center gap-4 overflow-hidden px-4">
      {/* Logo */}
      <div className="text-center shrink-0">
        <h1 className="font-heading text-5xl md:text-7xl leading-none">
          <span className="text-foreground">CAIXA</span>{' '}
          <span className="text-primary">DOIS</span>
        </h1>
        <p className="font-sans text-muted-foreground text-xs mt-1 tracking-widest uppercase">
          Sala de espera
        </p>
      </div>

      {/* Roda de amigos */}
      <div className="relative w-[400px] h-[400px] shrink-0">
        {/* Mesa central */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="size-28 rounded-full bg-card border-2 border-border flex flex-col items-center justify-center shadow-lg">
            <span className="font-heading text-xs text-muted-foreground tracking-widest">CÓDIGO</span>
            <span className="font-heading text-3xl text-primary tracking-widest leading-none">{code}</span>
            <span className="font-sans text-[10px] text-muted-foreground mt-0.5">{players.length}/{MAX_PLAYERS}</span>
          </div>
        </div>

        {/* Trilha circular (decorativa) */}
        <svg className="absolute inset-0 w-full h-full" viewBox="0 0 400 400" aria-hidden="true">
          <circle cx={CX} cy={CY} r={R} fill="none" stroke="currentColor" strokeWidth="1" className="text-border opacity-50" strokeDasharray="6 4" />
        </svg>

        {/* Assentos */}
        {Array.from({ length: MAX_PLAYERS }).map((_, seatIndex) => {
          const angleDeg = SEAT_ANGLES[seatIndex]
          const angleRad = (angleDeg * Math.PI) / 180
          const x = CX + R * Math.cos(angleRad)
          const y = CY + R * Math.sin(angleRad)

          const player = sorted.find((p) => p.seat === seatIndex)
          const isMe = player?.player_token === myPlayerId || player?.id === myPlayerId
          const isEmpty = !player

          return (
            <div
              key={seatIndex}
              className="absolute -translate-x-1/2 -translate-y-1/2"
              style={{ left: x, top: y }}
            >
              {isEmpty ? (
                // Assento vazio
                <div className="size-16 rounded-full border-2 border-dashed border-muted-foreground/30 bg-muted/10 flex items-center justify-center">
                  <span className="font-sans text-[10px] text-muted-foreground/40">livre</span>
                </div>
              ) : (
                // Jogador
                <div className="flex flex-col items-center gap-1">
                  <div className={`size-16 rounded-full overflow-hidden border-2 shadow-lg transition-all
                    ${isMe ? 'border-primary ring-2 ring-primary/40' : 'border-border'}
                  `}>
                    <Image
                      src={`/${AVATARES[seatIndex % AVATARES.length]}.png`}
                      alt={player.nickname}
                      width={64}
                      height={64}
                      className="object-cover object-top w-full h-full"
                    />
                  </div>
                  <div className={`rounded px-1.5 py-0.5 max-w-[80px] ${isMe ? 'bg-primary' : 'bg-card border border-border'}`}>
                    <p className={`font-heading text-xs leading-none text-center truncate ${isMe ? 'text-primary-foreground' : 'text-foreground'}`}>
                      {isMe ? `${player.nickname} ★` : player.nickname}
                    </p>
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>

      {/* Painel inferior */}
      <div className="w-full max-w-sm flex flex-col gap-2 shrink-0">
        {/* Copiar link */}
        <button
          onClick={copyLink}
          className="w-full flex items-center justify-between bg-card border border-border rounded-lg px-4 py-3 hover:border-primary transition-colors group"
        >
          <div className="flex flex-col items-start">
            <span className="font-sans text-[10px] text-muted-foreground uppercase tracking-widest">Convide seus amigos</span>
            <span className="font-mono text-sm text-foreground tracking-widest">{shareUrl.replace(/^https?:\/\//, '')}</span>
          </div>
          <span className={`font-heading text-sm ml-3 shrink-0 transition-colors ${copied ? 'text-green-400' : 'text-muted-foreground group-hover:text-primary'}`}>
            {copied ? 'COPIADO!' : 'COPIAR'}
          </span>
        </button>

        {/* Ação */}
        {isHost ? (
          <div className="flex flex-col gap-2">
            <button
              onClick={handleStart}
              disabled={players.length < 2 || starting}
              className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-heading text-2xl tracking-wider py-4 rounded-lg transition-all disabled:opacity-40 disabled:cursor-not-allowed active:scale-[0.98]"
            >
              {starting ? 'INICIANDO...' : `INICIAR PARTIDA (${players.length}/${MAX_PLAYERS})`}
            </button>
            {players.length < 2 && (
              <p className="font-sans text-xs text-muted-foreground text-center">
                Aguarde pelo menos 1 outro jogador entrar.
              </p>
            )}
          </div>
        ) : (
          <div className="bg-muted/30 border border-border rounded-lg px-5 py-4 text-center">
            <div className="flex items-center justify-center gap-2">
              <span className="size-2 rounded-full bg-primary animate-pulse" />
              <p className="font-sans text-sm text-muted-foreground">
                Aguardando o dono da sala iniciar...
              </p>
            </div>
          </div>
        )}

        <a href="/jogar" className="text-center font-sans text-xs text-muted-foreground hover:text-foreground transition-colors py-1">
          ← Sair da sala
        </a>
      </div>
    </div>
  )
}
