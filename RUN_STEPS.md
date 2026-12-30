# SilentMind AI — How to run (no API key, no internet needed)

Everything runs on your own computer. The chat companion, mood analysis, recommendations
and Mood-to-Art are all built in; there is **no external API**.

## What you need (one-time)

| Tool | Version | Notes |
|---|---|---|
| Node.js | **22 LTS** (or 20.19+) | https://nodejs.org — check with `node -v` |
| MySQL | 8.x | MySQL Server **or** XAMPP/WAMP. It must be *running* on port 3306 |

> XAMPP users: start **MySQL** in the XAMPP Control Panel. XAMPP's `root` password is empty,
> so leave `DB_PASSWORD=` blank in step 3.

## Steps

**1. Unzip** the project and open a terminal inside the `Silent_Mind_AI` folder
(in VS Code: *File → Open Folder*, then *Terminal → New Terminal*).

**2. Install packages**

```bash
npm install
```

**3. Create your settings file**

Windows (Command Prompt): `copy .env.example .env`  
Mac / Linux / PowerShell: `cp .env.example .env`

Open `.env` and set:

- `DB_PASSWORD` — your MySQL root password
- `JWT_SECRET` — any long random text
- `ADMIN_PASSWORD` — the password you want for the admin account

**4. Start the backend** (Terminal 1)

```bash
npm run server
```

You should see:

```
MySQL connected (database: silentmind)
Admin account created: admin@silentmind.com
SilentMind backend running on port 5000
```

The database `silentmind` and all tables are created automatically. (On later runs the second line says `Admin ready: ...` instead.)

**5. Start the frontend** (open a *second* terminal, same folder)

```bash
npm run dev
```

Open **http://localhost:5173** in your browser.

**6. Use the app**

- **User:** click *New here? Create an account*, register, then log in (User Panel tab).
- **Admin:** choose the *Admin Panel* tab and log in with `ADMIN_EMAIL` / `ADMIN_PASSWORD` from your `.env`.
- **Mood-to-Art:** sidebar → *Mood to Art* → pick a mood, optionally type words like
  `sunset lake`, `night forest`, `mountains`, `rain`, `flower garden`, then *Generate Artwork*.
  Click again for a new version, or *Download PNG*.

Both terminals must stay open while you use the app. Stop them with `Ctrl + C`.

## Production build (optional)

```bash
npm run build      # creates the dist/ folder
```

## Troubleshooting

| Problem | Fix |
|---|---|
| `MySQL connection failed: connect ECONNREFUSED` | MySQL isn't running. Start the MySQL service (or XAMPP's MySQL) and retry. |
| `Access denied for user 'root'` | `DB_PASSWORD` in `.env` doesn't match your MySQL password. |
| `EADDRINUSE ... :5000` | Something else uses port 5000 (macOS AirPlay does). Set `PORT=5001` in `.env` **and** change `"/api": "http://localhost:5000"` to `5001` in `vite.config.js`. |
| Login shows "Request failed" / spinner | The backend isn't running — start `npm run server` (step 4). |
| `Cannot find module ...` | Run `npm install` again inside the project folder. |
| Vite / install errors about Node version | Update Node.js to 22 LTS (or 20.19+). |
| Changed `ADMIN_PASSWORD` but the old one still works | The admin account is only created once. Use a new `ADMIN_EMAIL`, or delete the old admin row from the `col_users` table in MySQL, then restart the backend. |
