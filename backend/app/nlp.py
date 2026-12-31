import re
# category: (label, weight, pattern, severity, explanation, action)
RULES = {
 "sharing": ("Data sharing", .25, r"third[- ]part|advertis\w+ partner|data broker|sell (your )?(personal )?(data|information)|affiliates", 70, "Your data may go to other organisations.", "Review data sharing and ad settings."),
 "tracking": ("Tracking", .25, r"precise location|background location|location (data|information)|cookies|device identifier|profiling|cross-site", 65, "Your location or activity may be tracked.", "Check location permission and cookie choices."),
 "retention": ("Retention", .20, r"retain|indefinitely|delet(e|ion)", 50, "This is about how long data is kept.", "Look for an account deletion option."),
 "changes": ("Terms changes", .15, r"(modify|change|amend|update)\b.*\b(terms|policy)|continued use", 60, "The terms can change later.", "Check how you will be notified."),
 "arbitration": ("Arbitration and liability", .15, r"arbitration|class action|not (be )?liable|limitation of liability|waive", 75, "Your options in a dispute may be limited.", "Read the dispute section, look for an opt-out."),
}
NEG = r"\b(do not|does not|will not|never)\b[^.;,]{0,30}\b(sell|share|track|collect|retain)"
SAFE = r"you (can|may) (opt|delete|request|choose|disable)|with your consent|notify you"

def analyze(text: str):
    clauses = [c.strip() for c in re.split(r"(?<=[.!?;])\s+|\n+", text) if len(c.strip()) > 20]
    findings, scores = [], {k: 0 for k in RULES}
    for c in clauses:
        for key, (label, _, pat, sev, why, action) in RULES.items():
            m = re.search(pat, c, re.I)
            if not m or re.search(NEG, c, re.I):
                continue
            score = sev
            if re.search(SAFE, c, re.I): score -= 25
            if re.search(r"indefinitely|without (prior )?notice|sell", c, re.I): score += 20
            score = max(0, min(100, score))
            scores[key] = max(scores[key], score)
            findings.append({"category": label, "score": score, "clause": c, "match": m.group(0), "why": why, "action": action})
    total = round(sum(scores[k] * RULES[k][1] for k in RULES))
    return {"score": total, "clauses": len(clauses), "all": clauses[:500],
            "categories": {RULES[k][0]: v for k, v in scores.items()},
            "findings": sorted(findings, key=lambda f: -f["score"])}
