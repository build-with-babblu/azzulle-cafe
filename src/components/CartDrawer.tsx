import React, { useMemo, useState } from 'react';
import {
  X,
  Plus,
  Minus,
  Trash2,
  MessageCircle,
  ReceiptText,
  Copy,
  Check,
  QrCode,
  ChefHat,
  ExternalLink,
} from 'lucide-react';
import { CafeInfo, CafeOrder, CartItem } from '../types';
import { buildWhatsAppOrderUrl, formatBillMessage, formatMoney } from '../utils/whatsapp';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cafe: CafeInfo;
  cart: CartItem[];
  tableNumber: string;
  isTableFromQr: boolean;
  onChangeTable: (t: string) => void;
  onUpdateQty: (cartKey: string, delta: number) => void;
  onRemove: (cartKey: string) => void;
  onClearCart: () => void;
  onPlaceOrder: (order: CafeOrder) => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  cafe,
  cart,
  tableNumber,
  isTableFromQr,
  onChangeTable,
  onUpdateQty,
  onRemove,
  onClearCart,
  onPlaceOrder,
}) => {
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [showBillPreview, setShowBillPreview] = useState(false);
  const [copied, setCopied] = useState(false);
  const [lastOrder, setLastOrder] = useState<CafeOrder | null>(null);

  const subtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.unitPrice * item.qty, 0),
    [cart]
  );
  const gstAmount = useMemo(
    () => Math.round((subtotal * cafe.gstPercent) / 100),
    [subtotal, cafe.gstPercent]
  );
  const total = subtotal + gstAmount;

  const previewOrderId = useMemo(
    () => `AZ-${Math.floor(1000 + (subtotal % 8999))}`,
    [subtotal]
  );

  const billText = useMemo(
    () =>
      formatBillMessage({
        orderId: lastOrder?.id || previewOrderId,
        cafe,
        tableNumber,
        customerName,
        customerPhone,
        notes,
        items: cart,
        subtotal,
        gstAmount,
        total,
      }),
    [cafe, cart, customerName, customerPhone, gstAmount, lastOrder?.id, notes, previewOrderId, subtotal, tableNumber, total]
  );

  const tableOptions = useMemo(
    () => Array.from({ length: Math.max(1, cafe.tableCount) }, (_, i) => `T${String(i + 1).padStart(2, '0')}`),
    [cafe.tableCount]
  );

  if (!isOpen) return null;

  const handleWhatsAppCheckout = () => {
    if (cart.length === 0) return;
    const orderId = `AZ-${Date.now().toString().slice(-5)}`;
    const baseOrder = {
      id: orderId,
      tableNumber,
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      notes: notes.trim(),
      items: cart,
      subtotal,
      gstPercent: cafe.gstPercent,
      gstAmount,
      total,
    };
    const whatsappUrl = buildWhatsAppOrderUrl(cafe, baseOrder);
    const fullOrder: CafeOrder = {
      ...baseOrder,
      createdAt: new Date().toISOString(),
      status: 'Sent to WhatsApp',
      whatsappUrl,
    };

    onPlaceOrder(fullOrder);
    setLastOrder(fullOrder);
    onClearCart();
    setCustomerName('');
    setCustomerPhone('');
    setNotes('');
    setShowBillPreview(false);
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
  };

  const handleCopyBill = async () => {
    try {
      await navigator.clipboard.writeText(billText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#2A1E12]/55 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-[#FAF6F0] h-[100dvh] shadow-2xl border-l border-[#C5A26B]/50 flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 border-b border-[#C5A26B]/30 bg-[#F4EDE1]/90 flex items-center justify-between">
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#8C6A3D] font-semibold">
              Table Order Bill
            </p>
            <h3 className="font-serif text-2xl font-semibold text-[#2A1E12]">
              Your Cart ({cart.reduce((s, c) => s + c.qty, 0)})
            </h3>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full border border-[#C5A26B]/45 flex items-center justify-center text-[#5B4327] hover:bg-[#EAE0D0] transition"
            aria-label="Close cart"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Table Badge / Selector */}
          <div className="rounded-2xl bg-[#F4EDE1] border border-[#C5A26B]/45 p-3.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#5B4327] text-[#FAF6F0] flex items-center justify-center">
                <QrCode className="w-4 h-4" />
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-[0.16em] text-[#8C6A3D] font-semibold">
                  {isTableFromQr ? 'Auto-filled via QR' : 'Selected Table'}
                </p>
                <p className="text-sm font-semibold text-[#2A1E12]">Table {tableNumber}</p>
              </div>
            </div>
            <select
              value={tableNumber}
              onChange={(e) => onChangeTable(e.target.value)}
              className="text-xs font-semibold bg-white border border-[#C5A26B]/50 rounded-lg px-2.5 py-2 text-[#2A1E12] focus:outline-none focus:border-[#5B4327]"
            >
              {tableOptions.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
              <option value="Takeaway">Takeaway</option>
            </select>
          </div>

          {/* Last Order Confirmation */}
          {lastOrder && (
            <div className="rounded-2xl bg-[#167A4B]/10 border border-[#167A4B]/35 p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#167A4B]">
                  <ChefHat className="w-4 h-4" /> Order Sent · {lastOrder.id}
                </span>
                <span className="text-xs font-bold text-[#167A4B]">
                  {formatMoney(lastOrder.total, cafe.currency)}
                </span>
              </div>
              <p className="text-xs text-[#2A1E12]/80">
                Your cart has been cleared for a fresh order! WhatsApp opened for <strong>+{cafe.whatsappNumber}</strong>.
              </p>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <a
                  href={lastOrder.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold px-3.5 py-2 rounded-full bg-[#167A4B] text-white hover:brightness-105 transition"
                >
                  Re-open WhatsApp Bill <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <button
                  onClick={() => {
                    setLastOrder(null);
                    onClose();
                  }}
                  className="text-xs font-semibold px-3.5 py-2 rounded-full border border-[#C5A26B]/60 bg-white text-[#5B4327] hover:bg-[#EAE0D0] transition"
                >
                  Done · Back to Menu
                </button>
              </div>
            </div>
          )}

          {cart.length === 0 && !lastOrder ? (
            <div className="py-16 text-center space-y-3">
              <div className="w-16 h-16 mx-auto rounded-full bg-[#EAE0D0] flex items-center justify-center text-[#8C6A3D]">
                <ReceiptText className="w-7 h-7" />
              </div>
              <p className="font-serif text-2xl text-[#2A1E12]">Your table tray is empty</p>
              <p className="text-sm text-[#7A6144] max-w-xs mx-auto">
                Add coffees, handcrafted pizzas, shakes, or desserts to generate your instant WhatsApp bill.
              </p>
            </div>
          ) : (
            <>
              {/* Items */}
              <div className="space-y-3">
                {cart.map((item) => (
                  <div
                    key={item.cartKey}
                    className="rounded-2xl bg-white/85 border border-[#C5A26B]/30 p-3.5 shadow-sm"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="font-semibold text-sm text-[#2A1E12] leading-snug">
                          {item.name}
                        </h4>
                        {(item.variantLabel || item.selectedOption) && (
                          <p className="text-xs text-[#8C6A3D] mt-0.5">
                            {[item.variantLabel, item.selectedOption].filter(Boolean).join(' · ')}
                          </p>
                        )}
                        {item.selectedAddOns.length > 0 && (
                          <p className="text-[11px] text-[#7A6144] mt-0.5">
                            + {item.selectedAddOns.map((a) => a.label).join(', ')}
                          </p>
                        )}
                      </div>
                      <button
                        onClick={() => onRemove(item.cartKey)}
                        className="p-1.5 text-[#9C7E59] hover:text-red-700 transition"
                        aria-label="Remove item"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="flex items-center justify-between mt-3">
                      <span className="text-sm font-semibold text-[#5B4327]">
                        {formatMoney(item.unitPrice * item.qty, cafe.currency)}
                        <span className="text-[11px] font-normal text-[#8C6A3D] ml-1.5">
                          ({formatMoney(item.unitPrice, cafe.currency)} ea)
                        </span>
                      </span>
                      <div className="flex items-center gap-1.5 bg-[#F4EDE1] rounded-full p-1 border border-[#C5A26B]/35">
                        <button
                          onClick={() => onUpdateQty(item.cartKey, -1)}
                          className="w-6 h-6 rounded-full flex items-center justify-center text-[#5B4327] hover:bg-white"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-5 text-center text-xs font-bold">{item.qty}</span>
                        <button
                          onClick={() => onUpdateQty(item.cartKey, 1)}
                          className="w-6 h-6 rounded-full flex items-center justify-center text-[#5B4327] hover:bg-white"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Guest Details */}
              <div className="rounded-2xl bg-white/75 border border-[#C5A26B]/30 p-4 space-y-3">
                <p className="text-[11px] uppercase tracking-[0.16em] text-[#8C6A3D] font-semibold">
                  Guest Details (Optional)
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    placeholder="Your Name"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full rounded-xl bg-[#FAF6F0] border border-[#C5A26B]/35 px-3 py-2 text-sm focus:outline-none focus:border-[#5B4327]"
                  />
                  <input
                    type="tel"
                    placeholder="Mobile Number"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="w-full rounded-xl bg-[#FAF6F0] border border-[#C5A26B]/35 px-3 py-2 text-sm focus:outline-none focus:border-[#5B4327]"
                  />
                </div>
                <textarea
                  rows={2}
                  placeholder="Special instructions (less sugar, extra spicy, no onion...)"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full rounded-xl bg-[#FAF6F0] border border-[#C5A26B]/35 px-3 py-2 text-sm focus:outline-none focus:border-[#5B4327] resize-none"
                />
              </div>

              {/* Bill Summary */}
              <div className="rounded-2xl bg-[#F4EDE1]/90 border border-[#C5A26B]/45 p-4 space-y-2">
                <div className="flex justify-between text-sm text-[#6B5439]">
                  <span>Item Subtotal</span>
                  <span>{formatMoney(subtotal, cafe.currency)}</span>
                </div>
                {cafe.gstPercent > 0 && (
                  <div className="flex justify-between text-sm text-[#6B5439]">
                    <span>GST ({cafe.gstPercent}%)</span>
                    <span>{formatMoney(gstAmount, cafe.currency)}</span>
                  </div>
                )}
                <div className="border-t border-[#C5A26B]/40 pt-2.5 mt-2 flex justify-between items-baseline">
                  <span className="font-serif text-xl font-semibold text-[#2A1E12]">Grand Total</span>
                  <span className="font-serif text-2xl font-bold text-[#5B4327]">
                    {formatMoney(total, cafe.currency)}
                  </span>
                </div>
              </div>

              {/* WhatsApp Bill Preview Toggle */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <button
                    onClick={() => setShowBillPreview((v) => !v)}
                    className="text-xs font-semibold text-[#8C6A3D] hover:text-[#5B4327] flex items-center gap-1.5"
                  >
                    <ReceiptText className="w-3.5 h-3.5" />
                    {showBillPreview ? 'Hide' : 'Preview'} Formatted WhatsApp Bill
                  </button>
                  <button
                    onClick={handleCopyBill}
                    className="text-xs font-medium text-[#5B4327] hover:underline flex items-center gap-1"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-[#167A4B]" /> : <Copy className="w-3.5 h-3.5" />}
                    {copied ? 'Copied' : 'Copy Bill'}
                  </button>
                </div>
                {showBillPreview && (
                  <pre className="whitespace-pre-wrap text-[11px] leading-relaxed bg-[#1F2C24] text-[#E6F4EC] p-4 rounded-2xl border border-[#167A4B]/40 font-mono overflow-x-auto">
                    {billText}
                  </pre>
                )}
              </div>
            </>
          )}
        </div>

        {/* Footer CTA */}
        {cart.length > 0 && (
          <div className="p-4 pb-[max(1rem,env(safe-area-inset-bottom))] border-t border-[#C5A26B]/30 bg-[#FAF6F0] space-y-2.5 shrink-0">
            <button
              onClick={handleWhatsAppCheckout}
              className="w-full btn-whatsapp rounded-full py-3.5 px-5 text-sm font-semibold flex items-center justify-center gap-2.5"
            >
              <MessageCircle className="w-5 h-5" />
              <span>Send Order & Bill on WhatsApp</span>
              <span className="ml-auto bg-white/20 px-2.5 py-0.5 rounded-full text-xs">
                {formatMoney(total, cafe.currency)}
              </span>
            </button>
            <p className="text-[11px] text-center text-[#7A6144]">
              Order sends directly to owner WhatsApp: <strong className="text-[#2A1E12]">+{cafe.whatsappNumber}</strong>
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
