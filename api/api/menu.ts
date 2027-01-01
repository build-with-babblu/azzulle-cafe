import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getSql, mapMenuRow } from './_lib/db.js';
import { requireOwner } from './_lib/auth.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const sql = getSql();

  if (req.method === 'GET') {
    const rows = await sql`SELECT * FROM menu_items ORDER BY sort_order ASC, name ASC`;
    return res.status(200).json(rows.map(mapMenuRow));
  }

  if (req.method === 'POST') {
    if (!requireOwner(req, res)) return;
    const item = req.body || {};
    if (!item.id || !item.name || !item.category) {
      return res.status(400).json({ error: 'Missing required item fields.' });
    }
    const rows = await sql`
      INSERT INTO menu_items (
        id, name, description, category, menu_group, price, variants, add_ons,
        option_label, options, is_veg, is_signature, is_available, image_url, sort_order, updated_at
      ) VALUES (
        ${item.id}, ${item.name}, ${item.description || ''}, ${item.category}, ${item.group || 'Coffee & Tea'},
        ${Number(item.price || 0)}, ${item.variants ? JSON.stringify(item.variants) : null}::jsonb,
        ${item.addOns ? JSON.stringify(item.addOns) : null}::jsonb,
        ${item.optionLabel || null}, ${item.options ? JSON.stringify(item.options) : null}::jsonb,
        ${item.isVeg ?? true}, ${Boolean(item.isSignature)}, ${item.isAvailable ?? true},
        ${item.image || null}, ${Number(item.sortOrder ?? 100)}, NOW()
      )
      RETURNING *
    `;
    return res.status(201).json(mapMenuRow(rows[0]));
  }

  if (req.method === 'PATCH') {
    if (!requireOwner(req, res)) return;
    const item = req.body || {};
    if (!item.id) return res.status(400).json({ error: 'Item id required.' });

    const existingRows = await sql`SELECT * FROM menu_items WHERE id = ${item.id} LIMIT 1`;
    if (!existingRows[0]) return res.status(404).json({ error: 'Item not found.' });
    const ex = existingRows[0];

    const rows = await sql`
      UPDATE menu_items SET
        name = ${item.name ?? ex.name},
        description = ${item.description ?? ex.description},
        category = ${item.category ?? ex.category},
        menu_group = ${item.group ?? ex.menu_group},
        price = ${item.price !== undefined ? Number(item.price) : Number(ex.price)},
        variants = ${item.variants !== undefined ? (item.variants ? JSON.stringify(item.variants) : null) : (ex.variants ? JSON.stringify(ex.variants) : null)}::jsonb,
        is_signature = ${item.isSignature !== undefined ? Boolean(item.isSignature) : Boolean(ex.is_signature)},
        is_available = ${item.isAvailable !== undefined ? Boolean(item.isAvailable) : Boolean(ex.is_available)},
        updated_at = NOW()
      WHERE id = ${item.id}
      RETURNING *
    `;
    return res.status(200).json(mapMenuRow(rows[0]));
  }

  if (req.method === 'DELETE') {
    if (!requireOwner(req, res)) return;
    const id = String(req.query.id || req.body?.id || '');
    if (!id) return res.status(400).json({ error: 'Item id required.' });
    await sql`DELETE FROM menu_items WHERE id = ${id}`;
    return res.status(200).json({ ok: true, id });
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
