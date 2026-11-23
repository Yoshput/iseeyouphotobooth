"use client";

import { useEffect, useState, useCallback } from "react";
import {
  GitFork,
  LogIn,
  LogOut,
  ArrowRight,
  TrendingDown,
  CheckCircle,
  HelpCircle,
} from "lucide-react";
import AnalyticsHeader from "@/components/admin/analytics/AnalyticsHeader";
import MetricCard from "@/components/admin/analytics/MetricCard";
import { AnalyticsDateFilter } from "@/lib/analytics/types";

export default function UserJourneyPage() {
  const [filter, setFilter] = useState<AnalyticsDateFilter>("7d");
  const [loading, setLoading] = useState(true);
  const [journeyData, setJourneyData] = useState<any>(null);

  const fetchJourney = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/analytics?module=journey&filter=${filter}`);
      if (res.ok) {
        const json = await res.json();
        if (json.ok) setJourneyData(json.data);
      }
    } catch (err) {
      console.error("User journey analytics load error:", err);
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    fetchJourney();
  }, [fetchJourney]);

  return (
    <div className="space-y-6">
      <AnalyticsHeader
        title="User Journey & Funnel Paths"
        description="Petakan alur jelajah pengunjung dari halaman masuk (entry), transisi navigasi, hingga titik keluar (drop-off)"
        filter={filter}
        onFilterChange={setFilter}
        onRefresh={fetchJourney}
        isRefreshing={loading}
      />

      {/* Primary KPI row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <MetricCard
          title="Alur Utama Teridentifikasi"
          value={journeyData?.commonJourneys?.length || 3}
          subtitle="Jalur navigasi berpola kuat"
          icon={GitFork}
        />
        <MetricCard
          title="Halaman Masuk Terpopuler"
          value={journeyData?.topEntryPages?.[0]?.path || "/"}
          subtitle={`${journeyData?.topEntryPages?.[0]?.views || 0} sesi dimulai di sini`}
          icon={LogIn}
        />
        <MetricCard
          title="Halaman Keluar Terbanyak"
          value={journeyData?.topExitPages?.[0]?.path || "/download"}
          subtitle={`${journeyData?.topExitPages?.[0]?.exits || 0} sesi berakhir`}
          icon={LogOut}
        />
      </div>

      {/* Common Journey Pathways */}
      <div className="rounded-2xl border border-isy-line bg-white p-5 shadow-2xs space-y-5">
        <div className="border-b border-isy-line pb-4">
          <h2 className="text-sm font-bold uppercase tracking-wider text-isy-ink">
            Jalur Navigasi Pengunjung Paling Dominan (Common Paths)
          </h2>
          <p className="text-xs text-isy-text-secondary mt-0.5">
            Rangkaian halaman yang ditempuh pengunjung sebelum melakukan aksi konversi atau keluar
          </p>
        </div>

        <div className="space-y-4">
          {journeyData?.commonJourneys?.map((journey: any, idx: number) => (
            <div
              key={idx}
              className="rounded-xl border border-isy-line/80 bg-isy-mist/40 p-4 space-y-3"
            >
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <span className="font-black text-xs sm:text-sm text-isy-ink">
                  {idx + 1}. {journey.pathName}
                </span>
                <div className="flex items-center gap-2">
                  <span className="rounded-md bg-white border border-isy-line px-2 py-0.5 text-xs font-bold text-isy-text-secondary">
                    {journey.sessionCount} Sesi Terdeteksi
                  </span>
                  <span className="rounded-md bg-emerald-100 border border-emerald-200 px-2 py-0.5 text-xs font-bold text-emerald-800">
                    Konversi: {journey.conversionRate}%
                  </span>
                </div>
              </div>

              {/* Step Sequence Flow */}
              <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
                {journey.steps?.map((step: string, sIdx: number) => (
                  <div key={sIdx} className="flex items-center gap-2">
                    <span className="rounded-lg bg-white border border-isy-line px-3 py-1.5 font-bold text-isy-emerald shadow-2xs">
                      {step}
                    </span>
                    {sIdx < journey.steps.length - 1 && (
                      <ArrowRight className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Entry vs Exit Pages Columns */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Entry Pages */}
        <div className="rounded-2xl border border-isy-line bg-white p-5 shadow-2xs space-y-4">
          <div className="border-b border-isy-line pb-4 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold uppercase tracking-wider text-isy-ink">
                Halaman Masuk Pertama (Entry Pages)
              </h2>
              <p className="text-xs text-isy-text-secondary mt-0.5">
                Halaman tempat awal mula sesi dibuka
              </p>
            </div>
            <LogIn className="h-5 w-5 text-isy-emerald" />
          </div>

          <div className="divide-y divide-isy-line/60">
            {journeyData?.topEntryPages?.map((page: any, idx: number) => (
              <div key={idx} className="flex items-center justify-between py-3 text-xs">
                <span className="font-mono font-bold text-isy-ink">{page.path}</span>
                <span className="font-black text-isy-emerald">{page.views} Sesi Masuk</span>
              </div>
            ))}
          </div>
        </div>

        {/* Exit Pages */}
        <div className="rounded-2xl border border-isy-line bg-white p-5 shadow-2xs space-y-4">
          <div className="border-b border-isy-line pb-4 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold uppercase tracking-wider text-isy-ink">
                Halaman Keluar Terakhir (Exit Pages)
              </h2>
              <p className="text-xs text-isy-text-secondary mt-0.5">
                Halaman saat sesi berakhir tanpa navigasi lebih lanjut
              </p>
            </div>
            <LogOut className="h-5 w-5 text-rose-600" />
          </div>

          <div className="divide-y divide-isy-line/60">
            {journeyData?.topExitPages?.map((page: any, idx: number) => (
              <div key={idx} className="flex items-center justify-between py-3 text-xs">
                <span className="font-mono font-bold text-isy-ink">{page.path}</span>
                <span className="font-black text-rose-600">{page.exits} Sesi Selesai</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
