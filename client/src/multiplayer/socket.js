import { io } from "socket.io-client";

export function createSocket(token) {
  const socketUrl =
    import.meta.env.VITE_SOCKET_URL || (import.meta.env.DEV ? "http://localhost:3001" : window.location.origin);

  return io(socketUrl, {
    auth: { token },
    transports: ["websocket", "polling"]
  });
}
