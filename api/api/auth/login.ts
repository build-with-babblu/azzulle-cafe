import type { VercelRequest, VercelResponse } from '@vercel/node';
import { createSessionToken, setSessionCookie } from '../_lib/auth.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { email, password } = req.body || {};
  const expectedEmail = (process.env.OWNER_EMAIL || '').trim().toLowerCase();
  const expectedPassword = process.env.OWNER_PASSWORD || '';

  if (!expectedEmail || !expectedPassword) {
    return res.status(503).json({
      error: 'Owner credentials not configured on server. Set OWNER_EMAIL and OWNER_PASSWORD in Vercel.',
    });
  }

  const providedEmail = String(email || '').trim().toLowerCase();
  const providedPassword = String(password || '');

  if (providedEmail !== expectedEmail || providedPassword !== expectedPassword) {
    return res.status(401).json({ error: 'Invalid owner email or password.' });
  }

  const token = createSessionToken(expectedEmail);
  setSessionCookie(res, token);
  return res.status(200).json({ ok: true, email: expectedEmail });
}
