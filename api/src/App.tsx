import React, { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  MapPin,
  Phone,
  Clock,
  ShoppingBag,
  QrCode,
  Car,
  Settings,
  UtensilsCrossed,
  Search,
  Sparkles,
  Plus,
  Minus,
  MessageCircle,
  Instagram,
  ChevronRight,
  Check,
  Lock,
} from 'lucide-react';
import {
  AppView,
  CafeInfo,
  CafeOrder,
  CartItem,
  MenuAddOn,
  MenuItem,
  ParkingRecord,
} from './types';
import {
  CATEGORY_ORDER,
  DEFAULT_CAFE_INFO,
  INITIAL_MENU,
  INITIAL_PARKING_RECORDS,
  MENU_GROUPS,
} from './data/seed';
import { formatMoney } from './utils/whatsapp';
import { BrandMark, LeafIconSmall } from './components/BrandMark';
import { MenuItemModal } from './components/MenuItemModal';
import { CartDrawer } from './components/CartDrawer';
import { ParkingView } from './components/ParkingView';
import { QrHubView } from './components/QrHubView';
import { AdminStudioView } from './components/AdminStudioView';
import { OwnerLoginModal } from './components/OwnerLoginModal';

gsap.registerPlugin(ScrollTrigger);

const STORAGE_KEYS = {
  cafe: 'azzulle_cafe_info_v1',
  menu: 'azzulle_menu_v1',
  orders: 'azzulle_orders_v1',
  parking: 'azzulle_parking_v1',
  cart: 'azzulle_cart_v1',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const rootRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);

  // Backend mode detection: 'neon' on Vercel with DATABASE_URL, 'local' on preview
  const [backendMode, setBackendMode] = useState<'neon' | 'local'>('local');
  const [isOwner, setIsOwner] = useState(false);
  const [ownerEmail, setOwnerEmail] = useState('');
  const [showOwnerLogin, setShowOwnerLogin] = useState(false);

  // App Data State
  const [cafeInfo, setCafeInfo] = useState<CafeInfo>(() =>
    readStorage(STORAGE_KEYS.cafe, DEFAULT_CAFE_INFO)
  );
  const [menu, setMenu] = useState<MenuItem[]>(() => readStorage(STORAGE_KEYS.menu, INITIAL_MENU));
  const [orders, setOrders] = useState<CafeOrder[]>(() => readStorage(STORAGE_KEYS.orders, []));
  const [parkingRecords, setParkingRecords] = useState<ParkingRecord[]>(() =>
    readStorage(STORAGE_KEYS.parking, INITIAL_PARKING_RECORDS)
  );
  const [cart, setCart] = useState<CartItem[]>(() => readStorage(STORAGE_KEYS.cart, []));

  // Navigation & QR auto-fill state
  const [activeView, setActiveView] = useState<AppView>('menu');
  const [tableNumber, setTableNumber] = useState<string>('T01');
  const [isTableFromQr, setIsTableFromQr] = useState(false);

  // Menu UI State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [onlySignature, setOnlySignature] = useState(false);
  const [customizingItem, setCustomizingItem] = useState<MenuItem | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState('');

  // Read URL params (?table=5, ?table=T04, ?owner=1, ?parking=1) or /owner path
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const path = window.location.pathname.toLowerCase();
    const qrTable = params.get('table');
    const isOwnerRoute = params.get('owner') === '1' || path === '/owner' || path === '/admin';
    const isParkingRoute = params.get('parking') === '1' || params.get('view') === 'parking' || path === '/parking';

    if (qrTable) {
      const cleaned = qrTable.trim().toUpperCase();
      const normalized = cleaned.startsWith('T')
        ? cleaned
        : `T${cleaned.padStart(2, '0')}`;
      setTableNumber(normalized);
      setIsTableFromQr(true);
      setActiveView('menu');
    } else if (isOwnerRoute) {
      setShowOwnerLogin(true);
    } else if (isParkingRoute) {
      setActiveView('parking');
      setShowOwnerLogin(true);
    }
  }, []);

  // Hydrate from Neon Postgres serverless API if available
  useEffect(() => {
    let active = true;
    const bootstrap = async () => {
      try {
        const res = await fetch('/api/bootstrap');
        if (!res.ok) return;
        const data = await res.json();
        if (!active) return;

        if (data.mode === 'neon') {
          setBackendMode('neon');
          if (data.cafeInfo) setCafeInfo(data.cafeInfo);
          if (Array.isArray(data.menu)) setMenu(data.menu);

          // Check owner session cookie
          const meRes = await fetch('/api/auth/me');
          if (meRes.ok) {
            const me = await meRes.json();
            if (active && me.authenticated) {
              setIsOwner(true);
              setOwnerEmail(me.email || 'owner@azzulle.cafe');
              setShowOwnerLogin(false);
            }
          }
          return;
        }
      } catch {
        // Local dev preview without /api server -> keep localStorage mode
      }

      // Check local preview owner session
      const localOwner = sessionStorage.getItem('azzulle_local_owner');
      if (active && localOwner) {
        setIsOwner(true);
        setOwnerEmail(localOwner);
      }
    };

    bootstrap();
    return () => {
      active = false;
    };
  }, []);

  // Fetch protected owner data when logged into Neon mode
  useEffect(() => {
    if (!isOwner || backendMode !== 'neon') return;
    let active = true;
    const loadOwnerData = async () => {
      try {
        const [ordRes, prkRes] = await Promise.all([fetch('/api/orders'), fetch('/api/parking')]);
        if (active && ordRes.ok) setOrders(await ordRes.json());
        if (active && prkRes.ok) setParkingRecords(await prkRes.json());
      } catch {
        // ignore
      }
    };
    loadOwnerData();
    return () => {
      active = false;
    };
  }, [isOwner, backendMode]);

  // Persist locally (always keep cart local; persist others when in local mode)
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cart));
  }, [cart]);
  useEffect(() => {
    if (backendMode === 'local') localStorage.setItem(STORAGE_KEYS.cafe, JSON.stringify(cafeInfo));
  }, [cafeInfo, backendMode]);
  useEffect(() => {
    if (backendMode === 'local') localStorage.setItem(STORAGE_KEYS.menu, JSON.stringify(menu));
  }, [menu, backendMode]);
  useEffect(() => {
    if (backendMode === 'local') localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(orders));
  }, [orders, backendMode]);
  useEffect(() => {
    if (backendMode === 'local') localStorage.setItem(STORAGE_KEYS.parking, JSON.stringify(parkingRecords));
  }, [parkingRecords, backendMode]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => setToastMsg(''), 2300);
  };

  // GSAP Motion & ScrollTrigger Choreography
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !rootRef.current) return;

    const ctx = gsap.context(() => {
      if (progressBarRef.current) {
        gsap.to(progressBarRef.current, {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: rootRef.current,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.2,
          },
        });
      }

      if (activeView === 'menu' && !showOwnerLogin) {
        const heroTl = gsap.timeline({ defaults: { ease: 'power3.out' } });
        heroTl
          .from('.hero-stagger', {
            y: 26,
            opacity: 0,
            duration: 0.8,
            stagger: 0.09,
            clearProps: 'transform,opacity',
          })
          .from(
            '.hero-visual',
            {
              scale: 1.05,
              opacity: 0,
              duration: 1.0,
              clearProps: 'transform,opacity',
            },
            0.12
          );

        gsap.to('.hero-parallax-img', {
          yPercent: 14,
          ease: 'none',
          scrollTrigger: {
            trigger: '.hero-section',
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        });
      }

      gsap.utils.toArray<HTMLElement>('.reveal-up').forEach((el) => {
        gsap.fromTo(
          el,
          { y: 24, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.68,
            ease: 'power2.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: el,
              start: 'top 88%',
              once: true,
            },
          }
        );
      });
    }, rootRef);

    return () => ctx.revert();
  }, [activeView, selectedCategory, onlySignature, showOwnerLogin, isOwner]);

  // Cart Calculations
  const cartCount = useMemo(() => cart.reduce((s, i) => s + i.qty, 0), [cart]);
  const cartSubtotal = useMemo(() => cart.reduce((s, i) => s + i.unitPrice * i.qty, 0), [cart]);

  const tableOptions = useMemo(
    () =>
      Array.from(
        { length: Math.max(1, cafeInfo.tableCount) },
        (_, i) => `T${String(i + 1).padStart(2, '0')}`
      ),
    [cafeInfo.tableCount]
  );

  // Cart actions
  const addConfiguredToCart = (payload: {
    item: MenuItem;
    variantLabel?: string;
    selectedOption?: string;
    selectedAddOns: MenuAddOn[];
    unitPrice: number;
    qty: number;
  }) => {
    const addOnKey = payload.selectedAddOns
      .map((a) => a.label)
      .sort()
      .join('|');
    const cartKey = `${payload.item.id}__${payload.variantLabel || ''}__${payload.selectedOption || ''}__${addOnKey}`;

    setCart((prev) => {
      const existing = prev.find((c) => c.cartKey === cartKey);
      if (existing) {
        return prev.map((c) => (c.cartKey === cartKey ? { ...c, qty: c.qty + payload.qty } : c));
      }
      return [
        ...prev,
        {
          cartKey,
          itemId: payload.item.id,
          name: payload.item.name,
          category: payload.item.category,
          variantLabel: payload.variantLabel,
          selectedOption: payload.selectedOption,
          selectedAddOns: payload.selectedAddOns,
          unitPrice: payload.unitPrice,
          qty: payload.qty,
        },
      ];
    });
    showToast(`Added ${payload.item.name} to Table ${tableNumber}`);
  };

  const handleQuickAdd = (item: MenuItem) => {
    if (!item.isAvailable) return;
    if (
      (item.variants && item.variants.length > 0) ||
      (item.options && item.options.length > 0) ||
      (item.addOns && item.addOns.length > 0)
    ) {
      setCustomizingItem(item);
      return;
    }
    addConfiguredToCart({
      item,
      selectedAddOns: [],
      unitPrice: item.price,
      qty: 1,
    });
  };

  const updateCartQty = (cartKey: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((c) => (c.cartKey === cartKey ? { ...c, qty: c.qty + delta } : c))
        .filter((c) => c.qty > 0)
    );
  };

  const getSimpleItemQty = (itemId: string) =>
    cart.filter((c) => c.itemId === itemId).reduce((sum, c) => sum + c.qty, 0);

  const handleRemoveCartItem = (cartKey: string) => {
    setCart((prev) => prev.filter((c) => c.cartKey !== cartKey));
  };

  const handleSimulateTableScan = (code: string) => {
    setTableNumber(code);
    setIsTableFromQr(true);
    setActiveView('menu');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast(`QR Scanned! Table ${code} auto-filled.`);
  };

  // Owner CRUD handlers (Neon API or Local)
  const handleSaveCafeInfo = async (info: CafeInfo) => {
    setCafeInfo(info);
    if (backendMode === 'neon') {
      await fetch('/api/cafe', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(info),
      });
    }
  };

  const handleAddMenuItem = async (item: MenuItem) => {
    setMenu((prev) => [item, ...prev]);
    if (backendMode === 'neon') {
      await fetch('/api/menu', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(item),
      });
    }
  };

  const handleUpdateMenuItem = async (item: MenuItem) => {
    setMenu((prev) => prev.map((m) => (m.id === item.id ? item : m)));
    if (backendMode === 'neon') {
      await fetch('/api/menu', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(item),
      });
    }
  };

  const handleToggleAvailability = async (id: string) => {
    const target = menu.find((m) => m.id === id);
    if (!target) return;
    const updated = { ...target, isAvailable: !target.isAvailable };
    setMenu((prev) => prev.map((m) => (m.id === id ? updated : m)));
    if (backendMode === 'neon') {
      await fetch('/api/menu', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, isAvailable: updated.isAvailable }),
      });
    }
  };

  const handleDeleteMenuItem = async (id: string) => {
    setMenu((prev) => prev.filter((m) => m.id !== id));
    if (backendMode === 'neon') {
      await fetch(`/api/menu?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
    }
  };

  const handlePlaceOrder = async (order: CafeOrder) => {
    setOrders((prev) => [order, ...prev]);
    showToast(`Order ${order.id} sent to WhatsApp!`);
    if (backendMode === 'neon') {
      fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(order),
      }).catch(() => {});
    }
  };

  const handleUpdateOrderStatus = async (id: string, status: CafeOrder['status']) => {
    setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status } : o)));
    if (backendMode === 'neon') {
      await fetch('/api/orders', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status }),
      });
    }
  };

  const handleAddParking = async (rec: ParkingRecord) => {
    setParkingRecords((prev) => [rec, ...prev]);
    showToast(`Vehicle ${rec.vehicleNumber} registered!`);
    if (backendMode === 'neon') {
      await fetch('/api/parking', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(rec),
      });
    }
  };

  const handleUpdateParkingStatus = async (id: string, status: ParkingRecord['status']) => {
    setParkingRecords((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
    if (backendMode === 'neon') {
      await fetch('/api/parking', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status }),
      });
    }
  };

  const handleDeleteParking = async (id: string) => {
    setParkingRecords((prev) => prev.filter((r) => r.id !== id));
    if (backendMode === 'neon') {
      await fetch(`/api/parking?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
    }
  };

  const handleSeedToNeon = async () => {
    const res = await fetch('/api/seed-menu', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items: INITIAL_MENU }),
    });
    if (res.ok) {
      setMenu(INITIAL_MENU);
      showToast('All Azzulle menu items uploaded to Neon!');
    }
  };

  const handleLogout = async () => {
    if (backendMode === 'neon') {
      await fetch('/api/auth/logout', { method: 'POST' });
    } else {
      sessionStorage.removeItem('azzulle_local_owner');
    }
    setIsOwner(false);
    setOwnerEmail('');
    setActiveView('menu');
    showToast('Logged out of Owner Console.');
  };

  // Filtered Menu
  const availableCategories = useMemo(() => {
    const present = new Set(menu.map((m) => m.category));
    return CATEGORY_ORDER.filter((c) => present.has(c));
  }, [menu]);

  const filteredMenu = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return menu.filter((item) => {
      if (onlySignature && !item.isSignature) return false;
      if (selectedCategory !== 'All' && item.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [menu, onlySignature, selectedCategory, searchQuery]);

  const groupedSections = useMemo(() => {
    if (selectedCategory !== 'All' || searchQuery.trim() || onlySignature) {
      const byCat = new Map<string, MenuItem[]>();
      filteredMenu.forEach((item) => {
        const list = byCat.get(item.category) || [];
        list.push(item);
        byCat.set(item.category, list);
      });
      return [
        {
          group: onlySignature
            ? 'Signature Highlights'
            : selectedCategory !== 'All'
            ? selectedCategory
            : 'Search Results',
          subtitle: `${filteredMenu.length} delicious ${filteredMenu.length === 1 ? 'item' : 'items'} crafted fresh to order`,
          categories: Array.from(byCat.entries()),
        },
      ];
    }

    return MENU_GROUPS.map((g) => {
      const cats = g.categories
        .map((cat) => [cat, filteredMenu.filter((i) => i.category === cat)] as [string, MenuItem[]])
        .filter(([, items]) => items.length > 0);
      return {
        group: g.group,
        subtitle: g.subtitle,
        accentImage: g.accentImage,
        categories: cats,
      };
    }).filter((g) => g.categories.length > 0);
  }, [filteredMenu, onlySignature, searchQuery, selectedCategory]);

  // Owner-only navigation items (hidden from customers!)
  const ownerNavItems: { id: AppView; label: string; icon: React.ReactNode }[] = [
    { id: 'menu', label: 'Live Menu', icon: <UtensilsCrossed className="w-4 h-4" /> },
    { id: 'admin', label: 'Menu & Rates', icon: <Settings className="w-4 h-4" /> },
    { id: 'qr', label: 'Table & Parking QR', icon: <QrCode className="w-4 h-4" /> },
    { id: 'parking', label: 'Valet Parking', icon: <Car className="w-4 h-4" /> },
  ];

  const isViewingProtected =
    showOwnerLogin || (!isOwner && (activeView === 'admin' || activeView === 'qr' || activeView === 'parking'));

  return (
    <div ref={rootRef} className="min-h-screen flex flex-col relative">
      {/* Scroll progress gold hairline */}
      <div
        ref={progressBarRef}
        className="fixed top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-[#8C6A3D] via-[#D7B77F] to-[#5B4327] origin-left scale-x-0 z-50 no-print"
      />

      {/* Sticky Luxury Header */}
      <header className="sticky top-0 z-40 bg-[#FAF6F0]/92 backdrop-blur-md border-b border-[#C5A26B]/30 no-print">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-14 sm:h-16 md:h-18 flex items-center justify-between gap-2 sm:gap-3">
          {/* Brand */}
          <button
            onClick={() => {
              setShowOwnerLogin(false);
              setActiveView('menu');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="flex items-center gap-1.5 sm:gap-2.5 text-left group shrink-0 min-w-0"
          >
            <BrandMark className="w-7 h-7 sm:w-9 sm:h-9 transition-transform duration-300 group-hover:scale-105 shrink-0" />
            <div className="leading-none truncate">
              <p className="font-serif text-lg sm:text-2xl font-bold tracking-wider gold-gradient-text uppercase">
                {cafeInfo.name.split(' ')[0]}
              </p>
              <p className="text-[8px] sm:text-[9px] uppercase tracking-[0.22em] sm:tracking-[0.26em] text-[#8C6A3D] font-semibold mt-0.5 hidden sm:block">
                Café & Restaurant
              </p>
            </div>
          </button>

          {/* Owner Navigation (ONLY visible after Owner Login!) */}
          {isOwner && !showOwnerLogin && (
            <nav className="hidden md:flex items-center gap-1 bg-[#EAE0D0]/75 p-1 rounded-full border border-[#C5A26B]/40">
              {ownerNavItems.map((nav) => {
                const active = activeView === nav.id;
                return (
                  <button
                    key={nav.id}
                    onClick={() => {
                      setActiveView(nav.id);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className={`px-4 py-2 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 transition ${
                      active
                        ? 'bg-[#5B4327] text-[#FAF6F0] shadow-sm'
                        : 'text-[#5B4327] hover:bg-white/60'
                    }`}
                  >
                    {nav.icon}
                    {nav.label}
                  </button>
                );
              })}
            </nav>
          )}

          {/* Customer minimal center info pill (when NOT logged in as owner) */}
          {!isOwner && !showOwnerLogin && (
            <div className="hidden md:flex items-center gap-4 text-xs text-[#5B4327]">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#8C6A3D]" /> {cafeInfo.hours}
              </span>
              <a
                href={`tel:${cafeInfo.phone.replace(/\s/g, '')}`}
                className="inline-flex items-center gap-1.5 font-semibold hover:text-[#8C6A3D]"
              >
                <Phone className="w-3.5 h-3.5 text-[#8C6A3D]" /> {cafeInfo.phone}
              </a>
            </div>
          )}

          {/* Right controls: Table pill + Cart button */}
          <div className="flex items-center gap-2 shrink-0">
            <div className="flex items-center gap-1.5 rounded-full bg-[#F4EDE1] border border-[#C5A26B]/55 pl-2.5 sm:pl-3 pr-1.5 py-1">
              <QrCode className="w-3.5 h-3.5 text-[#8C6A3D]" />
              <select
                value={tableNumber}
                onChange={(e) => {
                  setTableNumber(e.target.value);
                  setIsTableFromQr(false);
                }}
                aria-label="Select Table Number"
                className="text-xs font-bold bg-transparent text-[#2A1E12] focus:outline-none pr-1 cursor-pointer"
              >
                {tableOptions.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
                <option value="Takeaway">Takeaway</option>
              </select>
            </div>

            <button
              onClick={() => setIsCartOpen(true)}
              className="btn-luxury rounded-full px-3.5 sm:px-4 py-2 text-xs font-semibold inline-flex items-center gap-2"
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="hidden sm:inline">Bill</span>
              <span className="bg-[#D7B77F] text-[#2A1E12] font-bold px-2 py-0.5 rounded-full text-[11px] min-w-[22px] text-center">
                {cartCount}
              </span>
            </button>
          </div>
        </div>

        {/* Mobile Owner Nav Tabs (ONLY visible when Owner logged in) */}
        {isOwner && !showOwnerLogin && (
          <div className="md:hidden border-t border-[#C5A26B]/25 px-2 py-1.5 flex items-center justify-between gap-1 overflow-x-auto no-scrollbar bg-[#F4EDE1]/80">
            {ownerNavItems.map((nav) => {
              const active = activeView === nav.id;
              return (
                <button
                  key={nav.id}
                  onClick={() => {
                    setActiveView(nav.id);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className={`flex-1 whitespace-nowrap px-3 py-1.5 rounded-full text-[11px] font-semibold inline-flex items-center justify-center gap-1 transition ${
                    active ? 'bg-[#5B4327] text-[#FAF6F0]' : 'text-[#6B5439]'
                  }`}
                >
                  {nav.icon}
                  <span>{nav.label.split(' ')[0]}</span>
                </button>
              );
            })}
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {isViewingProtected ? (
          <OwnerLoginModal
            cafeName={cafeInfo.name}
            backendMode={backendMode}
            onLoginSuccess={(email) => {
              setIsOwner(true);
              setOwnerEmail(email);
              setShowOwnerLogin(false);
              if (activeView === 'menu') setActiveView('admin');
              showToast('Welcome back! Owner Studio unlocked.');
            }}
            onCancel={() => {
              setShowOwnerLogin(false);
              setActiveView('menu');
            }}
          />
        ) : activeView === 'menu' ? (
          <>
            {/* Editorial Luxury Hero Section */}
            <section className="hero-section relative overflow-hidden border-b border-[#C5A26B]/30">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 pb-10 sm:pt-12 sm:pb-14 grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-12 items-center">
                {/* Left Copy */}
                <div className="lg:col-span-6 space-y-4 sm:space-y-5 text-center lg:text-left">
                  <div className="hero-stagger inline-flex items-center gap-2 px-3.5 sm:px-4 py-1.5 rounded-full bg-[#C5A26B]/18 border border-[#C5A26B]/45 text-[10px] sm:text-[11px] uppercase tracking-[0.16em] sm:tracking-[0.2em] font-semibold text-[#5B4327]">
                    <QrCode className="w-3.5 h-3.5 text-[#8C6A3D] shrink-0" />
                    {isTableFromQr
                      ? `Table ${tableNumber} Auto-filled via QR`
                      : `Table Ordering · ${tableNumber} Selected`}
                  </div>

                  <div className="hero-stagger flex flex-col items-center lg:items-start">
                    <BrandMark className="w-11 h-11 sm:w-14 sm:h-14 mb-1.5 sm:mb-2 animate-float-slow" />
                    <h1 className="font-serif text-4xl min-[400px]:text-5xl sm:text-6xl xl:text-7xl font-bold tracking-[0.04em] sm:tracking-[0.06em] uppercase leading-[0.95] gold-gradient-text">
                      {cafeInfo.name.split('&')[0].trim()}
                    </h1>
                    <p className="mt-2 text-[10px] sm:text-sm uppercase tracking-[0.26em] sm:tracking-[0.38em] text-[#5B4327] font-medium">
                      — Café & Restaurant —
                    </p>
                  </div>

                  <p className="hero-stagger font-serif italic text-xl sm:text-2xl text-[#6B5439]">
                    {cafeInfo.subtitle}
                  </p>

                  {/* Top Cafe Info */}
                  <div className="hero-stagger space-y-2 text-xs sm:text-sm text-[#5B4327] max-w-lg mx-auto lg:mx-0">
                    <p className="inline-flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-[#8C6A3D] shrink-0" />
                      <span>{cafeInfo.location}</span>
                    </p>
                    <div className="flex flex-wrap items-center justify-center lg:justify-start gap-x-4 gap-y-1.5">
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-[#8C6A3D]" />
                        {cafeInfo.hours}
                      </span>
                      <a
                        href={`tel:${cafeInfo.phone.replace(/\s/g, '')}`}
                        className="inline-flex items-center gap-1.5 font-semibold hover:text-[#8C6A3D]"
                      >
                        <Phone className="w-3.5 h-3.5 text-[#8C6A3D]" />
                        {cafeInfo.phone}
                      </a>
                    </div>
                  </div>

                  {/* Hero CTA */}
                  <div className="hero-stagger flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-2">
                    <a
                      href="#menu-catalog"
                      className="btn-luxury rounded-full px-7 py-3.5 text-sm font-semibold inline-flex items-center gap-2"
                    >
                      Order From Menu <ChevronRight className="w-4 h-4" />
                    </a>
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#167A4B] bg-[#167A4B]/10 border border-[#167A4B]/25 px-4 py-3 rounded-full">
                      <MessageCircle className="w-4 h-4" /> Direct WhatsApp Order
                    </span>
                  </div>
                </div>

                {/* Right Editorial Visual */}
                <div className="lg:col-span-6 hero-visual">
                  <div className="relative rounded-[2rem] overflow-hidden gold-frame shadow-2xl aspect-[16/11] bg-[#EAE0D0]">
                    <img
                      src="/images/hero-cafe.jpg"
                      alt="Azzulle Café & Restaurant interior"
                      className="hero-parallax-img w-full h-[115%] object-cover -mt-[6%]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#2A1E12]/65 via-transparent to-transparent" />
                    <div className="absolute bottom-4 left-4 right-4 sm:bottom-6 sm:left-6 sm:right-6 text-[#FAF6F0]">
                      <p className="text-[10px] uppercase tracking-[0.22em] text-[#F0D7A6] font-semibold">
                        Order From Table {tableNumber}
                      </p>
                      <p className="font-serif text-xl sm:text-2xl font-semibold">
                        Freshly crafted & sent straight to kitchen
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Menu Filter & Catalog */}
            <section id="menu-catalog" className="max-w-7xl mx-auto px-4 sm:px-6 pt-12 pb-28">
              <div className="text-center max-w-2xl mx-auto mb-8 space-y-2 reveal-up">
                <div className="flex items-center justify-center gap-2 text-[#8C6A3D]">
                  <LeafIconSmall className="w-4 h-4" />
                  <span className="text-[11px] uppercase tracking-[0.26em] font-semibold">
                    The Menu · Pure Vegetarian
                  </span>
                </div>
                <h2 className="font-serif text-4xl sm:text-5xl font-semibold text-[#2A1E12]">
                  Crafted Fresh For Your Table
                </h2>
              </div>

              {/* Search & Signature Filter */}
              <div className="flex flex-col sm:flex-row gap-3 mb-5 max-w-3xl mx-auto">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-[#8C6A3D] absolute left-4 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Search espresso, pizza, mojito, maggi, brownie..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full rounded-full bg-white/90 border border-[#C5A26B]/50 pl-11 pr-4 py-3 text-sm focus:outline-none focus:border-[#5B4327] shadow-sm"
                  />
                </div>
                <button
                  onClick={() => setOnlySignature((v) => !v)}
                  className={`rounded-full px-5 py-3 text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 border transition shrink-0 ${
                    onlySignature
                      ? 'bg-[#5B4327] text-[#F0D7A6] border-[#5B4327]'
                      : 'bg-white/85 text-[#5B4327] border-[#C5A26B]/50 hover:border-[#8C6A3D]'
                  }`}
                >
                  <Sparkles className="w-4 h-4" /> Signatures Only
                </button>
              </div>

              {/* Category Chips */}
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-4 mb-6 sm:mb-8 -mx-4 px-4 sm:mx-0 sm:px-0">
                <button
                  onClick={() => setSelectedCategory('All')}
                  className={`whitespace-nowrap px-4 py-2 rounded-full text-xs font-semibold border transition ${
                    selectedCategory === 'All'
                      ? 'bg-[#5B4327] text-[#FAF6F0] border-[#5B4327] shadow-sm'
                      : 'bg-[#FAF6F0] text-[#5B4327] border-[#C5A26B]/45 hover:border-[#8C6A3D]'
                  }`}
                >
                  All Categories ({menu.length})
                </button>
                {availableCategories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`whitespace-nowrap px-4 py-2 rounded-full text-xs font-semibold border transition ${
                      selectedCategory === cat
                        ? 'bg-[#5B4327] text-[#FAF6F0] border-[#5B4327] shadow-sm'
                        : 'bg-[#FAF6F0] text-[#5B4327] border-[#C5A26B]/45 hover:border-[#8C6A3D]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {/* Menu Groups */}
              {groupedSections.length === 0 ? (
                <div className="paper-surface rounded-3xl p-14 text-center border border-[#C5A26B]/35">
                  <p className="font-serif text-3xl text-[#5B4327]">No items match your search</p>
                  <button
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedCategory('All');
                      setOnlySignature(false);
                    }}
                    className="mt-4 btn-luxury rounded-full px-6 py-2.5 text-xs font-semibold"
                  >
                    Show Full Menu
                  </button>
                </div>
              ) : (
                <div className="space-y-14">
                  {groupedSections.map((group) => (
                    <div key={group.group} className="space-y-8 reveal-up">
                      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#C5A26B]/45 pb-4">
                        <div className="space-y-1">
                          <span className="text-[10px] uppercase tracking-[0.26em] text-[#8C6A3D] font-semibold">
                            Azzulle Collection
                          </span>
                          <h3 className="font-serif text-3xl sm:text-4xl font-semibold text-[#2A1E12]">
                            {group.group}
                          </h3>
                          <p className="text-sm text-[#7A6144]">{group.subtitle}</p>
                        </div>
                        {'accentImage' in group && group.accentImage && (
                          <div className="w-full md:w-52 h-24 rounded-2xl overflow-hidden border border-[#C5A26B]/45 shadow-md shrink-0">
                            <img
                              src={group.accentImage}
                              alt={group.group}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        )}
                      </div>

                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-8">
                        {group.categories.map(([catName, items]) => (
                          <div
                            key={catName}
                            className="paper-surface gold-frame rounded-2xl sm:rounded-3xl p-4 sm:p-7 space-y-4 sm:space-y-5"
                          >
                            <div className="flex items-center justify-between gap-3 border-b border-[#C5A26B]/30 pb-3">
                              <h4 className="font-serif text-2xl sm:text-3xl font-semibold text-[#5B4327]">
                                {catName}
                              </h4>
                              <span className="text-[11px] uppercase tracking-[0.16em] text-[#8C6A3D] font-semibold">
                                {items.length} items
                              </span>
                            </div>

                            <div className="divide-y divide-[#C5A26B]/20">
                              {items.map((item) => {
                                const qtyInCart = getSimpleItemQty(item.id);
                                const hasCustom =
                                  Boolean(item.variants?.length) ||
                                  Boolean(item.options?.length) ||
                                  Boolean(item.addOns?.length);

                                return (
                                  <div
                                    key={item.id}
                                    className={`py-3.5 first:pt-0 last:pb-0 flex items-start justify-between gap-3 ${
                                      !item.isAvailable ? 'opacity-50' : ''
                                    }`}
                                  >
                                    <div className="min-w-0 flex-1">
                                      <div className="flex items-center gap-2 flex-wrap">
                                        <span
                                          className="inline-flex items-center justify-center w-3.5 h-3.5 rounded-[3px] border border-[#1E7B46] shrink-0"
                                          title="Vegetarian"
                                        >
                                          <span className="w-1.5 h-1.5 rounded-full bg-[#1E7B46]" />
                                        </span>
                                        <p className="font-semibold text-sm sm:text-[15px] text-[#2A1E12]">
                                          {item.name}
                                        </p>
                                        {item.isSignature && (
                                          <span className="inline-flex items-center gap-0.5 text-[9px] uppercase tracking-wider px-1.5 py-0.5 rounded-full bg-[#C5A26B]/25 text-[#5B4327] font-bold">
                                            <Sparkles className="w-2.5 h-2.5" /> Best
                                          </span>
                                        )}
                                      </div>
                                      <p className="text-xs italic text-[#7A6144] mt-0.5 leading-relaxed">
                                        {item.description}
                                      </p>
                                      {hasCustom && (
                                        <p className="text-[10px] text-[#8C6A3D] mt-1 font-medium">
                                          {item.variants
                                            ? item.variants
                                                .map((v) => `${v.label}: ${cafeInfo.currency}${v.price}`)
                                                .join(' · ')
                                            : item.optionLabel
                                            ? `Choice of ${item.options?.join(', ')}`
                                            : 'Add-on flavours available (+₹49)'}
                                        </p>
                                      )}
                                    </div>

                                    <div className="flex flex-col items-end gap-2 shrink-0">
                                      <span className="font-semibold text-sm sm:text-base text-[#5B4327]">
                                        {item.variants
                                          ? `${formatMoney(item.variants[0].price, cafeInfo.currency)}+`
                                          : formatMoney(item.price, cafeInfo.currency)}
                                      </span>

                                      {!item.isAvailable ? (
                                        <span className="text-[10px] font-bold uppercase text-red-700 bg-red-50 px-2.5 py-1 rounded-full border border-red-200">
                                          Sold Out
                                        </span>
                                      ) : !hasCustom && qtyInCart > 0 ? (
                                        <div className="flex items-center gap-1 bg-[#5B4327] text-[#FAF6F0] rounded-full p-0.5 shadow-sm">
                                          <button
                                            onClick={() => {
                                              const entry = cart.find((c) => c.itemId === item.id);
                                              if (entry) updateCartQty(entry.cartKey, -1);
                                            }}
                                            className="w-6 h-6 rounded-full flex items-center justify-center hover:bg-white/15"
                                          >
                                            <Minus className="w-3 h-3" />
                                          </button>
                                          <span className="text-xs font-bold w-4 text-center">
                                            {qtyInCart}
                                          </span>
                                          <button
                                            onClick={() => handleQuickAdd(item)}
                                            className="w-6 h-6 rounded-full flex items-center justify-center hover:bg-white/15"
                                          >
                                            <Plus className="w-3 h-3" />
                                          </button>
                                        </div>
                                      ) : (
                                        <button
                                          onClick={() => handleQuickAdd(item)}
                                          className={`rounded-full px-3.5 py-1.5 text-[11px] font-semibold border transition inline-flex items-center gap-1 ${
                                            qtyInCart > 0
                                              ? 'bg-[#5B4327] text-[#FAF6F0] border-[#5B4327]'
                                              : 'bg-white text-[#5B4327] border-[#C5A26B]/65 hover:bg-[#5B4327] hover:text-[#FAF6F0]'
                                          }`}
                                        >
                                          <Plus className="w-3 h-3" />
                                          {qtyInCart > 0 ? `Add (${qtyInCart})` : 'Add'}
                                        </button>
                                      )}
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </>
        ) : activeView === 'parking' ? (
          <ParkingView
            cafe={cafeInfo}
            records={parkingRecords}
            defaultTableNumber={tableNumber}
            onAddRecord={handleAddParking}
            onUpdateStatus={handleUpdateParkingStatus}
            onDeleteRecord={handleDeleteParking}
          />
        ) : activeView === 'qr' ? (
          <QrHubView
            cafe={cafeInfo}
            onSimulateTableScan={handleSimulateTableScan}
            onOpenParking={() => {
              setActiveView('parking');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        ) : (
          <AdminStudioView
            cafe={cafeInfo}
            menu={menu}
            orders={orders}
            backendMode={backendMode}
            ownerEmail={ownerEmail}
            onSaveCafeInfo={handleSaveCafeInfo}
            onAddMenuItem={handleAddMenuItem}
            onUpdateMenuItem={handleUpdateMenuItem}
            onToggleAvailability={handleToggleAvailability}
            onDeleteMenuItem={handleDeleteMenuItem}
            onUpdateOrderStatus={handleUpdateOrderStatus}
            onSeedToNeon={handleSeedToNeon}
            onResetDefaults={() => {
              setCafeInfo(DEFAULT_CAFE_INFO);
              setMenu(INITIAL_MENU);
              setParkingRecords(INITIAL_PARKING_RECORDS);
              showToast('Reset to default Azzulle menu & settings.');
            }}
            onLogout={handleLogout}
          />
        )}
      </main>

      {/* Bottom Cafe Info Footer */}
      <footer className="bg-[#DFD2BE]/65 border-t border-[#C5A26B]/45 py-14 px-4 sm:px-6 no-print">
        <div className="max-w-5xl mx-auto text-center space-y-6">
          <div className="flex flex-col items-center gap-2">
            <LeafIconSmall className="w-6 h-6 text-[#5B4327]" />
            <h3 className="font-serif text-4xl font-semibold text-[#2A1E12]">Thank You</h3>
            <p className="text-[11px] uppercase tracking-[0.26em] text-[#8C6A3D] font-semibold">
              For Dining With Us
            </p>
          </div>
          <p className="max-w-2xl mx-auto text-sm sm:text-base text-[#5B4327] leading-relaxed">
            {cafeInfo.tagline} Your favourite corner at Azzulle is always waiting.
          </p>
          <p className="font-serif italic text-xl text-[#5B4327]">
            Phir milenge, dubara zaroor aana.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-5 pt-6 border-t border-[#C5A26B]/40 text-xs text-[#5B4327]">
            <div className="space-y-1">
              <p className="uppercase tracking-[0.2em] text-[#8C6A3D] font-semibold text-[10px]">
                Visit Us
              </p>
              <p>{cafeInfo.location}</p>
            </div>
            <div className="space-y-1">
              <p className="uppercase tracking-[0.2em] text-[#8C6A3D] font-semibold text-[10px]">
                Open Daily
              </p>
              <p>{cafeInfo.hours}</p>
            </div>
            <div className="space-y-1">
              <p className="uppercase tracking-[0.2em] text-[#8C6A3D] font-semibold text-[10px]">
                Follow Us
              </p>
              <p className="inline-flex items-center gap-1 justify-center">
                <Instagram className="w-3.5 h-3.5" /> {cafeInfo.instagram}
              </p>
            </div>
            <div className="space-y-1">
              <p className="uppercase tracking-[0.2em] text-[#8C6A3D] font-semibold text-[10px]">
                Call & Order
              </p>
              <p className="font-semibold">{cafeInfo.phone}</p>
              <p className="text-[#167A4B] font-semibold">WhatsApp: +{cafeInfo.whatsappNumber}</p>
            </div>
          </div>

          {/* Discreet Owner Portal Link */}
          <div className="pt-4">
            {isOwner ? (
              <button
                onClick={() => {
                  setActiveView('admin');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="text-[11px] text-[#5B4327] underline hover:text-[#2A1E12] inline-flex items-center gap-1"
              >
                <Settings className="w-3 h-3" /> Open Owner Console
              </button>
            ) : (
              <button
                onClick={() => {
                  setShowOwnerLogin(true);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="text-[10px] text-[#8C6A3D]/60 hover:text-[#5B4327] inline-flex items-center gap-1 transition"
              >
                <Lock className="w-2.5 h-2.5" /> Staff Login
              </button>
            )}
          </div>
        </div>
      </footer>

      {/* Floating Customer Cart Bar */}
      {cartCount > 0 && !isCartOpen && activeView === 'menu' && !isViewingProtected && (
        <div className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-3 right-3 sm:left-1/2 sm:right-auto sm:-translate-x-1/2 sm:min-w-[420px] z-40 no-print">
          <button
            onClick={() => setIsCartOpen(true)}
            className="w-full btn-whatsapp rounded-full px-4 sm:px-5 py-3 sm:py-3.5 flex items-center justify-between gap-3 sm:gap-4 shadow-2xl"
          >
            <div className="flex items-center gap-3 text-left">
              <span className="bg-white/20 px-2.5 py-1 rounded-full text-xs font-bold">
                {cartCount} {cartCount === 1 ? 'item' : 'items'}
              </span>
              <div>
                <p className="text-sm font-bold leading-tight">
                  {formatMoney(cartSubtotal, cafeInfo.currency)} + GST
                </p>
                <p className="text-[10px] text-white/85">Table {tableNumber} · Send to WhatsApp</p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider">
              View Bill <ChevronRight className="w-4 h-4" />
            </span>
          </button>
        </div>
      )}

      {/* Subtle Toast */}
      {toastMsg && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 bg-[#2A1E12] text-[#FAF6F0] px-5 py-2.5 rounded-full text-xs font-semibold shadow-xl border border-[#C5A26B]/50 flex items-center gap-2 no-print">
          <Check className="w-4 h-4 text-[#D7B77F]" />
          {toastMsg}
        </div>
      )}

      {/* Customize Modal */}
      {customizingItem && (
        <MenuItemModal
          item={customizingItem}
          currency={cafeInfo.currency}
          onClose={() => setCustomizingItem(null)}
          onAdd={addConfiguredToCart}
        />
      )}

      {/* Cart & WhatsApp Bill Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cafe={cafeInfo}
        cart={cart}
        tableNumber={tableNumber}
        isTableFromQr={isTableFromQr}
        onChangeTable={(t) => {
          setTableNumber(t);
          setIsTableFromQr(false);
        }}
        onUpdateQty={updateCartQty}
        onRemove={handleRemoveCartItem}
        onClearCart={() => setCart([])}
        onPlaceOrder={handlePlaceOrder}
      />
    </div>
  );
}
