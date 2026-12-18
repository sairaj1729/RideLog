# 12. Environment, Local Setup and Deployment

## 12.1 Suggested environment variables
Server `.env`:
```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/ridelog
CLIENT_URL=http://localhost:5173
JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=1d
COOKIE_SECURE=false
```
Client `.env`:
```env
VITE_API_BASE_URL=http://localhost:5000/api/v1
```
Only placeholders belong in `.env.example`. Never commit `.env`.

## 12.2 Local prerequisites
- Node.js LTS.
- npm.
- MongoDB local service or MongoDB Atlas database.
- Git.
- Code0 VS Code extension for required AI-assisted development activities.

## 12.3 Suggested scripts
Root or separate package scripts:
- `npm run dev` — run client and server concurrently (if configured).
- `npm run dev:client`
- `npm run dev:server`
- `npm run test`
- `npm run lint`
- `npm run build`

## 12.4 Local run steps
1. Clone repository.
2. Install root/client/server dependencies as documented.
3. Copy `.env.example` to `.env` in the appropriate folders.
4. Set `MONGODB_URI` and a strong random `JWT_SECRET`.
5. Start MongoDB or configure Atlas.
6. Start backend.
7. Start frontend.
8. Open the Vite local URL.
9. Register a user and create a sample trip.

README must reflect the final actual folder layout and commands; do not blindly copy generic commands if package scripts differ.

## 12.5 Deployment
Possible simple deployment:
- React frontend: Vercel or Netlify.
- Express backend: Render, Railway or another Node host.
- MongoDB: MongoDB Atlas.
Configure:
- Production `MONGODB_URI`.
- Strong unique `JWT_SECRET`.
- `CLIENT_URL` to exact frontend origin.
- HTTPS and secure cookies.
- Correct CORS credentials.
- Health check endpoint.
- No secrets in build logs or repository.
Test register/login/trip/expense/settlement on deployed app.

## 12.6 Submission checklist
- Public GitHub repository.
- README with description, features, tech stack, architecture, setup, run commands, screenshots/demo, Code0 experience and 3–5 actual activities.
- `.env.example`.
- No `.env`, tokens, passwords, database dumps or personal data.
- Tests and known limitations.
- Live demo link if deployed.
- Screenshots of dashboard, trip details, expense form and settlement view.
