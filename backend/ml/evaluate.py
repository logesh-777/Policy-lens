"""Usage (from backend): python -m ml.evaluate [--model]
labels.csv columns: clause,label. Label = a category name from app/nlp.py, or None."""
import csv, sys
from app.nlp import analyze

rows = [r for r in csv.DictReader(open("ml/labels.csv", encoding="utf-8-sig")) if r["clause"].strip()]
if len(rows) < 30: sys.exit(f"Only {len(rows)} labelled clauses. Label at least 30 (100-200 is better).")
x, y = [r["clause"] for r in rows], [r["label"].strip() for r in rows]

from sklearn.metrics import classification_report, confusion_matrix
def rule(c):
    f = analyze(c)["findings"]
    return f[0]["category"] if f else "None"
def show(title, pred):
    labels = sorted(set(y) | set(pred))
    print(title); print(classification_report(y, pred, zero_division=0))
    print(labels); print(confusion_matrix(y, pred, labels=labels))

show("RULE ENGINE", [rule(c) for c in x])
if "--model" in sys.argv:
    from sklearn.feature_extraction.text import TfidfVectorizer
    from sklearn.linear_model import LogisticRegression
    from sklearn.model_selection import StratifiedKFold, cross_val_predict
    from sklearn.pipeline import make_pipeline
    model = make_pipeline(TfidfVectorizer(ngram_range=(1, 2)), LogisticRegression(max_iter=1000, class_weight="balanced"))
    folds = StratifiedKFold(5, shuffle=True, random_state=42)
    show("TF-IDF + LOGISTIC REGRESSION (5-fold)", cross_val_predict(model, x, y, cv=folds))
