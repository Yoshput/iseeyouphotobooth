"use client";

import { useState } from "react";
import {
  Eye,
  Plus,
  Edit2,
  Trash2,
  Check,
  X,
  Sparkles,
  AlertCircle,
  Tag,
} from "lucide-react";
import { LensOption } from "@/lib/marketplace/types";

interface AdminLensesClientProps {
  initialLenses: LensOption[];
}

export default function AdminLensesClient({
  initialLenses,
}: AdminLensesClientProps) {
  const [lenses, setLenses] = useState<LensOption[]>(initialLenses);
  const [editingLens, setEditingLens] = useState<Partial<LensOption> | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [featureInput, setFeatureInput] = useState("");

  const handleOpenCreate = () => {
    setErrorMsg("");
    setFeatureInput("");
    setEditingLens({
      id: `lens-${Date.now()}`,
      name: "",
      type: "single_vision",
      description: "",
      price: 150000,
      features: ["Lapisan Anti Pantul", "Tahan Gores"],
      badge: "Pilihan Populer",
      isActive: true,
      sortOrder: lenses.length + 1,
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (l: LensOption) => {
    setErrorMsg("");
    setFeatureInput("");
    setEditingLens(JSON.parse(JSON.stringify(l)));
    setIsModalOpen(true);
  };

  const handleAddFeature = () => {
    if (!featureInput.trim() || !editingLens) return;
    const currentFeats = editingLens.features || [];
    setEditingLens({
      ...editingLens,
      features: [...currentFeats, featureInput.trim()],
    });
    setFeatureInput("");
  };

  const handleRemoveFeature = (idx: number) => {
    if (!editingLens || !editingLens.features) return;
    setEditingLens({
      ...editingLens,
      features: editingLens.features.filter((_, i) => i !== idx),
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingLens?.name || editingLens.price === undefined) {
      setErrorMsg("Nama lensa dan harga wajib diisi!");
      return;
    }

    setIsSaving(true);
    setErrorMsg("");

    try {
      const res = await fetch("/api/admin/marketplace/lenses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lens: editingLens }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Gagal menyimpan opsi lensa.");
      }

      setLenses((prev) => {
        const idx = prev.findIndex((l) => l.id === data.lens.id);
        if (idx >= 0) {
          const updated = [...prev];
          updated[idx] = data.lens;
          return updated;
        }
        return [...prev, data.lens];
      });

      setSuccessMsg("Opsi lensa berhasil disimpan!");
      setTimeout(() => setSuccessMsg(""), 3000);
      setIsModalOpen(false);
    } catch (err: any) {
      setErrorMsg(err.message || "Terjadi kesalahan saat menyimpan.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Hapus opsi lensa "${name}"?`)) return;

    try {
      const res = await fetch(`/api/admin/marketplace/lenses?id=${id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Gagal menghapus.");
      }

      setLenses((prev) => prev.filter((l) => l.id !== id));
      setSuccessMsg(`Lensa "${name}" berhasil dihapus.`);
      setTimeout(() => setSuccessMsg(""), 3000);
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleToggleActive = async (l: LensOption) => {
    const updated = { ...l, isActive: !l.isActive };
    try {
      const res = await fetch("/api/admin/marketplace/lenses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lens: updated }),
      });
      if (res.ok) {
        setLenses((prev) => prev.map((item) => (item.id === l.id ? updated : item)));
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-isy-emerald">
            Paket Lensa Resep Digital
          </h1>
          <p className="text-xs text-isy-text-secondary mt-0.5">
            Atur pilihan opsi lensa kacamata resmi, biaya tambahan (*add-on*), dan fitur proteksi untuk checkout pelanggan.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenCreate}
          className="flex items-center justify-center gap-2 rounded-xl bg-isy-emerald px-4 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-isy-emerald-hover transition-all active:scale-95 touch-manipulation self-start sm:self-auto min-h-[42px]"
        >
          <Plus className="h-4 w-4" />
          <span>+ Tambah Opsi Lensa</span>
        </button>
      </div>

      {successMsg && (
        <div className="flex items-center gap-2 rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs font-bold text-emerald-800">
          <Check className="h-4 w-4 text-isy-green-bright" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Grid of Lenses */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {lenses.map((lens) => (
          <div
            key={lens.id}
            className={`flex flex-col justify-between rounded-2xl border bg-white p-5 shadow-xs transition-all ${
              lens.isActive ? "border-isy-line" : "border-stone-200 bg-stone-50/70 opacity-75"
            }`}
          >
            <div>
              <div className="flex items-start justify-between gap-2 mb-2">
                <span className="rounded-md bg-isy-mist px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-isy-emerald border border-isy-line">
                  {lens.badge || "Paket Lensa"}
                </span>
                <span className="text-sm font-black text-isy-emerald font-mono">
                  {lens.price === 0 ? "Rp 0" : `+Rp ${lens.price.toLocaleString("id-ID")}`}
                </span>
              </div>

              <h3 className="text-sm font-bold text-isy-ink mb-1">{lens.name}</h3>
              <p className="text-xs text-isy-text-secondary leading-relaxed mb-3">
                {lens.description}
              </p>

              {lens.features && lens.features.length > 0 && (
                <ul className="space-y-1 text-xs text-stone-600 border-t border-isy-line/60 pt-2.5 mb-3">
                  {lens.features.map((feat, fIdx) => (
                    <li key={fIdx} className="flex items-center gap-1.5 text-[11.5px]">
                      <Check className="h-3 w-3 text-isy-green-bright shrink-0" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="flex items-center justify-between border-t border-isy-line/60 pt-3">
              <button
                type="button"
                onClick={() => handleToggleActive(lens)}
                className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-bold ${
                  lens.isActive
                    ? "bg-emerald-100 text-emerald-800"
                    : "bg-stone-200 text-stone-600"
                }`}
              >
                {lens.isActive ? "Aktif di Checkout" : "Nonaktif"}
              </button>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => handleOpenEdit(lens)}
                  className="rounded-lg p-1.5 text-isy-emerald hover:bg-isy-mist transition-colors"
                  title="Edit lensa"
                >
                  <Edit2 className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(lens.id, lens.name)}
                  className="rounded-lg p-1.5 text-stone-400 hover:text-red-600 transition-colors"
                  title="Hapus lensa"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Edit / Create Modal */}
      {isModalOpen && editingLens && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => setIsModalOpen(false)}
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
          />

          <div className="relative w-full max-w-lg rounded-3xl border border-isy-line bg-white shadow-2xl p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-isy-line pb-3 mb-4">
              <h2 className="text-base font-black text-isy-emerald">
                {editingLens.id?.startsWith("lens-") && !editingLens.name
                  ? "Tambah Opsi Lensa Baru"
                  : "Edit Opsi Lensa"}
              </h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="text-stone-400 hover:text-stone-600 p-1"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {errorMsg && (
              <div className="mb-4 flex items-center gap-2 rounded-xl bg-red-50 border border-red-200 p-3 text-xs text-red-700">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <div>
                <label className="font-bold text-isy-ink block mb-1">Nama Paket Lensa *</label>
                <input
                  type="text"
                  required
                  value={editingLens.name || ""}
                  onChange={(e) => setEditingLens({ ...editingLens, name: e.target.value })}
                  placeholder="Contoh: Lensa Blueray Protection (Anti Radiasi Layar)"
                  className="w-full rounded-xl border border-isy-line px-3 py-2 text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-isy-ink block mb-1">Biaya Tambahan (Rp) *</label>
                  <input
                    type="number"
                    required
                    min="0"
                    step="1000"
                    value={editingLens.price || 0}
                    onChange={(e) =>
                      setEditingLens({ ...editingLens, price: Number(e.target.value) })
                    }
                    className="w-full rounded-xl border border-isy-line px-3 py-2 font-mono font-bold text-isy-emerald text-xs"
                  />
                </div>

                <div>
                  <label className="font-bold text-isy-ink block mb-1">Badge Tampilan</label>
                  <input
                    type="text"
                    value={editingLens.badge || ""}
                    onChange={(e) => setEditingLens({ ...editingLens, badge: e.target.value })}
                    placeholder="Best Seller / Favorit"
                    className="w-full rounded-xl border border-isy-line px-3 py-2 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-isy-ink block mb-1">Tipe Lensa</label>
                <select
                  value={editingLens.type || "single_vision"}
                  onChange={(e) => setEditingLens({ ...editingLens, type: e.target.value as any })}
                  className="w-full rounded-xl border border-isy-line px-3 py-2 text-xs"
                >
                  <option value="frame_only">Frame Only (Tanpa Lensa)</option>
                  <option value="single_vision">Single Vision Standar (CRMC)</option>
                  <option value="blueray">Blueray Protection (Anti Sinar Biru)</option>
                  <option value="photochromic">Photochromic Transition (Bunglon)</option>
                  <option value="antifog">Antifog Blueray (Anti Embun)</option>
                  <option value="bifocal_progressive">Progresif / 2 Fokus (Multifokal)</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-isy-ink block mb-1">Deskripsi Lengkap</label>
                <textarea
                  rows={3}
                  value={editingLens.description || ""}
                  onChange={(e) => setEditingLens({ ...editingLens, description: e.target.value })}
                  placeholder="Jelaskan keunggulan dan manfaat lensa bagi pelanggan..."
                  className="w-full rounded-xl border border-isy-line px-3 py-2 text-xs"
                />
              </div>

              {/* Features List */}
              <div className="border-t border-isy-line pt-3 space-y-2">
                <label className="font-bold text-isy-emerald uppercase tracking-wider text-[11px] block">
                  Daftar Poin Fitur Lensa
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={featureInput}
                    onChange={(e) => setFeatureInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleAddFeature();
                      }
                    }}
                    placeholder="Contoh: 100% Proteksi UV400"
                    className="flex-1 rounded-xl border border-isy-line px-3 py-1.5 text-xs"
                  />
                  <button
                    type="button"
                    onClick={handleAddFeature}
                    className="rounded-xl bg-isy-mist px-3 py-1.5 font-bold text-isy-emerald border border-isy-line"
                  >
                    + Tambah
                  </button>
                </div>

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {(editingLens.features || []).map((f, i) => (
                    <span
                      key={i}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#FAF7F0] border border-isy-line px-2.5 py-1 text-[11px] text-isy-ink font-medium"
                    >
                      <span>{f}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveFeature(i)}
                        className="text-stone-400 hover:text-red-500"
                      >
                        ✕
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              {/* Status Toggle */}
              <div className="border-t border-isy-line pt-3">
                <label className="flex items-center gap-2 cursor-pointer font-bold text-isy-ink">
                  <input
                    type="checkbox"
                    checked={editingLens.isActive ?? true}
                    onChange={(e) => setEditingLens({ ...editingLens, isActive: e.target.checked })}
                    className="h-4 w-4 rounded text-isy-emerald"
                  />
                  <span>Aktifkan Opsi Lensa Ini di Toko</span>
                </label>
              </div>

              <div className="flex justify-end gap-2 border-t border-isy-line pt-4">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-xl border border-isy-line px-4 py-2 font-bold text-stone-600 hover:bg-isy-mist"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="rounded-xl bg-isy-emerald px-5 py-2 font-bold text-white shadow-xs hover:bg-isy-emerald-hover active:scale-95 disabled:opacity-50"
                >
                  {isSaving ? "Menyimpan..." : "Simpan Paket Lensa"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
