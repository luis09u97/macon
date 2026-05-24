import React, { useMemo, useState } from "react";
import { Gamepad2, LogOut, Radio, Skull, Users } from "lucide-react";
import { PhaserGame } from "./components/PhaserGame.jsx";
import { useSocket } from "./hooks/useSocket.js";

const monsters = ["O Vigia", "A Marionete", "O Sacerdote", "A Crianca"];

export function App() {
  const [screen, setScreen] = useState("splash");
  const [nickname, setNickname] = useState("");
  const [roomCode, setRoomCode] = useState("");
  const [session, setSession] = useState(null);
  const { connected, room, players, joinRoom, leaveRoom, emitMovement } = useSocket(session);

  const canStart = players.length >= 4 && players.length <= 6;
  const currentPlayer = useMemo(
    () => players.find((player) => player.id === session?.socketId),
    [players, session]
  );

  function enterLobby(event) {
    event.preventDefault();
    if (!nickname.trim()) return;

    setSession({
      nickname: nickname.trim(),
      socketId: null
    });
    setScreen("lobby");
  }

  function handleJoinRoom(event) {
    event.preventDefault();
    const code = roomCode.trim().toUpperCase();
    joinRoom({ roomCode: code || undefined, nickname });
  }

  if (screen === "splash") {
    return (
      <main className="shell splash">
        <section className="brand-panel" aria-label="MAÇON">
          <div className="sigil">
            <Skull size={46} />
          </div>
          <p className="eyebrow">terror cooperativo online</p>
          <h1>MAÇON</h1>
          <p className="slogan">Nem todos sairão vivos.</p>
          <button className="primary" type="button" onClick={() => setScreen("login")}>
            <Gamepad2 size={18} />
            Entrar
          </button>
        </section>
      </main>
    );
  }

  if (screen === "login") {
    return (
      <main className="shell auth-screen">
        <form className="auth-card" onSubmit={enterLobby}>
          <p className="eyebrow">acesso de sobrevivente</p>
          <h1>Entrar no pesadelo</h1>
          <label>
            Nickname
            <input
              autoFocus
              maxLength={18}
              placeholder="Ex: Lumen"
              value={nickname}
              onChange={(event) => setNickname(event.target.value)}
            />
          </label>
          <button className="primary" type="submit">
            <Radio size={18} />
            Ir para o lobby
          </button>
          <p className="hint">
            Firebase Auth está preparado na estrutura; este MVP usa nickname local para testes rápidos.
          </p>
        </form>
      </main>
    );
  }

  if (room?.status === "playing") {
    return (
      <main className="game-screen">
        <aside className="hud">
          <strong>{room.code}</strong>
          <span>{currentPlayer?.role === "monster" ? "Monstro" : "Sobrevivente"}</span>
          <span>{room.monsterName}</span>
          <button type="button" onClick={leaveRoom} title="Sair da sala">
            <LogOut size={18} />
          </button>
        </aside>
        <PhaserGame room={room} players={players} currentPlayer={currentPlayer} onMove={emitMovement} />
      </main>
    );
  }

  return (
    <main className="shell lobby-screen">
      <section className="lobby">
        <div>
          <p className="eyebrow">lobby online</p>
          <h1>Escolha uma sala</h1>
          <p className="copy">
            Salas iniciam automaticamente com 4 a 6 jogadores. Um monstro é sorteado antes da partida.
          </p>
        </div>

        <form className="room-form" onSubmit={handleJoinRoom}>
          <label>
            Código da sala
            <input
              maxLength={8}
              placeholder="PUBLICA"
              value={roomCode}
              onChange={(event) => setRoomCode(event.target.value)}
            />
          </label>
          <button className="primary" type="submit" disabled={!connected}>
            <Users size={18} />
            Entrar/Criar
          </button>
        </form>

        <div className="status-grid">
          <div>
            <span>Conexão</span>
            <strong>{connected ? "Online" : "Conectando"}</strong>
          </div>
          <div>
            <span>Jogadores</span>
            <strong>{players.length}/6</strong>
          </div>
          <div>
            <span>Monstros possíveis</span>
            <strong>{monsters.length}</strong>
          </div>
        </div>

        {room && (
          <section className="waiting-room">
            <header>
              <div>
                <span>Sala</span>
                <strong>{room.code}</strong>
              </div>
              <div>
                <span>Status</span>
                <strong>{canStart ? "Iniciando" : "Aguardando"}</strong>
              </div>
            </header>
            <ul>
              {players.map((player) => (
                <li key={player.id}>
                  <span>{player.nickname}</span>
                  <strong>{player.role === "monster" ? "Monstro" : "Sobrevivente"}</strong>
                </li>
              ))}
            </ul>
          </section>
        )}
      </section>
    </main>
  );
}
