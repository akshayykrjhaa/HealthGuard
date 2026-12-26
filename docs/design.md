# Design

## Purpose
Help an ordinary person decide whether a health ad (a forwarded message, a screenshot, a landing page) is making claims that regulators list as signs of fraud.

## Accuracy rules
1. A verdict describes the ad's wording, never the product. The scanner cannot test a product and never says one is genuine or safe.
2. Every finding quotes the exact words that triggered it and cites a published source.
3. When the scanner cannot judge (too little text, another language, not a health ad, a report about scams) it says so instead of guessing.
4. A failed lookup is shown as a failure, never as "no records".
5. Text read from a screenshot is shown for correction before it is scanned.
6. The same text always gives the same result.

## Approaches considered
- **Language model classifier.** Handles paraphrase well, but can invent reasons, varies between runs and sends the ad to a third party. Rejected on rule 2 and rule 6.
- **Trained classifier.** Gives a score with no reason, and no trustworthy public training set exists. Rejected.
- **Rules drawn from regulator guidance.** Chosen. Explainable and repeatable. Its weakness is unusual wording, so a clean result is worded as "no known warning signs".

## Parts
- `lib/scanner`: pure functions, run in the browser. Normalise text, match rules, drop negated or reported claims, choose a verdict.
- `lib/scanner/india` and `rules/india`: Indian claims, with English, Hinglish and Devanagari spellings side by side. Hindi puts "not" after the claim, so the whole sentence is checked for a denial.
- `lib/ocr`: reads screenshots in the browser with self-hosted Tesseract files. English first; if that reads badly, Hindi and English together. Unread patches are read again, and doubtful words are named.
- `api/page`: fetches a public web page and returns its text. Blocks private addresses.
- `api/fda`: looks a product name up in openFDA recall and approval records.

## Verdicts
| Verdict | When |
|---|---|
| Strong warning signs | One serious finding, or three different suspicious ones |
| Some warning signs | One or two suspicious findings, or three minor ones |
| No known warning signs | Ordinary, accountable health message in a language it reads, with none of the above |
| Could not check | Too short, another language, not about health, a report about scams, or a product making health promises the rules do not recognise |

## Look
An Indian street: a painted wall carries the headline, a chemist shop stands open, and a quack's "guaranteed cure" wall ad is struck out. A black and yellow kerb closes the top and bottom of every page. The verdict is a pharmacy label; the ad is reprinted with the suspect words marked and numbered notes beside it.
