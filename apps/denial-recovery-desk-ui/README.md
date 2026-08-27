# Denial Recovery Desk

Premium healthcare revenue-intelligence UI for the RocketRide denial-recovery pipelines.

## Development

```powershell
pnpm --filter first.denial-recovery-desk dev
```

The UI invokes FastAPI and RocketRide by default. To use clearly labelled synthetic demo data instead:

```text
VITE_DEMO_MODE=true
VITE_API_URL=http://127.0.0.1:8000
```

No LLM or RocketRide secrets are present in frontend code. Claim analysis flows through FastAPI and the RocketRide master pipeline.

Denial Recovery Desk — a RocketRide app.

## What it does

Describe your app here — this README ships with the app and appears on its store listing.

## Development

Open the `.rrapp` file to launch the App Builder: live preview on the Design tab, identity and packaging on the Package tab, publishing on the Deploy tab.

Platform guide for building apps: `.rocketride/docs/ROCKETRIDE_APPS.md` in this workspace.
