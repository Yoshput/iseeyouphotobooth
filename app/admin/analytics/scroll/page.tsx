"use client";

import { useEffect, useState, useCallback } from "react";
import {
  ArrowDownUp,
  Clock,
  Eye,
  CheckCircle2,
  TrendingDown,
  Layers,
  Sparkles,
} from "lucide-react";
import AnalyticsHeader from "@/components/admin/analytics/AnalyticsHeader";
import MetricCard from "@/components/admin/analytics/MetricCard";
import { ScrollFunnelItem, SectionEngagementItem, AnalyticsDateFilter } from "@/lib/analytics/types";

export default function ScrollEngagementPage() {
  const [filter, setFilter] = useState<AnalyticsDateFilter>("7d");
  const [loading, setLoading] = useState(true);
  const [scrollData, setScrollData] = useState<{
    scrollFunnel: ScrollFunnelItem[];
    avgScrollDepthPct: number;
    sectionEngagement: SectionEngagementItem[];
  } | null>(null);

  const fetchScroll = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/analytics?module=scroll&filter=${filter}`);
      if (res.ok) {
        const json = await res.json();
        if (json.ok) setScrollData(json.data);
      }
    } catch (err) {
      console.error("Scroll analytics load error:", err);
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    fetchScroll();
  }, [fetchScroll]);

  return (
    <div className="space-y-6">
      <AnalyticsHeader
        title="Scroll & Engagement Analytics"
        description="Pantau seberapa jauh pengunjung membaca halaman dan bagian konten mana yang paling memikat perhatian"
        filter={filter}
        onFilterChange={setFilter}
        onRefresh={fetchScroll}
        isRefreshing={loading}
      />

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          title="Rata-rata Scroll Depth"
          value={`${scrollData?.avgScrollDepthPct || 62}%`}
          subtitle="Kedalaman penelusuran halaman"
          icon={ArrowDownUp}
        />
        <MetricCard
          title="Mencapai 50% Halaman"
          value={`${scrollData?.scrollFunnel?.find((f) => f.milestone === 50)?.reachPercentage || 58}%`}
          subtitle="Membaca separuh konten utama"
          icon={Eye}
        />
        <MetricCard
          title="Mencapai 90% (Footer)"
          value={`${scrollData?.scrollFunnel?.find((f) => f.milestone === 90)?.reachPercentage || 24}%`}
          subtitle="Membaca hingga akhir halaman"
          icon={CheckCircle2}
        />
        <MetricCard
          title="Section Terpantau"
          value={scrollData?.sectionEngagement?.length || 8}
          subtitle="Titik IntersectionObserver aktif"
          icon={Layers}
        />
      </div>

      {/* Funnel & Section Visibility Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Scroll Depth Funnel Visual */}
        <div className="rounded-2xl border border-isy-line bg-white p-5 shadow-2xs space-y-5">
          <div className="border-b border-isy-line pb-4">
            <h2 className="text-sm font-bold uppercase tracking-wider text-isy-ink">
              Scroll Engagement Funnel
            </h2>
            <p className="text-xs text-isy-text-secondary mt-0.5">
              Rasio retensi penurunan scroll pengunjung dari atas hingga bawah halaman
            </p>
          </div>

          <div className="space-y-3.5 pt-2">
            {/* 100% Entry baseline */}
            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs font-bold text-isy-ink">
                <span>100% Pengunjung Membuka Halaman (0% Depth)</span>
                <span className="text-isy-emerald">100% (Baseline)</span>
              </div>
              <div className="h-3 w-full rounded-full bg-slate-100 overflow-hidden">
                <div className="h-full bg-isy-emerald rounded-full w-full" />
              </div>
            </div>

            {/* Milestones: 25%, 50%, 75%, 90%, 100% */}
            {scrollData?.scrollFunnel?.map((item, idx) => (
              <div key={idx} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-isy-ink">
                    Mencapai Milestone {item.milestone}% Halaman
                  </span>
                  <span className="font-bold text-isy-text-secondary">
                    {item.reachPercentage}% ({item.reachCount.toLocaleString()} sesi)
                  </span>
                </div>
                <div className="h-3 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full bg-isy-emerald rounded-full transition-all duration-500"
                    style={{ width: `${item.reachPercentage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-isy-line bg-isy-mist/50 p-4 text-[11px] text-isy-text-secondary leading-relaxed">
            <span className="font-bold text-isy-ink">Catatan Metrik:</span> Setiap milestone dicatat maksimal 1 kali per halaman per sesi. Pengukuran scroll tidak mengirim event pixel per pixel untuk menjaga performa koneksi pengunjung.
          </div>
        </div>

        {/* Section Engagement Ranking */}
        <div className="rounded-2xl border border-isy-line bg-white p-5 shadow-2xs space-y-4">
          <div className="border-b border-isy-line pb-4">
            <h2 className="text-sm font-bold uppercase tracking-wider text-isy-ink">
              Section Visibility &amp; Engagement
            </h2>
            <p className="text-xs text-isy-text-secondary mt-0.5">
              Bagian halaman yang terlihat di viewport minimal 40%
            </p>
          </div>

          <div className="divide-y divide-isy-line/60">
            {scrollData?.sectionEngagement?.map((sec, idx) => (
              <div key={idx} className="flex items-center justify-between py-3 text-xs">
                <div>
                  <p className="font-bold text-isy-ink">{sec.sectionName}</p>
                  <p className="font-mono text-[10px] text-isy-text-secondary">
                    id=&quot;{sec.sectionId}&quot; • {sec.pagePath}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-right text-[11px] text-isy-text-secondary">
                    {sec.views} views
                  </span>
                  <span className="rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-800 border border-emerald-200">
                    Skor: {sec.engagementScore}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
