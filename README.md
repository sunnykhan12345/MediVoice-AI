# MediVoice AI

Full-stack multimodal AI healthcare companion built with **Next.js App Router + Tailwind CSS** (`frontend/`), **Node.js + Express + MongoDB Atlas + Cloudinary + WebSockets** (`backend/`), and **7-Node LangGraph + RAG + MCP + Voice STT/TTS** (`ai-engine/`).

## Structure

- `frontend/` — Next.js App Router application (`(public)`, `(auth)`, `(onboarding)`, `(dashboard)`, `assistant`, `healthcare`, `settings`, `services/`, `context/`)
- `backend/` — Express REST API + WebSocket server (`WS /v1/ai/voice/stream`, `WS /v1/telehealth/signal`), MongoDB Atlas models, AES-256-GCM encrypted Cloudinary/S3 vault, and WebRTC telehealth room tokens
- `ai-engine/` — 7-node `@langchain/langgraph` workflow, TF-IDF RAG Knowledge Library (`6` guides / `19` chunks), `4` MCP tool servers, safety guardrails, and streaming STT/TTS voice pipeline
- `docs/` — Complete system, API, AI, and QA documentation:
  - [06-System-and-User-Flow.md](docs/06-System-and-User-Flow.md)
  - [10-Backend-and-API-Architecture.md](docs/10-Backend-and-API-Architecture.md)
  - [11-Agentic-AI-LangGraph-and-RAG-Guide.md](docs/11-Agentic-AI-LangGraph-and-RAG-Guide.md)
  - [19-Testing-and-QA-Documentation.md](docs/19-Testing-and-QA-Documentation.md)
  - [20-QA-Team-End-to-End-Testing-Guide.md](docs/20-QA-Team-End-to-End-Testing-Guide.md)

## Quick Start

```powershell
# 1. Start AI Engine (:8000)
cd ai-engine; npm install; npm run ingest; npm start

# 2. Start Backend + WebSockets (:5000)
cd backend; npm install; npm start

# 3. Start Frontend (:3000)
cd frontend; npm install; npm run dev
```
