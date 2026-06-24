"use client";

import { useState } from "react";
import type { GameState, ActionType, CharacterName } from "@/lib/game/types";
import { PlayerPanel } from "./PlayerPanel";
import { ActionBar } from "./ActionBar";
import { PendingPanel } from "./PendingPanel";
import { GameLog } from "./GameLog";
import { CharacterCard } from "./CharacterCard";

interface GameBoardProps {
  state: GameState;
  myPlayerId: string;
  onAction: (action: ActionType, targetId?: string) => void;
  onResponse: (
    response: "aceitar" | "contestar" | "bloquear",
    blockCharacter?: CharacterName,
  ) => void;
  onBlockResponse: (
    response: "aceitar_bloqueio" | "contestar_bloqueio",
    cardIndex?: number,
  ) => void;
  onExchange: (kept: [CharacterName, CharacterName]) => void;
  onReveal: (cardIndex: number) => void;
}

export function GameBoard({
  state,
  myPlayerId,
  onAction,
  onResponse,
  onBlockResponse,
  onExchange,
  onReveal,
}: GameBoardProps) {
  const [targetId, setTargetId] = useState<string | null>(null);
  const [showLog, setShowLog] = useState(false);

  const myPlayer = state.players.find((p) => p.id === myPlayerId);
  const opponents = state.players.filter((p) => p.id !== myPlayerId);
  const currentPlayer = state.players[state.currentTurn];
  const isMyTurn = currentPlayer?.id === myPlayerId;
  const alivePlayers = state.players.filter((p) => p.alive);

  // Tela de fim de jogo
  if (state.status === "finished") {
    const winner = state.players.find((p) => p.id === state.winner);
    const iWon = state.winner === myPlayerId;
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <div className="min-h-screen bg-background">
          <div className="max-w-7xl mx-auto flex flex-col min-h-screen">
            <div>
              {iWon ? (
                <div className="flex flex-col items-center gap-2">
                  <span className="font-heading text-2xl text-muted-foreground tracking-widest">
                    VOCÊ
                  </span>
                  <span className="font-heading text-8xl text-primary leading-none">
                    GANHOU!
                  </span>
                  <p className="font-sans text-muted-foreground mt-2">
                    A família está nas suas mãos.
                  </p>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-2">
                  <span className="font-heading text-4xl text-muted-foreground leading-none">
                    FIM DE JOGO
                  </span>
                  {winner && (
                    <p className="font-sans text-muted-foreground">
                      <span className="text-primary font-semibold text-lg">
                        {winner.nickname}
                      </span>{" "}
                      dominou a família.
                    </p>
                  )}
                </div>
              )}
            </div>
            <div className="flex gap-3">
              <a
                href="/jogar"
                className="bg-primary text-primary-foreground font-heading text-xl px-8 py-3 rounded-lg hover:bg-primary/90 transition-colors"
              >
                NOVA PARTIDA
              </a>
              <a
                href="/"
                className="bg-muted border border-border text-foreground font-heading text-xl px-8 py-3 rounded-lg hover:bg-muted/70 transition-colors"
              >
                INÍCIO
              </a>
            </div>
            <div className="w-full max-w-md bg-card border border-border rounded-lg p-4 text-left max-h-64 overflow-y-auto">
              <GameLog log={state.log} players={state.players} />
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Layout: h-screen fixo em 3 zonas verticais que preenchem a tela toda
  return (
    <div className="h-screen bg-background flex flex-col overflow-hidden">
      {/* ─── Header ─── */}
      <header className="border-b border-border px-6 py-2 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <a
            href="/"
            className="font-heading text-xl text-foreground leading-none"
          >
            CAIXA <span className="text-primary">DOIS</span>
          </a>
          <span className="w-px h-4 bg-border" />
          <span className="font-sans text-xs text-muted-foreground">
            Turno {state.turnNumber}
          </span>
          <span className="font-sans text-xs text-muted-foreground">
            &bull; {alivePlayers.length} vivos
          </span>
        </div>
        <button
          onClick={() => setShowLog((v) => !v)}
          className="font-sans text-xs text-muted-foreground hover:text-foreground transition-colors border border-border rounded px-2.5 py-1"
        >
          {showLog ? "Ocultar log" : "Log"}
        </button>
      </header>

      {/* Log deslizante */}
      {showLog && (
        <div className="border-b border-border bg-card px-6 py-3 max-h-40 overflow-y-auto shrink-0">
          <GameLog log={state.log} players={state.players} />
        </div>
      )}

      {/* ─── Zona 1: Oponentes ─── */}
      <section className="shrink-0 px-6 pt-5 pb-4">
        <p className="font-sans text-[10px] text-muted-foreground uppercase tracking-widest mb-2">
          Oponentes
        </p>
        <div
          className={`grid gap-2 ${
            opponents.length <= 2
              ? "grid-cols-2"
              : opponents.length <= 3
                ? "grid-cols-3"
                : opponents.length <= 4
                  ? "grid-cols-4"
                  : "grid-cols-5"
          }`}
        >
          {opponents.map((player) => (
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
        </div>
      </section>

      <div className="mx-4 border-t border-dashed border-border shrink-0" />

      {/* ─── Zona 2: Centro — ocupa o espaço restante ─── */}
      <section className="flex-1 min-h-0 overflow-y-auto px-4 py-3 flex flex-col justify-center">
        {state.pending && myPlayer ? (
          <PendingPanel
            state={state}
            myPlayer={myPlayer}
            onResponse={onResponse}
            onBlockResponse={onBlockResponse}
            onReveal={onReveal}
            onExchange={onExchange}
          />
        ) : !isMyTurn ? (
          <div className="bg-muted/20 border border-border rounded-xl px-5 py-4 flex items-center gap-3">
            <span className="size-2.5 rounded-full bg-muted-foreground animate-pulse shrink-0" />
            <p className="font-sans text-sm text-muted-foreground">
              Vez de{" "}
              <span className="text-foreground font-semibold">
                {currentPlayer?.nickname}
              </span>
              ...
            </p>
          </div>
        ) : (
          <div className="bg-muted/10 border border-primary/20 rounded-xl px-5 py-4 flex items-center gap-3">
            <span className="size-2.5 rounded-full bg-primary animate-pulse shrink-0" />
            <p className="font-sans text-sm text-primary font-semibold">
              Sua vez — escolha uma ação abaixo
            </p>
          </div>
        )}
      </section>

      <div className="mx-4 border-t border-border shrink-0" />

      {/* ─── Zona 3: Minha área — fixada na base ─── */}
      {myPlayer && (
        <section className="shrink-0 px-6 pt-5 pb-4 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <p className="font-sans text-[10px] text-muted-foreground uppercase tracking-widest">
              Você
            </p>
            {!myPlayer.alive && (
              <span className="font-heading text-sm text-destructive tracking-widest">
                ELIMINADO
              </span>
            )}
          </div>

          <section className="shrink-0 px-4 pt-3 pb-4">
            <div className="flex gap-4 items-start">
              {/* Área do jogador */}
              <div className="w-80 shrink-0 bg-card border border-border rounded-xl p-3">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <span className="font-heading text-xl text-foreground">
                      {myPlayer.nickname}
                    </span>

                    <div className="flex items-center gap-2 mt-1">
                      <span>💰</span>
                      <span className="font-heading text-2xl text-accent">
                        {myPlayer.coins}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex gap-2 justify-center">
                  {myPlayer.cards.map((card, i) => (
                    <CharacterCard
                      key={i}
                      character={card.character}
                      revealed={card.revealed}
                      hidden={false}
                    />
                  ))}
                </div>
              </div>

              {/* Ações */}
              {isMyTurn && !state.pending && myPlayer.alive && (
                <div className="flex-1 bg-card border border-primary/30 rounded-xl p-3">
                  <ActionBar
                    myPlayer={myPlayer}
                    state={state}
                    onAction={onAction}
                    targetId={targetId}
                    setTargetId={setTargetId}
                  />
                </div>
              )}
            </div>
          </section>
        </section>
      )}
    </div>
  );
}
