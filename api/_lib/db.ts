import { neon } from '@neondatabase/serverless';

export function getSql() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error('DATABASE_URL is not configured in environment variables.');
  }
  return neon(url);
}

export function mapCafeRow(row: Record<string, any>) {
  return {
    name: row.name,
    subtitle: row.subtitle,
    tagline: row.tagline,
    location: row.location,
    phone: row.phone,
    whatsappNumber: row.whatsapp_number,
    hours: row.hours,
    instagram: row.instagram,
    gstPercent: Number(row.gst_percent),
    currency: row.currency,
    tableCount: Number(row.table_count),
  };
}

export function mapMenuRow(row: Record<string, any>) {
  return {
    id: row.id,
    name: row.name,
    description: row.description || '',
    category: row.category,
    group: row.menu_group,
    price: Number(row.price),
    variants: row.variants || undefined,
    addOns: row.add_ons || undefined,
    optionLabel: row.option_label || undefined,
    options: row.options || undefined,
    isVeg: Boolean(row.is_veg),
    isSignature: Boolean(row.is_signature),
    isAvailable: Boolean(row.is_available),
    image: row.image_url || undefined,
  };
}

export function mapOrderRow(row: Record<string, any>) {
  return {
    id: row.id,
    tableNumber: row.table_number,
    customerName: row.customer_name || '',
    customerPhone: row.customer_phone || '',
    notes: row.notes || '',
    items: row.items || [],
    subtotal: Number(row.subtotal),
    gstPercent: Number(row.gst_percent),
    gstAmount: Number(row.gst_amount),
    total: Number(row.total),
    status: row.status,
    whatsappUrl: row.whatsapp_url,
    createdAt: row.created_at,
  };
}

export function mapParkingRow(row: Record<string, any>) {
  return {
    id: row.id,
    vehicleNumber: row.vehicle_number,
    mobileNumber: row.mobile_number,
    ownerName: row.owner_name || 'Valued Guest',
    vehicleType: row.vehicle_type,
    slotNumber: row.slot_number || '',
    tableNumber: row.table_number || '',
    notes: row.notes || '',
    photoDataUrl: row.photo_data_url || undefined,
    status: row.status,
    createdAt: row.created_at,
  };
}
