import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { applyAction, applyResponse, applyBlockResponse, applyExchange } from '@/lib/game/engine'
import type { ActionType, CharacterName } from '@/lib/game/types'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { code, playerId, type, action, targetId, response, blockCharacter, cardIndex, keptCharacters } = body

    if (!code || !playerId || !type) {
      return NextResponse.json({ error: 'Campos obrigatórios faltando' }, { status: 400 })
    }

    const supabase = await createClient()

    // Buscar sala com lock otimista
    const { data: room, error: fetchError } = await supabase
      .from('rooms')
      .select('*')
      .eq('code', code.toUpperCase())
      .single()

    if (fetchError || !room) return NextResponse.json({ error: 'Sala não encontrada' }, { status: 404 })
    if (room.status !== 'playing') return NextResponse.json({ error: 'Partida não está em andamento' }, { status: 400 })

    const currentState = room.game_state
    if (!currentState) return NextResponse.json({ error: 'Estado do jogo inválido' }, { status: 400 })

    let newState = currentState

    switch (type) {
      case 'action':
        newState = applyAction(currentState, playerId, action as ActionType, targetId)
        break
      case 'response':
        newState = applyResponse(currentState, playerId, response, blockCharacter as CharacterName | undefined)
        break
      case 'block_response':
        newState = applyBlockResponse(currentState, playerId, response, cardIndex)
        break
      case 'exchange':
        newState = applyExchange(currentState, playerId, keptCharacters as [CharacterName, CharacterName])
        break
      case 'reveal':
        // Tratado como response com cardIndex
        newState = applyResponse(currentState, playerId, 'aceitar', undefined, cardIndex)
        break
      default:
        return NextResponse.json({ error: 'Tipo de ação inválido' }, { status: 400 })
    }

    const newStatus = newState.status === 'finished' ? 'finished' : 'playing'

    const { error: updateError } = await supabase
      .from('rooms')
      .update({ game_state: newState, status: newStatus })
      .eq('id', room.id)

    if (updateError) return NextResponse.json({ error: 'Erro ao salvar estado' }, { status: 500 })

    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('[v0] action route error:', err)
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 })
  }
}
