import React, { useMemo, useState } from 'react';
import {
  Car,
  Phone,
  Upload,
  Search,
  CheckCircle2,
  Clock,
  MessageCircle,
  Trash2,
  ShieldCheck,
  Sparkles,
  Plus,
} from 'lucide-react';
import { CafeInfo, ParkingRecord } from '../types';
import { buildParkingAlertWhatsAppUrl } from '../utils/whatsapp';

interface ParkingViewProps {
  cafe: CafeInfo;
  records: ParkingRecord[];
  defaultTableNumber: string;
  onAddRecord: (record: ParkingRecord) => void;
  onUpdateStatus: (id: string, status: ParkingRecord['status']) => void;
  onDeleteRecord: (id: string) => void;
}

export const ParkingView: React.FC<ParkingViewProps> = ({
  cafe,
  records,
  defaultTableNumber,
  onAddRecord,
  onUpdateStatus,
  onDeleteRecord,
}) => {
  const [vehicleNumber, setVehicleNumber] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [vehicleType, setVehicleType] = useState<ParkingRecord['vehicleType']>('Car');
  const [slotNumber, setSlotNumber] = useState('');
  const [tableNumber, setTableNumber] = useState(defaultTableNumber);
  const [notes, setNotes] = useState('');
  const [photoDataUrl, setPhotoDataUrl] = useState<string | undefined>();
  const [search, setSearch] = useState('');
  const [submittedTicket, setSubmittedTicket] = useState<ParkingRecord | null>(null);
  const [error, setError] = useState('');

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2.5 * 1024 * 1024) {
      setError('Please upload an image under 2.5 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setPhotoDataUrl(String(reader.result));
      setError('');
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedCar = vehicleNumber.trim().toUpperCase();
    const cleanedMobile = mobileNumber.trim();

    if (!cleanedCar || cleanedCar.length < 4) {
      setError('Please enter a valid vehicle number (e.g. PB 08 AB 1234).');
      return;
    }
    if (cleanedMobile.replace(/\D/g, '').length < 10) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }

    const newRecord: ParkingRecord = {
      id: `PRK-${Math.floor(100 + Math.random() * 899)}`,
      vehicleNumber: cleanedCar,
      mobileNumber: cleanedMobile,
      ownerName: ownerName.trim() || 'Valued Guest',
      vehicleType,
      slotNumber: slotNumber.trim().toUpperCase() || `P-${String(records.length + 1).padStart(2, '0')}`,
      tableNumber: tableNumber.trim(),
      notes: notes.trim(),
      photoDataUrl,
      createdAt: new Date().toISOString(),
      status: 'Parked',
    };

    onAddRecord(newRecord);
    setSubmittedTicket(newRecord);
    setVehicleNumber('');
    setMobileNumber('');
    setOwnerName('');
    setSlotNumber('');
    setNotes('');
    setPhotoDataUrl(undefined);
    setError('');
  };

  const filteredRecords = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return records;
    return records.filter(
      (r) =>
        r.vehicleNumber.toLowerCase().includes(q) ||
        r.mobileNumber.toLowerCase().includes(q) ||
        r.ownerName.toLowerCase().includes(q) ||
        r.slotNumber.toLowerCase().includes(q) ||
        r.id.toLowerCase().includes(q)
    );
  }, [records, search]);

  const activeCount = records.filter((r) => r.status === 'Parked').length;
  const requestedCount = records.filter((r) => r.status === 'Requested').length;

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-10">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto space-y-3 reveal-up">
        <span className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-[#8C6A3D] font-semibold bg-[#C5A26B]/15 px-4 py-1.5 rounded-full border border-[#C5A26B]/35">
          <Car className="w-3.5 h-3.5" /> Smart Valet & Parking Automation
        </span>
        <h2 className="font-serif text-4xl sm:text-5xl font-semibold text-[#2A1E12]">
          Vehicle & Valet Desk
        </h2>
        <p className="text-sm sm:text-base text-[#6B5439]">
          Parking staff or guests can instantly upload a car number, mobile number & optional vehicle photo — send a WhatsApp parking ticket or car-ready alert in one tap.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-2 sm:gap-5 max-w-2xl mx-auto reveal-up">
        <div className="paper-surface rounded-2xl p-3 sm:p-4 text-center border border-[#C5A26B]/35">
          <p className="font-serif text-2xl sm:text-3xl font-bold text-[#5B4327]">{activeCount}</p>
          <p className="text-[10px] sm:text-[11px] uppercase tracking-[0.1em] sm:tracking-[0.14em] text-[#8C6A3D] mt-0.5">Parked</p>
        </div>
        <div className="paper-surface rounded-2xl p-3 sm:p-4 text-center border border-[#C5A26B]/35">
          <p className="font-serif text-2xl sm:text-3xl font-bold text-amber-700">{requestedCount}</p>
          <p className="text-[10px] sm:text-[11px] uppercase tracking-[0.1em] sm:tracking-[0.14em] text-[#8C6A3D] mt-0.5">Requested</p>
        </div>
        <div className="paper-surface rounded-2xl p-3 sm:p-4 text-center border border-[#C5A26B]/35">
          <p className="font-serif text-2xl sm:text-3xl font-bold text-[#167A4B]">{records.length}</p>
          <p className="text-[10px] sm:text-[11px] uppercase tracking-[0.1em] sm:tracking-[0.14em] text-[#8C6A3D] mt-0.5">Total Logs</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Upload Form */}
        <div className="lg:col-span-5 paper-surface gold-frame rounded-3xl p-6 sm:p-7 reveal-up">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-10 rounded-xl bg-[#5B4327] text-[#FAF6F0] flex items-center justify-center">
              <Plus className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-serif text-2xl font-semibold text-[#2A1E12]">Register Vehicle</h3>
              <p className="text-xs text-[#8C6A3D]">Upload car number & mobile number</p>
            </div>
          </div>

          {submittedTicket && (
            <div className="mb-5 rounded-2xl bg-[#167A4B]/10 border border-[#167A4B]/35 p-4 space-y-2.5">
              <div className="flex items-center gap-2 text-[#167A4B] text-xs font-bold uppercase tracking-wider">
                <CheckCircle2 className="w-4 h-4" /> Parking Ticket Saved · {submittedTicket.id}
              </div>
              <p className="text-xs text-[#2A1E12]">
                <strong>{submittedTicket.vehicleNumber}</strong> logged in slot <strong>{submittedTicket.slotNumber}</strong>.
              </p>
              <a
                href={buildParkingAlertWhatsAppUrl(cafe, submittedTicket, 'parked')}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 btn-whatsapp text-xs font-semibold px-3.5 py-2 rounded-full"
              >
                <MessageCircle className="w-3.5 h-3.5" /> Send Ticket on WhatsApp
              </a>
            </div>
          )}

          {error && (
            <div className="mb-4 rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs text-red-700 font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-[11px] uppercase tracking-[0.15em] text-[#8C6A3D] font-semibold mb-1.5">
                Car / Vehicle Number *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. PB 08 AB 1234"
                value={vehicleNumber}
                onChange={(e) => setVehicleNumber(e.target.value.toUpperCase())}
                className="w-full rounded-xl bg-white border border-[#C5A26B]/45 px-4 py-3 text-sm font-semibold tracking-wider uppercase focus:outline-none focus:border-[#5B4327]"
              />
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-[0.15em] text-[#8C6A3D] font-semibold mb-1.5">
                Guest Mobile Number *
              </label>
              <input
                type="tel"
                required
                placeholder="e.g. +91 98765 43210"
                value={mobileNumber}
                onChange={(e) => setMobileNumber(e.target.value)}
                className="w-full rounded-xl bg-white border border-[#C5A26B]/45 px-4 py-3 text-sm focus:outline-none focus:border-[#5B4327]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] uppercase tracking-[0.15em] text-[#8C6A3D] font-semibold mb-1.5">
                  Vehicle Type
                </label>
                <select
                  value={vehicleType}
                  onChange={(e) => setVehicleType(e.target.value as ParkingRecord['vehicleType'])}
                  className="w-full rounded-xl bg-white border border-[#C5A26B]/45 px-3 py-2.5 text-sm focus:outline-none focus:border-[#5B4327]"
                >
                  <option value="Car">Car</option>
                  <option value="SUV">SUV</option>
                  <option value="Bike / EV">Bike / EV</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-[0.15em] text-[#8C6A3D] font-semibold mb-1.5">
                  Slot / Table
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  <input
                    type="text"
                    placeholder="P-04"
                    value={slotNumber}
                    onChange={(e) => setSlotNumber(e.target.value)}
                    className="w-full rounded-xl bg-white border border-[#C5A26B]/45 px-2.5 py-2.5 text-xs uppercase focus:outline-none focus:border-[#5B4327]"
                  />
                  <input
                    type="text"
                    placeholder="T01"
                    value={tableNumber}
                    onChange={(e) => setTableNumber(e.target.value)}
                    className="w-full rounded-xl bg-white border border-[#C5A26B]/45 px-2.5 py-2.5 text-xs uppercase focus:outline-none focus:border-[#5B4327]"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                placeholder="Guest Name (optional)"
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                className="w-full rounded-xl bg-white border border-[#C5A26B]/45 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#5B4327]"
              />
              <input
                type="text"
                placeholder="Color / note (e.g. White Swift)"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full rounded-xl bg-white border border-[#C5A26B]/45 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#5B4327]"
              />
            </div>

            {/* Optional Vehicle Photo Upload */}
            <label className="block cursor-pointer rounded-2xl border-2 border-dashed border-[#C5A26B]/55 bg-[#F4EDE1]/65 hover:bg-[#EAE0D0]/70 transition p-4 text-center">
              <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
              {photoDataUrl ? (
                <div className="flex items-center gap-3 text-left">
                  <img
                    src={photoDataUrl}
                    alt="Uploaded vehicle"
                    className="w-16 h-12 rounded-lg object-cover border border-[#C5A26B]/50"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-[#167A4B]">Vehicle photo attached</p>
                    <p className="text-[11px] text-[#7A6144]">Tap to replace photo</p>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-1.5 text-[#6B5439]">
                  <Upload className="w-5 h-5 text-[#8C6A3D]" />
                  <span className="text-xs font-medium">Upload Vehicle / Number Plate Photo (Optional)</span>
                  <span className="text-[10px] text-[#8C6A3D]">JPG, PNG up to 2.5 MB</span>
                </div>
              )}
            </label>

            <button
              type="submit"
              className="w-full btn-luxury rounded-full py-3.5 text-sm font-semibold flex items-center justify-center gap-2"
            >
              <ShieldCheck className="w-4 h-4" /> Save Parking Entry
            </button>
          </form>
        </div>

        {/* Live Parking Registry */}
        <div className="lg:col-span-7 space-y-4 reveal-up">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-serif text-2xl font-semibold text-[#2A1E12]">Live Valet Registry</h3>
              <p className="text-xs text-[#8C6A3D]">Search by car number, mobile number, or slot</p>
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-[#8C6A3D] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search PB 08..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-full bg-white/85 border border-[#C5A26B]/45 pl-10 pr-4 py-2 text-sm focus:outline-none focus:border-[#5B4327]"
              />
            </div>
          </div>

          <div className="space-y-3">
            {filteredRecords.length === 0 ? (
              <div className="paper-surface rounded-2xl p-10 text-center border border-[#C5A26B]/30">
                <p className="font-serif text-xl text-[#5B4327]">No matching vehicles found</p>
              </div>
            ) : (
              filteredRecords.map((rec) => (
                <div
                  key={rec.id}
                  className="paper-surface rounded-2xl p-4 sm:p-5 border border-[#C5A26B]/35 flex flex-col sm:flex-row gap-4 justify-between transition hover:border-[#8C6A3D]/60"
                >
                  <div className="flex gap-3.5 min-w-0">
                    {rec.photoDataUrl ? (
                      <img
                        src={rec.photoDataUrl}
                        alt={rec.vehicleNumber}
                        className="w-20 h-16 rounded-xl object-cover border border-[#C5A26B]/40 shrink-0"
                      />
                    ) : (
                      <div className="w-14 h-14 rounded-xl bg-[#EAE0D0] flex flex-col items-center justify-center text-[#5B4327] shrink-0">
                        <Car className="w-5 h-5" />
                        <span className="text-[9px] font-bold mt-0.5">{rec.slotNumber || 'BAY'}</span>
                      </div>
                    )}
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-sm sm:text-base font-bold tracking-wider bg-[#2A1E12] text-[#FAF6F0] px-2.5 py-0.5 rounded-md">
                          {rec.vehicleNumber}
                        </span>
                        <span
                          className={`text-[10px] uppercase tracking-wider font-bold px-2.5 py-0.5 rounded-full ${
                            rec.status === 'Parked'
                              ? 'bg-[#C5A26B]/25 text-[#5B4327]'
                              : rec.status === 'Requested'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-[#167A4B]/15 text-[#167A4B]'
                          }`}
                        >
                          {rec.status}
                        </span>
                      </div>
                      <p className="text-xs text-[#5B4327] flex flex-wrap items-center gap-x-3 gap-y-1">
                        <span className="inline-flex items-center gap-1 font-medium">
                          <Phone className="w-3 h-3 text-[#8C6A3D]" /> {rec.mobileNumber}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Sparkles className="w-3 h-3 text-[#8C6A3D]" /> {rec.ownerName}
                        </span>
                        {rec.tableNumber && (
                          <span className="px-2 py-0.5 rounded-full bg-[#F4EDE1] text-[10px] font-semibold">
                            Table {rec.tableNumber}
                          </span>
                        )}
                      </p>
                      <p className="text-[11px] text-[#7A6144] flex items-center gap-2">
                        <Clock className="w-3 h-3" />
                        {new Date(rec.createdAt).toLocaleTimeString('en-IN', {
                          hour: '2-digit',
                          minute: '2-digit',
                          hour12: true,
                        })}
                        {rec.notes && <span>· {rec.notes}</span>}
                      </p>
                    </div>
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
                    <div className="flex items-center gap-1.5">
                      <select
                        value={rec.status}
                        onChange={(e) => onUpdateStatus(rec.id, e.target.value as ParkingRecord['status'])}
                        className="text-xs font-semibold rounded-lg border border-[#C5A26B]/45 bg-white px-2.5 py-1.5 text-[#2A1E12]"
                      >
                        <option value="Parked">Parked</option>
                        <option value="Requested">Requested</option>
                        <option value="Released">Released</option>
                      </select>
                      <button
                        onClick={() => onDeleteRecord(rec.id)}
                        className="p-1.5 rounded-lg text-[#9C7E59] hover:text-red-700 hover:bg-red-50 transition"
                        title="Remove entry"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <a
                      href={buildParkingAlertWhatsAppUrl(cafe, rec, rec.status === 'Parked' ? 'parked' : 'ready')}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-[11px] font-semibold px-3 py-1.5 rounded-full bg-[#167A4B]/12 text-[#167A4B] hover:bg-[#167A4B] hover:text-white transition"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      {rec.status === 'Parked' ? 'Send Ticket' : 'Car Ready Alert'}
                    </a>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
