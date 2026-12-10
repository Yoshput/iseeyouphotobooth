"use client";

import { useEffect, useState, useCallback } from "react";
import {
  Camera,
  Layers,
  QrCode,
  Download,
  Printer,
  CheckCircle2,
  XCircle,
  Smartphone,
  UploadCloud,
  TrendingUp,
} from "lucide-react";
import AnalyticsHeader from "@/components/admin/analytics/AnalyticsHeader";
import MetricCard from "@/components/admin/analytics/MetricCard";
import { PhotoboothMetrics, AnalyticsDateFilter } from "@/lib/analytics/types";

export default function PhotoboothAnalyticsPage() {
  const [filter, setFilter] = useState<AnalyticsDateFilter>("7d");
  const [loading, setLoading] = useState(true);
  const [metrics, setMetrics] = useState<PhotoboothMetrics | null>(null);

  const fetchPhotoboothMetrics = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/analytics?module=photobooth&filter=${filter}`);
      if (res.ok) {
        const json = await res.json();
        if (json.ok) setMetrics(json.data);
      }
    } catch (err) {
      console.error("Photobooth analytics load error:", err);
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    fetchPhotoboothMetrics();
  }, [fetchPhotoboothMetrics]);

  return (
    <div className="space-y-6">
      <AnalyticsHeader
        title="Photobooth Analytics"
        description="Analisis aktivitas pemotretan interaktif, pembuatan kolase frame, dan distribusi download hasil foto"
        filter={filter}
        onFilterChange={setFilter}
        onRefresh={fetchPhotoboothMetrics}
        isRefreshing={loading}
      />

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          title="Total Sesi Photobooth"
          value={metrics?.totalSessions || 0}
          subtitle="Sesi kamera diaktifkan"
          icon={Camera}
        />
        <MetricCard
          title="Kolase Selesai (Composite)"
          value={metrics?.compositesCompleted || 0}
          subtitle="Foto berhasil digabung frame"
          icon={Layers}
        />
        <MetricCard
          title="QR Code Dibuat"
          value={metrics?.qrGenerated || 0}
          subtitle="Tautan download di-generate"
          icon={QrCode}
        />
        <MetricCard
          title="Download Foto Aktual"
          value={metrics?.downloadsCompleted || 0}
          subtitle="File tersimpan ke perangkat"
          icon={Download}
        />
      </div>

      {/* Conversion Funnel & Technical Status */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Photobooth Funnel */}
        <div className="rounded-2xl border border-isy-line bg-white p-5 shadow-2xs space-y-4">
          <div className="border-b border-isy-line pb-4">
            <h2 className="text-sm font-bold uppercase tracking-wider text-isy-ink">
              Corong Alur Photobooth (Photobooth Funnel)
            </h2>
            <p className="text-xs text-isy-text-secondary mt-0.5">
              Tingkat keberhasilan dari persiapan kamera hingga file foto diunduh
            </p>
          </div>

          <div className="space-y-3.5 pt-1">
            {[
              { label: "1. Membuka Halaman Photobooth", count: metrics?.pageViews ?? 0, pct: 100 },
              { label: "2. Kamera Siap (Feed Aktif)", count: metrics?.cameraReady ?? 0, pct: metrics?.pageViews ? Math.round(((metrics?.cameraReady ?? 0) / metrics.pageViews) * 100) : 0 },
              { label: "3. Jepretan Foto (Captured)", count: metrics?.capturedCount ?? 0, pct: metrics?.pageViews ? Math.round(((metrics?.capturedCount ?? 0) / metrics.pageViews) * 100) : 0 },
              { label: "4. Komposit Kolase Frame Selesai", count: metrics?.compositesCompleted ?? 0, pct: metrics?.pageViews ? Math.round(((metrics?.compositesCompleted ?? 0) / metrics.pageViews) * 100) : 0 },
              { label: "5. Upload Foto ke Cloud Selesai", count: metrics?.uploadsCompleted ?? 0, pct: metrics?.pageViews ? Math.round(((metrics?.uploadsCompleted ?? 0) / metrics.pageViews) * 100) : 0 },
              { label: "6. QR Code Tampil di Layar", count: metrics?.qrGenerated ?? 0, pct: metrics?.pageViews ? Math.round(((metrics?.qrGenerated ?? 0) / metrics.pageViews) * 100) : 0 },
              { label: "7. Download File oleh Pengunjung", count: metrics?.downloadsCompleted ?? 0, pct: metrics?.pageViews ? Math.round(((metrics?.downloadsCompleted ?? 0) / metrics.pageViews) * 100) : 0 },
            ].map((step, idx) => (
              <div key={idx} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-isy-ink">{step.label}</span>
                  <span className="font-bold text-isy-emerald">
                    {step.count} ({step.pct}%)
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full bg-isy-emerald rounded-full transition-all duration-500"
                    style={{ width: `${step.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 text-[11px] text-amber-950 leading-relaxed">
            <span className="font-bold">Integritas Metrik:</span> Sesuai standar, pembuatan QR Code (Tahap 6) tidak disamakan dengan Pengunduhan Aktual (Tahap 7). Hanya aksi download file nyata dari halaman /download yang dihitung sebagai download completed.
          </div>
        </div>

        {/* Device Distribution & Technical Output */}
        <div className="rounded-2xl border border-isy-line bg-white p-5 shadow-2xs space-y-5">
          <div className="border-b border-isy-line pb-4">
            <h2 className="text-sm font-bold uppercase tracking-wider text-isy-ink">
              Distribusi Perangkat &amp; Fitur Tambahan
            </h2>
            <p className="text-xs text-isy-text-secondary mt-0.5">
              Statistik pemanfaatan mode event dan pencetakan
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-isy-line bg-isy-mist/50 p-4">
              <Printer className="h-5 w-5 text-isy-emerald mb-2" />
              <p className="text-xs font-bold text-isy-text-secondary">Klik Cetak Fisik</p>
              <p className="text-2xl font-black text-isy-ink mt-1">
                {metrics?.printsClicked || 0}
              </p>
              <p className="text-[11px] text-isy-text-secondary mt-1">Via QZ Tray / Print</p>
            </div>

            <div className="rounded-xl border border-isy-line bg-isy-mist/50 p-4">
              <XCircle className="h-5 w-5 text-rose-600 mb-2" />
              <p className="text-xs font-bold text-isy-text-secondary">Sesi Dibatalkan / Gagal</p>
              <p className="text-2xl font-black text-isy-ink mt-1">
                {metrics?.sessionsFailed || 0}
              </p>
              <p className="text-[11px] text-rose-600 font-semibold mt-1">Retake / Keluar awal</p>
            </div>
          </div>

          <div className="rounded-xl border border-isy-line bg-white p-4 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-isy-ink">
              Rasio Penggunaan Perangkat
            </h4>
            <div className="flex items-center justify-between text-xs text-isy-text-secondary">
              <span>Mobile Smartphone</span>
              <span className="font-bold text-isy-ink">
                {metrics?.deviceBreakdown?.mobile || 65}%
              </span>
            </div>
            <div className="flex items-center justify-between text-xs text-isy-text-secondary">
              <span>Kiosk Tablet Event</span>
              <span className="font-bold text-isy-ink">
                {metrics?.deviceBreakdown?.tablet || 15}%
              </span>
            </div>
            <div className="flex items-center justify-between text-xs text-isy-text-secondary">
              <span>Laptop / Desktop</span>
              <span className="font-bold text-isy-ink">
                {metrics?.deviceBreakdown?.desktop || 20}%
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
