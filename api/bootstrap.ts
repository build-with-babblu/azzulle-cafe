import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getSql, mapCafeRow, mapMenuRow } from './_lib/db.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  if (!process.env.DATABASE_URL) {
    return res.status(200).json({ mode: 'local', cafeInfo: null, menu: null });
  }

  try {
    const sql = getSql();
    const [cafeRows, menuRows] = await Promise.all([
      sql`SELECT * FROM cafe_settings WHERE id = 1 LIMIT 1`,
      sql`SELECT * FROM menu_items ORDER BY sort_order ASC, name ASC`,
    ]);

    return res.status(200).json({
      mode: 'neon',
      cafeInfo: cafeRows[0] ? mapCafeRow(cafeRows[0]) : null,
      menu: menuRows.map(mapMenuRow),
    });
  } catch (err: any) {
    const msg = String(err?.message || '');
    // Fresh Neon DB before tables are created -> allow owner login & one-click setup!
    if (msg.includes('does not exist') || err?.code === '42P01') {
      return res.status(200).json({ mode: 'neon', cafeInfo: null, menu: [], needsInit: true });
    }
    return res.status(500).json({ error: msg || 'Database error' });
  }
}
