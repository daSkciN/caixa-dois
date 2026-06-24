'use client'

import { use } from 'react'
import { useGame } from '@/lib/game/useGame'
import { WaitingRoom } from '@/components/game/WaitingRoom'
import { GameBoard } from '@/components/game/GameBoard'

interface SalaPageProps {
  params: Promise<{ code: string }>
}

export default function SalaPage({ params }: SalaPageProps) {
  const { code } = use(params)
  const {
    gameState,
    players,
    myPlayerId,
    roomStatus,
    isHost,
    loading,
    sendAction,
    sendResponse,
    sendBlockResponse,
    sendExchange,
    sendReveal,
    startGame,
  } = useGame(code)

  if (loading) {
    return (
      <div className="h-screen bg-background flex items-center justify-center overflow-hidden">
        <div className="flex flex-col items-center gap-4">
          <div className="size-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          <p className="font-heading text-2xl text-muted-foreground tracking-widest">CARREGANDO...</p>
        </div>
      </div>
    )
  }

  if (roomStatus === 'waiting' || !gameState) {
    return (
      <WaitingRoom
        code={code.toUpperCase()}
        players={players}
        myPlayerId={myPlayerId}
        isHost={isHost}
        onStart={startGame}
      />
    )
  }

  return (
    <GameBoard
      state={gameState}
      myPlayerId={myPlayerId}
      onAction={sendAction}
      onResponse={sendResponse}
      onBlockResponse={sendBlockResponse}
      onExchange={sendExchange}
      onReveal={sendReveal}
    />
  )
}
