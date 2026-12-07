import jwt from "jsonwebtoken";
import { WebSocketServer } from "ws";
import { env } from "../config/environment.js";

const rooms = new Map();

function sendJson(ws, payload) {
  if (ws.readyState === ws.OPEN) {
    ws.send(JSON.stringify(payload));
  }
}

export function createTelehealthSignalWss() {
  const wss = new WebSocketServer({ noServer: true });

  wss.on("connection", (ws, _req, searchParams) => {
    const token = searchParams.get("token") || "";
    let claims;
    try {
      claims = jwt.verify(token, env.jwtSecret);
      if (claims.typ !== "webrtc_room" || !claims.roomId) {
        throw new Error("Invalid room token");
      }
    } catch (err) {
      sendJson(ws, { type: "error", error: err.message });
      ws.close(4001, "Invalid room token");
      return;
    }

    const { roomId, role } = claims;
    if (!rooms.has(roomId)) {
      rooms.set(roomId, new Set());
    }
    const peers = rooms.get(roomId);
    const peerMeta = { ws, role };
    peers.add(peerMeta);

    sendJson(ws, {
      type: "room_joined",
      roomId,
      role,
      peerCount: peers.size,
    });

    for (const peer of peers) {
      if (peer.ws !== ws) {
        sendJson(peer.ws, { type: "peer_joined", roomId, role });
      }
    }

    ws.on("message", (raw) => {
      let signal;
      try {
        signal = JSON.parse(String(raw));
      } catch {
        return;
      }

      // Forward offer, answer, ice-candidate, or chat_note to other peers in room
      for (const peer of peers) {
        if (peer.ws !== ws) {
          sendJson(peer.ws, { ...signal, fromRole: role, roomId });
        }
      }
    });

    ws.on("close", () => {
      peers.delete(peerMeta);
      if (peers.size === 0) {
        rooms.delete(roomId);
      } else {
        for (const peer of peers) {
          sendJson(peer.ws, { type: "peer_left", roomId, role });
        }
      }
    });
  });

  return wss;
}
