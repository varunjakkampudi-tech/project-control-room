# OraOne — Local Test Pack (Windows)

Goal: run OraOne fully on your Windows machine and verify every core flow before deployment.

## 1. Prerequisites
- Git, Node.js 20+, Bun (or npm), Python 3.12+, Docker Desktop (for PostgreSQL + Redis)
- Accounts/keys (already yours): Resend OraOne (`oraone-production`, oraone.in verified), OpenRouter key, Twilio, ElevenLabs

## 2. Clone (develop branch only)
```powershell
git clone -b develop https://github.com/varunjakkampudi-tech/OraOne.git
cd OraOne
```

## 3. Database + Redis (Docker)
```powershell
docker compose up -d postgres redis
```
Wait until both healthy: `docker compose ps`

## 4. Backend env
Copy `.env.example` to `.env`, fill:
- `DATABASE_URL`, `REDIS_URL` (local docker values)
- `RESEND_API_KEY` (OraOne key), `RESEND_FROM=noreply@oraone.in`
- `OPENROUTER_API_KEY`
- `ENVIRONMENT=development`
- `ALLOW_DEV_PASSWORD_LOGIN=true` (local only — never production)
- `INTEGRATIONS_ENCRYPTION_KEY` (any 32+ char random locally)
Never commit `.env`.

## 5. Run backend
```powershell
cd backend
python -m venv .venv; .venv\Scripts\activate
pip install -r requirements.txt
alembic upgrade head
uvicorn app.main:app --reload --port 8000
```
Check: http://localhost:8000/health → ok

## 6. Run frontend
```powershell
cd frontend
bun install
bun run dev
```
Open http://localhost:5173 (or port shown)

## 7. Test flows checklist (expected result)
- [ ] Landing page loads, premium UI, no overflow mobile width
- [ ] Sign up with email code (Resend) → code arrives, login works
- [ ] Start here onboarding → 3 steps clear, zero-knowledge friendly
- [ ] Create assistant → saved, appears in list
- [ ] Upload document (Your documents) → indexed, status ready
- [ ] Test your assistant → answer uses document, source chips shown
- [ ] Website widget: embed snippet on a test HTML page → chat opens, first answer, contact form appears, lead captured
- [ ] Customers inbox → conversation + lead visible, assign/unassign works
- [ ] Talk to a person → needs-a-person state, human reply reaches widget (polling ~15s)
- [ ] Leads export/delete, conversation export/delete
- [ ] Team invite, API keys page, usage page (caps shown honestly)
- [ ] Settings: email change, session/device revoke
- [ ] Account export + confirmed deletion (test account only)
- [ ] ⌘K command palette opens
- [ ] Error states: wrong code, empty states helpful, no jargon

## 8. Automated tests
```powershell
cd backend; pytest -q
cd frontend; bun run test; bun run build
```
Expected: backend ~1,731 passed, frontend 338 passed, build clean.

## 9. Troubleshooting
- Port busy → change port, update frontend API base
- DB connection fail → Docker running? `docker compose ps`
- Email code not arriving → Resend key/from domain; check Resend logs (oraone team)
- AI answer fails → OpenRouter key + cap ($1 limit — raise before heavy test)
- Widget blank → API base URL + CORS origins include test page origin

## Notes
- Billing free beta, WhatsApp/voice/Instagram need provider activation (honest needs-setup states)
- Production deploy only from `main`, VPS after all projects 100%
