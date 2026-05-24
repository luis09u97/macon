import { createRoomManager } from "../rooms/roomManager.js";

const rooms = createRoomManager();

export function registerSocketHandlers(io) {
  io.on("connection", (socket) => {
    const handshakeName = socket.handshake.auth?.nickname;
    socket.data.nickname = sanitizeNickname(handshakeName || "Sem Nome");

    socket.on("room:join", ({ roomCode, nickname } = {}) => {
      socket.data.nickname = sanitizeNickname(nickname || socket.data.nickname);
      const room = rooms.joinRoom({
        roomCode,
        socketId: socket.id,
        nickname: socket.data.nickname
      });

      socket.join(room.code);
      emitRoom(io, room.code);
    });

    socket.on("room:leave", () => {
      leaveCurrentRoom(io, socket);
    });

    socket.on("player:move", (position) => {
      const roomCode = socket.data.roomCode;
      if (!roomCode) return;

      const room = rooms.updatePlayerPosition(roomCode, socket.id, position);
      if (room) {
        socket.to(roomCode).emit("room:update", room);
      }
    });

    socket.on("disconnect", () => {
      leaveCurrentRoom(io, socket);
    });
  });
}

function leaveCurrentRoom(io, socket) {
  const roomCode = socket.data.roomCode;
  if (!roomCode) return;

  socket.leave(roomCode);
  const room = rooms.leaveRoom(roomCode, socket.id);
  socket.data.roomCode = null;

  if (room) {
    emitRoom(io, roomCode);
  }
}

function emitRoom(io, roomCode) {
  const room = rooms.getRoom(roomCode);
  if (!room) return;

  for (const player of room.players) {
    const socket = io.sockets.sockets.get(player.id);
    if (socket) {
      socket.data.roomCode = roomCode;
    }
  }

  io.to(roomCode).emit("room:update", room);
}

function sanitizeNickname(value) {
  return String(value)
    .replace(/[^\p{L}\p{N}_ -]/gu, "")
    .trim()
    .slice(0, 18) || "Sem Nome";
}
