# Fish Catch Box

Full-stack smart marine monitoring and selective collection dashboard built with React, TypeScript, Vite, Express, and optional Supabase PostgreSQL persistence.

## Features

- Live-style dashboard for sensors, sonar, AI detections, chamber load, and gate state
- Smart and manual gate control
- Configurable chamber capacity and confidence thresholds
- Daily/weekly analytics and CSV export
- Device diagnostics and event notifications
- Local persistent demo storage
- Optional Supabase PostgreSQL synchronization
- Optional API-key protection for control operations

## Run locally

Prerequisites: Node.js 24 or newer.

```bash
npm install --legacy-peer-deps
npm run dev
```

Open `http://localhost:3000`.

## Environment configuration

Copy `.env.example` to `.env.local` and configure only the services you use.

| Variable | Purpose |
| --- | --- |
| `PORT` | Express server port; defaults to `3000` |
| `SUPABASE_URL` | Supabase project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only Supabase service-role key |
| `CONTROL_API_KEY` | Protects state-changing API endpoints |
| `GEMINI_API_KEY` | Reserved for a future server-side Gemini integration |
| `VITE_CONTROL_API_KEY` | Local-only browser copy of the control key; do not expose in production |

Never commit real credentials. The server service-role key must remain server-only.

## Supabase setup

1. Create a Supabase project.
2. Run `supabase/schema.sql` in the SQL Editor.
3. Set `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`.
4. Restart the application.

The backend continues to operate with local persistent storage when Supabase is not configured. Supabase RLS is enabled for all application tables; the server uses the service-role key and should remain protected from public network access.

## API control protection

Set `CONTROL_API_KEY` to require `x-api-key` on control operations such as gate commands, settings changes, resets, and simulation actions.

For local development, `VITE_CONTROL_API_KEY` can send the same key from the browser. This is not a production authentication mechanism. Production deployments should replace it with authenticated operator sessions and role-based authorization.

## Validation

```bash
npm run lint
npm test
npm run build
```

## Docker

```bash
docker build -t fish-catch-box .
docker run --rm -p 3000:3000 \
  -e CONTROL_API_KEY="<change-me>" \
  fish-catch-box
```

## Hardware and AI integration status

The current application is a functional prototype. Camera inference, sonar telemetry, chamber sensors, and gate actuators are simulated. Real integrations require validated hardware adapters, device credentials, network isolation, safety interlocks, and operator authorization. Gemini support is currently not implemented despite existing SDK/configuration references.
