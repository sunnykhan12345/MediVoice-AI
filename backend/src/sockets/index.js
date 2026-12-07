import { createTelehealthSignalWss } from "./telehealthSignalSocket.js";
import { createVoiceStreamWss } from "./voiceStreamSocket.js";

export function attachSocketServers(httpServer) {
  const voiceWss = createVoiceStreamWss();
  const signalWss = createTelehealthSignalWss();

  httpServer.on("upgrade", (req, socket, head) => {
    const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);

    if (url.pathname === "/v1/ai/voice/stream") {
      voiceWss.handleUpgrade(req, socket, head, (ws) => {
        voiceWss.emit("connection", ws, req, url.searchParams);
      });
      return;
    }

    if (url.pathname === "/v1/telehealth/signal") {
      signalWss.handleUpgrade(req, socket, head, (ws) => {
        signalWss.emit("connection", ws, req, url.searchParams);
      });
      return;
    }

    socket.destroy();
  });

  return { voiceWss, signalWss };
}
