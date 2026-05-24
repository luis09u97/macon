import { useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";

const socketUrl =
  import.meta.env.VITE_SOCKET_URL || (import.meta.env.DEV ? "http://localhost:3001" : window.location.origin);

export function useSocket(session) {
  const socketRef = useRef(null);
  const [connected, setConnected] = useState(false);
  const [room, setRoom] = useState(null);
  const [players, setPlayers] = useState([]);

  useEffect(() => {
    if (!session) return undefined;

    const socket = io(socketUrl, {
      transports: ["websocket", "polling"],
      auth: {
        nickname: session.nickname
      }
    });

    socketRef.current = socket;

    socket.on("connect", () => {
      setConnected(true);
      session.socketId = socket.id;
    });

    socket.on("disconnect", () => setConnected(false));
    socket.on("room:update", (nextRoom) => {
      setRoom(nextRoom);
      setPlayers(nextRoom.players || []);
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [session]);

  function joinRoom(payload) {
    socketRef.current?.emit("room:join", payload);
  }

  function leaveRoom() {
    socketRef.current?.emit("room:leave");
    setRoom(null);
    setPlayers([]);
  }

  function emitMovement(position) {
    socketRef.current?.emit("player:move", position);
  }

  return {
    connected,
    room,
    players,
    joinRoom,
    leaveRoom,
    emitMovement
  };
}
