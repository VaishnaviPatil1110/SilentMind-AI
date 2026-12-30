# SilentMind AI: Capstone Upgrade Guide (MCA)

## 1. What exists now (honest status)

| Area | Status |
|---|---|
| Auth (register/login, JWT, bcrypt) | Working, tested |
| Mood logging, history, weekly analytics | Working, tested |
| Journal with text analysis (lexicon + negation + intensifiers + trigger detection) | Working, tested |
| Crisis detection → helpline card | Working, tested |
| Stress prediction (linear regression, 7 days) | Working, unit-tested |
| Adaptive recommendation engine (stress + trend + done-today) | Working, tested |
| Calm Points + badges (server-validated) | Working, tested |
| MongoDB mode | Code written; **not tested here**, test on your machine |
| Face emotion scan | **Still simulated (random result).** See Idea 1 |
| Voice analysis | Only measures loudness, not emotion. See Idea 2 |
| Games, Breathing, Support, Mood-to-Art pages | Frontend only, not yet saving to backend |

Do not present the scan as real AI in your viva until you complete Idea 1.

## 2. Innovative ideas (pick 2-3, not all)

Ranked by value for an MCA capstone (novelty vs. effort vs. defensibility).

**Idea 1: Real on-device facial emotion detection (effort: medium).**
Use `face-api.js` or TensorFlow.js expression model in the browser. The photo never leaves the device (privacy talking point). Replace the random result in `Scan.jsx`. Evaluate on FER-2013 and report accuracy and a confusion matrix.

**Idea 2: Multimodal stress score (effort: medium-high).**
Fuse text sentiment + face expression + voice features (pitch variance, energy via Web Audio) + self-report into one weighted stress score. Your dashboard already has the "Voice + Text + Self Comparison" card, so the UI exists. Report how fusion compares to each single signal.

**Idea 3: Learn what actually helps (effort: medium). Strongest research angle.**
Ask "how stressed now?" before and after each activity. Store the stress drop. Use a multi-armed bandit (epsilon-greedy) so the recommender learns which activity works best for each user. Chart "average stress reduction per activity" in your results chapter.

**Idea 4: ML early-warning model (effort: medium).**
Add a Python Flask microservice with scikit-learn (Random Forest or Logistic Regression) that predicts next-day high-stress from 7-day features (mean, slope, journal frequency, sleep mentions). Compare against the current linear regression in a results table.

**Idea 5: Counsellor and college dashboard (effort: medium).**
Add roles (student / counsellor / admin). Students opt in to share anonymised, aggregated data. Counsellors see a department-wise stress heatmap during exam weeks and alerts for sustained rising trends. Makes the project institutional, not just personal.

**Idea 6: Hindi / Marathi / Hinglish journal support (effort: low-medium).**
Extend the lexicon with transliterated words (e.g. "tension", "ghabrahat", "thakaan"). Very relevant for Indian students and rarely done.

**Idea 7: Privacy by design (effort: low). Cheap, impressive in viva.**
Consent screen, journal encryption at rest (AES), "Export my data" and "Delete my account" buttons, no raw images stored.

**Idea 8: Safe LLM companion chat (effort: medium, optional).**
Add a supportive chat using an LLM API with a strict system prompt, crisis keyword interception (reuse `analyzeText`), and a clear "not therapy" notice. Mind API cost and keep it optional.

**Suggested combination:** Ideas 3 + 1 + 7 (plus 5 if time allows).

## 3. Step-by-step plan (12 weeks)

**Week 1: Run and understand.** Run the project (Section 4). Draw the architecture and ER diagram from `server/db/store.js` collections: users, moods, journals, wallets.

**Week 2: Wire the remaining pages.** Make Games/Breathing/Mind Reset call `api.earn("game" | "breathing" | "reset")`. Show real badges from `GET /api/points`.

**Weeks 3-4: Idea 1.** Install `face-api.js`, load models from `/public/models`, detect expression from the captured image, send the result to `api.saveMood({ source: "scan" })`.

**Weeks 5-6: Idea 3.** Add `activityLogs` collection (activity, stressBefore, stressAfter). Add `POST /api/activity/complete`. Replace the weights in `recommendationEngine.js` with learned average stress drop per activity per user, with 10% random exploration.

**Week 7: Idea 7.** Consent page, export/delete endpoints, journal encryption.

**Week 8: Testing.** Add Jest + Supertest API tests (the curl tests in this guide are a starting list). Test edge cases: empty input, wrong token, another user's data.

**Weeks 9-10: Evaluation.**
- Emotion model accuracy on a public dataset (confusion matrix).
- Usability study: 15-20 students, SUS questionnaire, 1 week of use.
- Recommender: average stress reduction per activity.

**Week 11: Documentation.** SRS, DFDs, ER diagram, test cases, results, limitations, ethics.

**Week 12: Viva prep and demo.** Seed demo data, record a backup demo video.

## 4. Running it

```bash
npm install
cp .env.example .env        # set JWT_SECRET; leave MONGO_URI empty for in-memory mode
npm run server              # terminal 1 (backend, port 5000)
npm run dev                 # terminal 2 (frontend, port 5173)
```
Open http://localhost:5173, register, then log moods and write journal entries.
For MongoDB: install MongoDB Community or use Atlas, put the connection string in `MONGO_URI`, restart; `/api/health` should show `"database":"mongodb"`.

## 5. API reference

All routes except auth and health need `Authorization: Bearer <token>`.

| Method | Route | Purpose |
|---|---|---|
| POST | /api/auth/register, /api/auth/login | Get a token |
| GET | /api/auth/me | Current user |
| POST | /api/moods | Save mood `{mood, stressLevel?, source?}` |
| GET | /api/moods, /api/moods/latest | History / latest |
| GET | /api/moods/analytics | 7-day series, summary, tomorrow's prediction |
| POST | /api/journal/analyze | Analyse text without saving |
| POST/GET/DELETE | /api/journal | Save, list, delete entries |
| GET/POST | /api/points | Wallet + badges / earn points `{activity}` |
| GET | /api/recommendations | Personalised activities |

## 6. Limitations to state in your report

- Wellness support tool, **not** a diagnostic or medical device.
- Text analysis is rule-based; accuracy is limited versus trained models (Idea 4 improves this).
- Helpline numbers must be verified for your region before deployment.
- In-memory mode loses data on restart; use MongoDB for real use.
