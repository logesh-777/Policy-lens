# MongoDB collections
- users: _id, name, email (unique), password hash
- analyses: _id, user_id, name, result (scores, findings, clauses, checklist, AI summary), created
- reset_tokens: _id (token hash), user_id, expires (auto-deleted)
- feedback: name, email, subject, message, created
- counters: id sequences
