"use client";

import { useEffect, useState, useCallback } from "react";
import {
  ClipboardList,
  Plus,
  Search,
  Download,
  RefreshCw,
  ExternalLink,
  Edit2,
  Trash2,
  X,
  Ruler,
  FolderOpen,
} from "lucide-react";
import {
  CatalogPhotoRecord,
  CatalogPhotoStatus,
  PRICELIST_COLOR_LABELS,
} from "@/lib/db/catalogPhotoTypes";

const SHAPE_OPTIONS = [
  "Cat Eye",
  "Square",
  "Round",
  "Oval",
  "Hexagonal",
  "Aviator",
  "Browline",
  "Custom",
];

const formatCmValue = (v: string) => {
  const clean = v.trim();
  if (!clean) return "";
  return /\bcm$/i.test(clean) ? clean : `${clean} cm`;
};

const stripCmSuffix = (v?: string) => (v || "").replace(/\s*cm$/i, "").trim();

const STATUS_OPTIONS: CatalogPhotoStatus[] = [
  "Belum Difoto",
  "Sudah Difoto",
  "Siap Try-On",
  "Selesai",
];

const STATUS_CLS: Record<CatalogPhotoStatus, string> = {
  "Belum Difoto": "bg-amber-50 text-amber-800 border-amber-200",
  "Sudah Difoto": "bg-sky-50 text-sky-800 border-sky-200",
  "Siap Try-On": "bg-purple-50 text-purple-800 border-purple-200",
  Selesai: "bg-emerald-50 text-emerald-800 border-emerald-200",
};

export default function AdminDataFotoKatalogPage() {
  const [records, setRecords] = useState<CatalogPhotoRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [priceFilter, setPriceFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortBy, setSortBy] = useState<"oldest" | "newest" | "price_desc" | "price_asc">("oldest");

  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [shape, setShape] = useState("Cat Eye");
  const [customShape, setCustomShape] = useState("");
  const [frameColor, setFrameColor] = useState("");
  const [priceLabelId, setPriceLabelId] = useState(PRICELIST_COLOR_LABELS[0].id);
  const [customPriceInput, setCustomPriceInput] = useState("");
  const [lebarLensa, setLebarLensa] = useState("");
  const [lebarFrameDepan, setLebarFrameDepan] = useState("");
  const [tinggiKacamata, setTinggiKacamata] = useState("");
  const [jarakHidung, setJarakHidung] = useState("");
  const [panjangGagang, setPanjangGagang] = useState("");
  const [driveAssetLink, setDriveAssetLink] = useState("");
  const [status, setStatus] = useState<CatalogPhotoStatus>("Belum Difoto");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  const fetchRecords = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const qs = new URLSearchParams({
        search,
        priceLabelId: priceFilter,
        status: statusFilter,
        sort: sortBy,
      });
      const res = await fetch(`/api/admin/catalog-photos?${qs.toString()}`, {
        cache: "no-store",
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.ok) {
        setLoadError(
          json.error ||
            (res.status === 401
              ? "Sesi login berakhir. Silakan refresh atau login ulang."
              : "Gagal memuat data foto katalog.")
        );
        return;
      }
      setRecords(json.records || []);
    } catch (err) {
      console.error("Failed to fetch catalog photo records:", err);
      setLoadError("Gagal terhubung ke server saat memuat data.");
    } finally {
      setLoading(false);
    }
  }, [search, priceFilter, statusFilter, sortBy]);

  useEffect(() => {
    const t = setTimeout(() => {
      fetchRecords();
    }, 150);
    return () => clearTimeout(t);
  }, [fetchRecords]);

  const resetForm = () => {
    setEditingId(null);
    setCode("");
    setShape("Cat Eye");
    setCustomShape("");
    setFrameColor("");
    setPriceLabelId(PRICELIST_COLOR_LABELS[0].id);
    setCustomPriceInput("");
    setLebarLensa("");
    setLebarFrameDepan("");
    setTinggiKacamata("");
    setJarakHidung("");
    setPanjangGagang("");
    setDriveAssetLink("");
    setStatus("Belum Difoto");
    setNotes("");
    setFormError(null);
  };

  const openCreateModal = () => {
    resetForm();
    setIsModalOpen(true);
  };

  const openEditModal = (r: CatalogPhotoRecord) => {
    setEditingId(r.id);
    setCode(r.code);
    const presetShapes = SHAPE_OPTIONS.filter((s) => s !== "Custom");
    if (r.shape && !presetShapes.includes(r.shape)) {
      setShape("Custom");
      setCustomShape(r.shape);
    } else {
      setShape(r.shape || "Cat Eye");
      setCustomShape("");
    }
    setFrameColor(r.frameColor || "");
    setPriceLabelId(r.priceLabelId || PRICELIST_COLOR_LABELS[0].id);
    setCustomPriceInput(
      r.priceLabelId === "custom" && r.price
        ? r.price.toLocaleString("id-ID")
        : ""
    );
    setLebarLensa(stripCmSuffix(r.dimensionsCm?.lebarLensa));
    setLebarFrameDepan(stripCmSuffix(r.dimensionsCm?.lebarFrameDepan));
    setTinggiKacamata(stripCmSuffix(r.dimensionsCm?.tinggiKacamata));
    setJarakHidung(stripCmSuffix(r.dimensionsCm?.jarakHidung));
    setPanjangGagang(stripCmSuffix(r.dimensionsCm?.panjangGagang));
    setDriveAssetLink(r.driveAssetLink || "");
    setStatus(r.status || "Belum Difoto");
    setNotes(r.notes || "");
    setFormError(null);
    setIsModalOpen(true);
  };

  const openDuplicateVariantModal = (r: CatalogPhotoRecord) => {
    setEditingId(null);
    setCode(r.code);
    const presetShapes = SHAPE_OPTIONS.filter((s) => s !== "Custom");
    if (r.shape && !presetShapes.includes(r.shape)) {
      setShape("Custom");
      setCustomShape(r.shape);
    } else {
      setShape(r.shape || "Cat Eye");
      setCustomShape("");
    }
    setFrameColor("");
    setPriceLabelId(r.priceLabelId || PRICELIST_COLOR_LABELS[0].id);
    setCustomPriceInput(
      r.priceLabelId === "custom" && r.price
        ? r.price.toLocaleString("id-ID")
        : ""
    );
    setLebarLensa(stripCmSuffix(r.dimensionsCm?.lebarLensa));
    setLebarFrameDepan(stripCmSuffix(r.dimensionsCm?.lebarFrameDepan));
    setTinggiKacamata(stripCmSuffix(r.dimensionsCm?.tinggiKacamata));
    setJarakHidung(stripCmSuffix(r.dimensionsCm?.jarakHidung));
    setPanjangGagang(stripCmSuffix(r.dimensionsCm?.panjangGagang));
    setDriveAssetLink("");
    setStatus(r.status || "Belum Difoto");
    setNotes(r.notes || "");
    setFormError(null);
    setIsModalOpen(true);
  };

  const handleSave = async (keepOpenForNext = false) => {
    setFormError(null);
    if (!code.trim()) {
      setFormError("Kode frame wajib diisi (contoh: CF3500).");
      return;
    }

    const isCustom = priceLabelId === "custom";
    const parsedCustomPrice = Number(customPriceInput.replace(/\D/g, ""));
    if (isCustom && (!parsedCustomPrice || parsedCustomPrice <= 0)) {
      setFormError("Masukkan nominal harga custom yang valid (contoh: 450000).");
      return;
    }

    setSaving(true);
    try {
      const selectedLabel =
        PRICELIST_COLOR_LABELS.find((l) => l.id === priceLabelId) ||
        PRICELIST_COLOR_LABELS[0];

      const finalShape = shape === "Custom" ? customShape.trim() : shape;
      if (shape === "Custom" && !finalShape) {
        setFormError("Masukkan nama bentuk frame custom terlebih dahulu.");
        setSaving(false);
        return;
      }

      const res = await fetch("/api/admin/catalog-photos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingId || undefined,
          code: code.trim().toUpperCase(),
          shape: finalShape,
          frameColor: frameColor.trim(),
          priceLabelId: isCustom ? "custom" : selectedLabel.id,
          priceLabelName: isCustom ? "Custom" : selectedLabel.labelName,
          priceColorHex: isCustom ? "#64748B" : selectedLabel.colorHex,
          price: isCustom ? parsedCustomPrice : selectedLabel.price,
          dimensionsCm: {
            lebarLensa: formatCmValue(lebarLensa),
            lebarFrameDepan: formatCmValue(lebarFrameDepan),
            tinggiKacamata: formatCmValue(tinggiKacamata),
            jarakHidung: formatCmValue(jarakHidung),
            panjangGagang: formatCmValue(panjangGagang),
          },
          driveAssetLink,
          status,
          notes,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setFormError(json.error || "Gagal menyimpan data.");
        return;
      }

      await fetchRecords();
      if (keepOpenForNext) {
        resetForm();
      } else {
        setIsModalOpen(false);
        resetForm();
      }
    } catch {
      setFormError("Terjadi kesalahan jaringan.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, itemCode: string) => {
    if (!confirm(`Hapus data foto katalog ${itemCode}?`)) return;
    const res = await fetch(`/api/admin/catalog-photos?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setRecords((prev) => prev.filter((r) => r.id !== id));
    }
  };

  const handleExportCsv = () => {
    const qs = new URLSearchParams({
      search,
      priceLabelId: priceFilter,
      status: statusFilter,
      sort: sortBy,
      export: "csv",
    });
    window.open(`/api/admin/catalog-photos?${qs.toString()}`, "_blank");
  };

  const isCustomSelected = priceLabelId === "custom";
  const selectedLabelPreview =
    PRICELIST_COLOR_LABELS.find((l) => l.id === priceLabelId) ||
    PRICELIST_COLOR_LABELS[0];

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div>
          <h1 className="text-lg sm:text-2xl font-black text-isy-ink flex items-center gap-2">
            <ClipboardList className="h-5 w-5 sm:h-6 sm:w-6 text-isy-emerald shrink-0" />
            <span>Data Foto Katalog Kacamata</span>
          </h1>
          <p className="text-xs sm:text-sm text-isy-text-secondary mt-1">
            Pendataan kode frame, label warna/harga, harga custom, ukuran (cm), dan link Google Drive.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={openCreateModal}
            className="col-span-2 sm:col-span-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-isy-emerald px-3.5 py-2.5 sm:py-2 text-xs font-bold text-white hover:bg-isy-emerald/90 transition-colors cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>Tambah Data Frame</span>
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-isy-line bg-white px-3.5 py-2 text-xs font-bold text-isy-ink hover:bg-isy-mist/40 transition-colors cursor-pointer"
          >
            <Download className="h-4 w-4" />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            onClick={fetchRecords}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-isy-line bg-white px-3 py-2 text-xs font-bold text-isy-ink hover:bg-isy-mist/40 transition-colors cursor-pointer"
            title="Refresh"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            <span className="sm:hidden">Refresh</span>
          </button>
        </div>
      </div>

      {/* Load Error Banner */}
      {loadError && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700 flex items-center justify-between gap-2">
          <span>{loadError}</span>
          <button
            type="button"
            onClick={fetchRecords}
            className="rounded-lg bg-rose-600 px-3 py-1 text-[11px] font-bold text-white hover:bg-rose-700 cursor-pointer shrink-0"
          >
            Coba Lagi
          </button>
        </div>
      )}

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-2xl border border-isy-line bg-white p-3.5 sm:p-4">
          <span className="text-[10.5px] sm:text-[11px] font-bold uppercase tracking-wider text-isy-text-secondary">
            Total Data Frame
          </span>
          <p className="mt-1 text-xl sm:text-2xl font-black text-isy-ink tabular-nums">
            {records.length}
          </p>
        </div>
        <div className="rounded-2xl border border-isy-line bg-white p-3.5 sm:p-4">
          <span className="text-[10.5px] sm:text-[11px] font-bold uppercase tracking-wider text-amber-700">
            Belum Difoto
          </span>
          <p className="mt-1 text-xl sm:text-2xl font-black text-isy-ink tabular-nums">
            {records.filter((r) => r.status === "Belum Difoto").length}
          </p>
        </div>
        <div className="rounded-2xl border border-isy-line bg-white p-3.5 sm:p-4">
          <span className="text-[10.5px] sm:text-[11px] font-bold uppercase tracking-wider text-sky-700">
            Sudah Difoto
          </span>
          <p className="mt-1 text-xl sm:text-2xl font-black text-isy-ink tabular-nums">
            {records.filter((r) => r.status === "Sudah Difoto").length}
          </p>
        </div>
        <div className="rounded-2xl border border-isy-line bg-white p-3.5 sm:p-4">
          <span className="text-[10.5px] sm:text-[11px] font-bold uppercase tracking-wider text-emerald-700">
            Siap Try-On / Selesai
          </span>
          <p className="mt-1 text-xl sm:text-2xl font-black text-isy-ink tabular-nums">
            {records.filter((r) => r.status === "Siap Try-On" || r.status === "Selesai").length}
          </p>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="rounded-2xl border border-isy-line bg-white p-3.5 sm:p-4 flex flex-col md:flex-row gap-2.5 sm:gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-isy-text-secondary" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari kode frame (CF3500), bentuk, label warna..."
            className="w-full rounded-xl border border-isy-line bg-white pl-9 pr-3 py-2 text-xs text-isy-ink placeholder:text-slate-400 focus:border-isy-emerald focus:outline-none"
          />
        </div>

        <select
          value={priceFilter}
          onChange={(e) => setPriceFilter(e.target.value)}
          aria-label="Filter Label Harga"
          className="rounded-xl border border-isy-line bg-white px-3 py-2 text-xs font-semibold text-isy-ink focus:border-isy-emerald focus:outline-none"
        >
          <option value="all">Semua Label Harga</option>
          <option value="custom">Custom (Harga Manual)</option>
          {PRICELIST_COLOR_LABELS.map((l) => (
            <option key={l.id} value={l.id}>
              {l.labelName} — {l.priceFormatted}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter Status"
          className="rounded-xl border border-isy-line bg-white px-3 py-2 text-xs font-semibold text-isy-ink focus:border-isy-emerald focus:outline-none"
        >
          <option value="all">Semua Status</option>
          {STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>

        <select
          value={sortBy}
          onChange={(e) =>
            setSortBy(e.target.value as "oldest" | "newest" | "price_desc" | "price_asc")
          }
          aria-label="Urutkan"
          className="rounded-xl border border-isy-line bg-white px-3 py-2 text-xs font-semibold text-isy-ink focus:border-isy-emerald focus:outline-none"
        >
          <option value="oldest">Urutan Pengisian (1 → Akhir)</option>
          <option value="newest">Terbaru Diinput</option>
          <option value="price_desc">Harga Tertinggi</option>
          <option value="price_asc">Harga Terendah</option>
        </select>
      </div>

      {/* Mobile Card List (iOS / Android friendly, no horizontal cutoff) */}
      <div className="space-y-3 md:hidden">
        {loading ? (
          <div className="rounded-2xl border border-isy-line bg-white p-8 text-center text-xs text-isy-text-secondary">
            Memuat data foto katalog...
          </div>
        ) : records.length === 0 ? (
          <div className="rounded-2xl border border-isy-line bg-white p-8 text-center text-xs text-isy-text-secondary">
            Belum ada data frame. Tap <strong>Tambah Data Frame</strong> di atas untuk mulai mendata 10+ katalog.
          </div>
        ) : (
          records.map((r, idx) => (
            <div
              key={r.id}
              className="rounded-2xl border border-isy-line bg-white p-4 space-y-3 shadow-2xs"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-mono font-black text-base text-isy-ink">
                    <span className="text-xs font-sans font-bold text-isy-text-secondary mr-1.5">
                      #{idx + 1}
                    </span>
                    {r.code}
                  </p>
                  {(r.shape || r.frameColor) && (
                    <span className="text-[11px] font-medium text-isy-text-secondary">
                      {[r.shape, r.frameColor].filter(Boolean).join(" • ")}
                    </span>
                  )}
                </div>
                <span
                  className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[10.5px] font-bold ${
                    STATUS_CLS[r.status] || STATUS_CLS["Belum Difoto"]
                  }`}
                >
                  {r.status}
                </span>
              </div>

              <div className="inline-flex items-center gap-2 rounded-full border border-isy-line bg-isy-mist/20 px-2.5 py-1 text-xs">
                <span
                  className="h-3.5 w-3.5 rounded-full border border-black/15 shrink-0"
                  style={{ backgroundColor: r.priceColorHex }}
                />
                <span className="font-extrabold text-isy-ink">
                  Rp {r.price.toLocaleString("id-ID")}
                </span>
                <span className="text-[10.5px] text-isy-text-secondary">
                  ({r.priceLabelName})
                </span>
              </div>

              <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-isy-mist/25 p-2.5 text-[11px]">
                <span>
                  Lensa: <strong>{r.dimensionsCm?.lebarLensa || "-"}</strong>
                </span>
                <span>
                  Depan: <strong>{r.dimensionsCm?.lebarFrameDepan || "-"}</strong>
                </span>
                <span>
                  Tinggi: <strong>{r.dimensionsCm?.tinggiKacamata || "-"}</strong>
                </span>
                <span>
                  Hidung: <strong>{r.dimensionsCm?.jarakHidung || "-"}</strong>
                </span>
                <span className="col-span-2">
                  Gagang: <strong>{r.dimensionsCm?.panjangGagang || "-"}</strong>
                </span>
              </div>

              <div className="flex items-center justify-between gap-2 pt-1 border-t border-isy-line">
                {r.driveAssetLink && /^https?:\/\//i.test(r.driveAssetLink) ? (
                  <a
                    href={r.driveAssetLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg border border-isy-emerald/30 bg-isy-emerald/5 px-2.5 py-1.5 text-[11px] font-bold text-isy-emerald"
                  >
                    <FolderOpen className="h-3.5 w-3.5" />
                    <span>Buka Drive</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                ) : (
                  <span className="text-[11px] text-isy-text-secondary">
                    Belum ada link Drive
                  </span>
                )}

                <div className="inline-flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => openDuplicateVariantModal(r)}
                    className="rounded-lg border border-isy-emerald/30 bg-isy-emerald/5 px-2.5 py-1.5 text-[11px] font-bold text-isy-emerald hover:bg-isy-emerald/15 cursor-pointer inline-flex items-center gap-1"
                    title="Tambah varian warna lain dengan kode & ukuran yang sama"
                  >
                    <Plus className="h-3 w-3" /> Varian
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditModal(r)}
                    className="rounded-lg border border-isy-line px-2.5 py-1.5 text-[11px] font-bold text-isy-ink hover:bg-isy-mist/40 cursor-pointer inline-flex items-center gap-1"
                  >
                    <Edit2 className="h-3 w-3" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(r.id, r.code)}
                    className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50 cursor-pointer"
                    title="Hapus"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Desktop Table */}
      <div className="hidden md:block rounded-2xl border border-isy-line bg-white overflow-hidden shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-isy-line bg-isy-mist/30 text-[11px] font-extrabold uppercase tracking-wider text-isy-text-secondary">
                <th className="px-4 py-3">Kode &amp; Bentuk</th>
                <th className="px-4 py-3">Label Harga</th>
                <th className="px-4 py-3">Detail Ukuran (cm)</th>
                <th className="px-4 py-3">Assets Drive (Foto / Try-On)</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-isy-line text-xs">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-isy-text-secondary">
                    Memuat data foto katalog...
                  </td>
                </tr>
              ) : records.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-isy-text-secondary">
                    Belum ada data frame. Klik <strong>Tambah Data Frame</strong> untuk mulai mendata 10+ katalog.
                  </td>
                </tr>
              ) : (
                records.map((r, idx) => (
                  <tr key={r.id} className="hover:bg-isy-mist/20 transition-colors">
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <p className="font-mono font-black text-isy-ink text-sm">
                        <span className="text-xs font-sans font-bold text-isy-text-secondary mr-1.5">
                          #{idx + 1}
                        </span>
                        {r.code}
                      </p>
                      {(r.shape || r.frameColor) && (
                        <span className="text-[11px] text-isy-text-secondary">
                          {[r.shape, r.frameColor].filter(Boolean).join(" • ")}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <div className="inline-flex items-center gap-2 rounded-full border border-isy-line bg-white px-2.5 py-1">
                        <span
                          className="h-3.5 w-3.5 rounded-full border border-black/15 shrink-0"
                          style={{ backgroundColor: r.priceColorHex }}
                        />
                        <span className="font-bold text-isy-ink">
                          Rp {r.price.toLocaleString("id-ID")}
                        </span>
                        <span className="text-[10px] text-isy-text-secondary">
                          ({r.priceLabelName})
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="grid grid-cols-2 lg:grid-cols-3 gap-x-3 gap-y-0.5 text-[11px]">
                        <span>
                          Lensa: <strong>{r.dimensionsCm?.lebarLensa || "-"}</strong>
                        </span>
                        <span>
                          Depan: <strong>{r.dimensionsCm?.lebarFrameDepan || "-"}</strong>
                        </span>
                        <span>
                          Tinggi: <strong>{r.dimensionsCm?.tinggiKacamata || "-"}</strong>
                        </span>
                        <span>
                          Hidung: <strong>{r.dimensionsCm?.jarakHidung || "-"}</strong>
                        </span>
                        <span>
                          Gagang: <strong>{r.dimensionsCm?.panjangGagang || "-"}</strong>
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      {r.driveAssetLink && /^https?:\/\//i.test(r.driveAssetLink) ? (
                        <a
                          href={r.driveAssetLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-lg border border-isy-emerald/30 bg-isy-emerald/5 px-2.5 py-1 text-[11px] font-bold text-isy-emerald hover:bg-isy-emerald/10 transition-colors"
                        >
                          <FolderOpen className="h-3.5 w-3.5" />
                          <span>Buka Link Drive</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      ) : (
                        <span className="text-[11px] text-isy-text-secondary">
                          Belum ada link
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-bold ${
                          STATUS_CLS[r.status] || STATUS_CLS["Belum Difoto"]
                        }`}
                      >
                        {r.status}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openDuplicateVariantModal(r)}
                          className="rounded-lg border border-isy-emerald/30 bg-isy-emerald/5 px-2 py-1 text-[11px] font-bold text-isy-emerald hover:bg-isy-emerald/15 cursor-pointer inline-flex items-center gap-1"
                          title="Tambah varian warna lain dengan kode & ukuran yang sama"
                        >
                          <Plus className="h-3 w-3" /> Varian
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditModal(r)}
                          className="rounded-lg border border-isy-line p-1.5 text-isy-ink hover:bg-isy-mist/40 cursor-pointer"
                          title="Edit"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(r.id, r.code)}
                          className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50 cursor-pointer"
                          title="Hapus"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Modal — Mobile-friendly sticky header & footer with scrollable body */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 p-0 sm:p-4"
          onClick={() => setIsModalOpen(false)}
        >
          <div
            className="w-full max-w-xl max-h-[92dvh] rounded-t-3xl sm:rounded-2xl bg-white shadow-2xl flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Sticky Header */}
            <div className="shrink-0 flex items-center justify-between border-b border-isy-line px-5 py-3.5 sm:px-6">
              <h2 className="text-sm sm:text-base font-black text-isy-ink">
                {editingId ? "Edit Data Foto Katalog" : "Tambah Data Foto Katalog Baru"}
              </h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="rounded-lg p-1.5 text-isy-text-secondary hover:bg-isy-mist/40 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto px-5 py-4 sm:px-6 space-y-4 text-xs">
              {formError && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
                  {formError}
                </div>
              )}

              {/* Row 1: Code, Shape, & Frame Color */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-isy-ink mb-1">
                    Kode Frame *
                  </label>
                  <input
                    type="text"
                    value={code}
                    onChange={(e) => setCode(e.target.value.toUpperCase())}
                    placeholder="Contoh: CF3500"
                    className="w-full rounded-xl border border-isy-line bg-white px-3 py-2 font-mono font-bold uppercase text-isy-ink placeholder:text-slate-400 focus:border-isy-emerald focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-isy-ink mb-1">
                    Bentuk Frame
                  </label>
                  <select
                    value={shape}
                    onChange={(e) => setShape(e.target.value)}
                    className="w-full rounded-xl border border-isy-line bg-white px-3 py-2 text-isy-ink focus:border-isy-emerald focus:outline-none"
                  >
                    {SHAPE_OPTIONS.map((s) => (
                      <option key={s} value={s} className="bg-white text-isy-ink">
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-isy-ink mb-1">
                    Warna Frame (Varian)
                  </label>
                  <input
                    type="text"
                    value={frameColor}
                    onChange={(e) => setFrameColor(e.target.value)}
                    placeholder="Contoh: Hitam Doff / Tortoise"
                    className="w-full rounded-xl border border-isy-line bg-white px-3 py-2 text-isy-ink placeholder:text-slate-400 focus:border-isy-emerald focus:outline-none"
                  />
                </div>
              </div>

              {/* Custom Shape Input */}
              {shape === "Custom" && (
                <div>
                  <label className="block font-bold text-isy-ink mb-1">
                    Nama Bentuk Frame Custom *
                  </label>
                  <input
                    type="text"
                    value={customShape}
                    onChange={(e) => setCustomShape(e.target.value)}
                    placeholder="Contoh: Rimless / Butterfly / Clubmaster"
                    className="w-full rounded-xl border border-isy-line bg-white px-3 py-2 text-isy-ink placeholder:text-slate-400 focus:border-isy-emerald focus:outline-none"
                  />
                </div>
              )}

              {/* Row 2: Color-Coded Price Label Dropdown + Custom Option */}
              <div className="space-y-2">
                <label className="block font-bold text-isy-ink">
                  Label Harga (Warna Pricelist Frame / Custom)
                </label>
                <div className="flex items-center gap-2.5">
                  <span
                    className="h-8 w-8 rounded-full border border-black/20 shrink-0 shadow-xs"
                    style={{
                      backgroundColor: isCustomSelected
                        ? "#64748B"
                        : selectedLabelPreview.colorHex,
                    }}
                  />
                  <select
                    value={priceLabelId}
                    onChange={(e) => setPriceLabelId(e.target.value)}
                    className="flex-1 rounded-xl border border-isy-line bg-white px-3 py-2 font-bold text-isy-ink focus:border-isy-emerald focus:outline-none"
                  >
                    {PRICELIST_COLOR_LABELS.map((l) => (
                      <option key={l.id} value={l.id} className="bg-white text-isy-ink">
                        {l.labelName} — {l.priceFormatted}
                      </option>
                    ))}
                    <option value="custom" className="bg-white text-isy-ink">
                      Custom — Isi Nominal Harga Manual
                    </option>
                  </select>
                </div>

                {/* Quick Chips including Custom */}
                <div className="flex flex-wrap gap-1.5 pt-0.5">
                  {PRICELIST_COLOR_LABELS.map((l) => {
                    const active = l.id === priceLabelId;
                    return (
                      <button
                        key={l.id}
                        type="button"
                        onClick={() => setPriceLabelId(l.id)}
                        title={`${l.labelName} — ${l.priceFormatted}`}
                        className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold transition-all cursor-pointer ${
                          active
                            ? "border-isy-emerald bg-isy-emerald/10 text-isy-emerald ring-1 ring-isy-emerald"
                            : "border-isy-line bg-white text-isy-text-secondary hover:border-isy-emerald/50"
                        }`}
                      >
                        <span
                          className="h-2.5 w-2.5 rounded-full border border-black/15 shrink-0"
                          style={{ backgroundColor: l.colorHex }}
                        />
                        <span>{(l.price / 1000).toFixed(0)}k</span>
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => setPriceLabelId("custom")}
                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-bold transition-all cursor-pointer ${
                      isCustomSelected
                        ? "border-isy-emerald bg-isy-emerald text-white"
                        : "border-isy-line bg-white text-isy-ink hover:border-isy-emerald/50"
                    }`}
                  >
                    Custom Rp
                  </button>
                </div>

                {/* Custom Price Manual Numeric Input */}
                {isCustomSelected && (
                  <div className="rounded-xl border border-isy-emerald/30 bg-isy-emerald/5 p-3 space-y-1.5">
                    <label className="block text-[11px] font-bold text-isy-ink">
                      Nominal Harga Custom (Rp) *
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={customPriceInput}
                      onChange={(e) => setCustomPriceInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          const rawDigits = customPriceInput.replace(/\D/g, "");
                          if (!rawDigits) return;
                          let num = Number(rawDigits);
                          if (num > 0 && num < 10000) {
                            num = num * 1000;
                          }
                          setCustomPriceInput(num.toLocaleString("id-ID"));
                        }
                      }}
                      placeholder="Contoh: 1.050 (tekan Enter → 1.050.000)"
                      className="w-full rounded-xl border border-isy-line bg-white px-3 py-2 font-bold text-isy-ink placeholder:text-slate-400 focus:border-isy-emerald focus:outline-none"
                    />
                    <p className="text-[10.5px] text-isy-text-secondary">
                      Ketik singkat (misal <code className="font-bold">1.050</code> atau <code className="font-bold">200</code>) lalu tekan <strong>Enter</strong> untuk otomatis menambah <code className="font-bold">000</code>.
                    </p>
                    {customPriceInput && Number(customPriceInput.replace(/\D/g, "")) > 0 && (
                      <p className="text-[11px] font-semibold text-isy-emerald">
                        Preview: Rp {Number(customPriceInput.replace(/\D/g, "")).toLocaleString("id-ID")}
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* Row 3: 5 Dimensions (cm) */}
              <div className="rounded-xl border border-isy-line bg-isy-mist/20 p-3.5 space-y-2.5">
                <div className="flex items-center gap-1.5 font-extrabold text-isy-ink">
                  <Ruler className="h-3.5 w-3.5 text-isy-emerald" />
                  <span>Detail Ukuran Kacamata</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-semibold text-isy-text-secondary mb-1">
                      Lebar Lensa
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        inputMode="decimal"
                        value={lebarLensa}
                        onChange={(e) => setLebarLensa(e.target.value)}
                        placeholder="5,2"
                        className="w-full rounded-lg border border-isy-line bg-white pl-2.5 pr-8 py-1.5 text-isy-ink placeholder:text-slate-400 focus:border-isy-emerald focus:outline-none"
                      />
                      <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[11px] font-bold text-isy-text-secondary">
                        cm
                      </span>
                    </div>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-isy-text-secondary mb-1">
                      Lebar Frame Depan
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        inputMode="decimal"
                        value={lebarFrameDepan}
                        onChange={(e) => setLebarFrameDepan(e.target.value)}
                        placeholder="13,8"
                        className="w-full rounded-lg border border-isy-line bg-white pl-2.5 pr-8 py-1.5 text-isy-ink placeholder:text-slate-400 focus:border-isy-emerald focus:outline-none"
                      />
                      <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[11px] font-bold text-isy-text-secondary">
                        cm
                      </span>
                    </div>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-isy-text-secondary mb-1">
                      Tinggi Kacamata
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        inputMode="decimal"
                        value={tinggiKacamata}
                        onChange={(e) => setTinggiKacamata(e.target.value)}
                        placeholder="4,5"
                        className="w-full rounded-lg border border-isy-line bg-white pl-2.5 pr-8 py-1.5 text-isy-ink placeholder:text-slate-400 focus:border-isy-emerald focus:outline-none"
                      />
                      <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[11px] font-bold text-isy-text-secondary">
                        cm
                      </span>
                    </div>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-isy-text-secondary mb-1">
                      Jarak Hidung
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        inputMode="decimal"
                        value={jarakHidung}
                        onChange={(e) => setJarakHidung(e.target.value)}
                        placeholder="2"
                        className="w-full rounded-lg border border-isy-line bg-white pl-2.5 pr-8 py-1.5 text-isy-ink placeholder:text-slate-400 focus:border-isy-emerald focus:outline-none"
                      />
                      <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[11px] font-bold text-isy-text-secondary">
                        cm
                      </span>
                    </div>
                  </div>
                  <div className="col-span-2 sm:col-span-1">
                    <label className="block text-[11px] font-semibold text-isy-text-secondary mb-1">
                      Panjang Gagang
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        inputMode="decimal"
                        value={panjangGagang}
                        onChange={(e) => setPanjangGagang(e.target.value)}
                        placeholder="14,5"
                        className="w-full rounded-lg border border-isy-line bg-white pl-2.5 pr-8 py-1.5 text-isy-ink placeholder:text-slate-400 focus:border-isy-emerald focus:outline-none"
                      />
                      <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[11px] font-bold text-isy-text-secondary">
                        cm
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Row 4: Google Drive Asset Link */}
              <div>
                <label className="block font-bold text-isy-ink mb-1">
                  Link Assets Google Drive (Foto Katalog &amp; Try-On)
                </label>
                <input
                  type="url"
                  value={driveAssetLink}
                  onChange={(e) => setDriveAssetLink(e.target.value)}
                  placeholder="https://drive.google.com/..."
                  className="w-full rounded-xl border border-isy-line bg-white px-3 py-2 text-isy-ink placeholder:text-slate-400 focus:border-isy-emerald focus:outline-none"
                />
              </div>

              {/* Row 5: Status & Notes */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-isy-ink mb-1">
                    Status
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as CatalogPhotoStatus)}
                    className="w-full rounded-xl border border-isy-line bg-white px-3 py-2 text-isy-ink focus:border-isy-emerald focus:outline-none"
                  >
                    {STATUS_OPTIONS.map((s) => (
                      <option key={s} value={s} className="bg-white text-isy-ink">
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-isy-ink mb-1">
                    Catatan (Opsional)
                  </label>
                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Contoh: Warna hitam doff, siap foto"
                    className="w-full rounded-xl border border-isy-line bg-white px-3 py-2 text-isy-ink placeholder:text-slate-400 focus:border-isy-emerald focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Sticky Footer */}
            <div className="shrink-0 border-t border-isy-line bg-white px-5 py-3.5 sm:px-6 flex flex-wrap items-center justify-end gap-2 text-xs">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="rounded-xl border border-isy-line px-3.5 py-2 font-bold text-isy-text-secondary hover:bg-isy-mist/40 cursor-pointer"
              >
                Batal
              </button>
              {!editingId && (
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handleSave(true)}
                  className="rounded-xl border border-isy-emerald bg-isy-emerald/10 px-3.5 py-2 font-bold text-isy-emerald hover:bg-isy-emerald/20 disabled:opacity-50 cursor-pointer"
                >
                  Simpan &amp; Lanjut
                </button>
              )}
              <button
                type="button"
                disabled={saving}
                onClick={() => handleSave(false)}
                className="rounded-xl bg-isy-emerald px-4 py-2 font-bold text-white hover:bg-isy-emerald/90 disabled:opacity-50 cursor-pointer"
              >
                {saving ? "Menyimpan..." : "Simpan Data"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
