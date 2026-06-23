import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { initGame } from '@/lib/game/engine'

export async function POST(req: NextRequest) {
  try {
    const { code, playerId } = await req.json()
    if (!code || !playerId) {
      return NextResponse.json({ error: 'Campos obrigatórios faltando' }, { status: 400 })
    }

    const supabase = await createClient()

    const { data: room } = await supabase
      .from('rooms')
      .select('*')
      .eq('code', code.toUpperCase())
      .single()

    if (!room) return NextResponse.json({ error: 'Sala não encontrada' }, { status: 404 })
    if (room.host_player_id !== playerId) {
      return NextResponse.json({ error: 'Somente o dono pode iniciar a partida' }, { status: 403 })
    }
    if (room.status !== 'waiting') {
      return NextResponse.json({ error: 'Partida já iniciada' }, { status: 400 })
    }

    const { data: players } = await supabase
      .from('players')
      .select('id, nickname, seat, player_token')
      .eq('room_id', room.id)
      .order('seat', { ascending: true })

    if (!players || players.length < 2) {
      return NextResponse.json({ error: 'Mínimo de 2 jogadores para iniciar' }, { status: 400 })
    }

    const gameState = initGame(code.toUpperCase(), players)

    const { error } = await supabase
      .from('rooms')
      .update({ status: 'playing', game_state: gameState })
      .eq('id', room.id)

    if (error) return NextResponse.json({ error: 'Erro ao iniciar partida' }, { status: 500 })

    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 })
  }
}
