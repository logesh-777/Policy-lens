# Risk scoring
| Category | Weight | Base severity |
|---|---|---|
| Data sharing | 25% | 70 |
| Tracking | 25% | 65 |
| Retention | 20% | 50 |
| Terms changes | 15% | 60 |
| Arbitration and liability | 15% | 75 |

Clause score = base severity, minus 25 if a safeguard phrase appears, plus 20 if "indefinitely", "without notice" or "sell" appears, limited to 0-100.
A clause with a negation such as "we do not sell" is not flagged.
Category score = highest clause score in that category. Overall = sum of category score x weight.
Levels: 0-34 lower, 35-64 medium, 65-100 high.

## Limitations
- English only; keyword and phrase rules miss unusual wording.
- Negation skips the whole clause for every matching category, so mixed sentences can be missed.
- Weights and severities are design choices and have not been validated by experts.
- Scores are screening indicators, not legal conclusions.

## Evaluation plan (not yet performed)
Label clauses by hand (at least two annotators), measure agreement, keep a held-out test set, then report precision, recall, F1 and a confusion matrix per category.
