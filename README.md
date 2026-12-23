# FinSight AI

An AI-powered personal finance assistant for managing accounts and transactions, extracting bank statement screenshots, categorising spending and exporting financial reports.

## Development

Run the frontend from this directory:

```bash
npm install
npm run dev
```

Open http://localhost:3000. Start the ASP.NET Core backend separately using its HTTP launch profile, or run `npm run dev:api` from this directory.

## Verification

```bash
npm run lint
npm run build
node --test tests/*.test.mjs
```

See [ARCHITECTURE.md](ARCHITECTURE.md) for the frontend structure and responsibilities.
