import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { QrCode, Download, Printer, ExternalLink, Copy, Check, Car, Globe } from 'lucide-react';
import { CafeInfo } from '../types';
import { BrandMark } from './BrandMark';

interface QrHubViewProps {
  cafe: CafeInfo;
  onSimulateTableScan: (tableCode: string) => void;
  onOpenParking: () => void;
}

interface QrCardData {
  tableNumber: number;
  tableCode: string;
  url: string;
  dataUrl: string;
}

export const QrHubView: React.FC<QrHubViewProps> = ({
  cafe,
  onSimulateTableScan,
  onOpenParking,
}) => {
  const [baseDomain, setBaseDomain] = useState(
    () => `${window.location.origin}${window.location.pathname}`
  );
  const [cards, setCards] = useState<QrCardData[]>([]);
  const [parkingQr, setParkingQr] = useState<{ url: string; dataUrl: string } | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const cleanBase = baseDomain.trim().replace(/\/+$/, '') || window.location.origin;

    const generateAll = async () => {
      const list: QrCardData[] = [];
      const count = Math.min(Math.max(1, cafe.tableCount), 30);

      for (let i = 1; i <= count; i++) {
        const tableCode = `T${String(i).padStart(2, '0')}`;
        const url = `${cleanBase}/?table=${i}`;
        const dataUrl = await QRCode.toDataURL(url, {
          width: 420,
          margin: 2,
          color: {
            dark: '#2A1E12',
            light: '#FAF6F0',
          },
        });
        list.push({ tableNumber: i, tableCode, url, dataUrl });
      }

      const parkUrl = `${cleanBase}/?parking=1`;
      const parkDataUrl = await QRCode.toDataURL(parkUrl, {
        width: 420,
        margin: 2,
        color: {
          dark: '#2A1E12',
          light: '#FAF6F0',
        },
      });

      if (active) {
        setCards(list);
        setParkingQr({ url: parkUrl, dataUrl: parkDataUrl });
      }
    };

    generateAll();
    return () => {
      active = false;
    };
  }, [cafe.tableCount, baseDomain]);

  const handleCopy = async (key: string, url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // ignore
    }
  };

  const handleDownload = (filename: string, dataUrl: string) => {
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = filename;
    link.click();
  };

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 no-print reveal-up">
        <div className="space-y-2.5 max-w-2xl">
          <span className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-[#8C6A3D] font-semibold bg-[#C5A26B]/15 px-4 py-1.5 rounded-full border border-[#C5A26B]/35">
            <QrCode className="w-3.5 h-3.5" /> Owner-Only QR Generator
          </span>
          <h2 className="font-serif text-4xl sm:text-5xl font-semibold text-[#2A1E12]">
            Table & Parking QR Studio
          </h2>
          <p className="text-sm sm:text-base text-[#6B5439]">
            Har table ke liye clean link generate hota hai (jaise <code>?table=4</code>, <code>?table=5</code>). Guest scan karega to sirf menu, cafe info aur WhatsApp order dikhega!
          </p>
        </div>

        <button
          onClick={() => window.print()}
          className="btn-luxury rounded-full px-6 py-3 text-sm font-semibold inline-flex items-center gap-2 shrink-0 self-start md:self-auto"
        >
          <Printer className="w-4 h-4" /> Print All QR Cards
        </button>
      </div>

      {/* Live Domain Input */}
      <div className="paper-surface rounded-2xl p-4 sm:p-5 border border-[#C5A26B]/45 flex flex-col sm:flex-row sm:items-center gap-3 no-print">
        <div className="flex items-center gap-2 text-[#5B4327] shrink-0">
          <Globe className="w-4 h-4 text-[#8C6A3D]" />
          <span className="text-xs font-bold uppercase tracking-wider">Live Vercel Domain:</span>
        </div>
        <input
          type="url"
          value={baseDomain}
          onChange={(e) => setBaseDomain(e.target.value)}
          placeholder="https://azzulle-cafe.vercel.app"
          className="flex-1 rounded-xl bg-white border border-[#C5A26B]/50 px-3.5 py-2 text-sm font-mono focus:outline-none focus:border-[#5B4327]"
        />
        <span className="text-[11px] text-[#7A6144]">QR auto-updates instantly</span>
      </div>

      {/* Parking Gate QR Banner */}
      {parkingQr && (
        <div className="paper-surface gold-frame rounded-3xl p-6 flex flex-col sm:flex-row items-center gap-6 justify-between reveal-up">
          <div className="flex flex-col sm:flex-row items-center gap-5 text-center sm:text-left">
            <img
              src={parkingQr.dataUrl}
              alt="Parking Gate QR Code"
              className="w-28 h-28 rounded-2xl border border-[#C5A26B]/45 bg-[#FAF6F0] p-1"
            />
            <div className="space-y-1.5">
              <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.18em] text-[#8C6A3D] font-semibold">
                <Car className="w-3.5 h-3.5" /> Valet & Parking QR
              </span>
              <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-[#2A1E12]">
                Scan for Car Number & Mobile Log
              </h3>
              <p className="text-[11px] font-mono text-[#7A6144] break-all">{parkingQr.url}</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 justify-center no-print">
            <button
              onClick={onOpenParking}
              className="btn-luxury rounded-full px-4 py-2.5 text-xs font-semibold inline-flex items-center gap-1.5"
            >
              Open Valet Desk <ExternalLink className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => handleDownload('azzulle-parking-qr.png', parkingQr.dataUrl)}
              className="rounded-full border border-[#C5A26B]/60 bg-white px-4 py-2.5 text-xs font-semibold text-[#5B4327] hover:bg-[#EAE0D0] inline-flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" /> Download PNG
            </button>
          </div>
        </div>
      )}

      {/* Table QR Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {cards.map((card) => (
          <div
            key={card.tableCode}
            className="paper-surface gold-frame rounded-3xl p-5 flex flex-col items-center text-center break-inside-avoid transition hover:-translate-y-1 hover:shadow-xl"
          >
            <div className="flex items-center gap-2 mb-2">
              <BrandMark className="w-6 h-6" />
              <span className="font-serif text-base font-semibold tracking-wider text-[#5B4327] uppercase">
                {cafe.name.split('&')[0].trim()}
              </span>
            </div>
            <div className="px-4 py-1 rounded-full bg-[#2A1E12] text-[#F0D7A6] text-xs font-bold tracking-[0.2em] uppercase mb-3">
              Table {card.tableNumber}
            </div>

            <div className="bg-[#FAF6F0] p-2.5 rounded-2xl border border-[#C5A26B]/40 shadow-inner mb-3">
              <img
                src={card.dataUrl}
                alt={`QR Code for Table ${card.tableNumber}`}
                className="w-40 h-40 object-contain"
              />
            </div>

            <p className="text-[11px] uppercase tracking-[0.16em] text-[#8C6A3D] font-semibold">
              Scan to Order Menu
            </p>
            <p className="text-[10px] font-mono text-[#7A6144] mt-0.5 break-all px-1">
              ?table={card.tableNumber}
            </p>

            <div className="w-full grid grid-cols-3 gap-1.5 mt-4 no-print">
              <button
                onClick={() => onSimulateTableScan(card.tableCode)}
                className="col-span-3 btn-luxury rounded-full py-2 text-xs font-semibold flex items-center justify-center gap-1.5"
              >
                <ExternalLink className="w-3.5 h-3.5" /> Test Scan (Table {card.tableNumber})
              </button>
              <button
                onClick={() => handleDownload(`azzulle-table-${card.tableNumber}.png`, card.dataUrl)}
                className="col-span-2 rounded-full border border-[#C5A26B]/50 bg-white/80 hover:bg-[#EAE0D0] py-1.5 text-[11px] font-semibold text-[#5B4327] inline-flex items-center justify-center gap-1"
              >
                <Download className="w-3 h-3" /> PNG
              </button>
              <button
                onClick={() => handleCopy(card.tableCode, card.url)}
                className="rounded-full border border-[#C5A26B]/50 bg-white/80 hover:bg-[#EAE0D0] py-1.5 text-[11px] font-semibold text-[#5B4327] inline-flex items-center justify-center"
                title="Copy table URL"
              >
                {copiedKey === card.tableCode ? (
                  <Check className="w-3.5 h-3.5 text-[#167A4B]" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
