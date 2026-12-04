const http = require('http');
const path = require('path');
const express = require('express');
const { WebSocketServer } = require('ws');

const app = express();
app.use(express.static(path.join(__dirname, 'public')));

const server = http.createServer(app);
const wss = new WebSocketServer({ server });

// rooms: Map<roomCode, Set<ws>>
const rooms = new Map();

function makeRoomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 4; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

function broadcastToRoom(roomCode, sender, payload) {
  const clients = rooms.get(roomCode);
  if (!clients) return;
  const raw = JSON.stringify(payload);
  for (const client of clients) {
    if (client !== sender && client.readyState === 1) {
      client.send(raw);
    }
  }
}

wss.on('connection', (ws) => {
  ws.roomCode = null;
  ws.playerId = null;

  ws.on('message', (data) => {
    let msg;
    try {
      msg = JSON.parse(data.toString());
    } catch {
      return;
    }

    if (msg.type === 'create_room') {
      let code = makeRoomCode();
      while (rooms.has(code)) code = makeRoomCode();
      rooms.set(code, new Set([ws]));
      ws.roomCode = code;
      ws.playerId = 'P1';
      ws.send(JSON.stringify({ type: 'room_joined', roomCode: code, playerId: 'P1' }));
    } else if (msg.type === 'join_room') {
      const code = String(msg.roomCode || '').trim().toUpperCase();
      const clients = rooms.get(code);
      if (!clients) {
        ws.send(JSON.stringify({ type: 'error', message: 'Room not found. Check the code and try again.' }));
        return;
      }
      if (clients.size >= 2) {
        ws.send(JSON.stringify({ type: 'error', message: 'Room is already full (2/2 players).' }));
        return;
      }
      clients.add(ws);
      ws.roomCode = code;
      ws.playerId = 'P2';
      ws.send(JSON.stringify({ type: 'room_joined', roomCode: code, playerId: 'P2' }));
      broadcastToRoom(code, ws, { type: 'peer_joined', playerId: 'P2' });
    } else if (ws.roomCode) {
      broadcastToRoom(ws.roomCode, ws, msg);
    }
  });

  ws.on('close', () => {
    if (!ws.roomCode) return;
    const clients = rooms.get(ws.roomCode);
    if (clients) {
      clients.delete(ws);
      broadcastToRoom(ws.roomCode, ws, { type: 'peer_left', playerId: ws.playerId });
      if (clients.size === 0) {
        rooms.delete(ws.roomCode);
      }
    }
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Midnight Drift & Drag 3D server running on http://localhost:${PORT}`);
});
