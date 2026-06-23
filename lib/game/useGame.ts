'use client'

import { useEffect, useState, useCallback, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { GameState, ActionType, CharacterName } from './types'
import { maskStateForPlayer } from './engine'

export interface UseGameReturn {
  gameState: GameState | null
  players: { id: string; nickname: string; seat: number }[]
  myPlayerId: string
  myNickname: string
  roomStatus: 'waiting' | 'playing' | 'finished'
  isHost: boolean
  hostPlayerId: string | null
  loading: boolean
  sendAction: (action: ActionType, targetId?: string) => Promise<void>
  sendResponse: (response: 'aceitar' | 'contestar' | 'bloquear', blockCharacter?: CharacterName) => Promise<void>
  sendBlockResponse: (response: 'aceitar_bloqueio' | 'contestar_bloqueio', cardIndex?: number) => Promise<void>
  sendExchange: (kept: [CharacterName, CharacterName]) => Promise<void>
  sendReveal: (cardIndex: number) => Promise<void>
  startGame: () => Promise<void>
}

export function useGame(code: string): UseGameReturn {
  const [gameState, setGameState] = useState<GameState | null>(null)
  const [players, setPlayers] = useState<{ id: string; nickname: string; seat: number }[]>([])
  const [roomStatus, setRoomStatus] = useState<'waiting' | 'playing' | 'finished'>('waiting')
  const [hostPlayerId, setHostPlayerId] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const myPlayerId = useRef<string>(
    typeof window !== 'undefined' ? (localStorage.getItem('caixadois_player_id') ?? '') : ''
  )
  const myNickname = useRef<string>(
    typeof window !== 'undefined' ? (localStorage.getItem('caixadois_nickname') ?? '') : ''
  )

  // Busca inicial + subscribe realtime
  useEffect(() => {
    if (!code) return
    // Garantir que myPlayerId está preenchido (SSR safety)
    if (!myPlayerId.current && typeof window !== 'undefined') {
      myPlayerId.current = localStorage.getItem('caixadois_player_id') ?? ''
      myNickname.current = localStorage.getItem('caixadois_nickname') ?? ''
    }
    const supabase = createClient()
    let roomId: string | null = null

    async function fetchRoom() {
      const { data: room } = await supabase
        .from('rooms')
        .select('*')
        .eq('code', code.toUpperCase())
        .single()

      if (!room) return
      roomId = room.id
      setRoomStatus(room.status)
      setHostPlayerId(room.host_player_id)

      if (room.game_state) {
        const masked = maskStateForPlayer(room.game_state as GameState, myPlayerId.current)
        setGameState(masked)
      }

      const { data: pls } = await supabase
        .from('players')
        .select('id, nickname, seat')
        .eq('room_id', room.id)
        .order('seat', { ascending: true })

      setPlayers(pls ?? [])
      setLoading(false)
    }

    fetchRoom()

    // Subscribe a mudanças na sala
    const roomChannel = supabase
      .channel(`room-${code}`)
      .on('postgres_changes', {
        event: 'UPDATE',
        schema: 'public',
        table: 'rooms',
        filter: `code=eq.${code.toUpperCase()}`,
      }, (payload) => {
        const room = payload.new as { status: string; game_state: GameState; host_player_id: string }
        setRoomStatus(room.status as 'waiting' | 'playing' | 'finished')
        setHostPlayerId(room.host_player_id)
        if (room.game_state) {
          const masked = maskStateForPlayer(room.game_state, myPlayerId.current)
          setGameState(masked)
        }
      })
      .subscribe()

    // Subscribe a mudanças nos jogadores (sala de espera)
    const playersChannel = supabase
      .channel(`players-${code}`)
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'players',
      }, async () => {
        if (!roomId) return
        const { data: pls } = await supabase
          .from('players')
          .select('id, nickname, seat')
          .eq('room_id', roomId)
          .order('seat', { ascending: true })
        setPlayers(pls ?? [])
      })
      .subscribe()

    return () => {
      supabase.removeChannel(roomChannel)
      supabase.removeChannel(playersChannel)
    }
  }, [code])

  async function apiPost(body: Record<string, unknown>) {
    await fetch('/api/game/action', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code, playerId: myPlayerId.current, ...body }),
    })
  }

  const sendAction = useCallback(async (action: ActionType, targetId?: string) => {
    await apiPost({ type: 'action', action, targetId })
  }, [code])

  const sendResponse = useCallback(async (response: 'aceitar' | 'contestar' | 'bloquear', blockCharacter?: CharacterName) => {
    await apiPost({ type: 'response', response, blockCharacter })
  }, [code])

  const sendBlockResponse = useCallback(async (response: 'aceitar_bloqueio' | 'contestar_bloqueio', cardIndex?: number) => {
    await apiPost({ type: 'block_response', response, cardIndex })
  }, [code])

  const sendExchange = useCallback(async (kept: [CharacterName, CharacterName]) => {
    await apiPost({ type: 'exchange', keptCharacters: kept })
  }, [code])

  const sendReveal = useCallback(async (cardIndex: number) => {
    await apiPost({ type: 'reveal', cardIndex })
  }, [code])

  const startGame = useCallback(async () => {
    await fetch('/api/game/start', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code, playerId: myPlayerId.current }),
    })
  }, [code])

  return {
    gameState,
    players,
    myPlayerId: myPlayerId.current,
    myNickname: myNickname.current,
    roomStatus,
    isHost: myPlayerId.current === hostPlayerId,
    hostPlayerId,
    loading,
    sendAction,
    sendResponse,
    sendBlockResponse,
    sendExchange,
    sendReveal,
    startGame,
  }
}
