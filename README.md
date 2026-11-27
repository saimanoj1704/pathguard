# PATHGUARD — Real-Time Traffic Management
### AVISHKAR Hackathon | Problem Statement #3

> Community-Powered Intelligent Road Monitoring & Adaptive Traffic Management

## 🚀 Live Demo
[Will be deployed on Vercel]

## 📋 Features
- 🗺️ **Live Map** — Real-time road conditions with color-coded markers
- 📝 **Incident Reporting** — Report floods, accidents, blockages with GPS
- 🔐 **TrustGrid** — Community verification to filter fake reports
- 🛡️ **Authority Dashboard** — Traffic police verification panel
- ⚡ **Real-Time Updates** — Supabase Realtime (no page refresh needed)
- 🧭 **Smart Routing** — Dijkstra algorithm avoids blocked roads

## 🛠️ Tech Stack
| Layer | Technology |
|---|---|
| Frontend | React + Vite + Tailwind CSS |
| Maps | Leaflet + OpenStreetMap |
| Database | Supabase (PostgreSQL + PostGIS) |
| Auth | Supabase Auth |
| Real-Time | Supabase Realtime |
| Hosting | Vercel |

## ⚡ Getting Started

```bash
# 1. Install dependencies
npm install

# 2. Add your Supabase credentials
# Create .env.local and add:
# VITE_SUPABASE_URL=https://yourproject.supabase.co
# VITE_SUPABASE_PUBLISHABLE_KEY=your-anon-key

# 3. Start development server
npm run dev
```

## 🌟 Signature Innovation: TrustGrid
```
C = 100 × (0.40V + 0.25P + 0.20F + 0.15R)
```
- V = Verification ratio (confirms vs disagrees)
- P = Proximity score (confirmers were nearby)
- F = Freshness score (how recent is the report)
- R = Reporter reputation

## 👥 Team
Built for AVISHKAR Hackathon
