'use client'

import { useState } from 'react'
import type { GameState, ActionType, CharacterName } from '@/lib/game/types'
import { PlayerPanel } from './PlayerPanel'
import { ActionBar } from './ActionBar'
import { PendingPanel } from './PendingPanel'
import { GameLog } from './GameLog'

interface GameBoardProps {
  state: GameState
  myPlayerId: string
  onAction: (action: ActionType, targetId?: string) => void
  onResponse: (response: 'aceitar' | 'contestar' | 'bloquear', blockCharacter?: CharacterName) => void
  onBlockResponse: (response: 'aceitar_bloqueio' | 'contestar_bloqueio', cardIndex?: number) => void
  onExchange: (kept: [CharacterName, CharacterName]) => void
  onReveal: (cardIndex: number) => void
}

export function GameBoard({
  state, myPlayerId, onAction, onResponse, onBlockResponse, onExchange, onReveal,
}: GameBoardProps) {
  const [targetId, setTargetId] = useState<string | null>(null)
  const [showLog, setShowLog] = useState(false)

  const myPlayer = state.players.find((p) => p.id === myPlayerId)
  const currentPlayer = state.players[state.currentTurn]
  const isMyTurn = currentPlayer?.id === myPlayerId
  const alivePlayers = state.players.filter((p) => p.alive)

  // Vitória
  if (state.status === 'finished') {
    const winner = state.players.find((p) => p.id === state.winner)
    const iWon = state.winner === myPlayerId
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center px-4 py-12 gap-6 text-center">
        <h1 className="font-heading text-6xl md:text-8xl leading-none">
          {iWon ? (
            <><span className="text-primary">VOCÊ</span><br /><span className="text-foreground">GANHOU!</span></>
          ) : (
            <><span className="text-muted-foreground">FIM DE</span><br /><span className="text-foreground">JOGO</span></>
          )}
        </h1>
        {!iWon && winner && (
          <p className="font-sans text-muted-foreground text-lg">
            <span className="text-primary font-semibold">{winner.nickname}</span> dominou a família.
          </p>
        )}
        <div className="flex gap-3">
          <a href="/" className="bg-muted border border-border text-foreground font-heading text-xl px-6 py-3 rounded hover:bg-muted/70 transition-colors">
            INÍCIO
          </a>
          <a href="/jogar" className="bg-primary text-primary-foreground font-heading text-xl px-6 py-3 rounded hover:bg-primary/90 transition-colors">
            NOVA PARTIDA
          </a>
        </div>
        {/* Resumo do log */}
        <div className="w-full max-w-md bg-card border border-border rounded-lg p-4 text-left max-h-64 overflow-y-auto">
          <GameLog log={state.log} players={state.players} />
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="border-b border-border px-4 py-2 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <span className="font-heading text-xl text-foreground">CAIXA <span className="text-primary">DOIS</span></span>
          <span className="font-sans text-xs text-muted-foreground">Turno {state.turnNumber}</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="font-sans text-xs text-muted-foreground">
            {alivePlayers.length} vivos
          </span>
          <button
            onClick={() => setShowLog((v) => !v)}
            className="font-sans text-xs text-muted-foreground hover:text-foreground transition-colors border border-border rounded px-2 py-1"
          >
            {showLog ? 'Ocultar log' : 'Ver log'}
          </button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Área principal */}
        <main className="flex-1 overflow-y-auto p-3 flex flex-col gap-3">
          {/* Jogadores oponentes */}
          <section className="grid grid-cols-2 md:grid-cols-3 gap-2">
            {state.players
              .filter((p) => p.id !== myPlayerId)
              .map((player) => (
                <PlayerPanel
                  key={player.id}
                  player={player}
                  isMe={false}
                  isCurrentTurn={currentPlayer?.id === player.id}
                  isTarget={targetId === player.id}
                  selectAsTarget={
                    isMyTurn && player.alive && !state.pending
                      ? () => setTargetId(targetId === player.id ? null : player.id)
                      : undefined
                  }
                />
              ))}
          </section>

          {/* Ação pendente / respostas */}
          {state.pending && myPlayer && (
            <PendingPanel
              state={state}
              myPlayer={myPlayer}
              onResponse={onResponse}
              onBlockResponse={onBlockResponse}
              onReveal={onReveal}
              onExchange={onExchange}
            />
          )}

          {/* Mensagem de vez */}
          {!isMyTurn && !state.pending && (
            <div className="bg-muted/30 border border-border rounded-lg px-4 py-3">
              <p className="font-sans text-sm text-muted-foreground">
                Aguardando a vez de <span className="text-foreground font-semibold">{currentPlayer?.nickname}</span>...
              </p>
            </div>
          )}

          {/* Minha área */}
          {myPlayer && (
            <section className="flex flex-col gap-2">
              {/* Minha mão */}
              <PlayerPanel
                player={myPlayer}
                isMe={true}
                isCurrentTurn={isMyTurn}
              />

              {/* Minhas ações */}
              {isMyTurn && !state.pending && myPlayer.alive && (
                <div className="bg-card border border-primary/30 rounded-lg p-3">
                  <p className="font-sans text-xs text-primary uppercase tracking-widest mb-2">Sua vez — escolha uma ação:</p>
                  <ActionBar
                    myPlayer={myPlayer}
                    state={state}
                    onAction={onAction}
                    targetId={targetId}
                    setTargetId={setTargetId}
                  />
                </div>
              )}
            </section>
          )}
        </main>

        {/* Log lateral */}
        {showLog && (
          <aside className="w-56 border-l border-border p-3 hidden md:flex flex-col">
            <GameLog log={state.log} players={state.players} />
          </aside>
        )}
      </div>

      {/* Log mobile (baixo) */}
      {showLog && (
        <div className="md:hidden border-t border-border p-3 h-40 flex flex-col">
          <GameLog log={state.log} players={state.players} />
        </div>
      )}
    </div>
  )
}
