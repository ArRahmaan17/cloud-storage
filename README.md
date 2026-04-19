# ☁️ CloudDrive: Personal Cloud Storage

A robust, private, and high-performance personal cloud storage solution. Manage your files securely with a modern web interface, desktop client, and mobile app.

## 🛠️ The Tech Stack

| Component | Technology | Description |
| :--- | :--- | :--- |
| **Backend** | Express.js + TS | Robust REST API handling chunked uploads and file streaming. |
| **Web UI** | SvelteKit + TS | Premium Glassmorphic interface with Svelte 5 runes. |
| **Database** | PostgreSQL | Secure persistence for user metadata and file relations. |
| **Infra** | Docker + Nginx | Full containerization with Nginx as a high-performance reverse proxy. |
| **Desktop (PC)** | Tauri v2 + Rust | Native desktop client with system tray, Save-As dialogs, and filesystem access. |
| **Mobile** | React Native | *Planned/Phase 5* - Native Android experience. |

## 🚀 Getting Started

### Prerequisites
- Docker & Docker Compose
- Node.js (for local development)
- Rust toolchain (for the Tauri desktop client — `curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh`)
- Tauri system dependencies (see [Tauri Prerequisites](https://v2.tauri.app/start/prerequisites/))

### Quick Start (Docker)
1. **Initialize Master Environment:**
   ```bash
   cp .env.example .env
   # Edit .env with your secrets
   ```
2. **Setup Symlinks (for local dev and build consistency):**
   ```bash 
   ln -sf ../.env web/.env
   ln -sf ../../.env web/backend/.env
   ln -sf ../../.env web/frontend/.env
   ```
3. **Build and Run:**
   ```bash
   cd web
   docker compose up --build -d
   ```
4. **Access:**
   - Web UI: `http://localhost:80` (mapped via Nginx)
   - API Health: `http://localhost/api/health`

## 📂 Project Structure

```text
.
├── web/
│   ├── backend/        # Express API (Port 3000)
│   ├── frontend/       # SvelteKit UI (Port 5173)
│   ├── build/          # Docker & Nginx configurations
│   └── docker-compose.yml
├── pc/                 # Tauri v2 Desktop Client
│   ├── src-tauri/      #   Rust backend (system tray, native commands)
│   └── package.json    #   npm run dev / npm run build
├── android/            # React Native Mobile App (Planned)
└── .env                # Global configuration
```

## ✅ Current Progress

- [x] **Phase 1: Foundation & Backend** 
  - PostgreSQL Schema
  - Auth (JWT/Bcrypt)
  - File Upload/Download API
- [x] **Phase 2: Web Frontend**
  - Modern Svelte 5 UI
  - File Explorer (List/Grid)
  - Interactive Upload Progress
- [x] **Phase 3: Infrastructure**
  - Nginx Reverse Proxy
  - Multi-container Orchestration
  - Automated DB Migrations
- [x] **Phase 4: PC Client (Tauri)**
  - System Tray (show/quit, double-click)
  - Native Save-As Dialog
  - Platform-Aware API (auto-detect desktop vs browser)
  - Shared Svelte Codebase (adapter-static for Tauri, adapter-node for web)
- [ ] **Phase 5: Android App (React Native)** - *Coming Soon*

---
Licensed under MIT. Built with 💜 for privacy and speed.
