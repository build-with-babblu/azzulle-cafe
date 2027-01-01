import { CafeInfo, CafeOrder, CartItem, ParkingRecord } from '../types';

export function cleanWhatsAppDigits(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 10) return `91${digits}`;
  return digits;
}

export function formatMoney(amount: number, currency = '₹'): string {
  return `${currency}${Math.round(amount).toLocaleString('en-IN')}`;
}

export function formatBillMessage(params: {
  orderId: string;
  cafe: CafeInfo;
  tableNumber: string;
  customerName?: string;
  customerPhone?: string;
  notes?: string;
  items: CartItem[];
  subtotal: number;
  gstAmount: number;
  total: number;
}): string {
  const { orderId, cafe, tableNumber, customerName, customerPhone, notes, items, subtotal, gstAmount, total } = params;
  const now = new Date();
  const dateStr = now.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  const timeStr = now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });

  const divider = '━━━━━━━━━━━━━━━━━━';
  const lines: string[] = [
    `✨ *NEW TABLE ORDER — ${cafe.name.toUpperCase()}* ✨`,
    divider,
    `🧾 *Order ID:* ${orderId}`,
    `🪑 *Table No:* ${tableNumber}`,
    `📅 *Time:* ${dateStr}, ${timeStr}`,
  ];

  if (customerName?.trim()) lines.push(`👤 *Guest:* ${customerName.trim()}`);
  if (customerPhone?.trim()) lines.push(`📞 *Mobile:* ${customerPhone.trim()}`);

  lines.push(divider, `🍽️ *ORDER ITEMS*`);

  items.forEach((item, idx) => {
    const details: string[] = [];
    if (item.variantLabel) details.push(item.variantLabel);
    if (item.selectedOption) details.push(item.selectedOption);
    const meta = details.length ? ` (${details.join(', ')})` : '';
    lines.push(`${idx + 1}. *${item.name}${meta}*`);
    if (item.selectedAddOns.length > 0) {
      lines.push(`   ↳ Add-ons: ${item.selectedAddOns.map((a) => `${a.label} (+${cafe.currency}${a.price})`).join(', ')}`);
    }
    lines.push(`   ${item.qty} × ${formatMoney(item.unitPrice, cafe.currency)} = *${formatMoney(item.qty * item.unitPrice, cafe.currency)}*`);
  });

  lines.push(divider);
  lines.push(`Subtotal: ${formatMoney(subtotal, cafe.currency)}`);
  if (cafe.gstPercent > 0) {
    lines.push(`GST (${cafe.gstPercent}%): ${formatMoney(gstAmount, cafe.currency)}`);
  }
  lines.push(`💰 *GRAND TOTAL: ${formatMoney(total, cafe.currency)}*`);
  lines.push(divider);

  if (notes?.trim()) {
    lines.push(`📝 *Cooking Note:* ${notes.trim()}`);
    lines.push(divider);
  }

  lines.push(`📍 ${cafe.location}`);
  lines.push(`☎️ ${cafe.phone}`);
  lines.push(`_Sent via Azzulle Digital QR Menu_`);

  return lines.join('\n');
}

export function buildWhatsAppOrderUrl(cafe: CafeInfo, order: Omit<CafeOrder, 'whatsappUrl' | 'status' | 'createdAt'>): string {
  const digits = cleanWhatsAppDigits(cafe.whatsappNumber);
  const text = formatBillMessage({
    orderId: order.id,
    cafe,
    tableNumber: order.tableNumber,
    customerName: order.customerName,
    customerPhone: order.customerPhone,
    notes: order.notes,
    items: order.items,
    subtotal: order.subtotal,
    gstAmount: order.gstAmount,
    total: order.total,
  });
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

export function buildParkingAlertWhatsAppUrl(cafe: CafeInfo, record: ParkingRecord, type: 'parked' | 'ready'): string {
  const digits = cleanWhatsAppDigits(record.mobileNumber);
  const msg =
    type === 'parked'
      ? `🚗 *${cafe.name} — Valet Parking Ticket*\n━━━━━━━━━━━━━━━━━━\nTicket ID: *${record.id}*\nVehicle: *${record.vehicleNumber}* (${record.vehicleType})\nSlot: *${record.slotNumber || 'Valet Bay'}*${record.tableNumber ? `\nTable: *${record.tableNumber}*` : ''}\n\nYour vehicle is safely parked with us. Enjoy your time at Azzulle!\n📍 ${cafe.location}`
      : `✅ *${cafe.name} — Your Car is Ready!*\n━━━━━━━━━━━━━━━━━━\nVehicle *${record.vehicleNumber}* (Ticket ${record.id}) is ready at the entrance.\nThank you for visiting us — _Phir milenge, dubara zaroor aana!_`;
  return `https://wa.me/${digits}?text=${encodeURIComponent(msg)}`;
}
