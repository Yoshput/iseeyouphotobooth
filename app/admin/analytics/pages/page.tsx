"use client";

import Link from "next/link";

import { useEffect, useState, useCallback, useMemo } from "react";
import {
  FileText,
  Search,
  Filter,
  AlertTriangle,
  CheckCircle2,
  HelpCircle,
  TrendingDown,
  Clock,
  ArrowUpDown,
  ExternalLink,
  Download,
  Info,
} from "lucide-react";
import AnalyticsHeader from "@/components/admin/analytics/AnalyticsHeader";
import { PagePerformanceItem, AnalyticsDateFilter, PageStatus } from "@/lib/analytics/types";

export default function PopularPagesPage() {
  const [filter, setFilter] = useState<AnalyticsDateFilter>("7d");
  const [loading, setLoading] = useState(true);
  const [pages, setPages] = useState<PagePerformanceItem[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [sortField, setSortField] = useState<keyof PagePerformanceItem>("views");
  const [sortAsc, setSortAsc] = useState(false);

  const fetchPages = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/analytics?module=pages&filter=${filter}`);
      if (res.ok) {
        const json = await res.json();
        if (json.ok) setPages(json.data);
      }
    } catch (err) {
      console.error("Popular pages load error:", err);
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    fetchPages();
  }, [fetchPages]);

  const handleExportCsv = () => {
    window.location.href = `/api/admin/analytics?module=pages&filter=${filter}&export=csv`;
  };

  // Filtered & Sorted Pages
  const filteredPages = useMemo(() => {
    return pages
      .filter((p) => {
        const matchesSearch =
          p.path.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.category.toLowerCase().includes(searchQuery.toLowerCase());

        if (!matchesSearch) return false;
        if (statusFilter === "ALL") return true;
        if (statusFilter === "ZERO_VISIT") return p.status === "ZERO_VISIT";
        if (statusFilter === "LOW_TRAFFIC") return p.status === "LOW_TRAFFIC";
        if (statusFilter === "HIGH_EXIT") return p.exitRate > 70 && p.views > 0;
        if (statusFilter === "CONVERTING") return p.conversions > 0;
        return p.status === statusFilter;
      })
      .sort((a, b) => {
        const valA = a[sortField];
        const valB = b[sortField];
        if (typeof valA === "number" && typeof valB === "number") {
          return sortAsc ? valA - valB : valB - valA;
        }
        return sortAsc
          ? String(valA).localeCompare(String(valB))
          : String(valB).localeCompare(String(valA));
      });
  }, [pages, searchQuery, statusFilter, sortField, sortAsc]);

  const toggleSort = (field: keyof PagePerformanceItem) => {
    if (sortField === field) {
      setSortAsc((prev) => !prev);
    } else {
      setSortField(field);
      setSortAsc(false);
    }
  };

  const getStatusBadge = (status: PageStatus, exitRate: number) => {
    switch (status) {
      case "ZERO_VISIT":
        return (
          <span className="inline-flex items-center gap-1 rounded-md bg-rose-50 px-2 py-0.5 text-[10.5px] font-bold text-rose-700 border border-rose-200">
            <AlertTriangle className="h-3 w-3" />
            <span>ZERO VISIT</span>
          </span>
        );
      case "LOW_TRAFFIC":
        return (
          <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-2 py-0.5 text-[10.5px] font-bold text-amber-700 border border-amber-200">
            <Clock className="h-3 w-3" />
            <span>LOW TRAFFIC</span>
          </span>
        );
      case "NOT_TRACKED":
        return (
          <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-[10.5px] font-bold text-slate-600 border border-slate-200">
            <HelpCircle className="h-3 w-3" />
            <span>NOT TRACKED</span>
          </span>
        );
      case "INCOMPLETE":
        return (
          <span className="inline-flex items-center gap-1 rounded-md bg-blue-50 px-2 py-0.5 text-[10.5px] font-bold text-blue-700 border border-blue-200">
            <Info className="h-3 w-3" />
            <span>INCOMPLETE</span>
          </span>
        );
      case "NORMAL":
      default:
        if (exitRate > 75) {
          return (
            <span className="inline-flex items-center gap-1 rounded-md bg-orange-50 px-2 py-0.5 text-[10.5px] font-bold text-orange-700 border border-orange-200">
              <TrendingDown className="h-3 w-3" />
              <span>HIGH EXIT</span>
            </span>
          );
        }
        return (
          <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-[10.5px] font-bold text-emerald-700 border border-emerald-200">
            <CheckCircle2 className="h-3 w-3" />
            <span>NORMAL</span>
          </span>
        );
    }
  };

  const zeroVisitCount = pages.filter((p) => p.status === "ZERO_VISIT").length;
  const lowTrafficCount = pages.filter((p) => p.status === "LOW_TRAFFIC").length;

  return (
    <div className="space-y-6">
      <AnalyticsHeader
        title="Popular Pages & Page Performance"
        description="Analisis mendalam lalu lintas per halaman, deteksi Zero-Visit, dan rekomendasi optimasi konversi"
        filter={filter}
        onFilterChange={setFilter}
        onRefresh={fetchPages}
        onExportCsv={handleExportCsv}
        isRefreshing={loading}
      />

      {/* Zero Visit / Attention Alert Banner */}
      {(zeroVisitCount > 0 || lowTrafficCount > 0) && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 sm:p-5 text-amber-950 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-xl bg-amber-100 text-amber-800 shrink-0 mt-0.5">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold">Deteksi Performa Halaman Perlu Perhatian</h3>
              <p className="text-xs text-amber-900/80 mt-0.5">
                Ditemukan <span className="font-bold text-rose-700">{zeroVisitCount} halaman Zero Visit</span> dan{" "}
                <span className="font-bold text-amber-800">{lowTrafficCount} halaman Low Traffic</span> pada periode ini.
                Periksa rekomendasi pada tabel di bawah.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setStatusFilter("ZERO_VISIT")}
            className="shrink-0 rounded-xl bg-amber-800 px-3.5 py-2 text-xs font-bold text-white hover:bg-amber-900 transition-all cursor-pointer"
          >
            Lihat Halaman Zero Visit
          </button>
        </div>
      )}

      {/* Search & Quick Status Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        {/* Search Input */}
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-isy-text-secondary" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari URL path, nama halaman, atau kategori..."
            className="w-full rounded-xl border border-isy-line bg-white pl-10 pr-4 py-2 text-xs font-medium text-isy-ink placeholder:text-isy-text-secondary focus:border-isy-emerald focus:outline-none"
          />
        </div>

        {/* Status Filter Buttons */}
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: "ALL", label: "Semua Halaman" },
            { id: "ZERO_VISIT", label: `Zero Visit (${zeroVisitCount})` },
            { id: "LOW_TRAFFIC", label: `Low Traffic (${lowTrafficCount})` },
            { id: "HIGH_EXIT", label: "Tinggi Exit" },
            { id: "CONVERTING", label: "Menghasilkan Konversi" },
          ].map((btn) => (
            <button
              key={btn.id}
              onClick={() => setStatusFilter(btn.id)}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                statusFilter === btn.id
                  ? "bg-isy-emerald text-white shadow-2xs"
                  : "bg-white border border-isy-line text-isy-text-secondary hover:bg-isy-mist hover:text-isy-ink"
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>
      </div>

      {/* Pages Table */}
      <div className="rounded-2xl border border-isy-line bg-white shadow-2xs overflow-hidden">
        <div className="overflow-x-auto admin-scrollbar">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-isy-line bg-isy-mist/50 text-[11px] font-bold uppercase tracking-wider text-isy-text-secondary">
                <th className="py-3 px-4">Halaman &amp; Kategori</th>
                <th
                  onClick={() => toggleSort("views")}
                  className="py-3 px-3 cursor-pointer hover:text-isy-emerald"
                >
                  <div className="flex items-center gap-1">
                    <span>Views</span>
                    <ArrowUpDown className="h-3 w-3" />
                  </div>
                </th>
                <th
                  onClick={() => toggleSort("uniqueVisitors")}
                  className="py-3 px-3 cursor-pointer hover:text-isy-emerald"
                >
                  <div className="flex items-center gap-1">
                    <span>Unique</span>
                    <ArrowUpDown className="h-3 w-3" />
                  </div>
                </th>
                <th
                  onClick={() => toggleSort("avgActiveTimeSeconds")}
                  className="py-3 px-3 cursor-pointer hover:text-isy-emerald"
                >
                  <div className="flex items-center gap-1">
                    <span>Waktu Aktif</span>
                    <ArrowUpDown className="h-3 w-3" />
                  </div>
                </th>
                <th
                  onClick={() => toggleSort("avgScrollDepth")}
                  className="py-3 px-3 cursor-pointer hover:text-isy-emerald"
                >
                  <div className="flex items-center gap-1">
                    <span>Scroll Depth</span>
                    <ArrowUpDown className="h-3 w-3" />
                  </div>
                </th>
                <th
                  onClick={() => toggleSort("exitRate")}
                  className="py-3 px-3 cursor-pointer hover:text-isy-emerald"
                >
                  <div className="flex items-center gap-1">
                    <span>Exit Rate</span>
                    <ArrowUpDown className="h-3 w-3" />
                  </div>
                </th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-4">Rekomendasi Tindakan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-isy-line/60">
              {filteredPages.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-isy-text-secondary">
                    Tidak ada halaman yang cocok dengan filter yang dipilih.
                  </td>
                </tr>
              ) : (
                filteredPages.map((page, idx) => (
                  <tr key={idx} className="hover:bg-isy-mist/30 transition-colors">
                    {/* Page & Category */}
                    <td className="py-3 px-4 max-w-xs">
                      <div className="flex items-center gap-2">
                        <Link
                          href={page.path}
                          target="_blank"
                          className="font-bold text-isy-ink hover:text-isy-emerald transition-colors line-clamp-1"
                        >
                          {page.name}
                        </Link>
                        <ExternalLink className="h-3 w-3 text-isy-text-secondary shrink-0" />
                      </div>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="font-mono text-[10px] text-isy-text-secondary truncate">
                          {page.path}
                        </span>
                        <span className="rounded bg-isy-mist px-1.5 py-0.2 text-[9px] font-bold text-isy-emerald border border-isy-line">
                          {page.category}
                        </span>
                      </div>
                    </td>

                    {/* Views */}
                    <td className="py-3 px-3 font-black text-isy-ink">
                      {page.views.toLocaleString()}
                    </td>

                    {/* Unique Visitors */}
                    <td className="py-3 px-3 font-semibold text-isy-text-secondary">
                      {page.uniqueVisitors.toLocaleString()}
                    </td>

                    {/* Active Time */}
                    <td className="py-3 px-3 font-semibold text-isy-text-secondary">
                      {page.avgActiveTimeSeconds > 0 ? `${page.avgActiveTimeSeconds}s` : "-"}
                    </td>

                    {/* Scroll Depth */}
                    <td className="py-3 px-3 font-semibold text-isy-text-secondary">
                      {page.views > 0 ? `${page.avgScrollDepth}%` : "-"}
                    </td>

                    {/* Exit Rate */}
                    <td className="py-3 px-3 font-semibold">
                      <span className={page.exitRate > 75 ? "text-orange-600 font-bold" : "text-isy-text-secondary"}>
                        {page.views > 0 ? `${page.exitRate}%` : "-"}
                      </span>
                    </td>

                    {/* Status */}
                    <td className="py-3 px-3 whitespace-nowrap">
                      {getStatusBadge(page.status, page.exitRate)}
                    </td>

                    {/* Recommendation */}
                    <td className="py-3 px-4 text-xs text-isy-ink/80 leading-relaxed max-w-sm">
                      {page.recommendation || "-"}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
