# Architecture
## Problem and motivation
Privacy policies are long and hard to read, so users often accept them without knowing the risks.
## Proposed system
React (Vite, TypeScript) frontend -> FastAPI backend -> MongoDB.
## Analysis flow
URL or pasted text -> text extraction (scraper.py) -> sentence/line splitting -> rule matching with context checks (nlp.py) -> weighted score -> stored report -> dashboard, explorer, checklist, PDF.
## Security
bcrypt password hashing, 2 hour access tokens, per-user ownership checks, hashed expiring reset tokens, request rate limit, private-address blocking for URL fetch.
## Future work
Manually annotated clause dataset, trained classifier (for example TF-IDF with logistic regression) compared against the rule baseline.
