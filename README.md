# TARA Practice Room

Live site: https://environmentalaqa.github.io/TARA/

A practice site for the UAT-UK **Test of Academic Reasoning for Admissions (TARA)**, built to the
October 2026 / January 2027 Content Specification:

| Module | Format | Time |
|---|---|---|
| Critical Thinking | 22 multiple-choice questions, 5 options | 40 min |
| Problem Solving | 22 multiple-choice questions, 5 options | 40 min |
| Writing Task | 1 of 3 prompts, max 750 words | 40 min |

## What's inside

- **3 original TARA practice papers** (`src/mock1.js` – `mock3.js`): 132 new questions covering all
  7 Critical Thinking types and all 3 Problem Solving types, each with a worked explanation, plus
  9 Writing Task prompts.
- **Every official TSA Section 1 (2008–2023) and BMAT Section 1 (2003–2023) paper**: 1,528 questions
  with the official answer key, the page each question is on, and the TARA question type it practises
  (`src/legacy.json`). Papers are opened from the official UAT-UK archive, not re-hosted.
- **Test player** in the style of the Pearson VUE test driver: per-module timer, flag for review,
  navigator, review screen (all / incomplete / flagged), option eliminator, no return to an
  ended module, word-limited Writing Task with spell-check off, results by question type.
- **Module builder**: random TARA-format modules (default 22 questions in 40 minutes) drawn from
  official five-option questions, optionally filtered by Critical Thinking type.

## Build

```
python3 build.py
```

Writes `dist/index.html` (standalone; open it directly or host it anywhere static, e.g. GitHub Pages)
and `dist/artifact.html` (the same page for a claude.ai artifact). In the standalone version the
official PDF is shown beside the answer sheet; inside the artifact it opens in a new tab at the right page.

Results and unfinished tests are saved in the browser's local storage only.
