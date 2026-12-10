"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  CalendarCheck,
  MessageCircle,
  FileCheck,
  TrendingUp,
  ArrowRight,
} from "lucide-react";
import AnalyticsHeader from "@/components/admin/analytics/AnalyticsHeader";
import MetricCard from "@/components/admin/analytics/MetricCard";
import { BookingConversionMetrics, AnalyticsDateFilter } from "@/lib/analytics/types";

export default function BookingConversionsPage() {
  const [filter, setFilter] = useState<AnalyticsDateFilter>("7d");
  const [loading, setLoading] = useState(true);
  const [metrics, setMetrics] = useState<BookingConversionMetrics | null>(null);

  const fetchConversionMetrics = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/analytics?module=conversions&filter=${filter}`);
      if (res.ok) {
        const json = await res.json();
        if (json.ok) setMetrics(json.data);
      }
    } catch (err) {
      console.error("Booking conversion analytics load error:", err);
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    fetchConversionMetrics();
  }, [fetchConversionMetrics]);

  return (
    <div className="space-y-6">
      <AnalyticsHeader
        title="Booking & Conversion Analytics"
        description="Analisis konversi formulir pendaftaran antrian cek mata gratis dan konsultasi WhatsApp cabang"
        filter={filter}
        onFilterChange={setFilter}
        onRefresh={fetchConversionMetrics}
        isRefreshing={loading}
      />

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          title="Booking Antrian Cek Mata"
          value={metrics?.bookingSubmissions || 0}
          subtitle="Form antrian tersubmit"
          icon={CalendarCheck}
        />
        <MetricCard
          title="Konsultasi WhatsApp"
          value={metrics?.whatsappConsultations || 0}
          subtitle="Klik hubungi CS Cabang"
          icon={MessageCircle}
        />
        <MetricCard
          title="Form Booking Dibuka"
          value={metrics?.bookingFormOpens || 0}
          subtitle="Modal antrian diakses"
          icon={FileCheck}
        />
        <MetricCard
          title="Rasio Uji Coba -> Tanya"
          value={`${metrics?.tryOnToInquiryRate ?? 0}%`}
          subtitle="Dari AR lanjut ke konsultasi"
          icon={TrendingUp}
        />
      </div>

      {/* Funnel & Branch Breakdown */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Conversion Funnel */}
        <div className="rounded-2xl border border-isy-line bg-white p-5 shadow-2xs space-y-4">
          <div className="border-b border-isy-line pb-4">
            <h2 className="text-sm font-bold uppercase tracking-wider text-isy-ink">
              Corong Konversi Pelanggan (Conversion Funnel)
            </h2>
            <p className="text-xs text-isy-text-secondary mt-0.5">
              Alur perpindahan pengunjung dari melihat katalog/layanan hingga booking
            </p>
          </div>

          <div className="space-y-4 pt-2">
            {metrics?.funnelSteps?.map((step, idx) => (
              <div key={idx} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-isy-ink">
                    {idx + 1}. {step.name}
                  </span>
                  <span className="font-black text-isy-emerald">
                    {step.count} Interaksi
                  </span>
                </div>
                <div className="h-3 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full bg-isy-emerald rounded-full transition-all duration-500"
                    style={{
                      width: `${Math.max(15, 100 - idx * 30)}%`,
                    }}
                  />
                </div>
                {step.dropRate > 0 && (
                  <p className="text-[10px] text-isy-text-secondary">
                    Drop-off: {step.dropRate}% dari langkah sebelumnya
                  </p>
                )}
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-isy-line bg-isy-mist/50 p-4 text-[11px] text-isy-text-secondary leading-relaxed">
            <span className="font-bold text-isy-ink">Definisi Validasi Bisnis:</span> Klik tombol WhatsApp dicatat sebagai &quot;Awal Konsultasi (Lead)&quot;, bukan transaksi selesai. Transaksi final dikonfirmasi secara langsung oleh Refraksionis Optisi di toko fisik.
          </div>
        </div>

        {/* Branch Preference Breakdown */}
        <div className="rounded-2xl border border-isy-line bg-white p-5 shadow-2xs space-y-4">
          <div className="border-b border-isy-line pb-4">
            <h2 className="text-sm font-bold uppercase tracking-wider text-isy-ink">
              Distribusi Pemilihan 4 Cabang Resmi
            </h2>
            <p className="text-xs text-isy-text-secondary mt-0.5">
              Cabang tujuan yang dipilih pelanggan saat reservasi jadwal cek mata
            </p>
          </div>

          <div className="space-y-3 pt-1">
            {[
              { name: "Cabang 1: Purwokerto (Pusat)", pct: metrics?.branchBreakdown?.purwokerto ?? 0, color: "bg-isy-emerald" },
              { name: "Cabang 2: Cilacap", pct: metrics?.branchBreakdown?.cilacap ?? 0, color: "bg-emerald-600" },
              { name: "Cabang 3: Purbalingga", pct: metrics?.branchBreakdown?.purbalingga ?? 0, color: "bg-emerald-500" },
              { name: "Cabang 4: Wonosobo", pct: metrics?.branchBreakdown?.wonosobo ?? 0, color: "bg-emerald-400" },
            ].map((branch, idx) => (
              <div key={idx} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-isy-ink">{branch.name}</span>
                  <span className="font-black text-isy-emerald">{branch.pct}%</span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className={`h-full ${branch.color} rounded-full transition-all`}
                    style={{ width: `${branch.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 rounded-xl border border-isy-line p-4 space-y-2.5 text-xs bg-white">
            <p className="font-bold text-isy-ink">Data Antrian Cek Mata Riil &amp; Per Kota:</p>
            <p className="text-isy-text-secondary">
              Lihat daftar pelanggan yang sudah mendaftar antrian cek mata (termasuk dari Website, Shopee, Marketplace &amp; Promo) lengkap dengan filter kota dan periode.
            </p>
            <Link
              href="/admin/antrian"
              className="inline-flex items-center gap-1.5 rounded-lg bg-isy-emerald px-3 py-1.5 text-xs font-bold text-white hover:bg-isy-emerald/90 transition-colors"
            >
              <span>Kelola Antrian Cek Mata</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
