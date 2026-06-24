'use client'
// Caixa Dois - Lobby
import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Image from 'next/image'
import { v4 as uuidv4 } from 'uuid'
import { Suspense } from 'react'

const CHARACTERS = [
  { id: 'chefao', label: 'Chefão', poder: 'Taxa a família (+3 moedas)' },
  { id: 'matador', label: 'Matador', poder: 'Elimina influências (3 moedas)' },
  { id: 'policial', label: 'Policial', poder: 'Rouba 2 moedas de alguém' },
  { id: 'laranja', label: 'Laranja', poder: 'Troca suas cartas com o baralho' },
  { id: 'politico', label: 'Político', poder: 'Bloqueia assassinatos' },
]

function getOrCreatePlayerId(): string {
  if (typeof window === 'undefined') return ''
  let id = localStorage.getItem('caixadois_player_id')
  if (!id) {
    id = uuidv4()
    localStorage.setItem('caixadois_player_id', id)
  }
  return id
}

function JogarForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [tab, setTab] = useState<'criar' | 'entrar'>('criar')
  const [nickname, setNickname] = useState('')
  const [roomCode, setRoomCode] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [activeChar, setActiveChar] = useState(0)

  useEffect(() => {
    const saved = localStorage.getItem('caixadois_nickname')
    if (saved) setNickname(saved)
    const codeParam = searchParams.get('code')
    if (codeParam) { setRoomCode(codeParam.toUpperCase()); setTab('entrar') }
    // Rotaciona personagens
    const iv = setInterval(() => setActiveChar((c) => (c + 1) % CHARACTERS.length), 3000)
    return () => clearInterval(iv)
  }, [searchParams])

  async function handleCriar() {
    if (!nickname.trim()) { setError('Escolha um apelido'); return }
    setError(''); setLoading(true)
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
    } catch { setError('Erro de conexão. Tente novamente.') }
    finally { setLoading(false) }
  }

  async function handleEntrar() {
    if (!nickname.trim()) { setError('Escolha um apelido'); return }
    if (!roomCode.trim()) { setError('Digite o código da sala'); return }
    setError(''); setLoading(true)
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
    } catch { setError('Erro de conexão. Tente novamente.') }
    finally { setLoading(false) }
  }

  const char = CHARACTERS[activeChar]

  return (
    <div className="min-h-screen bg-background flex flex-col lg:flex-row overflow-hidden">
      {/* Painel esquerdo — personagem em destaque */}
      <div className="relative lg:w-[45%] flex flex-col items-center justify-center bg-card border-b lg:border-b-0 lg:border-r border-border overflow-hidden py-12 lg:py-0 min-h-[260px] lg:min-h-screen">
        {/* Fundo textura */}
        <div className="absolute inset-0 opacity-[0.03] select-none pointer-events-none flex items-center justify-center">
          <span className="font-heading text-[50vw] lg:text-[28vw] leading-none text-foreground">R$</span>
        </div>

        {/* Personagem */}
        <div className="relative z-10 flex flex-col items-center gap-4">
          <div className="relative w-40 h-56 lg:w-56 lg:h-80 rounded-xl overflow-hidden border-2 border-primary/40 shadow-2xl transition-all duration-700">
            <Image
              src={`/${char.id}.png`}
              alt={char.label}
              fill
              className="object-cover transition-all duration-700"
              priority
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-background/95 via-background/50 to-transparent pb-3 pt-8 px-3">
              <p className="font-heading text-2xl lg:text-3xl text-foreground leading-none">{char.label}</p>
              <p className="font-sans text-xs text-muted-foreground mt-0.5 leading-snug">{char.poder}</p>
            </div>
          </div>

          {/* Dots navegação personagens */}
          <div className="flex gap-2">
            {CHARACTERS.map((_, i) => (
              <button
                key={i}
                onClick={() => setActiveChar(i)}
                className={`rounded-full transition-all ${i === activeChar ? 'w-5 h-2 bg-primary' : 'size-2 bg-muted-foreground/40 hover:bg-muted-foreground'}`}
                aria-label={CHARACTERS[i].label}
              />
            ))}
          </div>

          {/* Logo */}
          <div className="mt-4 text-center">
            <a href="/" className="block">
              <h1 className="font-heading text-5xl lg:text-6xl leading-none">
                <span className="text-foreground">CAIXA</span>{' '}
                <span className="text-primary">DOIS</span>
              </h1>
            </a>
            <p className="font-mono text-xs text-muted-foreground tracking-widest mt-1">BLEFE. PODER. TRAIÇÃO.</p>
          </div>
        </div>
      </div>

      {/* Painel direito — formulário */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-10">
        <div className="w-full max-w-sm flex flex-col gap-6">

          {/* Tabs */}
          <div className="flex bg-muted rounded-lg p-1 gap-1">
            {(['criar', 'entrar'] as const).map((t) => (
              <button
                key={t}
                onClick={() => { setTab(t); setError('') }}
                className={`flex-1 py-2.5 font-heading text-lg tracking-wider rounded-md transition-all ${
                  tab === t ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {t === 'criar' ? 'CRIAR SALA' : 'ENTRAR'}
              </button>
            ))}
          </div>

          {/* Campos */}
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="font-sans text-xs text-muted-foreground uppercase tracking-widest">
                Seu apelido na família
              </label>
              <input
                type="text"
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') tab === 'criar' ? handleCriar() : handleEntrar() }}
                placeholder="Ex: Zé do Morro"
                maxLength={20}
                className="bg-muted border border-border rounded-lg px-4 py-3 font-sans text-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary transition-colors"
              />
            </div>

            {tab === 'entrar' && (
              <div className="flex flex-col gap-1.5">
                <label className="font-sans text-xs text-muted-foreground uppercase tracking-widest">
                  Código da sala
                </label>
                <input
                  type="text"
                  value={roomCode}
                  onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                  onKeyDown={(e) => { if (e.key === 'Enter') handleEntrar() }}
                  placeholder="EX: AB12CD"
                  maxLength={8}
                  className="bg-muted border border-border rounded-lg px-4 py-3 font-heading text-2xl tracking-[0.3em] text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-primary transition-colors text-center"
                />
              </div>
            )}
          </div>

          {error && (
            <p className="font-sans text-sm text-destructive bg-destructive/10 border border-destructive/30 rounded-lg px-4 py-3">
              {error}
            </p>
          )}

          <button
            onClick={tab === 'criar' ? handleCriar : handleEntrar}
            disabled={loading}
            className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-heading text-2xl tracking-wider py-4 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.98]"
          >
            {loading ? 'AGUARDE...' : tab === 'criar' ? 'MONTAR A FAMÍLIA' : 'ENTRAR NA FAMÍLIA'}
          </button>

          {/* Info */}
          <div className="flex items-center justify-center gap-4 pt-2">
            {['2–6 jogadores', 'Sem cadastro', 'Tempo real'].map((item) => (
              <span key={item} className="font-sans text-xs text-muted-foreground">{item}</span>
            ))}
          </div>

          <div className="border-t border-border pt-4">
            <a href="/" className="font-sans text-xs text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1">
              ← Ver regras e personagens
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function JogarPage() {
  return (
    <Suspense>
      <JogarForm />
    </Suspense>
  )
}
