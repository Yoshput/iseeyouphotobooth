"use client";

import { useEffect, useState, useCallback } from "react";
import {
  Camera,
  Glasses,
  Film,
  Search,
  RefreshCw,
  Download,
  Maximize2,
  X,
  Clock,
  Layers,
} from "lucide-react";
import type {
  MediaActivityItem,
  MediaActivityCategory,
} from "@/app/api/admin/media-activity/route";

type PeriodFilter = "1d" | "7d" | "30d" | "all";

const PERIOD_OPTIONS: { value: PeriodFilter; label: string }[] = [
  { value: "1d", label: "Hari Ini" },
  { value: "7d", label: "7 Hari" },
  { value: "30d", label: "30 Hari" },
  { value: "all", label: "Semua" },
];

export default function AdminPhotoboothTryOnPage() {
  const [filter, setFilter] = useState<PeriodFilter>("7d");
  const [category, setCategory] = useState<string>("all");
  const [search, setSearch] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(true);
  const [items, setItems] = useState<MediaActivityItem[]>([]);
  const [counts, setCounts] = useState({
    all: 0,
    photobooth_photo: 0,
    photobooth_gif: 0,
    tryon: 0,
  });
  const [previewItem, setPreviewItem] = useState<MediaActivityItem | null>(null);
  const [visibleCount, setVisibleCount] = useState<number>(24);

  const fetchActivity = useCallback(async (forceRefresh = false) => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({
        filter,
        category,
        search,
        ...(forceRefresh ? { refresh: "1" } : {}),
      });
      const res = await fetch(`/api/admin/media-activity?${qs.toString()}`);
      if (res.ok) {
        const json = await res.json();
        if (json.ok) {
          setItems(json.items || []);
          setVisibleCount(24);
          setCounts(
            json.counts || {
              all: 0,
              photobooth_photo: 0,
              photobooth_gif: 0,
              tryon: 0,
            }
          );
        }
      }
    } catch (err) {
      console.error("Failed to fetch media activity:", err);
    } finally {
      setLoading(false);
    }
  }, [filter, category, search]);

  useEffect(() => {
    const t = setTimeout(() => {
      fetchActivity();
    }, 180);
    return () => clearTimeout(t);
  }, [fetchActivity]);

  const categoryBadge = (cat: MediaActivityCategory) => {
    if (cat === "photobooth_photo")
      return { label: "Foto Photobooth", cls: "bg-emerald-50 text-emerald-700 border-emerald-200" };
    if (cat === "photobooth_gif")
      return { label: "GIF Photobooth", cls: "bg-sky-50 text-sky-700 border-sky-200" };
    return { label: "Virtual Try-On", cls: "bg-amber-50 text-amber-800 border-amber-200" };
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-isy-ink flex items-center gap-2.5">
            <Camera className="h-6 w-6 text-isy-emerald" />
            <span>Galeri Photobooth &amp; Sesi Try-On (Cloudflare R2)</span>
          </h1>
          <p className="text-xs sm:text-sm text-isy-text-secondary mt-1">
            Pantau langsung hasil foto/GIF Photobooth yang tersimpan di Cloudflare R2 beserta riwayat sesi Virtual Try-On lengkap dengan tanggal &amp; waktu WIB.
          </p>
        </div>

        <button
          type="button"
          onClick={() => fetchActivity(true)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-isy-line bg-white px-3.5 py-2 text-xs font-bold text-isy-ink hover:bg-isy-mist/40 transition-colors cursor-pointer self-start"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Period Filter + Category Cards */}
      <div className="space-y-3">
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

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { key: "all", label: "Semua Aktivitas", count: counts.all, icon: Layers },
            { key: "photobooth_photo", label: "Foto Photobooth (R2)", count: counts.photobooth_photo, icon: Camera },
            { key: "photobooth_gif", label: "GIF Photobooth (R2)", count: counts.photobooth_gif, icon: Film },
            { key: "tryon", label: "Sesi Virtual Try-On", count: counts.tryon, icon: Glasses },
          ].map((card) => {
            const Icon = card.icon;
            const active = category === card.key;
            return (
              <button
                key={card.key}
                type="button"
                onClick={() => setCategory(card.key)}
                className={`rounded-2xl border p-4 text-left transition-all cursor-pointer ${
                  active
                    ? "border-isy-emerald bg-isy-emerald/5 ring-1 ring-isy-emerald"
                    : "border-isy-line bg-white hover:border-isy-emerald/40"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-isy-text-secondary">
                    {card.label}
                  </span>
                  <Icon className="h-4 w-4 text-isy-emerald" />
                </div>
                <p className="mt-2 text-2xl font-black text-isy-ink tabular-nums">
                  {card.count}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Search Bar */}
      <div className="rounded-2xl border border-isy-line bg-white p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-isy-text-secondary" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari berdasarkan nama frame, bentuk wajah, channel, atau ID foto R2..."
            className="w-full rounded-xl border border-isy-line bg-isy-mist/20 pl-9 pr-3 py-2 text-xs text-isy-ink focus:border-isy-emerald focus:outline-none"
          />
        </div>
      </div>

      {/* Content Grid */}
      {loading ? (
        <div className="rounded-2xl border border-isy-line bg-white p-12 text-center text-xs text-isy-text-secondary">
          Memuat data dari Cloudflare R2 &amp; sesi Try-On...
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-isy-line bg-white p-12 text-center text-xs text-isy-text-secondary">
          Belum ada data foto Photobooth atau sesi Try-On pada filter ini.
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
            {items.slice(0, visibleCount).map((item) => {
            const badge = categoryBadge(item.category);
            const dateStr = new Date(item.createdAt).toLocaleString("id-ID", {
              day: "2-digit",
              month: "short",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            });

            return (
              <div
                key={item.id}
                className="rounded-2xl border border-isy-line bg-white overflow-hidden flex flex-col justify-between shadow-2xs hover:border-isy-emerald/40 transition-all"
              >
                {/* Visual Stage */}
                {item.imageUrl ? (
                  <div
                    onClick={() => setPreviewItem(item)}
                    className="group relative aspect-[4/3] w-full bg-[#FAF8F3] overflow-hidden cursor-pointer"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      loading="lazy"
                      className="h-full w-full object-contain p-2 transition-transform duration-300 group-hover:scale-105"
                    />
                    <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-full bg-black/75 px-2.5 py-1 text-[10px] font-bold text-white">
                      <Maximize2 className="h-3 w-3" /> Detail
                    </span>
                  </div>
                ) : (
                  <div className="flex items-center justify-center h-28 bg-gradient-to-br from-emerald-50 to-amber-50/40 border-b border-isy-line">
                    <Glasses className="h-10 w-10 text-isy-emerald/60" />
                  </div>
                )}

                {/* Details */}
                <div className="p-4 space-y-2.5 flex-1 flex flex-col justify-between">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[10px] font-bold ${badge.cls}`}
                      >
                        {badge.label}
                      </span>
                    </div>
                    <h3 className="text-xs font-extrabold text-isy-ink line-clamp-1">
                      {item.title}
                    </h3>
                    <p className="text-[11px] text-isy-text-secondary line-clamp-2">
                      {item.subtitle}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-isy-line flex items-center justify-between text-[10.5px] text-isy-text-secondary">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {dateStr} WIB
                    </span>
                    {item.imageUrl && (
                      <a
                        href={item.imageUrl}
                        download
                        className="inline-flex items-center gap-1 font-bold text-isy-emerald hover:underline"
                      >
                        <Download className="h-3 w-3" /> Unduh
                      </a>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
          </div>

          {items.length > visibleCount && (
            <div className="flex justify-center pt-2">
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + 24)}
                className="rounded-xl border border-isy-line bg-white px-5 py-2.5 text-xs font-bold text-isy-ink hover:bg-isy-mist/40 transition-colors cursor-pointer"
              >
                Muat Lebih Banyak ({items.length - visibleCount} lagi)
              </button>
            </div>
          )}
        </>
      )}

      {/* Detail Lightbox Modal */}
      {previewItem && previewItem.imageUrl && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          onClick={() => setPreviewItem(null)}
        >
          <div
            className="w-full max-w-2xl rounded-2xl bg-white p-5 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-isy-line pb-3">
              <div>
                <h2 className="text-sm font-black text-isy-ink">{previewItem.title}</h2>
                <p className="text-[11px] text-isy-text-secondary">
                  {new Date(previewItem.createdAt).toLocaleString("id-ID")} WIB •{" "}
                  {previewItem.subtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewItem(null)}
                className="rounded-lg p-1.5 text-isy-text-secondary hover:bg-isy-mist/40 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex items-center justify-center bg-[#FAF8F3] rounded-xl p-3 max-h-[70vh] overflow-auto">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={previewItem.imageUrl}
                alt={previewItem.title}
                className="max-h-[62vh] w-auto object-contain rounded-lg"
              />
            </div>

            <div className="flex items-center justify-between text-xs">
              <span className="font-mono text-[11px] text-isy-text-secondary truncate">
                {previewItem.r2Key}
              </span>
              <a
                href={previewItem.imageUrl}
                download
                className="inline-flex items-center gap-1.5 rounded-xl bg-isy-emerald px-4 py-2 font-bold text-white hover:bg-isy-emerald/90"
              >
                <Download className="h-4 w-4" /> Download Foto
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
