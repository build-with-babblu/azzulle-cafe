import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getSql, mapCafeRow } from './_lib/db.js';
import { requireOwner } from './_lib/auth.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const sql = getSql();

  if (req.method === 'GET') {
    const rows = await sql`SELECT * FROM cafe_settings WHERE id = 1 LIMIT 1`;
    return res.status(200).json(rows[0] ? mapCafeRow(rows[0]) : null);
  }

  if (req.method === 'PUT') {
    if (!requireOwner(req, res)) return;
    const b = req.body || {};
    const rows = await sql`
      INSERT INTO cafe_settings (
        id, name, subtitle, tagline, location, phone, whatsapp_number, hours, instagram, gst_percent, currency, table_count, updated_at
      ) VALUES (
        1, ${b.name}, ${b.subtitle || ''}, ${b.tagline || ''}, ${b.location}, ${b.phone},
        ${String(b.whatsappNumber || '').replace(/\D/g, '')}, ${b.hours || ''}, ${b.instagram || ''},
        ${Number(b.gstPercent ?? 5)}, ${b.currency || '₹'}, ${Number(b.tableCount ?? 12)}, NOW()
      )
      ON CONFLICT (id) DO UPDATE SET
        name = EXCLUDED.name,
        subtitle = EXCLUDED.subtitle,
        tagline = EXCLUDED.tagline,
        location = EXCLUDED.location,
        phone = EXCLUDED.phone,
        whatsapp_number = EXCLUDED.whatsapp_number,
        hours = EXCLUDED.hours,
        instagram = EXCLUDED.instagram,
        gst_percent = EXCLUDED.gst_percent,
        currency = EXCLUDED.currency,
        table_count = EXCLUDED.table_count,
        updated_at = NOW()
      RETURNING *
    `;
    return res.status(200).json(mapCafeRow(rows[0]));
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
