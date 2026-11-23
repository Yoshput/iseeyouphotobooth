"use client";

import { useState } from "react";
import Image from "next/image";
import {
  Sliders,
  Check,
  AlertCircle,
  QrCode,
  CreditCard,
  MessageSquare,
  Truck,
  ShieldCheck,
} from "lucide-react";
import { MarketplaceSettings } from "@/lib/marketplace/types";

interface AdminSettingsClientProps {
  initialSettings: MarketplaceSettings;
}

export default function AdminSettingsClient({
  initialSettings,
}: AdminSettingsClientProps) {
  const [settings, setSettings] = useState<MarketplaceSettings>(initialSettings);
  const [isSaving, setIsSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setErrorMsg("");
    setSuccessMsg("");

    try {
      const res = await fetch("/api/admin/marketplace/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ settings }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Gagal menyimpan pengaturan.");
      }

      setSettings(data.settings);
      setSuccessMsg("Pengaturan toko marketplace berhasil disimpan!");
      setTimeout(() => setSuccessMsg(""), 3000);
    } catch (err: any) {
      setErrorMsg(err.message || "Terjadi kesalahan.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-xl sm:text-2xl font-black text-isy-emerald">
          Pengaturan Toko Marketplace
        </h1>
        <p className="text-xs text-isy-text-secondary mt-0.5">
          Konfigurasi rekening pembayaran resmi, QRIS toko, nomor WhatsApp CS, dan tarif dasar pengiriman kurir.
        </p>
      </div>

      {successMsg && (
        <div className="flex items-center gap-2 rounded-xl bg-emerald-50 border border-emerald-200 p-3.5 text-xs font-bold text-emerald-800">
          <Check className="h-4 w-4 text-isy-green-bright shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="flex items-center gap-2 rounded-xl bg-red-50 border border-red-200 p-3.5 text-xs font-bold text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        {/* Section 1: Pembayaran QRIS & Bank BCA */}
        <div className="rounded-3xl border border-isy-line bg-white p-5 sm:p-6 shadow-xs space-y-5">
          <div className="flex items-center gap-2.5 border-b border-isy-line/80 pb-3">
            <CreditCard className="h-5 w-5 text-isy-emerald" />
            <div>
              <h2 className="text-sm font-bold text-isy-ink">Metode Pembayaran Resmi Toko</h2>
              <p className="text-[11px] text-stone-500">
                Data pembayaran ini akan ditampilkan kepada pelanggan di halaman checkout &amp; pembayaran.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Bank BCA */}
            <div className="space-y-3 rounded-2xl bg-[#FAF7F0] p-4 border border-isy-line/80 text-xs">
              <span className="font-bold text-isy-emerald uppercase tracking-wider text-[11px] block">
                Transfer Bank BCA
              </span>

              <div>
                <label className="font-semibold text-isy-ink block mb-1">Nomor Rekening BCA *</label>
                <input
                  type="text"
                  required
                  value={settings.bcaAccountNumber}
                  onChange={(e) =>
                    setSettings({ ...settings, bcaAccountNumber: e.target.value.trim() })
                  }
                  className="w-full rounded-xl border border-isy-line bg-white px-3 py-2 font-mono font-bold text-isy-ink text-sm"
                />
              </div>

              <div>
                <label className="font-semibold text-isy-ink block mb-1">Nama Pemilik Rekening *</label>
                <input
                  type="text"
                  required
                  value={settings.bcaAccountName}
                  onChange={(e) =>
                    setSettings({ ...settings, bcaAccountName: e.target.value })
                  }
                  className="w-full rounded-xl border border-isy-line bg-white px-3 py-2 font-bold text-isy-ink uppercase"
                />
              </div>
            </div>

            {/* QRIS Statis */}
            <div className="space-y-3 rounded-2xl bg-[#FAF7F0] p-4 border border-isy-line/80 text-xs">
              <span className="font-bold text-isy-emerald uppercase tracking-wider text-[11px] block">
                QRIS Statis Toko
              </span>

              <div>
                <label className="font-semibold text-isy-ink block mb-1">Nama Merchant QRIS *</label>
                <input
                  type="text"
                  required
                  value={settings.qrisMerchantName}
                  onChange={(e) =>
                    setSettings({ ...settings, qrisMerchantName: e.target.value })
                  }
                  className="w-full rounded-xl border border-isy-line bg-white px-3 py-2 font-bold uppercase text-isy-ink"
                />
              </div>

              <div>
                <label className="font-semibold text-isy-ink block mb-1">Path Gambar QRIS</label>
                <input
                  type="text"
                  required
                  value={settings.qrisImageUrl}
                  onChange={(e) =>
                    setSettings({ ...settings, qrisImageUrl: e.target.value })
                  }
                  className="w-full rounded-xl border border-isy-line bg-white px-3 py-2 font-mono text-[11px]"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Section 2: Kontak CS & Batas Waktu Pembayaran */}
        <div className="rounded-3xl border border-isy-line bg-white p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2.5 border-b border-isy-line/80 pb-3">
            <MessageSquare className="h-5 w-5 text-isy-emerald" />
            <div>
              <h2 className="text-sm font-bold text-isy-ink">Customer Service &amp; Kebijakan Toko</h2>
              <p className="text-[11px] text-stone-500">
                Pusat penerima konfirmasi pesanan via WhatsApp dan batas waktu transfer.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="font-bold text-isy-ink block mb-1">
                Nomor WhatsApp CS Marketplace (Format 62...) *
              </label>
              <input
                type="text"
                required
                value={settings.csWhatsappNumber}
                onChange={(e) =>
                  setSettings({ ...settings, csWhatsappNumber: e.target.value.replace(/[^\d]/g, "") })
                }
                className="w-full rounded-xl border border-isy-line px-3 py-2 font-mono text-sm font-bold text-isy-emerald"
                placeholder="628214601328"
              />
              <span className="text-[10.5px] text-stone-400 block mt-1">
                Gunakan awalan 62 tanpa spasi atau tanda hubung.
              </span>
            </div>

            <div>
              <label className="font-bold text-isy-ink block mb-1">
                Batas Waktu Pembayaran (Jam) *
              </label>
              <input
                type="number"
                required
                min="1"
                max="72"
                value={settings.paymentTimeoutHours}
                onChange={(e) =>
                  setSettings({ ...settings, paymentTimeoutHours: Number(e.target.value) })
                }
                className="w-full rounded-xl border border-isy-line px-3 py-2 font-mono text-sm font-bold"
              />
              <span className="text-[10.5px] text-stone-400 block mt-1">
                Waktu tunggu sebelum pesanan yang belum dibayar kedaluwarsa.
              </span>
            </div>
          </div>
        </div>

        {/* Section 3: Tarif Pengiriman Hybrid */}
        <div className="rounded-3xl border border-isy-line bg-white p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2.5 border-b border-isy-line/80 pb-3">
            <Truck className="h-5 w-5 text-isy-emerald" />
            <div>
              <h2 className="text-sm font-bold text-isy-ink">Pengiriman Hybrid (Manual &amp; API-Ready)</h2>
              <p className="text-[11px] text-stone-500">
                Saat ini berjalan dalam Mode Manual dengan tarif flat default dan gratis ongkir minimal belanja.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="font-bold text-isy-ink block mb-1">Mode Pengiriman</label>
              <select
                value={settings.shippingMode}
                onChange={(e) =>
                  setSettings({ ...settings, shippingMode: e.target.value as any })
                }
                className="w-full rounded-xl border border-isy-line px-3 py-2 text-xs font-semibold bg-[#FAF7F0]"
              >
                <option value="manual">Manual (CS Input Resi &amp; Ongkir)</option>
                <option value="api" disabled>
                  API Provider (Memerlukan Akun Kurir - Phase 8)
                </option>
              </select>
            </div>

            <div>
              <label className="font-bold text-isy-ink block mb-1">Tarif Ongkir Standar (Rp)</label>
              <input
                type="number"
                min="0"
                step="1000"
                value={settings.manualShippingFee}
                onChange={(e) =>
                  setSettings({ ...settings, manualShippingFee: Number(e.target.value) })
                }
                className="w-full rounded-xl border border-isy-line px-3 py-2 font-mono font-bold text-isy-emerald"
              />
            </div>

            <div>
              <label className="font-bold text-isy-ink block mb-1">Ambang Gratis Ongkir (Rp)</label>
              <input
                type="number"
                min="0"
                step="10000"
                value={settings.freeShippingThreshold}
                onChange={(e) =>
                  setSettings({ ...settings, freeShippingThreshold: Number(e.target.value) })
                }
                className="w-full rounded-xl border border-isy-line px-3 py-2 font-mono font-bold text-isy-emerald"
              />
            </div>
          </div>
        </div>

        {/* Submit Action */}
        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={isSaving}
            className="flex items-center gap-2 rounded-xl bg-isy-emerald px-6 py-3 text-xs font-bold text-white shadow-md hover:bg-isy-emerald-hover active:scale-95 disabled:opacity-50 transition-all touch-manipulation min-h-[44px]"
          >
            <Check className="h-4 w-4" />
            <span>{isSaving ? "Menyimpan Perubahan..." : "Simpan Semua Pengaturan Toko"}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
