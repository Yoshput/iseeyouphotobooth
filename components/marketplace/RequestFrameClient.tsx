"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Upload,
  CheckCircle2,
  AlertCircle,
  MessageCircle,
  ArrowLeft,
  X,
  Search,
} from "lucide-react";

const SHAPE_OPTIONS = [
  "Bebas / Rekomendasi CS",
  "Kotak (Square / Rectangle)",
  "Bulat (Round)",
  "Cat Eye",
  "Aviator",
  "Hexagonal / Polygonal",
  "Oval",
  "Clubmaster / Browline",
];

const BUDGET_OPTIONS = [
  "Di bawah Rp 300.000",
  "Rp 300.000 – Rp 500.000",
  "Rp 500.000 – Rp 1.000.000",
  "Di atas Rp 1.000.000 (Premium / Titanium)",
];

export default function RequestFrameClient() {
  const [formData, setFormData] = useState({
    customerName: "",
    whatsapp: "",
    brand: "",
    modelDescription: "",
    shape: "Bebas / Rekomendasi CS",
    preferredColor: "",
    budgetRange: "Rp 300.000 – Rp 500.000",
    notes: "",
  });

  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>("");
  const [isUploading, setIsUploading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successResult, setSuccessResult] = useState<{
    id: string;
    whatsappUrl: string;
    customerName: string;
  } | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setErrorMsg("Harap pilih file gambar (JPG, PNG, atau WebP).");
      return;
    }

    if (file.size > 8 * 1024 * 1024) {
      setErrorMsg("Ukuran file foto maksimal 8MB.");
      return;
    }

    setErrorMsg("");
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleRemoveImage = () => {
    setImageFile(null);
    setImagePreview("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (!formData.customerName.trim()) {
      setErrorMsg("Nama lengkap wajib diisi.");
      return;
    }

    if (!formData.whatsapp.trim()) {
      setErrorMsg("Nomor WhatsApp wajib diisi.");
      return;
    }

    if (!formData.modelDescription.trim()) {
      setErrorMsg("Deskripsi model kacamata yang dicari wajib diisi.");
      return;
    }

    setIsSubmitting(true);

    try {
      let uploadedImageUrl = "";

      // Upload image if selected
      if (imageFile) {
        setIsUploading(true);
        const uploadForm = new FormData();
        uploadForm.append("file", imageFile);

        const uploadRes = await fetch("/api/marketplace/upload-request-image", {
          method: "POST",
          body: uploadForm,
        });

        const uploadData = await uploadRes.json();
        if (!uploadRes.ok || !uploadData.success) {
          throw new Error(uploadData.error || "Gagal mengunggah foto referensi.");
        }
        uploadedImageUrl = uploadData.url;
        setIsUploading(false);
      }

      // Submit request payload
      const res = await fetch("/api/marketplace/request-frame", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          referenceImageUrl: uploadedImageUrl,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Gagal mengirim permintaan.");
      }

      setSuccessResult({
        id: data.data.id,
        whatsappUrl: data.whatsappUrl,
        customerName: data.data.customerName,
      });
    } catch (err: any) {
      setErrorMsg(err.message || "Terjadi kesalahan saat mengirim request.");
    } finally {
      setIsSubmitting(false);
      setIsUploading(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-8 sm:py-12">
      {/* Back button */}
      <div className="mb-6">
        <Link
          href="/marketplace"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-isy-text-secondary hover:text-isy-emerald transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Kembali ke Marketplace</span>
        </Link>
      </div>

      {successResult ? (
        <div className="rounded-3xl border border-emerald-200 bg-white p-6 sm:p-10 text-center shadow-lg animate-in fade-in zoom-in-95 duration-200">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
            <CheckCircle2 className="h-9 w-9" />
          </div>

          <h1 className="mt-5 text-2xl sm:text-3xl font-black text-isy-ink">
            Request Model Frame Berhasil Dikirim!
          </h1>

          <p className="mt-2 text-sm text-isy-text-secondary max-w-md mx-auto leading-relaxed">
            Terima kasih, <strong className="text-isy-ink">{successResult.customerName}</strong>. Nomor tiket permintaanmu adalah <span className="font-mono font-bold text-isy-emerald">{successResult.id}</span>.
          </p>

          <p className="mt-2 text-xs text-stone-500">
            Tim Optik I See You akan segera mencocokkan stok di 4 cabang resmi kami (Purwokerto, Purbalingga, Wonosobo, Cilacap).
          </p>

          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
            <a
              href={successResult.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-6 py-3.5 text-sm font-bold text-white shadow-md transition-all active:scale-95"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Chat CS WhatsApp Sekarang</span>
            </a>

            <button
              type="button"
              onClick={() => {
                setSuccessResult(null);
                setFormData({
                  customerName: "",
                  whatsapp: "",
                  brand: "",
                  modelDescription: "",
                  shape: "Bebas / Rekomendasi CS",
                  preferredColor: "",
                  budgetRange: "Rp 300.000 – Rp 500.000",
                  notes: "",
                });
                setImageFile(null);
                setImagePreview("");
              }}
              className="w-full sm:w-auto inline-flex items-center justify-center rounded-xl border border-isy-line bg-white hover:bg-stone-50 px-5 py-3.5 text-sm font-semibold text-isy-text-secondary transition-all"
            >
              Kirim Request Lain
            </button>
          </div>
        </div>
      ) : (
        <div className="rounded-3xl border border-isy-line bg-white p-6 sm:p-10 shadow-sm">
          {/* Header Typography - Clean, NO Artificial Badge Pill */}
          <div className="border-b border-isy-line pb-6">
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-isy-ink">
              Request Model Frame Kacamata
            </h1>
            <p className="mt-2 text-xs sm:text-sm text-isy-text-secondary leading-relaxed">
              Punya model kacamata impian yang belum ada di katalog? Beritahu kami foto atau deskripsinya, tim Optik I See You akan mencarikan ketersediaan unitnya di 4 cabang resmi.
            </p>
          </div>

          {errorMsg && (
            <div className="mt-6 flex items-center gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs font-semibold text-rose-800">
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-6">
            {/* Customer Info */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1.5">
                  Nama Lengkap <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Budi Santoso"
                  value={formData.customerName}
                  onChange={(e) =>
                    setFormData({ ...formData, customerName: e.target.value })
                  }
                  className="w-full rounded-xl border border-isy-line bg-stone-50/50 px-3.5 py-2.5 text-sm text-isy-ink focus:border-isy-emerald focus:bg-white focus:outline-none transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1.5">
                  No. WhatsApp Aktif <span className="text-rose-500">*</span>
                </label>
                <input
                  type="tel"
                  required
                  placeholder="Contoh: 081234567890"
                  value={formData.whatsapp}
                  onChange={(e) =>
                    setFormData({ ...formData, whatsapp: e.target.value })
                  }
                  className="w-full rounded-xl border border-isy-line bg-stone-50/50 px-3.5 py-2.5 text-sm text-isy-ink focus:border-isy-emerald focus:bg-white focus:outline-none transition-all"
                />
              </div>
            </div>

            {/* Model Description */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1.5">
                Deskripsi Model Frame yang Dicari <span className="text-rose-500">*</span>
              </label>
              <textarea
                required
                rows={3}
                placeholder="Contoh: Kacamata frame bulat tipis bahan titanium warna rose gold, atau mirip model yang dipakai artis X..."
                value={formData.modelDescription}
                onChange={(e) =>
                  setFormData({ ...formData, modelDescription: e.target.value })
                }
                className="w-full rounded-xl border border-isy-line bg-stone-50/50 px-3.5 py-2.5 text-sm text-isy-ink focus:border-isy-emerald focus:bg-white focus:outline-none transition-all"
              />
            </div>

            {/* Shape & Brand */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1.5">
                  Bentuk Frame
                </label>
                <select
                  value={formData.shape}
                  onChange={(e) =>
                    setFormData({ ...formData, shape: e.target.value })
                  }
                  className="w-full rounded-xl border border-isy-line bg-stone-50/50 px-3.5 py-2.5 text-sm text-isy-ink focus:border-isy-emerald focus:bg-white focus:outline-none transition-all"
                >
                  {SHAPE_OPTIONS.map((shape) => (
                    <option key={shape} value={shape}>
                      {shape}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1.5">
                  Brand / Merk Referensi (Opsional)
                </label>
                <input
                  type="text"
                  placeholder="Contoh: Gentle Monster, Ray-Ban, dll"
                  value={formData.brand}
                  onChange={(e) =>
                    setFormData({ ...formData, brand: e.target.value })
                  }
                  className="w-full rounded-xl border border-isy-line bg-stone-50/50 px-3.5 py-2.5 text-sm text-isy-ink focus:border-isy-emerald focus:bg-white focus:outline-none transition-all"
                />
              </div>
            </div>

            {/* Color & Budget */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1.5">
                  Warna Favorit (Opsional)
                </label>
                <input
                  type="text"
                  placeholder="Contoh: Hitam Glossy, Bening/Clear, Silver"
                  value={formData.preferredColor}
                  onChange={(e) =>
                    setFormData({ ...formData, preferredColor: e.target.value })
                  }
                  className="w-full rounded-xl border border-isy-line bg-stone-50/50 px-3.5 py-2.5 text-sm text-isy-ink focus:border-isy-emerald focus:bg-white focus:outline-none transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1.5">
                  Perkiraan Budget
                </label>
                <select
                  value={formData.budgetRange}
                  onChange={(e) =>
                    setFormData({ ...formData, budgetRange: e.target.value })
                  }
                  className="w-full rounded-xl border border-isy-line bg-stone-50/50 px-3.5 py-2.5 text-sm text-isy-ink focus:border-isy-emerald focus:bg-white focus:outline-none transition-all"
                >
                  {BUDGET_OPTIONS.map((budget) => (
                    <option key={budget} value={budget}>
                      {budget}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Image Upload */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1.5">
                Upload Foto Referensi (Opsional, Disarankan)
              </label>

              {imagePreview ? (
                <div className="relative inline-block rounded-2xl overflow-hidden border border-isy-line bg-stone-50 p-2">
                  <div className="relative w-48 h-48 rounded-xl overflow-hidden bg-white">
                    <Image
                      src={imagePreview}
                      alt="Preview Referensi Frame"
                      fill
                      className="object-contain"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleRemoveImage}
                    className="absolute top-4 right-4 rounded-full bg-stone-900/80 p-1.5 text-white hover:bg-stone-900 transition-colors"
                    title="Hapus Foto"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <label className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-isy-line bg-stone-50/50 p-6 hover:bg-stone-50 cursor-pointer transition-colors">
                  <Upload className="h-8 w-8 text-isy-text-secondary mb-2" />
                  <span className="text-xs font-bold text-isy-ink">
                    Klik untuk memilih foto kacamata yang kamu cari
                  </span>
                  <span className="text-[11px] text-stone-500 mt-0.5">
                    Mendukung JPG, PNG, atau WebP (Maks. 8MB)
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>
              )}
            </div>

            {/* Notes */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1.5">
                Catatan Khusus (Opsional)
              </label>
              <input
                type="text"
                placeholder="Contoh: Butuh untuk wajah bulat / lebar, mau sekalian dipasang lensa minus 2.50"
                value={formData.notes}
                onChange={(e) =>
                  setFormData({ ...formData, notes: e.target.value })
                }
                className="w-full rounded-xl border border-isy-line bg-stone-50/50 px-3.5 py-2.5 text-sm text-isy-ink focus:border-isy-emerald focus:bg-white focus:outline-none transition-all"
              />
            </div>

            {/* Submit Button */}
            <div className="pt-4 border-t border-isy-line">
              <button
                type="submit"
                disabled={isSubmitting || isUploading}
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-isy-emerald hover:bg-isy-emerald-hover px-6 py-4 text-sm font-bold text-white shadow-md active:scale-98 transition-all disabled:opacity-60 cursor-pointer"
              >
                {isSubmitting || isUploading ? (
                  <span>Sedang Mengirim Permintaan...</span>
                ) : (
                  <span>Kirim Permintaan Model Frame</span>
                )}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
