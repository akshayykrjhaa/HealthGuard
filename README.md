# HealthGuard

Checks health ads for claims that regulators list as signs of fraud. Paste the text, add a screenshot or give a link. Suspect words are marked, with the reason and the guidance behind it.

It checks wording, not products. It never says a product is genuine or safe, and it says so when it cannot judge.

## Run it

Needs Node 22 or newer.

```
cd frontend
npm install
npm run dev
```

Open http://localhost:3000. No keys are needed. `OPENFDA_API_KEY` in `frontend/.env` is optional and raises the daily limit on record lookups.

## How it decides

1. Undo disguised spelling (`d1abetes`, `c.u.r.e`).
2. Match about 40 rules drawn from FDA and FTC guidance.
3. Drop claims that are negated ("not intended to cure") or reported ("the FDA warns that...").
4. Give a verdict, or decline when the text is too short, not English, not about health, or makes promises the rules do not recognise.

Text and screenshots are handled in the browser. The server only opens links and queries [openFDA](https://open.fda.gov).

## Accuracy

Measured on 138 invented health ads that were kept apart while the rules were written:

| | Tested | Right | Would not judge | Wrong |
|---|---|---|---|---|
| Deceptive | 70 | 39 | 31 | 0 |
| Honest | 68 | 38 | 29 | 1 |

Real ads may do worse. `tests/unit/blind.test.ts` fails if these figures stop being true. Do not tune rules against `tests/corpus/blind.json`; write new ads to measure again.

## Checks

From `frontend/`:

```
npm run typecheck
npm run lint
npm run test:coverage
npm run build && npm run test:e2e    # uses installed Chrome
```

## Deploying

Any Node host works. The rate limiter keeps counts in memory, so with several server processes put a shared limit in front. It trusts the last `X-Forwarded-For` entry, so run it behind a proxy that sets that header; an overall limit still applies if it is forged. openFDA limits calls without a key, so set `OPENFDA_API_KEY` for public use.

Design notes are in [docs/design.md](docs/design.md).
