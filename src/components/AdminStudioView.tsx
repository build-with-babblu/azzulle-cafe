import React, { useMemo, useState } from 'react';
import {
  Settings,
  Plus,
  Trash2,
  CheckCircle2,
  MessageCircle,
  Search,
  RotateCcw,
  Store,
  UtensilsCrossed,
  ClipboardList,
  Sparkles,
  Pencil,
  X,
  Database,
  LogOut,
} from 'lucide-react';
import { CafeInfo, CafeOrder, MenuItem } from '../types';
import { CATEGORY_ORDER, MENU_GROUPS } from '../data/seed';
import { formatMoney } from '../utils/whatsapp';

interface AdminStudioViewProps {
  cafe: CafeInfo;
  menu: MenuItem[];
  orders: CafeOrder[];
  backendMode: 'neon' | 'local';
  ownerEmail: string;
  onSaveCafeInfo: (info: CafeInfo) => void;
  onAddMenuItem: (item: MenuItem) => void;
  onUpdateMenuItem: (item: MenuItem) => void;
  onToggleAvailability: (id: string) => void;
  onDeleteMenuItem: (id: string) => void;
  onUpdateOrderStatus: (id: string, status: CafeOrder['status']) => void;
  onSeedToNeon?: () => void;
  onResetDefaults: () => void;
  onLogout: () => void;
}

export const AdminStudioView: React.FC<AdminStudioViewProps> = ({
  cafe,
  menu,
  orders,
  backendMode,
  ownerEmail,
  onSaveCafeInfo,
  onAddMenuItem,
  onUpdateMenuItem,
  onToggleAvailability,
  onDeleteMenuItem,
  onUpdateOrderStatus,
  onSeedToNeon,
  onResetDefaults,
  onLogout,
}) => {
  const [tab, setTab] = useState<'cafe' | 'menu' | 'orders'>('menu');
  const [cafeForm, setCafeForm] = useState<CafeInfo>(cafe);
  const [savedBanner, setSavedBanner] = useState('');

  // Add Item Form
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState(CATEGORY_ORDER[0]);
  const [price, setPrice] = useState('');
  const [variantLabel2, setVariantLabel2] = useState('');
  const [variantPrice2, setVariantPrice2] = useState('');
  const [isSignature, setIsSignature] = useState(false);
  const [menuSearch, setMenuSearch] = useState('');

  // Edit Item / Rate Change Modal
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [editPrice, setEditPrice] = useState('');
  const [editName, setEditName] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editCategory, setEditCategory] = useState('');
  const [editVariants, setEditVariants] = useState<{ label: string; price: number }[]>([]);

  const flashBanner = (msg: string) => {
    setSavedBanner(msg);
    setTimeout(() => setSavedBanner(''), 2800);
  };

  const openEditModal = (item: MenuItem) => {
    setEditingItem(item);
    setEditName(item.name);
    setEditDesc(item.description);
    setEditCategory(item.category);
    setEditPrice(String(item.price));
    setEditVariants(item.variants ? item.variants.map((v) => ({ ...v })) : []);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;
    const baseNum = editVariants.length > 0 ? Number(editVariants[0].price) : Number(editPrice);
    if (!editName.trim() || !baseNum || baseNum <= 0) return;

    const updated: MenuItem = {
      ...editingItem,
      name: editName.trim(),
      description: editDesc.trim(),
      category: editCategory,
      group: findGroupForCategory(editCategory),
      price: baseNum,
      variants: editVariants.length > 0 ? editVariants : undefined,
    };
    onUpdateMenuItem(updated);
    setEditingItem(null);
    flashBanner(`Updated "${updated.name}" rate & details!`);
  };

  const handleCafeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveCafeInfo({
      ...cafeForm,
      whatsappNumber: cafeForm.whatsappNumber.replace(/\D/g, '') || '919914994135',
      tableCount: Math.max(1, Math.min(30, Number(cafeForm.tableCount) || 12)),
      gstPercent: Math.max(0, Math.min(28, Number(cafeForm.gstPercent) || 0)),
    });
    flashBanner('Cafe profile & WhatsApp automation updated!');
  };

  const findGroupForCategory = (cat: string) => {
    return MENU_GROUPS.find((g) => g.categories.includes(cat))?.group || 'Coffee & Tea';
  };

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    const numPrice = Number(price);
    if (!name.trim() || !numPrice || numPrice <= 0) return;

    const variants =
      variantLabel2.trim() && Number(variantPrice2) > 0
        ? [
            { label: 'Regular', price: numPrice },
            { label: variantLabel2.trim(), price: Number(variantPrice2) },
          ]
        : undefined;

    const newItem: MenuItem = {
      id: `custom-${Date.now()}`,
      name: name.trim(),
      description: description.trim() || 'Freshly prepared at Azzulle Café & Restaurant',
      category,
      group: findGroupForCategory(category),
      price: numPrice,
      variants,
      isVeg: true,
      isSignature,
      isAvailable: true,
    };

    onAddMenuItem(newItem);
    setName('');
    setDescription('');
    setPrice('');
    setVariantLabel2('');
    setVariantPrice2('');
    setIsSignature(false);
    flashBanner(`"${newItem.name}" added to the live menu!`);
  };

  const filteredMenu = useMemo(() => {
    const q = menuSearch.trim().toLowerCase();
    if (!q) return menu;
    return menu.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.category.toLowerCase().includes(q) ||
        m.description.toLowerCase().includes(q)
    );
  }, [menu, menuSearch]);

  const totalRevenue = useMemo(() => orders.reduce((s, o) => s + o.total, 0), [orders]);

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 reveal-up">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-[#8C6A3D] font-semibold bg-[#C5A26B]/15 px-4 py-1.5 rounded-full border border-[#C5A26B]/35">
              <Settings className="w-3.5 h-3.5" /> Owner Admin Studio
            </span>
            <span
              className={`inline-flex items-center gap-1.5 text-[10px] uppercase tracking-wider font-bold px-3 py-1 rounded-full ${
                backendMode === 'neon'
                  ? 'bg-[#167A4B]/12 text-[#167A4B]'
                  : 'bg-amber-100 text-amber-800'
              }`}
            >
              <Database className="w-3 h-3" />
              {backendMode === 'neon' ? 'Neon Postgres Live' : 'Local Preview'}
            </span>
          </div>
          <h2 className="font-serif text-4xl sm:text-5xl font-semibold text-[#2A1E12]">
            Manage Café & Menu
          </h2>
          <p className="text-sm text-[#6B5439]">
            Signed in as <strong>{ownerEmail}</strong> · Add items, change rates, toggle stock, or update cafe details.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {backendMode === 'neon' && onSeedToNeon && menu.length === 0 && (
            <button
              onClick={onSeedToNeon}
              className="inline-flex items-center gap-1.5 text-xs font-semibold px-4 py-2 rounded-full bg-[#167A4B] text-white hover:brightness-105"
            >
              <Database className="w-3.5 h-3.5" /> Upload Default Menu to Neon
            </button>
          )}
          {backendMode === 'local' && (
            <button
              onClick={onResetDefaults}
              className="inline-flex items-center gap-1.5 text-xs font-semibold px-4 py-2 rounded-full border border-[#C5A26B]/50 text-[#5B4327] hover:bg-[#EAE0D0]"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset Defaults
            </button>
          )}
          <button
            onClick={onLogout}
            className="inline-flex items-center gap-1.5 text-xs font-semibold px-4 py-2 rounded-full border border-red-200 bg-red-50 text-red-700 hover:bg-red-100"
          >
            <LogOut className="w-3.5 h-3.5" /> Logout
          </button>
        </div>
      </div>

      {savedBanner && (
        <div className="rounded-2xl bg-[#167A4B]/12 border border-[#167A4B]/35 px-4 py-3 text-sm font-medium text-[#167A4B] flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" /> {savedBanner}
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-nowrap overflow-x-auto no-scrollbar gap-1.5 sm:gap-2 bg-[#EAE0D0]/65 p-1.5 rounded-full w-full sm:w-fit border border-[#C5A26B]/35">
        <button
          onClick={() => setTab('menu')}
          className={`whitespace-nowrap px-4 sm:px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 sm:gap-2 transition shrink-0 ${
            tab === 'menu' ? 'bg-[#5B4327] text-[#FAF6F0] shadow-md' : 'text-[#5B4327] hover:bg-white/60'
          }`}
        >
          <UtensilsCrossed className="w-4 h-4" /> Menu & Rates ({menu.length})
        </button>
        <button
          onClick={() => setTab('cafe')}
          className={`whitespace-nowrap px-4 sm:px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 sm:gap-2 transition shrink-0 ${
            tab === 'cafe' ? 'bg-[#5B4327] text-[#FAF6F0] shadow-md' : 'text-[#5B4327] hover:bg-white/60'
          }`}
        >
          <Store className="w-4 h-4" /> Café Details
        </button>
        <button
          onClick={() => setTab('orders')}
          className={`whitespace-nowrap px-4 sm:px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 sm:gap-2 transition shrink-0 ${
            tab === 'orders' ? 'bg-[#5B4327] text-[#FAF6F0] shadow-md' : 'text-[#5B4327] hover:bg-white/60'
          }`}
        >
          <ClipboardList className="w-4 h-4" /> Live Orders ({orders.length})
        </button>
      </div>

      {/* TAB: MENU BUILDER */}
      {tab === 'menu' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Add Item Form */}
          <div className="lg:col-span-5 paper-surface gold-frame rounded-3xl p-6">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 rounded-xl bg-[#5B4327] text-[#FAF6F0] flex items-center justify-center">
                <Plus className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-serif text-2xl font-semibold text-[#2A1E12]">Add New Item</h3>
                <p className="text-xs text-[#8C6A3D]">Instantly live on customer QR menu</p>
              </div>
            </div>

            <form onSubmit={handleAddItem} className="space-y-4">
              <div>
                <label className="block text-[11px] uppercase tracking-[0.15em] text-[#8C6A3D] font-semibold mb-1.5">
                  Item Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Hazelnut Cold Brew"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl bg-white border border-[#C5A26B]/45 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#5B4327]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.15em] text-[#8C6A3D] font-semibold mb-1.5">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full rounded-xl bg-white border border-[#C5A26B]/45 px-3 py-2.5 text-xs sm:text-sm focus:outline-none focus:border-[#5B4327]"
                  >
                    {CATEGORY_ORDER.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.15em] text-[#8C6A3D] font-semibold mb-1.5">
                    Base Price ({cafe.currency}) *
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    placeholder="199"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="w-full rounded-xl bg-white border border-[#C5A26B]/45 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#5B4327]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-[0.15em] text-[#8C6A3D] font-semibold mb-1.5">
                  Short Description
                </label>
                <textarea
                  rows={2}
                  placeholder="Creamy, nutty cold brew topped with velvet foam..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-xl bg-white border border-[#C5A26B]/45 px-3.5 py-2 text-sm focus:outline-none focus:border-[#5B4327] resize-none"
                />
              </div>

              <div className="rounded-xl bg-[#F4EDE1] p-3 border border-[#C5A26B]/30 space-y-2">
                <p className="text-[10px] uppercase tracking-[0.15em] text-[#8C6A3D] font-semibold">
                  Optional 2nd Size (e.g. Large / 10 Inch / Full)
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder="e.g. Large"
                    value={variantLabel2}
                    onChange={(e) => setVariantLabel2(e.target.value)}
                    className="rounded-lg bg-white border border-[#C5A26B]/40 px-2.5 py-1.5 text-xs"
                  />
                  <input
                    type="number"
                    placeholder="Price (e.g. 249)"
                    value={variantPrice2}
                    onChange={(e) => setVariantPrice2(e.target.value)}
                    className="rounded-lg bg-white border border-[#C5A26B]/40 px-2.5 py-1.5 text-xs"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2.5 cursor-pointer text-sm text-[#5B4327]">
                <input
                  type="checkbox"
                  checked={isSignature}
                  onChange={(e) => setIsSignature(e.target.checked)}
                  className="accent-[#5B4327] w-4 h-4"
                />
                <Sparkles className="w-4 h-4 text-[#C5A26B]" /> Mark as Signature / Bestseller
              </label>

              <button
                type="submit"
                className="w-full btn-luxury rounded-full py-3.5 text-sm font-semibold flex items-center justify-center gap-2"
              >
                <Plus className="w-4 h-4" /> Add Item to Menu
              </button>
            </form>
          </div>

          {/* Menu Items List */}
          <div className="lg:col-span-7 space-y-4">
            <div className="relative">
              <Search className="w-4 h-4 text-[#8C6A3D] absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search item to change rate, edit, or delete..."
                value={menuSearch}
                onChange={(e) => setMenuSearch(e.target.value)}
                className="w-full rounded-full bg-white/90 border border-[#C5A26B]/45 pl-11 pr-4 py-2.5 text-sm focus:outline-none focus:border-[#5B4327]"
              />
            </div>

            <div className="space-y-2.5 max-h-[620px] overflow-y-auto pr-1">
              {filteredMenu.map((item) => (
                <div
                  key={item.id}
                  className={`paper-surface rounded-2xl p-3.5 border border-[#C5A26B]/30 flex flex-wrap sm:flex-nowrap items-center justify-between gap-2.5 sm:gap-3 ${
                    !item.isAvailable ? 'opacity-60' : ''
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-semibold text-sm text-[#2A1E12] truncate">{item.name}</p>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#EAE0D0] text-[#5B4327] font-medium">
                        {item.category}
                      </span>
                    </div>
                    <p className="text-xs font-semibold text-[#5B4327] mt-0.5">
                      {item.variants
                        ? item.variants.map((v) => `${v.label}: ${formatMoney(v.price, cafe.currency)}`).join(' / ')
                        : formatMoney(item.price, cafe.currency)}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      onClick={() => openEditModal(item)}
                      className="text-[11px] font-semibold px-2.5 py-1 rounded-full border border-[#C5A26B]/55 bg-white text-[#5B4327] hover:bg-[#EAE0D0] inline-flex items-center gap-1"
                      title="Edit item or change rate"
                    >
                      <Pencil className="w-3 h-3" /> Rate
                    </button>
                    <button
                      onClick={() => onToggleAvailability(item.id)}
                      className={`text-[11px] font-semibold px-2.5 py-1 rounded-full transition ${
                        item.isAvailable
                          ? 'bg-[#167A4B]/12 text-[#167A4B] hover:bg-[#167A4B]/20'
                          : 'bg-red-100 text-red-700 hover:bg-red-200'
                      }`}
                    >
                      {item.isAvailable ? 'In' : 'Out'}
                    </button>
                    <button
                      onClick={() => onDeleteMenuItem(item.id)}
                      className="p-1.5 rounded-lg text-[#9C7E59] hover:text-red-700 hover:bg-red-50 transition"
                      aria-label={`Delete ${item.name}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB: CAFE DETAILS */}
      {tab === 'cafe' && (
        <form
          onSubmit={handleCafeSubmit}
          className="paper-surface gold-frame rounded-3xl p-6 sm:p-8 max-w-3xl space-y-5"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] uppercase tracking-[0.15em] text-[#8C6A3D] font-semibold mb-1.5">
                Café Name
              </label>
              <input
                type="text"
                value={cafeForm.name}
                onChange={(e) => setCafeForm({ ...cafeForm, name: e.target.value })}
                className="w-full rounded-xl bg-white border border-[#C5A26B]/45 px-4 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-[11px] uppercase tracking-[0.15em] text-[#8C6A3D] font-semibold mb-1.5">
                Subtitle / Cuisine
              </label>
              <input
                type="text"
                value={cafeForm.subtitle}
                onChange={(e) => setCafeForm({ ...cafeForm, subtitle: e.target.value })}
                className="w-full rounded-xl bg-white border border-[#C5A26B]/45 px-4 py-2.5 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] uppercase tracking-[0.15em] text-[#8C6A3D] font-semibold mb-1.5">
              Café Location / Address
            </label>
            <input
              type="text"
              value={cafeForm.location}
              onChange={(e) => setCafeForm({ ...cafeForm, location: e.target.value })}
              className="w-full rounded-xl bg-white border border-[#C5A26B]/45 px-4 py-2.5 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] uppercase tracking-[0.15em] text-[#8C6A3D] font-semibold mb-1.5">
                Calling Phone Number
              </label>
              <input
                type="text"
                value={cafeForm.phone}
                onChange={(e) => setCafeForm({ ...cafeForm, phone: e.target.value })}
                className="w-full rounded-xl bg-white border border-[#C5A26B]/45 px-4 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-[11px] uppercase tracking-[0.15em] text-[#167A4B] font-semibold mb-1.5">
                WhatsApp Order Number (with 91)
              </label>
              <input
                type="text"
                value={cafeForm.whatsappNumber}
                onChange={(e) => setCafeForm({ ...cafeForm, whatsappNumber: e.target.value })}
                className="w-full rounded-xl bg-white border border-[#167A4B]/50 px-4 py-2.5 text-sm font-semibold text-[#167A4B]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-[11px] uppercase tracking-[0.15em] text-[#8C6A3D] font-semibold mb-1.5">
                Opening Hours
              </label>
              <input
                type="text"
                value={cafeForm.hours}
                onChange={(e) => setCafeForm({ ...cafeForm, hours: e.target.value })}
                className="w-full rounded-xl bg-white border border-[#C5A26B]/45 px-4 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-[11px] uppercase tracking-[0.15em] text-[#8C6A3D] font-semibold mb-1.5">
                GST Tax (%)
              </label>
              <input
                type="number"
                min={0}
                max={28}
                value={cafeForm.gstPercent}
                onChange={(e) => setCafeForm({ ...cafeForm, gstPercent: Number(e.target.value) })}
                className="w-full rounded-xl bg-white border border-[#C5A26B]/45 px-4 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-[11px] uppercase tracking-[0.15em] text-[#8C6A3D] font-semibold mb-1.5">
                Total Tables (QR)
              </label>
              <input
                type="number"
                min={1}
                max={30}
                value={cafeForm.tableCount}
                onChange={(e) => setCafeForm({ ...cafeForm, tableCount: Number(e.target.value) })}
                className="w-full rounded-xl bg-white border border-[#C5A26B]/45 px-4 py-2.5 text-sm"
              />
            </div>
          </div>

          <button type="submit" className="btn-luxury rounded-full px-8 py-3.5 text-sm font-semibold">
            Save Café Information
          </button>
        </form>
      )}

      {/* TAB: ORDERS */}
      {tab === 'orders' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 max-w-2xl">
            <div className="paper-surface rounded-2xl p-4 border border-[#C5A26B]/35">
              <p className="font-serif text-3xl font-bold text-[#5B4327]">{orders.length}</p>
              <p className="text-[11px] uppercase tracking-[0.14em] text-[#8C6A3D]">Orders Sent</p>
            </div>
            <div className="paper-surface rounded-2xl p-4 border border-[#C5A26B]/35">
              <p className="font-serif text-3xl font-bold text-[#167A4B]">
                {formatMoney(totalRevenue, cafe.currency)}
              </p>
              <p className="text-[11px] uppercase tracking-[0.14em] text-[#8C6A3D]">Total Bill Value</p>
            </div>
          </div>

          {orders.length === 0 ? (
            <div className="paper-surface rounded-3xl p-12 text-center border border-[#C5A26B]/35">
              <p className="font-serif text-2xl text-[#5B4327]">No orders yet</p>
              <p className="text-sm text-[#7A6144] mt-1">
                Place a test order from the customer menu — it will appear here and open WhatsApp +{cafe.whatsappNumber}!
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="paper-surface rounded-2xl p-5 border border-[#C5A26B]/35 flex flex-col sm:flex-row justify-between gap-4"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold bg-[#2A1E12] text-[#F0D7A6] px-2.5 py-0.5 rounded">
                        {order.id}
                      </span>
                      <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#C5A26B]/25 text-[#5B4327]">
                        Table {order.tableNumber}
                      </span>
                      <span className="text-xs text-[#7A6144]">
                        {new Date(order.createdAt).toLocaleTimeString('en-IN', {
                          hour: '2-digit',
                          minute: '2-digit',
                          hour12: true,
                        })}
                      </span>
                    </div>
                    <p className="text-xs text-[#5B4327]">
                      {order.items.map((i) => `${i.qty}× ${i.name}`).join(' · ')}
                    </p>
                    <p className="font-serif text-xl font-bold text-[#2A1E12]">
                      {formatMoney(order.total, cafe.currency)}
                    </p>
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2">
                    <select
                      value={order.status}
                      onChange={(e) =>
                        onUpdateOrderStatus(order.id, e.target.value as CafeOrder['status'])
                      }
                      className="text-xs font-semibold rounded-lg border border-[#C5A26B]/45 bg-white px-2.5 py-1.5"
                    >
                      <option value="Sent to WhatsApp">Sent to WhatsApp</option>
                      <option value="Preparing">Preparing</option>
                      <option value="Served">Served</option>
                    </select>
                    <a
                      href={order.whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#167A4B] hover:underline"
                    >
                      <MessageCircle className="w-3.5 h-3.5" /> Open WhatsApp Bill
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* EDIT ITEM / RATE CHANGE MODAL */}
      {editingItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#2A1E12]/55 backdrop-blur-sm p-4"
          onClick={() => setEditingItem(null)}
        >
          <form
            onSubmit={handleSaveEdit}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl bg-[#FAF6F0] border border-[#C5A26B]/55 shadow-2xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-2xl font-semibold text-[#2A1E12]">
                Edit Item & Change Rate
              </h3>
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="w-8 h-8 rounded-full border border-[#C5A26B]/40 flex items-center justify-center text-[#5B4327]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-[0.15em] text-[#8C6A3D] font-semibold mb-1">
                Item Name
              </label>
              <input
                type="text"
                required
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="w-full rounded-xl bg-white border border-[#C5A26B]/45 px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-[0.15em] text-[#8C6A3D] font-semibold mb-1">
                Category
              </label>
              <select
                value={editCategory}
                onChange={(e) => setEditCategory(e.target.value)}
                className="w-full rounded-xl bg-white border border-[#C5A26B]/45 px-3.5 py-2.5 text-sm"
              >
                {CATEGORY_ORDER.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-[0.15em] text-[#8C6A3D] font-semibold mb-1">
                Description
              </label>
              <textarea
                rows={2}
                value={editDesc}
                onChange={(e) => setEditDesc(e.target.value)}
                className="w-full rounded-xl bg-white border border-[#C5A26B]/45 px-3.5 py-2 text-sm resize-none"
              />
            </div>

            {editVariants.length > 0 ? (
              <div className="space-y-2 rounded-2xl bg-[#F4EDE1] p-3.5 border border-[#C5A26B]/35">
                <p className="text-[11px] uppercase tracking-[0.15em] text-[#8C6A3D] font-semibold">
                  Variant Rates ({cafe.currency})
                </p>
                {editVariants.map((v, idx) => (
                  <div key={v.label} className="flex items-center gap-3">
                    <span className="text-xs font-semibold text-[#5B4327] w-24">{v.label}</span>
                    <input
                      type="number"
                      min={1}
                      required
                      value={v.price}
                      onChange={(e) => {
                        const copy = [...editVariants];
                        copy[idx] = { ...copy[idx], price: Number(e.target.value) };
                        setEditVariants(copy);
                      }}
                      className="flex-1 rounded-xl bg-white border border-[#C5A26B]/45 px-3 py-2 text-sm font-bold"
                    />
                  </div>
                ))}
              </div>
            ) : (
              <div>
                <label className="block text-[11px] uppercase tracking-[0.15em] text-[#8C6A3D] font-semibold mb-1">
                  New Rate / Price ({cafe.currency})
                </label>
                <input
                  type="number"
                  min={1}
                  required
                  value={editPrice}
                  onChange={(e) => setEditPrice(e.target.value)}
                  className="w-full rounded-xl bg-white border border-[#5B4327]/50 px-3.5 py-2.5 text-base font-bold text-[#5B4327]"
                />
              </div>
            )}

            <button
              type="submit"
              className="w-full btn-luxury rounded-full py-3 text-sm font-semibold"
            >
              Save Changes Live
            </button>
          </form>
        </div>
      )}
    </section>
  );
};
