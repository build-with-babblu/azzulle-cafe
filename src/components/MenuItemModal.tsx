import React, { useMemo, useState } from 'react';
import { X, Plus, Minus, Check, Sparkles } from 'lucide-react';
import { MenuAddOn, MenuItem } from '../types';
import { formatMoney } from '../utils/whatsapp';

interface MenuItemModalProps {
  item: MenuItem;
  currency: string;
  onClose: () => void;
  onAdd: (payload: {
    item: MenuItem;
    variantLabel?: string;
    selectedOption?: string;
    selectedAddOns: MenuAddOn[];
    unitPrice: number;
    qty: number;
  }) => void;
}

export const MenuItemModal: React.FC<MenuItemModalProps> = ({ item, currency, onClose, onAdd }) => {
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState(item.options?.[0] ?? '');
  const [selectedAddOns, setSelectedAddOns] = useState<MenuAddOn[]>([]);
  const [qty, setQty] = useState(1);

  const availableAddOns = useMemo(() => {
    if (!item.addOns) return [];
    const variant = item.variants?.[selectedVariantIdx];
    if (!variant) return item.addOns;
    if (variant.label.includes('7')) {
      return item.addOns.filter((a) => !a.label.includes('10"'));
    }
    if (variant.label.includes('10')) {
      return item.addOns.filter((a) => !a.label.includes('7"'));
    }
    return item.addOns;
  }, [item.addOns, item.variants, selectedVariantIdx]);

  const basePrice = item.variants?.[selectedVariantIdx]?.price ?? item.price;
  const addOnsTotal = selectedAddOns.reduce((sum, a) => sum + a.price, 0);
  const unitPrice = basePrice + addOnsTotal;

  const toggleAddOn = (addOn: MenuAddOn) => {
    setSelectedAddOns((prev) =>
      prev.some((a) => a.label === addOn.label)
        ? prev.filter((a) => a.label !== addOn.label)
        : [...prev, addOn]
    );
  };

  const handleVariantChange = (idx: number) => {
    setSelectedVariantIdx(idx);
    setSelectedAddOns([]);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#2A1E12]/55 backdrop-blur-sm p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl bg-[#FAF6F0] border border-[#C5A26B]/50 shadow-2xl overflow-hidden max-h-[90dvh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-5 sm:p-6 border-b border-[#C5A26B]/30 flex items-start justify-between gap-4 bg-[#F4EDE1]/70">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="inline-flex items-center justify-center w-4 h-4 rounded-sm border border-[#1E7B46]">
                <span className="w-2 h-2 rounded-full bg-[#1E7B46]" />
              </span>
              <span className="text-[11px] uppercase tracking-[0.18em] text-[#8C6A3D] font-medium">
                {item.category}
              </span>
              {item.isSignature && (
                <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-[#C5A26B]/20 text-[#5B4327] font-semibold">
                  <Sparkles className="w-3 h-3" /> Signature
                </span>
              )}
            </div>
            <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-[#2A1E12] leading-tight">
              {item.name}
            </h3>
            <p className="text-sm text-[#6B5439] mt-1">{item.description}</p>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full border border-[#C5A26B]/40 flex items-center justify-center text-[#5B4327] hover:bg-[#EAE0D0] transition shrink-0"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-6 overflow-y-auto">
          {item.variants && item.variants.length > 0 && (
            <div>
              <p className="text-xs uppercase tracking-[0.16em] text-[#8C6A3D] font-semibold mb-3">
                Select Size
              </p>
              <div className="grid grid-cols-1 min-[360px]:grid-cols-2 gap-2.5 sm:gap-3">
                {item.variants.map((variant, idx) => {
                  const active = selectedVariantIdx === idx;
                  return (
                    <button
                      key={variant.label}
                      onClick={() => handleVariantChange(idx)}
                      className={`flex items-center justify-between px-4 py-3 rounded-xl border transition text-left ${
                        active
                          ? 'border-[#5B4327] bg-[#5B4327] text-[#FAF6F0] shadow-md'
                          : 'border-[#C5A26B]/40 bg-white/70 text-[#2A1E12] hover:border-[#8C6A3D]'
                      }`}
                    >
                      <span className="font-medium text-sm">{variant.label}</span>
                      <span className={`font-semibold text-sm ${active ? 'text-[#F0D7A6]' : 'text-[#5B4327]'}`}>
                        {formatMoney(variant.price, currency)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {item.options && item.options.length > 0 && (
            <div>
              <p className="text-xs uppercase tracking-[0.16em] text-[#8C6A3D] font-semibold mb-3">
                {item.optionLabel || 'Choose Option'}
              </p>
              <div className="flex flex-wrap gap-2">
                {item.options.map((opt) => {
                  const active = selectedOption === opt;
                  return (
                    <button
                      key={opt}
                      onClick={() => setSelectedOption(opt)}
                      className={`px-4 py-2 rounded-full text-sm border transition ${
                        active
                          ? 'bg-[#5B4327] text-[#FAF6F0] border-[#5B4327] font-medium'
                          : 'bg-white/70 text-[#2A1E12] border-[#C5A26B]/45 hover:border-[#8C6A3D]'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {availableAddOns.length > 0 && (
            <div>
              <p className="text-xs uppercase tracking-[0.16em] text-[#8C6A3D] font-semibold mb-3">
                Add-on Flavours & Extras <span className="text-[#8C6A3D]/70 normal-case">(Optional)</span>
              </p>
              <div className="space-y-2">
                {availableAddOns.map((addOn) => {
                  const active = selectedAddOns.some((a) => a.label === addOn.label);
                  return (
                    <button
                      key={addOn.label}
                      onClick={() => toggleAddOn(addOn)}
                      className={`w-full flex items-center justify-between px-4 py-3 rounded-xl border transition ${
                        active
                          ? 'border-[#8C6A3D] bg-[#C5A26B]/18 text-[#2A1E12]'
                          : 'border-[#C5A26B]/30 bg-white/60 text-[#3D2D1B] hover:border-[#C5A26B]'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className={`w-5 h-5 rounded-md border flex items-center justify-center transition ${
                            active
                              ? 'bg-[#5B4327] border-[#5B4327] text-[#FAF6F0]'
                              : 'border-[#8C6A3D]/50 bg-white'
                          }`}
                        >
                          {active && <Check className="w-3.5 h-3.5" />}
                        </span>
                        <span className="text-sm font-medium">{addOn.label}</span>
                      </div>
                      <span className="text-sm font-semibold text-[#5B4327]">
                        +{formatMoney(addOn.price, currency)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <div className="p-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:p-5 border-t border-[#C5A26B]/30 bg-[#F4EDE1]/85 flex items-center gap-2.5 sm:gap-3 shrink-0">
          <div className="flex items-center gap-2 bg-white border border-[#C5A26B]/45 rounded-full px-2 py-1.5">
            <button
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              className="w-8 h-8 rounded-full flex items-center justify-center text-[#5B4327] hover:bg-[#F4EDE1]"
              aria-label="Decrease quantity"
            >
              <Minus className="w-4 h-4" />
            </button>
            <span className="w-6 text-center font-semibold text-sm">{qty}</span>
            <button
              onClick={() => setQty((q) => q + 1)}
              className="w-8 h-8 rounded-full flex items-center justify-center text-[#5B4327] hover:bg-[#F4EDE1]"
              aria-label="Increase quantity"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
          <button
            onClick={() => {
              onAdd({
                item,
                variantLabel: item.variants?.[selectedVariantIdx]?.label,
                selectedOption: item.options?.length ? selectedOption : undefined,
                selectedAddOns,
                unitPrice,
                qty,
              });
              onClose();
            }}
            className="flex-1 btn-luxury rounded-full py-3.5 px-5 text-sm font-semibold flex items-center justify-between"
          >
            <span>Add to Order</span>
            <span>{formatMoney(unitPrice * qty, currency)}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
