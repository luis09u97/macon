import "dotenv/config";
import express from "express";
import cors from "cors";
import { createServer } from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Server } from "socket.io";
import { registerSocketHandlers } from "./socket/registerSocketHandlers.js";

const app = express();
const httpServer = createServer(app);
const port = Number(process.env.PORT || 3001);
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const clientDistPath = path.resolve(__dirname, "../client/dist");
const clientOrigins = parseClientOrigins(process.env.CLIENT_ORIGIN);

app.use(cors({ origin: createCorsOriginHandler(clientOrigins) }));
app.use(express.json());

app.get("/health", (_request, response) => {
  response.json({
    ok: true,
    name: "macon-server",
    uptime: process.uptime()
  });
});

const io = new Server(httpServer, {
  cors: {
    origin: createCorsOriginHandler(clientOrigins),
    methods: ["GET", "POST"]
  }
});

registerSocketHandlers(io);

app.use(express.static(clientDistPath));

app.get("*", (_request, response) => {
  response.sendFile(path.join(clientDistPath, "index.html"));
});

httpServer.listen(port, () => {
  console.log(`MAÇON server online on http://localhost:${port}`);
});

function parseClientOrigins(value) {
  if (!value) return true;

  return value
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
}

function createCorsOriginHandler(origins) {
  if (origins === true) return true;

  return (origin, callback) => {
    if (!origin || origins.includes(origin)) {
      callback(null, true);
      return;
    }

    callback(new Error("Origin not allowed by CORS"));
  };
}
