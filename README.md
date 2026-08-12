# Interview Assistant MVP

A focused candidate interview-assistance MVP built with Next.js.

## Included

- Candidate sign-in demo flow
- Candidate dashboard
- Interview workspace
- Technical / coding / behavioral classification
- AI answer API
- Coding answer structure with code + complexity
- Session history in local browser storage
- Live-assistant UI state with explicit microphone status
- Responsive UI
- OpenAI Responses API integration when `OPENAI_API_KEY` is configured
- Deterministic fallback answers when no API key is present

## Run locally

1. Install Node.js 20+.
2. Install dependencies:

```bash
npm install
```

3. Copy `.env.example` to `.env.local`.
4. Add your OpenAI API key and choose an available model.
5. Start:

```bash
npm run dev
```

Open `http://localhost:3000`.

## Important production work

This is an MVP scaffold, not a production deployment. Before release:

- Replace localStorage authentication with a real identity provider.
- Replace localStorage session history with a database.
- Add server-side authorization for every session.
- Add rate limiting and abuse protection.
- Add real speech-to-text and consent handling.
- Add encrypted/controlled data retention.
- Add observability and production error handling.
- Review the interview platform's rules and obtain required consent before enabling live audio capture.

The AI API key is server-side only; never expose it in client-side code.

## API

`POST /api/interview/answer`

Request:

```json
{
  "question": "Explain binary search",
  "language": "python",
  "mode": "auto"
}
```

Response:

```json
{
  "type": "technical",
  "answer": "...",
  "key_points": ["..."],
  "code": null,
  "complexity": {
    "time": "O(log n)",
    "space": "O(1)"
  },
  "explanation": "..."
}
```
