# NZILA backend — Node.js, Express, MongoDB

## Requirements
Node.js 20+, MongoDB Community Server or MongoDB Atlas.

## Setup
```powershell
cd nzila-backend
npm install
Copy-Item .env.example .env
```
Edit `.env` with your MongoDB connection string and a strong random `API_KEY`. Do not commit `.env`.

```powershell
npm run dev
```
Check `http://localhost:5000/health`.

## Deploy to Render
The repository includes a `render.yaml` Blueprint at its root. In Render, create a Blueprint from the app repository and set `MONGODB_URI` when prompted. Render generates `API_KEY` for the backend. The service uses `nzila-backend` as its root directory, runs `npm install` and `npm start`, and checks `/health`.

After deployment, copy the service URL and set `EXPO_PUBLIC_API_URL` and `EXPO_PUBLIC_API_KEY` in the EAS `preview` environment. In Atlas Network Access, allow the Render service's outbound IP addresses. The API key is bundled into the APK and can be extracted, so this shared-key setup is suitable only for private testing, not distribution to untrusted users.

## Endpoints
All `/api/*` endpoints require `x-api-key` header (local development only).

| Method | URL | Description |
|---|---|---|
| GET | `/health` | Health check |
| GET | `/api/notes` | Latest notes, up to 200 |
| GET | `/api/notes?phone=0712345678` | Notes for number, newest first |
| GET | `/api/notes?search=Alex` | Search name, number, title |
| GET | `/api/notes/:id` | Get note |
| POST | `/api/notes` | Create note |
| PATCH | `/api/notes/:id` | Edit name/title/content |
| DELETE | `/api/notes/:id` | Delete note |

POST JSON example:
```json
{"phone":"0712345678","name":"Alex","title":"Project update","content":"Discussed milestones and next steps."}
```

## Connect existing frontend
1. Copy `frontend-integration/api.js` to your frontend `src/api.js`.
2. Replace frontend `App.jsx` with `frontend-integration/App.jsx`.
3. Replace `src/screens/AddNoteScreen.jsx` with `frontend-integration/AddNoteScreen.jsx` to await network saves.
4. Existing `HomeScreen.jsx` and `ConversationScreen.jsx` remain unchanged.
5. Edit `src/api.js`: Android emulator uses `http://10.0.2.2:5000`; a real Android phone uses `http://YOUR_COMPUTER_LAN_IP:5000` (same Wi-Fi, allow Windows firewall port 5000). `localhost` on a phone refers to the phone, not your computer.
6. On Android, HTTP cleartext traffic may be blocked. For local development configure an Android dev build to allow cleartext traffic, or use an HTTPS tunnel. Use HTTPS for any deployed API.

## Limitations and security
- This is a single-user **local-development starter**, not a production-ready authentication system. The shared API key is embedded in the example frontend, so anyone extracting the app could recover it. Do **not** distribute this build or expose the server publicly. Before deployment, implement real per-user authentication, ownership checks, TLS/HTTPS, and access controls. CORS does not protect mobile APIs.
- The app does **not** detect calls or automatically obtain phone numbers. Those are separate Android-native features.
- Phone normalization handles Kenyan `07...` and `2547...` into `+2547...` (also 01... numbers), plus explicit `+` international numbers. For other local number formats, provide the international country code to avoid duplicates.
- The frontend retrieves the latest 200 notes. Add pagination if your history grows.
- The server does not encrypt notes at the application layer. Protect MongoDB credentials and backups; consider field-level encryption for sensitive notes.
