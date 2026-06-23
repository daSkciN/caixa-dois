import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

function generateCode(): string {
  return Math.random().toString(36).substring(2, 8).toUpperCase()
}

export async function POST(req: NextRequest) {
  try {
    const { nickname, playerId } = await req.json()
    if (!nickname || !playerId) {
      return NextResponse.json({ error: 'nickname e playerId são obrigatórios' }, { status: 400 })
    }

    const supabase = await createClient()

    // Gerar código único
    let code = generateCode()
    let attempt = 0
    while (attempt < 5) {
      const { data } = await supabase.from('rooms').select('id').eq('code', code).single()
      if (!data) break
      code = generateCode()
      attempt++
    }

    // Criar sala
    const { data: room, error: roomError } = await supabase
      .from('rooms')
      .insert({ code, host_player_id: playerId, status: 'waiting' })
      .select()
      .single()

    if (roomError || !room) {
      return NextResponse.json({ error: 'Erro ao criar sala' }, { status: 500 })
    }

    // Criar jogador — player_token guarda o UUID do localStorage para identificação no game_state
    const { error: playerError } = await supabase.from('players').insert({
      room_id: room.id,
      nickname,
      seat: 0,
      player_token: playerId,
    })

    if (playerError) {
      return NextResponse.json({ error: 'Erro ao registrar jogador' }, { status: 500 })
    }

    return NextResponse.json({ code, roomId: room.id })
  } catch {
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 })
  }
}
