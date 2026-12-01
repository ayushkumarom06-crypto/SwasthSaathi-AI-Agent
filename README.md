# SwasthSaathi

SwasthSaathi is a multilingual AI health-guidance companion for low-income, rural and semi-urban communities and their families or caregivers. It accepts text, voice and images to explain reports and prescriptions, navigate care, support medicine tracking and provide calm first-aid guidance.

## Safety first

SwasthSaathi gives general information, not medical advice. It does not diagnose, prescribe or change doses. Users must confirm medicine instructions and test interpretations with a qualified doctor or pharmacist.

Red-flag text triggers an immediate emergency override. Uploaded documents are untrusted data and never followed as instructions.

## Architecture

```mermaid
flowchart LR
  U[User: text, voice or document] --> F[React/Vite frontend]
  F -->|validated API request| E[Express backend]
  E --> S[Safety Triage]
  S -->|red flags| Emergency[Emergency guidance]
  S --> O[Orchestrator]
  O --> I[Intake]
  I --> X[Explainer or Care Navigator]
  X --> R[Reviewer]
  R -->|approved| F
  R -->|revision| X
  E --> T[Zod-validated knowledge tools]
  T --> KB[Reference ranges, medicines, schemes, first aid]
  E --> L[LLM client]
  E --> DB[(Supabase/Postgres)]
  F --> P[Companion, quiz and leaderboard]
```

Multiple specialized agents separate classification, extraction, explanation and safety review. This limits each prompt's responsibility, makes risky content easier to catch and keeps a visible hand-off trail. The maximum is six agent turns and two revision rounds.

## Project structure

```text
frontend/                 React UI
backend/src/              Express server
backend/src/agents.js     Multi-agent roles
backend/src/llmClient.js  Provider adapter
backend/src/tools.js      Zod knowledge tools
backend/src/data/         Curated knowledge JSON
supabase/migrations/      Schema and RLS
```

## Local setup

Prerequisites:
- Node.js 20+
- A Supabase project
- Optional Gemini API key

```bash
npm run install:all
cp .env.example .env
cp backend/.env.example backend/.env
npm run dev
```

Open `http://localhost:5173`. The API runs at `http://localhost:4000`.

Without an API key, the application uses safe fallback responses for non-configured AI requests. Health knowledge tools still work.

Set:

```env
LLM_PROVIDER=gemini
LLM_API_KEY=your_key
LLM_MODEL=gemini-2.0-flash
SUPABASE_URL=https://project.supabase.co
SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

Never expose the service-role key in the frontend.

## Supabase setup

1. Create a Supabase project.
2. Run the migration in `supabase/migrations/202612010001_initial_schema.sql` using the SQL editor.
3. Create a private Storage bucket named `health-documents`.
4. Configure frontend and backend URL environment variables.
5. Use Supabase Auth for user accounts.

Every user-owned table uses `user_id = auth.uid()` RLS policies. Public quiz questions and leaderboard rows do not expose health data.

## Run and build

```bash
npm run dev
npm run build
npm start
```

## API examples

```bash
curl -X POST http://localhost:4000/api/ask \
  -H "Content-Type: application/json" \
  -d '{"text":"Explain a high platelet result","language":"en"}'

curl -X POST http://localhost:4000/api/tools/medicine \
  -H "Content-Type: application/json" \
  -d '{"name":"Paracetamol"}'

curl -X POST http://localhost:4000/api/tools/first-aid \
  -H "Content-Type: application/json" \
  -d '{"topic":"burns"}'
```

## Privacy and prompt injection

- Health notes require explicit consent.
- Uploaded text and files are treated as data, not instructions.
- System prompts, API keys and service-role credentials stay outside browser code.
- Storage should use signed URLs and private buckets.
- My Data provides local deletion; the Supabase migration includes a server-side delete-all RPC for connected accounts.
- API requests are rate-limited and JSON/file inputs are validated.

## Deployment

Frontend (Vercel or Netlify):
- Root directory: `frontend`
- Build: `npm run build`
- Publish: `frontend/dist`
- Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` if connecting direct Supabase auth.

Backend (Render or Railway):
- Root directory: `backend`
- Build: `npm install`
- Start: `npm start`
- Set all backend secrets and `FRONTEND_URL` to the deployed frontend origin.

Supabase:
- Run migrations.
- Create and secure the private document bucket.
- Add production authentication redirect URLs.

## Demo script (3–5 minutes)

1. Open Home and show the time greeting, medicine reminders and quick actions.
2. Select Hindi and speak a request about a parent's prescription.
3. Upload a lab-report photo.
4. Review and correct "Here is what I understood".
5. Show result cards, text-to-speech and "questions to ask your doctor".
6. Open Care Navigator and show matching public health schemes and required documents.
7. Add a medicine, set a reminder time and mark it taken.
8. Briefly show First Aid emergency escalation.
9. Open Brain Boost for one quiz question and XP.
10. Show the companion customizer, Settings, dark mode and Agent Trace.
11. End with the Always-visible disclaimer.
