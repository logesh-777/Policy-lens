import os
import mongomock, pymongo
pymongo.MongoClient = mongomock.MongoClient  # in-memory database for tests
import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.nlp import analyze
from app.scraper import fetch_text
c = TestClient(app)

def test_risky_scores_higher_than_safe():
    assert analyze("We sell your personal data to advertising partners.")["score"] > analyze("We do not sell your personal data to anyone.")["score"]
@pytest.mark.parametrize("text,cat", [("We collect your precise location at all times.", "Tracking"),
    ("We may retain your records indefinitely.", "Retention"), ("Disputes go to binding arbitration only.", "Arbitration and liability")])
def test_categories(text, cat):
    assert analyze(text)["categories"][cat] > 0
def test_private_address_blocked():
    with pytest.raises(ValueError): fetch_text("http://127.0.0.1")
def test_auth_and_delete():
    r = c.post("/api/auth/register", json={"email": "t@x.co", "password": "password123"})
    h = {"Authorization": "Bearer " + r.json()["access_token"]}
    assert c.get("/api/analysis/history").status_code == 401
    assert c.delete("/api/users/me", headers=h).status_code == 200
    assert c.get("/api/analysis/history", headers=h).status_code == 401

def test_password_reset(capsys, monkeypatch):
    monkeypatch.delenv("SMTP_HOST", raising=False)
    c.post("/api/auth/register", json={"email": "r@x.co", "password": "password123"})
    c.post("/api/auth/forgot-password", json={"email": "r@x.co"})
    token = capsys.readouterr().out.split("#")[1].strip()
    body = {"token": token, "password": "newpassword1"}
    assert c.post("/api/auth/reset-password", json=body).status_code == 200
    assert c.post("/api/auth/reset-password", json=body).status_code == 400
    assert c.post("/api/auth/login", json={"email": "r@x.co", "password": "newpassword1"}).status_code == 200

def test_users_cannot_see_each_other():
    def user(e):
        return {"Authorization": "Bearer " + c.post("/api/auth/register", json={"email": e, "password": "password123"}).json()["access_token"]}
    a, b = user("a1@x.co"), user("b1@x.co")
    i = c.post("/api/analysis/text", headers=a, json={"name": "n", "text": "We sell your personal data to advertising partners every day."}).json()["id"]
    assert c.get(f"/api/analysis/{i}/report", headers=b).status_code == 404
    assert c.delete(f"/api/analysis/{i}", headers=b).status_code == 404
    assert c.get(f"/api/analysis/{i}/report", headers=a).content.startswith(b"%PDF")

def test_grok_without_key(monkeypatch):
    monkeypatch.delenv("XAI_API_KEY", raising=False)
    h = {"Authorization": "Bearer " + c.post("/api/auth/register", json={"email": "g@x.co", "password": "password123"}).json()["access_token"]}
    i = c.post("/api/analysis/text", headers=h, json={"name": "n", "text": "We sell your personal data to advertising partners every day."}).json()["id"]
    assert c.post(f"/api/analysis/{i}/summary", headers=h).status_code == 503
