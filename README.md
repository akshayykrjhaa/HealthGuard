# HealthGuard

Checks health ads for claims that regulators list as signs of fraud. Paste the text, add a screenshot or give a link. Suspect words are marked, with the reason and the guidance behind it.

It reads English, Hindi and Hinglish, and covers the claims that Indian, US and UK regulators act on.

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
2. Match rules drawn from FDA and FTC guidance and from Indian law and regulators (the Drugs and Magic Remedies Act 1954, Ministry of Ayush, FSSAI).
3. Drop claims that are negated ("not intended to cure") or reported ("the FDA warns that...").
4. Give a verdict, or decline when the text is too short, in another language, not about health, or makes promises the rules do not recognise.

Text and screenshots are handled in the browser. Screenshots are read with Tesseract; words it was unsure of are named so they can be compared with the picture. The server only opens links and queries [openFDA](https://open.fda.gov).

## Accuracy

Measured on invented health ads that were kept apart while the rules were written:

| | Tested | Right | Would not judge | Wrong |
|---|---|---|---|---|
| Indian, deceptive | 75 | 52 | 20 | 3 |
| Indian, honest | 90 | 45 | 41 | 4 |
| US and UK, deceptive | 70 | 44 | 26 | 0 |
| US and UK, honest | 68 | 41 | 26 | 1 |

Real ads may do worse. `tests/unit/blind.test.ts` fails if these figures stop being true. Do not tune rules against `tests/corpus/blind.json` or `tests/corpus/india-blind.json`; write new ads to measure again.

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
