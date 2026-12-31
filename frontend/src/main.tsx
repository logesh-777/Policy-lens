import React, { Component, ReactNode, useState } from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { DEMO, getSession, login, saveSession } from './auth';
import Art from './Art';
import Landing from './Landing';
import { About, How, Standards, ContactPage, Reset } from './Pages';
import Dashboard from './Dashboard';
import { Shell } from './fx';
import './styles.css';

// Catches page errors so the user never sees a blank screen.
class Safe extends Component<{ children: ReactNode }, { bad: boolean }> {
  state = { bad: false };
  static getDerivedStateFromError() { return { bad: true }; }
  render() {
    return this.state.bad
      ? <main className="center"><h1>This page failed to load</h1><button onClick={() => location.assign('/')}>Reload PolicyLens</button></main>
      : this.props.children;
  }
}

function Login() {
  const go = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState<string>();
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  async function enter(e: string, p: string) {
    setBusy(true); setError('');
    try { saveSession(await login(e, p, name)); go('/dashboard'); }
    catch (x) { setError(x instanceof Error ? x.message : 'Login failed.'); }
    finally { setBusy(false); }
  }
  return (
    <main className="split">
      <section className="brand">
        <svg width="72" height="72" viewBox="0 0 64 64" fill="none" stroke="#fff" strokeWidth="3" aria-hidden="true">
          <path d="M32 4 56 13v17c0 15-10 25-24 30C18 55 8 45 8 30V13Z"/><circle cx="29" cy="29" r="10"/><path d="m36 36 9 9"/>
        </svg>
        <h1>PolicyLens</h1><Art kind="lock" /><p>Understand. Analyze. Stay in Control.</p>
      </section>
      <form onSubmit={(e) => { e.preventDefault(); enter(email, password); }}>
        <h2>{name === undefined ? 'Log in' : 'Create account'}</h2>
        {name !== undefined && <label>Full name<input required value={name} onChange={(e) => setName(e.target.value)} /></label>}
        <label>Email<input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></label>
        <label>Password<input type={show ? 'text' : 'password'} required value={password} onChange={(e) => setPassword(e.target.value)} /></label>
        <label className="row"><input type="checkbox" checked={show} onChange={() => setShow(!show)} />Show password</label>
        {error && <p className="error" role="alert">{error}</p>}
        <button disabled={busy}>{busy ? 'Please wait…' : name === undefined ? 'Log in' : 'Register'}</button>
        <button type="button" className="ghost" onClick={() => enter(DEMO.email, DEMO.password)}>Enter demo (works offline)</button>
        <button type="button" className="ghost" onClick={() => setName(name === undefined ? '' : undefined)}>{name === undefined ? 'New here? Register' : 'Have an account? Log in'}</button>
        <a href="/reset">Forgot password?</a>
        <small>Demo: {DEMO.email} / {DEMO.password}</small>
      </form>
    </main>
  );
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <Safe><BrowserRouter><Shell><Routes>
    <Route path="/" element={<Landing />} />
    <Route path="/about" element={<About />} />
    <Route path="/how-it-works" element={<How />} />
    <Route path="/standards" element={<Standards />} />
    <Route path="/contact" element={<ContactPage />} />
    <Route path="/reset" element={<Reset />} />
    <Route path="/login" element={<Login />} />
    <Route path="/dashboard" element={<Dashboard />} />
    <Route path="*" element={<Navigate to="/" />} />
  </Routes></Shell></BrowserRouter></Safe>
);
