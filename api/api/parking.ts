import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getSql, mapParkingRow } from './_lib/db.js';
import { requireOwner } from './_lib/auth.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (!requireOwner(req, res)) return;
  const sql = getSql();

  if (req.method === 'GET') {
    const rows = await sql`SELECT * FROM parking_records ORDER BY created_at DESC LIMIT 200`;
    return res.status(200).json(rows.map(mapParkingRow));
  }

  if (req.method === 'POST') {
    const r = req.body || {};
    if (!r.id || !r.vehicleNumber || !r.mobileNumber) {
      return res.status(400).json({ error: 'Vehicle number and mobile number required.' });
    }
    const rows = await sql`
      INSERT INTO parking_records (
        id, vehicle_number, mobile_number, owner_name, vehicle_type,
        slot_number, table_number, notes, photo_data_url, status
      ) VALUES (
        ${r.id}, ${r.vehicleNumber}, ${r.mobileNumber}, ${r.ownerName || 'Valued Guest'},
        ${r.vehicleType || 'Car'}, ${r.slotNumber || ''}, ${r.tableNumber || ''},
        ${r.notes || ''}, ${r.photoDataUrl || null}, ${r.status || 'Parked'}
      )
      RETURNING *
    `;
    return res.status(201).json(mapParkingRow(rows[0]));
  }

  if (req.method === 'PATCH') {
    const { id, status } = req.body || {};
    if (!id || !status) return res.status(400).json({ error: 'id and status required.' });
    const rows = await sql`
      UPDATE parking_records SET status = ${status} WHERE id = ${id} RETURNING *
    `;
    return res.status(200).json(rows[0] ? mapParkingRow(rows[0]) : null);
  }

  if (req.method === 'DELETE') {
    const id = String(req.query.id || req.body?.id || '');
    if (!id) return res.status(400).json({ error: 'id required.' });
    await sql`DELETE FROM parking_records WHERE id = ${id}`;
    return res.status(200).json({ ok: true, id });
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
