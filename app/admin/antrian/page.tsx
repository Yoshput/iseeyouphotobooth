"use client";

import { useEffect, useState, useCallback } from "react";
import {
  CalendarCheck,
  Search,
  MapPin,
  Download,
  RefreshCw,
  Plus,
  MessageCircle,
  CheckCircle2,
  Clock,
  X,
} from "lucide-react";
import {
  AntrianBooking,
  AntrianSource,
  AntrianStatus,
} from "@/lib/db/antrianRepository";

type PeriodFilter = "1d" | "7d" | "30d" | "all";

const PERIOD_OPTIONS: { value: PeriodFilter; label: string }[] = [
  { value: "1d", label: "Hari Ini" },
  { value: "7d", label: "7 Hari" },
  { value: "30d", label: "30 Hari" },
  { value: "all", label: "Semua" },
];

const STATUS_BADGE: Record<AntrianStatus, string> = {
  Menunggu: "bg-amber-50 text-amber-800 border-amber-200",
  Dikonfirmasi: "bg-sky-50 text-sky-800 border-sky-200",
  Selesai: "bg-emerald-50 text-emerald-800 border-emerald-200",
  Batal: "bg-rose-50 text-rose-800 border-rose-200",
};

const SOURCE_LABEL: Record<AntrianSource, string> = {
  website: "Website",
  marketplace: "Marketplace",
  shopee: "Shopee",
  promo: "Promo",
  whatsapp: "WhatsApp",
  direct: "Langsung",
};

export default function AdminAntrianPage() {
  const [filter, setFilter] = useState<PeriodFilter>("7d");
  const [selectedCity, setSelectedCity] = useState<string>("all");
  const [selectedStatus, setSelectedStatus] = useState<string>("all");
  const [selectedSource, setSelectedSource] = useState<string>("all");
  const [search, setSearch] = useState<string>("");

  const [bookings, setBookings] = useState<AntrianBooking[]>([]);
  const [totalInRange, setTotalInRange] = useState<number>(0);
  const [cityCounts, setCityCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState<boolean>(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  // Manual / Shopee entry modal
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newCity, setNewCity] = useState("Purwokerto");
  const [newCustomCity, setNewCustomCity] = useState("");
  const [newDate, setNewDate] = useState(new Date().toISOString().split("T")[0]);
  const [newTime, setNewTime] = useState("Siang (12.00 - 15.00 WIB)");
  const [newSource, setNewSource] = useState<AntrianSource>("shopee");
  const [newNotes, setNewNotes] = useState("");
  const [addError, setAddError] = useState<string | null>(null);
  const [savingNew, setSavingNew] = useState(false);

  const fetchBookings = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({
        filter,
        city: selectedCity,
        status: selectedStatus,
        source: selectedSource,
        search,
      });
      const res = await fetch(`/api/admin/antrian?${qs.toString()}`);
      if (res.ok) {
        const json = await res.json();
        if (json.ok) {
          setBookings(json.bookings || []);
          setTotalInRange(json.totalInRange || 0);
          setCityCounts(json.cityCounts || {});
        }
      }
    } catch (err) {
      console.error("Error loading antrian:", err);
    } finally {
      setLoading(false);
    }
  }, [filter, selectedCity, selectedStatus, selectedSource, search]);

  useEffect(() => {
    const t = setTimeout(() => {
      fetchBookings();
    }, 180);
    return () => clearTimeout(t);
  }, [fetchBookings]);

  const handleStatusChange = async (id: string, status: AntrianStatus) => {
    setUpdatingId(id);
    try {
      const res = await fetch("/api/admin/antrian", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      if (res.ok) {
        setBookings((prev) =>
          prev.map((b) => (b.id === id ? { ...b, status } : b))
        );
      }
    } finally {
      setUpdatingId(null);
    }
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddError(null);
    const finalCity = newCity === "Lainnya" ? newCustomCity.trim() : newCity;
    if (!finalCity) {
      setAddError("Masukkan nama kota terlebih dahulu.");
      return;
    }

    setSavingNew(true);
    try {
      const res = await fetch("/api/admin/antrian", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: newName,
          customerPhone: newPhone,
          city: finalCity,
          branch: finalCity,
          bookingDate: newDate,
          bookingTime: newTime,
          source: newSource,
          notes: newNotes,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setAddError(json.error || "Gagal menyimpan data antrian.");
        return;
      }

      setIsAddOpen(false);
      setNewName("");
      setNewPhone("");
      setNewNotes("");
      setNewCustomCity("");
      fetchBookings();
    } catch {
      setAddError("Terjadi kesalahan jaringan.");
    } finally {
      setSavingNew(false);
    }
  };

  const handleExportCsv = () => {
    const qs = new URLSearchParams({
      filter,
      city: selectedCity,
      status: selectedStatus,
      source: selectedSource,
      search,
      export: "csv",
    });
    window.open(`/api/admin/antrian?${qs.toString()}`, "_blank");
  };

  const cityEntries = Object.entries(cityCounts).sort((a, b) => b[1] - a[1]);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-isy-ink flex items-center gap-2.5">
            <CalendarCheck className="h-6 w-6 text-isy-emerald" />
            <span>Antrian Cek Mata &amp; Data Per Kota</span>
          </h1>
          <p className="text-xs sm:text-sm text-isy-text-secondary mt-1">
            Data validasi antrian cek mata riil dari Website, Shopee, Marketplace &amp; Promo (tersinkron dengan Cloudflare R2 &amp; IMI).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setIsAddOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-isy-emerald px-3.5 py-2 text-xs font-bold text-white hover:bg-isy-emerald/90 transition-colors cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>Catat Antrian</span>
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 rounded-xl border border-isy-line bg-white px-3.5 py-2 text-xs font-bold text-isy-ink hover:bg-isy-mist/40 transition-colors cursor-pointer"
          >
            <Download className="h-4 w-4" />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            onClick={fetchBookings}
            className="inline-flex items-center gap-1.5 rounded-xl border border-isy-line bg-white px-3 py-2 text-xs font-bold text-isy-ink hover:bg-isy-mist/40 transition-colors cursor-pointer"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      {/* Period Filter + City Breakdown Cards */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center rounded-xl border border-isy-line bg-white p-1 gap-1">
            {PERIOD_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setFilter(opt.value)}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                  filter === opt.value
                    ? "bg-isy-emerald text-white"
                    : "text-isy-text-secondary hover:text-isy-ink"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <span className="text-xs font-semibold text-isy-text-secondary">
            Total antrian periode ini:{" "}
            <strong className="text-isy-ink">{totalInRange}</strong>
          </span>
        </div>

        {/* Antrian Per Kota Category Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          <button
            type="button"
            onClick={() => setSelectedCity("all")}
            className={`rounded-2xl border p-4 text-left transition-all cursor-pointer ${
              selectedCity === "all"
                ? "border-isy-emerald bg-isy-emerald/5 ring-1 ring-isy-emerald"
                : "border-isy-line bg-white hover:border-isy-emerald/40"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-isy-text-secondary">
                Semua Kota
              </span>
              <MapPin className="h-4 w-4 text-isy-emerald" />
            </div>
            <p className="mt-2 text-2xl font-black text-isy-ink tabular-nums">
              {totalInRange}
            </p>
          </button>

          {cityEntries.map(([cityName, count]) => {
            const isSelected = selectedCity.toLowerCase() === cityName.toLowerCase();
            return (
              <button
                key={cityName}
                type="button"
                onClick={() => setSelectedCity(isSelected ? "all" : cityName)}
                className={`rounded-2xl border p-4 text-left transition-all cursor-pointer ${
                  isSelected
                    ? "border-isy-emerald bg-isy-emerald/5 ring-1 ring-isy-emerald"
                    : "border-isy-line bg-white hover:border-isy-emerald/40"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-isy-text-secondary truncate">
                    {cityName}
                  </span>
                  <MapPin className="h-4 w-4 text-isy-emerald/70 shrink-0" />
                </div>
                <p className="mt-2 text-2xl font-black text-isy-ink tabular-nums">
                  {count}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="rounded-2xl border border-isy-line bg-white p-4 flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-isy-text-secondary" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama pelanggan, no WA, kode antrian, atau kota..."
            className="w-full rounded-xl border border-isy-line bg-isy-mist/20 pl-9 pr-3 py-2 text-xs text-isy-ink focus:border-isy-emerald focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            aria-label="Filter Status"
            className="rounded-xl border border-isy-line bg-white px-3 py-2 text-xs font-semibold text-isy-ink focus:border-isy-emerald focus:outline-none"
          >
            <option value="all">Semua Status</option>
            <option value="Menunggu">Menunggu</option>
            <option value="Dikonfirmasi">Dikonfirmasi</option>
            <option value="Selesai">Selesai</option>
            <option value="Batal">Batal</option>
          </select>

          <select
            value={selectedSource}
            onChange={(e) => setSelectedSource(e.target.value)}
            aria-label="Filter Sumber"
            className="rounded-xl border border-isy-line bg-white px-3 py-2 text-xs font-semibold text-isy-ink focus:border-isy-emerald focus:outline-none"
          >
            <option value="all">Semua Sumber</option>
            <option value="website">Website</option>
            <option value="shopee">Shopee</option>
            <option value="marketplace">Marketplace</option>
            <option value="promo">Promo</option>
            <option value="whatsapp">WhatsApp</option>
          </select>
        </div>
      </div>

      {/* Mobile Card List (iOS / Android friendly) */}
      <div className="space-y-3 md:hidden">
        {loading ? (
          <div className="rounded-2xl border border-isy-line bg-white p-8 text-center text-xs text-isy-text-secondary">
            Memuat data antrian cek mata...
          </div>
        ) : bookings.length === 0 ? (
          <div className="rounded-2xl border border-isy-line bg-white p-8 text-center text-xs text-isy-text-secondary">
            Belum ada data antrian cek mata pada filter ini.
          </div>
        ) : (
          bookings.map((b) => {
            const waDigits = b.customerPhone.replace(/\D/g, "");
            const waHref = waDigits
              ? `https://wa.me/${waDigits.startsWith("0") ? "62" + waDigits.slice(1) : waDigits}`
              : null;
            return (
              <div
                key={b.id}
                className="rounded-2xl border border-isy-line bg-white p-4 space-y-2.5 shadow-2xs text-xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-bold text-sm text-isy-ink">{b.customerName}</p>
                    <p className="text-[11px] text-isy-text-secondary tabular-nums">
                      {b.customerPhone} • <span className="font-mono">{b.queueCode}</span>
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-isy-emerald/10 px-2.5 py-0.5 text-[11px] font-bold text-isy-emerald shrink-0">
                    <MapPin className="h-3 w-3" />
                    {b.city}
                  </span>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-isy-text-secondary bg-isy-mist/25 rounded-xl px-3 py-2">
                  <span>
                    Jadwal: <strong className="text-isy-ink">{b.bookingDate}</strong> ({b.bookingTime})
                  </span>
                  <span className="rounded border border-isy-line bg-white px-2 py-0.5 font-semibold text-isy-ink">
                    {SOURCE_LABEL[b.source] || b.source}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2 pt-1">
                  <select
                    value={b.status}
                    disabled={updatingId === b.id}
                    onChange={(e) =>
                      handleStatusChange(b.id, e.target.value as AntrianStatus)
                    }
                    aria-label={`Status ${b.customerName}`}
                    className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-bold cursor-pointer focus:outline-none ${
                      STATUS_BADGE[b.status]
                    }`}
                  >
                    <option value="Menunggu">Menunggu</option>
                    <option value="Dikonfirmasi">Dikonfirmasi</option>
                    <option value="Selesai">Selesai</option>
                    <option value="Batal">Batal</option>
                  </select>

                  {waHref && (
                    <a
                      href={waHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-[11px] font-bold text-emerald-700"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      <span>Chat WA</span>
                    </a>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Desktop Structured Template Table */}
      <div className="hidden md:block rounded-2xl border border-isy-line bg-white overflow-hidden shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-isy-line bg-isy-mist/30 text-[11px] font-extrabold uppercase tracking-wider text-isy-text-secondary">
                <th className="px-4 py-3">Kode Antrian</th>
                <th className="px-4 py-3">Pelanggan</th>
                <th className="px-4 py-3">Kota / Cabang</th>
                <th className="px-4 py-3">Jadwal Kunjungan</th>
                <th className="px-4 py-3">Sumber</th>
                <th className="px-4 py-3">Validasi Sync</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-isy-line text-xs">
              {loading ? (
                <tr>
                  <td colSpan={8} className="px-4 py-12 text-center text-isy-text-secondary">
                    Memuat data antrian cek mata...
                  </td>
                </tr>
              ) : bookings.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-12 text-center text-isy-text-secondary">
                    Belum ada data antrian cek mata pada filter ini.
                  </td>
                </tr>
              ) : (
                bookings.map((b) => {
                  const waDigits = b.customerPhone.replace(/\D/g, "");
                  const waHref = waDigits
                    ? `https://wa.me/${waDigits.startsWith("0") ? "62" + waDigits.slice(1) : waDigits}`
                    : null;

                  return (
                    <tr key={b.id} className="hover:bg-isy-mist/20 transition-colors">
                      <td className="px-4 py-3.5 font-mono font-bold text-isy-ink whitespace-nowrap">
                        {b.queueCode}
                        <span className="block text-[10px] font-sans font-normal text-isy-text-secondary">
                          {new Date(b.createdAt).toLocaleString("id-ID", {
                            day: "2-digit",
                            month: "short",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-bold text-isy-ink">{b.customerName}</p>
                        <p className="text-[11px] text-isy-text-secondary tabular-nums">
                          {b.customerPhone}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1 rounded-full bg-isy-emerald/10 px-2.5 py-0.5 text-[11px] font-bold text-isy-emerald">
                          <MapPin className="h-3 w-3" />
                          {b.city}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <p className="font-semibold text-isy-ink">{b.bookingDate}</p>
                        <p className="text-[11px] text-isy-text-secondary">{b.bookingTime}</p>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <span className="inline-flex items-center rounded-md border border-isy-line bg-slate-50 px-2 py-0.5 text-[11px] font-semibold text-isy-ink">
                          {SOURCE_LABEL[b.source] || b.source}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <div className="flex items-center gap-1 text-[10px] font-bold">
                          <span className="inline-flex items-center gap-0.5 rounded bg-emerald-50 px-1.5 py-0.5 text-emerald-700 border border-emerald-200">
                            <CheckCircle2 className="h-2.5 w-2.5" /> CMS
                          </span>
                          <span
                            className={`inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 border ${
                              b.syncedToR2
                                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                : "bg-slate-50 text-slate-500 border-slate-200"
                            }`}
                          >
                            {b.syncedToR2 ? <CheckCircle2 className="h-2.5 w-2.5" /> : <Clock className="h-2.5 w-2.5" />} R2
                          </span>
                          <span
                            className={`inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 border ${
                              b.syncedToImi
                                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                : "bg-slate-50 text-slate-500 border-slate-200"
                            }`}
                          >
                            {b.syncedToImi ? <CheckCircle2 className="h-2.5 w-2.5" /> : <Clock className="h-2.5 w-2.5" />} IMI
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <select
                          value={b.status}
                          disabled={updatingId === b.id}
                          onChange={(e) =>
                            handleStatusChange(b.id, e.target.value as AntrianStatus)
                          }
                          aria-label={`Status ${b.customerName}`}
                          className={`rounded-lg border px-2 py-1 text-[11px] font-bold cursor-pointer focus:outline-none ${
                            STATUS_BADGE[b.status]
                          }`}
                        >
                          <option value="Menunggu">Menunggu</option>
                          <option value="Dikonfirmasi">Dikonfirmasi</option>
                          <option value="Selesai">Selesai</option>
                          <option value="Batal">Batal</option>
                        </select>
                      </td>
                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        {waHref ? (
                          <a
                            href={waHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700 hover:bg-emerald-100 transition-colors"
                          >
                            <MessageCircle className="h-3 w-3" />
                            <span>Chat WA</span>
                          </a>
                        ) : (
                          <span className="text-[11px] text-isy-text-secondary">-</span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Manual / Shopee Queue Modal */}
      {isAddOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setIsAddOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-isy-line pb-3">
              <h2 className="text-base font-black text-isy-ink">
                Catat Antrian Cek Mata Baru
              </h2>
              <button
                type="button"
                onClick={() => setIsAddOpen(false)}
                className="rounded-lg p-1 text-isy-text-secondary hover:bg-isy-mist/40 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="space-y-3 text-xs">
              {addError && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 font-semibold text-rose-700">
                  {addError}
                </div>
              )}

              <div>
                <label className="block font-bold text-isy-ink mb-1">Nama Pelanggan</label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Nama lengkap"
                  className="w-full rounded-xl border border-isy-line bg-white px-3 py-2 text-isy-ink placeholder:text-slate-400 focus:border-isy-emerald focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-isy-ink mb-1">No. WhatsApp</label>
                <input
                  type="tel"
                  value={newPhone}
                  onChange={(e) => setNewPhone(e.target.value)}
                  placeholder="08xxxxxxxxxx"
                  className="w-full rounded-xl border border-isy-line bg-white px-3 py-2 text-isy-ink placeholder:text-slate-400 focus:border-isy-emerald focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-isy-ink mb-1">Kota / Cabang</label>
                  <select
                    value={newCity}
                    onChange={(e) => setNewCity(e.target.value)}
                    className="w-full rounded-xl border border-isy-line bg-white px-3 py-2 text-isy-ink placeholder:text-slate-400 focus:border-isy-emerald focus:outline-none"
                  >
                    <option value="Purwokerto">Purwokerto</option>
                    <option value="Cilacap">Cilacap</option>
                    <option value="Purbalingga">Purbalingga</option>
                    <option value="Wonosobo">Wonosobo</option>
                    <option value="Lainnya">Kota Lainnya...</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-isy-ink mb-1">Sumber</label>
                  <select
                    value={newSource}
                    onChange={(e) => setNewSource(e.target.value as AntrianSource)}
                    className="w-full rounded-xl border border-isy-line bg-white px-3 py-2 text-isy-ink placeholder:text-slate-400 focus:border-isy-emerald focus:outline-none"
                  >
                    <option value="shopee">Shopee</option>
                    <option value="website">Website</option>
                    <option value="marketplace">Marketplace</option>
                    <option value="promo">Promo</option>
                    <option value="whatsapp">WhatsApp</option>
                  </select>
                </div>
              </div>

              {newCity === "Lainnya" && (
                <div>
                  <label className="block font-bold text-isy-ink mb-1">Nama Kota</label>
                  <input
                    type="text"
                    required
                    value={newCustomCity}
                    onChange={(e) => setNewCustomCity(e.target.value)}
                    placeholder="Contoh: Banjarnegara / Kebumen"
                    className="w-full rounded-xl border border-isy-line bg-white px-3 py-2 text-isy-ink placeholder:text-slate-400 focus:border-isy-emerald focus:outline-none"
                  />
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-isy-ink mb-1">Tanggal</label>
                  <input
                    type="date"
                    value={newDate}
                    onChange={(e) => setNewDate(e.target.value)}
                    className="w-full rounded-xl border border-isy-line bg-white px-3 py-2 text-isy-ink placeholder:text-slate-400 focus:border-isy-emerald focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-isy-ink mb-1">Waktu</label>
                  <input
                    type="text"
                    value={newTime}
                    onChange={(e) => setNewTime(e.target.value)}
                    className="w-full rounded-xl border border-isy-line bg-white px-3 py-2 text-isy-ink placeholder:text-slate-400 focus:border-isy-emerald focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-isy-ink mb-1">Catatan (Opsional)</label>
                <input
                  type="text"
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  placeholder="Contoh: Order dari Shopee, butuh cek minus"
                  className="w-full rounded-xl border border-isy-line bg-white px-3 py-2 text-isy-ink placeholder:text-slate-400 focus:border-isy-emerald focus:outline-none"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddOpen(false)}
                  className="rounded-xl border border-isy-line px-4 py-2 font-bold text-isy-text-secondary hover:bg-isy-mist/40 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={savingNew}
                  className="rounded-xl bg-isy-emerald px-4 py-2 font-bold text-white hover:bg-isy-emerald/90 disabled:opacity-50 cursor-pointer"
                >
                  {savingNew ? "Menyimpan..." : "Simpan Antrian"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
