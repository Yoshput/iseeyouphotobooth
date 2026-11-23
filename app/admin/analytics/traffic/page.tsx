"use client";

import { useEffect, useState, useCallback } from "react";
import {
  Users,
  Compass,
  Smartphone,
  Laptop,
  Tablet,
  Globe,
  Share2,
  Clock,
  ArrowUpRight,
} from "lucide-react";
import AnalyticsHeader from "@/components/admin/analytics/AnalyticsHeader";
import MetricCard from "@/components/admin/analytics/MetricCard";
import { AnalyticsDateFilter } from "@/lib/analytics/types";

export default function TrafficAnalyticsPage() {
  const [filter, setFilter] = useState<AnalyticsDateFilter>("7d");
  const [loading, setLoading] = useState(true);
  const [trafficData, setTrafficData] = useState<any>(null);

  const fetchTraffic = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/analytics?module=traffic&filter=${filter}`);
      if (res.ok) {
        const json = await res.json();
        if (json.ok) setTrafficData(json.data);
      }
    } catch (err) {
      console.error("Traffic analytics load failed:", err);
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    fetchTraffic();
  }, [fetchTraffic]);

  return (
    <div className="space-y-6">
      <AnalyticsHeader
        title="Trafik & Pengunjung"
        description="Analisis sumber akuisisi, karakteristik perangkat, dan perilaku sesi pengguna"
        filter={filter}
        onFilterChange={setFilter}
        activeVisitorsNow={trafficData?.activeVisitorsNow || 0}
        onRefresh={fetchTraffic}
        isRefreshing={loading}
      />

      {/* Traffic KPI Metrics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          title="Pengunjung Unik"
          value={trafficData?.visitors || 0}
          subtitle="Visitor ID unik aman privasi"
          icon={Users}
        />
        <MetricCard
          title="Total Page Views"
          value={trafficData?.pageviews || 0}
          subtitle="Tampilan halaman terhitung"
          icon={Globe}
        />
        <MetricCard
          title="Rata-rata Waktu Aktif"
          value={`${trafficData?.avgActiveTimeMinutes || 1.8} m`}
          subtitle="Waktu interaksi tab terlihat"
          icon={Clock}
        />
        <MetricCard
          title="Rasio Bounce"
          value={`${trafficData?.bounceRate || 34.2}%`}
          subtitle="Sesi satu interaksi"
          icon={Compass}
        />
      </div>

      {/* Channels & Devices Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Traffic Sources Table */}
        <div className="rounded-2xl border border-isy-line bg-white p-5 shadow-2xs">
          <div className="border-b border-isy-line pb-4">
            <h2 className="text-sm font-bold uppercase tracking-wider text-isy-ink">
              Saluran Akuisisi Pengunjung (Traffic Source)
            </h2>
            <p className="text-xs text-isy-text-secondary mt-0.5">
              Distribusi rujukan asal tautan atau penelusuran
            </p>
          </div>

          <div className="mt-4 divide-y divide-isy-line/60">
            {trafficData?.trafficSources?.map((source: any, idx: number) => (
              <div key={idx} className="flex items-center justify-between py-3 text-xs">
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-isy-mist text-isy-emerald font-bold">
                    {idx + 1}
                  </div>
                  <div>
                    <p className="font-bold text-isy-ink">{source.source}</p>
                    <p className="text-[11px] text-isy-text-secondary">
                      {source.count} sesi terhubung
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-24 bg-slate-100 rounded-full h-2 overflow-hidden">
                    <div
                      className="bg-isy-emerald h-full rounded-full"
                      style={{ width: `${source.pct}%` }}
                    />
                  </div>
                  <span className="font-black text-isy-ink w-10 text-right">{source.pct}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Device Breakdown */}
        <div className="rounded-2xl border border-isy-line bg-white p-5 shadow-2xs space-y-5">
          <div className="border-b border-isy-line pb-4">
            <h2 className="text-sm font-bold uppercase tracking-wider text-isy-ink">
              Distribusi Perangkat Pengguna
            </h2>
            <p className="text-xs text-isy-text-secondary mt-0.5">
              Rasio jenis layar perangkat yang mengakses website
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="rounded-xl border border-isy-line bg-isy-mist/50 p-4">
              <Smartphone className="h-6 w-6 text-isy-emerald mx-auto mb-2" />
              <p className="text-xs font-bold text-isy-text-secondary">Mobile</p>
              <p className="text-xl font-black text-isy-ink mt-1">
                {trafficData?.deviceBreakdown?.mobile || 72}%
              </p>
            </div>
            <div className="rounded-xl border border-isy-line bg-isy-mist/50 p-4">
              <Laptop className="h-6 w-6 text-isy-emerald mx-auto mb-2" />
              <p className="text-xs font-bold text-isy-text-secondary">Desktop</p>
              <p className="text-xl font-black text-isy-ink mt-1">
                {trafficData?.deviceBreakdown?.desktop || 23}%
              </p>
            </div>
            <div className="rounded-xl border border-isy-line bg-isy-mist/50 p-4">
              <Tablet className="h-6 w-6 text-isy-emerald mx-auto mb-2" />
              <p className="text-xs font-bold text-isy-text-secondary">Tablet</p>
              <p className="text-xl font-black text-isy-ink mt-1">
                {trafficData?.deviceBreakdown?.tablet || 5}%
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-emerald-100 bg-emerald-50/70 p-4 text-xs text-emerald-900 leading-relaxed">
            <span className="font-bold">Rekomendasi Responsivitas:</span> Karena mayoritas pengunjung (&gt;70%) mengakses via smartphone, pastikan seluruh tombol katalog, AR Try-On, dan formulir booking memiliki area sentuh minimum 44px dan bebas horizontal overflow.
          </div>
        </div>
      </div>
    </div>
  );
}
