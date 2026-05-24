import { chooseMonster } from "../game/monsterPicker.js";

const MAX_PLAYERS = 6;
const MIN_PLAYERS = 4;

export function createRoomManager() {
  const rooms = new Map();

  function joinRoom({ roomCode, socketId, nickname }) {
    const code = normalizeRoomCode(roomCode);
    let room = rooms.get(code);

    if (!room) {
      room = createRoom(code);
      rooms.set(code, room);
    }

    if (room.players.length >= MAX_PLAYERS) {
      const overflowCode = createRoomCode();
      room = createRoom(overflowCode);
      rooms.set(overflowCode, room);
    }

    const existing = room.players.find((player) => player.id === socketId);
    if (!existing) {
      room.players.push({
        id: socketId,
        nickname,
        role: "survivor",
        x: 260 + room.players.length * 52,
        y: 280
      });
    }

    maybeStartRoom(room);
    return serializeRoom(room);
  }

  function leaveRoom(roomCode, socketId) {
    const room = rooms.get(roomCode);
    if (!room) return null;

    room.players = room.players.filter((player) => player.id !== socketId);
    if (room.players.length === 0) {
      rooms.delete(roomCode);
      return null;
    }

    if (room.status === "playing" && !room.players.some((player) => player.role === "monster")) {
      assignMonster(room);
    }

    return serializeRoom(room);
  }

  function updatePlayerPosition(roomCode, socketId, position) {
    const room = rooms.get(roomCode);
    if (!room) return null;

    const player = room.players.find((candidate) => candidate.id === socketId);
    if (!player) return null;

    player.x = clamp(Number(position?.x), 32, 1568);
    player.y = clamp(Number(position?.y), 32, 968);
    return serializeRoom(room);
  }

  function getRoom(roomCode) {
    const room = rooms.get(roomCode);
    return room ? serializeRoom(room) : null;
  }

  return {
    joinRoom,
    leaveRoom,
    updatePlayerPosition,
    getRoom
  };
}

function createRoom(code) {
  return {
    code,
    status: "waiting",
    monsterName: null,
    difficulty: "normal",
    map: "Mansao Corrompida",
    createdAt: Date.now(),
    players: []
  };
}

function maybeStartRoom(room) {
  if (room.status !== "waiting") return;
  if (room.players.length < MIN_PLAYERS || room.players.length > MAX_PLAYERS) return;

  room.status = "playing";
  assignMonster(room);
}

function assignMonster(room) {
  room.players.forEach((player) => {
    player.role = "survivor";
  });

  const monsterIndex = Math.floor(Math.random() * room.players.length);
  room.players[monsterIndex].role = "monster";
  room.monsterName = chooseMonster({
    playerCount: room.players.length,
    map: room.map,
    difficulty: room.difficulty
  }).name;
}

function serializeRoom(room) {
  return {
    ...room,
    players: room.players.map((player) => ({ ...player }))
  };
}

function normalizeRoomCode(roomCode) {
  const sanitized = String(roomCode || "").replace(/[^A-Z0-9]/gi, "").toUpperCase().slice(0, 8);
  return sanitized || createRoomCode();
}

function createRoomCode() {
  return Math.random().toString(36).slice(2, 8).toUpperCase();
}

function clamp(value, min, max) {
  if (!Number.isFinite(value)) return min;
  return Math.max(min, Math.min(max, value));
}
