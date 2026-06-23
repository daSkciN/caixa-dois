import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function POST(req: NextRequest) {
  try {
    const { code, nickname, playerId } = await req.json()
    if (!code || !nickname || !playerId) {
      return NextResponse.json({ error: 'Campos obrigatórios faltando' }, { status: 400 })
    }

    const supabase = await createClient()

    // Buscar sala
    const { data: room, error: roomError } = await supabase
      .from('rooms')
      .select('*')
      .eq('code', code.toUpperCase())
      .single()

    if (roomError || !room) {
      return NextResponse.json({ error: 'Sala não encontrada' }, { status: 404 })
    }

    if (room.status !== 'waiting') {
      return NextResponse.json({ error: 'Esta partida já começou' }, { status: 400 })
    }

    // Buscar jogadores atuais
    const { data: players } = await supabase
      .from('players')
      .select('id, seat, nickname, player_token')
      .eq('room_id', room.id)
      .order('seat', { ascending: true })

    // Reconexão: mesmo player_token já está na sala
    const alreadyIn = players?.find((p) => p.player_token === playerId)
    if (alreadyIn) {
      return NextResponse.json({ code: room.code, roomId: room.id, alreadyJoined: true })
    }

    if ((players?.length ?? 0) >= 6) {
      return NextResponse.json({ error: 'Sala cheia (máximo 6 jogadores)' }, { status: 400 })
    }

    const seats = players?.map((p) => p.seat) ?? []
    let seat = 0
    while (seats.includes(seat)) seat++

    // player_token guarda o UUID do localStorage para identificação no game_state
    const { error: playerError } = await supabase.from('players').insert({
      room_id: room.id,
      nickname,
      seat,
      player_token: playerId,
    })

    if (playerError) {
      return NextResponse.json({ error: 'Erro ao entrar na sala' }, { status: 500 })
    }

    return NextResponse.json({ code: room.code, roomId: room.id })
  } catch {
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 })
  }
}
