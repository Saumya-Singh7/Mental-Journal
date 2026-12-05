# Mental Journal

React/Vite frontend with an Express API, JWT authentication, and MongoDB Atlas storage.

## Configure MongoDB Atlas

1. In Atlas, create a database user and allow your current IP address in Network Access. Keep the database password private.
2. Copy `backend/.env.example` to `backend/.env` and fill in `MONGODB_URI` with the Atlas connection string. Replace the username, password, and cluster host; URL-encode special characters in the password. Choose a long random value for `JWT_SECRET`.
3. Do not commit `backend/.env`; it is ignored by Git.

## Run locally

Open two terminals in the project folder.

Terminal 1:

```powershell
cd backend
npm install
npm start
```

Terminal 2:

```powershell
cd frontend
npm install
npm run dev
```

Open the Vite URL shown in the frontend terminal (usually `http://localhost:5173`). The Vite development server proxies `/api` calls to the backend at port 5000. The API health endpoint is `http://localhost:5000/api/health`.

Create an account at `/login`, then write journal entries from the dashboard. Passwords are hashed, and entries are scoped to the authenticated account. MongoDB Atlas must be reachable before the API starts.

## Journal tools

- Guided check-in prompts can be added to an entry before writing.
- Optional day-factor tags and a small action plan are stored with each entry. Mark an action complete and record how it felt later.
- Search across entry text, tags, and actions, or filter by mood.
- The weekly reflection is calculated from your own entries and selected tags; it does not diagnose or infer causes.
- Export downloads your entries as JSON. Delete an entry individually or use Delete all entries to permanently clear your journal data.

New fields are stored on each MongoDB `Entry` document (`factors`, `actionPlan`, and `followUp`). Existing entries remain valid; Mongoose supplies defaults for the new fields.
