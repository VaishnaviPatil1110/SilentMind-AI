# SilentMind AI — Adaptive Mind Recovery Engine

A full-stack MCA project: React (Vite) frontend + Node.js/Express backend + MySQL.
Purple wellness UI with mood tracking, journal with sentiment analysis, a supportive chat
companion, breathing and mind-reset exercises, calming music, games, Calm Points, a Digital
Twin view, recommendations, Mood-to-Art, and a separate Admin panel with reports.

**No external API or API key is used.** The companion, sentiment analysis, recommendations
and Mood-to-Art all run locally. The camera "Scan" is a simulation and does not claim to
perform real or clinical emotion recognition.

## Run it

See **[RUN_STEPS.md](RUN_STEPS.md)** for the full step-by-step guide. Short version:

```bash
npm install
cp .env.example .env     # Windows: copy .env.example .env   (then edit DB_PASSWORD etc.)
npm run server           # terminal 1 -> http://localhost:5000  (needs MySQL running)
npm run dev              # terminal 2 -> http://localhost:5173
```

Requirements: Node.js 22 LTS (or 20.19+), MySQL 8 (or XAMPP).

## Quick API check

```bash
curl http://localhost:5000/api/health
curl -X POST http://localhost:5000/api/auth/register -H "Content-Type: application/json" \
  -d '{"name":"Test","email":"t@x.com","password":"secret1"}'
curl -X POST http://localhost:5000/api/auth/login -H "Content-Type: application/json" \
  -d '{"email":"t@x.com","password":"secret1","panel":"user"}'
# copy the token, then:
curl -X POST http://localhost:5000/api/moods -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" -d '{"mood":"Stressed"}'
```

All routes except `/api/auth/register`, `/api/auth/login` and `/api/health` need
`Authorization: Bearer <token>`. More detail: `docs/CAPSTONE_IDEAS_AND_STEPS.md`.

## Mood-to-Art (offline)

`src/data/moodArt.js` paints an SVG landscape from the chosen mood and any scene words
(sunset, lake, mountains, night, rain, flowers, forest). The same inputs always give the
same picture; "Create another version" gives a new one. It runs in the browser, so no
server call, key, or internet is needed.

## Architecture

```text
Browser (React + Vite)
   |  REST / JSON  (Vite proxies /api -> :5000 in development)
Node.js + Express  (JWT auth, bcrypt)
   |
MySQL  (tables auto-created; documents stored as JSON)
   |
Rule-based engines: sentiment, companion, recommendations, music
```

## Important files

```text
src/App.jsx                       routes and layout
src/api.js                        all frontend API calls
src/data/moodArt.js               offline Mood-to-Art generator
src/components/ , src/pages/      UI
server/server.js                  Express app
server/routes/                    API routes (auth, moods, journal, chat, admin ...)
server/db/store.js                MySQL data layer
server/services/                  sentiment, companion, music, analytics
server/recommendationEngine.js    adaptive recommendations
```
