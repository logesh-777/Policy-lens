import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DEMO, login } from './auth';
import Explorer from './Explorer';
import Charts from './Charts';

afterEach(() => vi.unstubAllGlobals());

describe('login', () => {
  it('opens demo mode without a server', async () => {
    vi.stubGlobal('fetch', () => Promise.reject(new Error('down')));
    expect((await login(DEMO.email, DEMO.password)).demo).toBe(true);
  });
  it('shows a clear message when the server is down', async () => {
    vi.stubGlobal('fetch', () => Promise.reject(new Error('down')));
    await expect(login('a@b.co', 'password123')).rejects.toThrow('unreachable');
  });
  it('rejects a wrong password', async () => {
    vi.stubGlobal('fetch', () => Promise.resolve(new Response('{}', { status: 401 })));
    await expect(login('a@b.co', 'password123')).rejects.toThrow('Wrong email');
  });
});

describe('results', () => {
  it('highlights the matched phrase', () => {
    const html = renderToString(<Explorer findings={[{ category: 'Tracking', score: 65, clause: 'We use cookies here.', match: 'cookies', why: 'w', action: 'a' }]} />);
    expect(html).toContain('<mark>cookies</mark>');
  });
  it('renders nothing for an empty chart', () => {
    expect(renderToString(<Charts list={[]} />)).toBe('');
  });
});
