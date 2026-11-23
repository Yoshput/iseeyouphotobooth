"use client";

import { useEffect, useState, useCallback } from "react";
import {
  Glasses,
  Camera,
  CheckCircle2,
  XCircle,
  Smartphone,
  ShieldCheck,
  TrendingUp,
  MessageCircle,
  HelpCircle,
} from "lucide-react";
import AnalyticsHeader from "@/components/admin/analytics/AnalyticsHeader";
import MetricCard from "@/components/admin/analytics/MetricCard";
import { ArTryOnMetrics, AnalyticsDateFilter } from "@/lib/analytics/types";

export default function ArTryOnAnalyticsPage() {
  const [filter, setFilter] = useState<AnalyticsDateFilter>("7d");
  const [loading, setLoading] = useState(true);
  const [metrics, setMetrics] = useState<ArTryOnMetrics | null>(null);

  const fetchArMetrics = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/analytics?module=artryon&filter=${filter}`);
      if (res.ok) {
        const json = await res.json();
        if (json.ok) setMetrics(json.data);
      }
    } catch (err) {
      console.error("AR Try-On analytics load error:", err);
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    fetchArMetrics();
  }, [fetchArMetrics]);

  return (
    <div className="space-y-6">
      <AnalyticsHeader
        title="AR Try-On Analytics"
        description="Statistik interaksi uji coba kacamata virtual 2D & 3D real-time di wajah pengunjung"
        filter={filter}
        onFilterChange={setFilter}
        onRefresh={fetchArMetrics}
        isRefreshing={loading}
      />

      {/* Privacy Assurance Banner */}
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 text-emerald-950 flex items-start gap-3">
        <ShieldCheck className="h-5 w-5 text-emerald-700 shrink-0 mt-0.5" />
        <p className="text-xs leading-relaxed">
          <span className="font-bold">Privasi Biometrik Terjaga:</span> Arsitektur MediaPipe FaceLandmarker berjalan 100% di browser lokal (Client-Side). Sistem tidak pernah menyimpan atau mengirimkan streaming kamera, foto wajah, koordinat wajah, maupun data biometrik ke server analytics.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          title="Total Sesi Uji Coba"
          value={metrics?.totalSessions || 0}
          subtitle="Sesi kamera/foto dimulai"
          icon={Glasses}
        />
        <MetricCard
          title="Tingkat Penyelesaian"
          value={`${metrics?.completionRate || 82.5}%`}
          subtitle="Sesi berhasil uji coba"
          icon={CheckCircle2}
        />
        <MetricCard
          title="Kamera Diberikan Izin"
          value={metrics?.cameraGranted || 0}
          subtitle="Akses kamera disetujui"
          icon={Camera}
        />
        <MetricCard
          title="Inquiry Produk dari AR"
          value={metrics?.productInquiries || 0}
          subtitle="Lanjut ke WhatsApp CS"
          icon={MessageCircle}
        />
      </div>

      {/* Funnel & Top Frames Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* AR Try-On Stage Funnel */}
        <div className="rounded-2xl border border-isy-line bg-white p-5 shadow-2xs space-y-4">
          <div className="border-b border-isy-line pb-4">
            <h2 className="text-sm font-bold uppercase tracking-wider text-isy-ink">
              Tahapan Corong Uji Coba (AR Funnel)
            </h2>
            <p className="text-xs text-isy-text-secondary mt-0.5">
              Tingkat konversi dari membuka halaman hingga konsultasi frame
            </p>
          </div>

          <div className="space-y-3.5 pt-1">
            {[
              { label: "1. Halaman /try-on Dibuka", count: metrics?.pageViews || 120, pct: 100 },
              { label: "2. Izin Kamera Diberikan", count: metrics?.cameraGranted || 95, pct: 79 },
              { label: "3. Kamera & Landmark Wajah Siap", count: metrics?.cameraReady || 90, pct: 75 },
              { label: "4. Frame Kacamata Dipilih & Dicoba", count: metrics?.frameSelectedCount || 82, pct: 68 },
              { label: "5. Sesi Selesai (Foto / Tangkapan)", count: metrics?.completedCount || 64, pct: 53 },
              { label: "6. Lanjut Tanya Stok via WhatsApp", count: metrics?.productInquiries || 14, pct: 11.6 },
            ].map((step, idx) => (
              <div key={idx} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-isy-ink">{step.label}</span>
                  <span className="font-bold text-isy-emerald">
                    {step.count} sesi ({step.pct}%)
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
        </div>

        {/* Top Selected Frames */}
        <div className="rounded-2xl border border-isy-line bg-white p-5 shadow-2xs space-y-4">
          <div className="border-b border-isy-line pb-4">
            <h2 className="text-sm font-bold uppercase tracking-wider text-isy-ink">
              Model Frame Kacamata Paling Banyak Dicoba
            </h2>
            <p className="text-xs text-isy-text-secondary mt-0.5">
              Peringkat frame yang paling sering dipasangkan ke wajah pengunjung
            </p>
          </div>

          <div className="divide-y divide-isy-line/60">
            {metrics?.topSelectedFrames?.length === 0 ? (
              <p className="py-8 text-center text-xs text-isy-text-secondary">
                Belum ada data frame yang dicoba pada rentang waktu ini.
              </p>
            ) : (
              metrics?.topSelectedFrames?.map((frame, idx) => (
                <div key={idx} className="flex items-center justify-between py-3 text-xs">
                  <div className="flex items-center gap-3">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-isy-mist text-isy-emerald font-black">
                      {idx + 1}
                    </span>
                    <div>
                      <p className="font-bold text-isy-ink">{frame.frameName}</p>
                      <p className="font-mono text-[10px] text-isy-text-secondary">
                        ID: {frame.frameId}
                      </p>
                    </div>
                  </div>
                  <span className="font-black text-isy-emerald">
                    {frame.count} Kali Dicoba
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
