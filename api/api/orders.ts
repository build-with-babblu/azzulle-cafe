import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getSql, mapOrderRow } from './_lib/db.js';
import { requireOwner } from './_lib/auth.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const sql = getSql();

  if (req.method === 'GET') {
    if (!requireOwner(req, res)) return;
    const rows = await sql`SELECT * FROM cafe_orders ORDER BY created_at DESC LIMIT 100`;
    return res.status(200).json(rows.map(mapOrderRow));
  }

  if (req.method === 'POST') {
    const o = req.body || {};
    if (!o.id || !o.tableNumber || !Array.isArray(o.items)) {
      return res.status(400).json({ error: 'Invalid order payload.' });
    }
    const rows = await sql`
      INSERT INTO cafe_orders (
        id, table_number, customer_name, customer_phone, notes, items,
        subtotal, gst_percent, gst_amount, total, status, whatsapp_url
      ) VALUES (
        ${o.id}, ${o.tableNumber}, ${o.customerName || ''}, ${o.customerPhone || ''}, ${o.notes || ''},
        ${JSON.stringify(o.items)}::jsonb, ${Number(o.subtotal || 0)}, ${Number(o.gstPercent || 0)},
        ${Number(o.gstAmount || 0)}, ${Number(o.total || 0)}, ${o.status || 'Sent to WhatsApp'}, ${o.whatsappUrl || ''}
      )
      RETURNING *
    `;
    return res.status(201).json(mapOrderRow(rows[0]));
  }

  if (req.method === 'PATCH') {
    if (!requireOwner(req, res)) return;
    const { id, status } = req.body || {};
    if (!id || !status) return res.status(400).json({ error: 'id and status required.' });
    const rows = await sql`
      UPDATE cafe_orders SET status = ${status} WHERE id = ${id} RETURNING *
    `;
    return res.status(200).json(rows[0] ? mapOrderRow(rows[0]) : null);
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
