'use client'
// Caixa Dois - Lobby
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { v4 as uuidv4 } from 'uuid'

function getOrCreatePlayerId(): string {
  if (typeof window === 'undefined') return ''
  let id = localStorage.getItem('caixadois_player_id')
  if (!id) {
    id = uuidv4()
    localStorage.setItem('caixadois_player_id', id)
  }
  return id
}

export default function JogarPage() {
  const router = useRouter()
  const [tab, setTab] = useState<'criar' | 'entrar'>('criar')
  const [nickname, setNickname] = useState('')
  const [roomCode, setRoomCode] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    // Pre-popular nickname salvo
    const saved = localStorage.getItem('caixadois_nickname')
    if (saved) setNickname(saved)
  }, [])

  async function handleCriar() {
    if (!nickname.trim()) { setError('Escolha um apelido'); return }
    setError('')
    setLoading(true)
    try {
      const playerId = getOrCreatePlayerId()
      localStorage.setItem('caixadois_nickname', nickname.trim())
      const res = await fetch('/api/game/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nickname: nickname.trim(), playerId }),
      })
      const data = await res.json()
      if (!res.ok) { setError(data.error); return }
      router.push(`/sala/${data.code}`)
    } catch {
      setError('Erro de conexão. Tente novamente.')
    } finally {
      setLoading(false)
    }
  }

  async function handleEntrar() {
    if (!nickname.trim()) { setError('Escolha um apelido'); return }
    if (!roomCode.trim()) { setError('Digite o código da sala'); return }
    setError('')
    setLoading(true)
    try {
      const playerId = getOrCreatePlayerId()
      localStorage.setItem('caixadois_nickname', nickname.trim())
      const res = await fetch('/api/game/join', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nickname: nickname.trim(), playerId, code: roomCode.trim() }),
      })
      const data = await res.json()
      if (!res.ok) { setError(data.error); return }
      router.push(`/sala/${data.code}`)
    } catch {
      setError('Erro de conexão. Tente novamente.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center px-4 py-12 relative overflow-hidden">
      {/* Fundo decorativo */}
      <div className="absolute inset-0 opacity-5 pointer-events-none select-none">
        <div className="absolute top-10 left-10 text-[20rem] font-heading text-foreground leading-none rotate-[-15deg]">$</div>
        <div className="absolute bottom-10 right-10 text-[20rem] font-heading text-foreground leading-none rotate-[10deg]">$</div>
      </div>

      {/* Voltar */}
      <a href="/" className="absolute top-6 left-6 text-muted-foreground hover:text-foreground transition-colors text-sm font-sans flex items-center gap-2">
        ← Voltar
      </a>

      {/* Logo */}
      <div className="mb-10 text-center">
        <h1 className="font-heading text-6xl md:text-8xl leading-none">
          <span className="text-foreground">CAIXA</span>{' '}
          <span className="text-primary">DOIS</span>
        </h1>
        <p className="font-sans text-muted-foreground mt-2 text-sm tracking-widest uppercase">
          Blefe. Poder. Traição.
        </p>
      </div>

      {/* Card */}
      <div className="w-full max-w-md bg-card border border-border rounded-lg overflow-hidden shadow-2xl">
        {/* Tabs */}
        <div className="flex border-b border-border">
          <button
            onClick={() => { setTab('criar'); setError('') }}
            className={`flex-1 py-4 font-heading text-xl tracking-wider transition-colors ${
              tab === 'criar'
                ? 'bg-primary text-primary-foreground'
                : 'text-muted-foreground hover:text-foreground hover:bg-muted'
            }`}
          >
            CRIAR SALA
          </button>
          <button
            onClick={() => { setTab('entrar'); setError('') }}
            className={`flex-1 py-4 font-heading text-xl tracking-wider transition-colors ${
              tab === 'entrar'
                ? 'bg-primary text-primary-foreground'
                : 'text-muted-foreground hover:text-foreground hover:bg-muted'
            }`}
          >
            ENTRAR
          </button>
        </div>

        <div className="p-6 flex flex-col gap-4">
          {/* Apelido */}
          <div className="flex flex-col gap-1">
            <label className="font-sans text-xs text-muted-foreground uppercase tracking-widest">
              Seu apelido
            </label>
            <input
              type="text"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') tab === 'criar' ? handleCriar() : handleEntrar() }}
              placeholder="Ex: Zé do Morro"
              maxLength={20}
              className="bg-muted border border-border rounded px-4 py-3 font-sans text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary transition-colors"
            />
          </div>

          {/* Código da sala (só em "entrar") */}
          {tab === 'entrar' && (
            <div className="flex flex-col gap-1">
              <label className="font-sans text-xs text-muted-foreground uppercase tracking-widest">
                Código da sala
              </label>
              <input
                type="text"
                value={roomCode}
                onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                onKeyDown={(e) => { if (e.key === 'Enter') handleEntrar() }}
                placeholder="Ex: AB12CD"
                maxLength={8}
                className="bg-muted border border-border rounded px-4 py-3 font-sans text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary transition-colors tracking-widest text-xl text-center"
              />
            </div>
          )}

          {/* Erro */}
          {error && (
            <p className="font-sans text-sm text-destructive bg-destructive/10 border border-destructive/30 rounded px-3 py-2">
              {error}
            </p>
          )}

          {/* Botão */}
          <button
            onClick={tab === 'criar' ? handleCriar : handleEntrar}
            disabled={loading}
            className="mt-2 bg-primary hover:bg-primary/90 text-primary-foreground font-heading text-2xl tracking-wider py-4 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'AGUARDE...' : tab === 'criar' ? 'MONTAR A FAMÍLIA' : 'ENTRAR NA FAMÍLIA'}
          </button>
        </div>

        {/* Rodapé card */}
        <div className="border-t border-border px-6 py-3 bg-muted/30 flex items-center gap-3">
          <span className="font-sans text-xs text-muted-foreground">
            2 a 6 jogadores &bull; Sem cadastro &bull; Link compartilhável
          </span>
        </div>
      </div>

      {/* Mini preview das cartas */}
      <div className="mt-10 flex gap-3 opacity-60">
        {['chefao', 'matador', 'policial', 'laranja', 'politico'].map((c) => (
          <div key={c} className="w-10 h-14 rounded overflow-hidden border border-border shadow">
            <Image src={`/${c}.png`} alt={c} width={40} height={56} className="w-full h-full object-cover" />
          </div>
        ))}
      </div>
    </div>
  )
}
