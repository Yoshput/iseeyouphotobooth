"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  FileText,
  MousePointer,
  ArrowDownUp,
  GitFork,
  Glasses,
  Camera,
  CheckCircle,
  Database,
  Calendar,
  RefreshCw,
  Download,
} from "lucide-react";
import { AnalyticsDateFilter } from "@/lib/analytics/types";

interface AnalyticsHeaderProps {
  title: string;
  description: string;
  filter: AnalyticsDateFilter;
  onFilterChange: (filter: AnalyticsDateFilter) => void;
  activeVisitorsNow?: number;
  onRefresh?: () => void;
  onExportCsv?: () => void;
  isRefreshing?: boolean;
}

const ANALYTICS_TABS = [
  { href: "/admin/analytics", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/analytics/traffic", label: "Traffic & Visitors", icon: Users },
  { href: "/admin/analytics/pages", label: "Popular Pages", icon: FileText },
  { href: "/admin/analytics/clicks", label: "Click & CTA", icon: MousePointer },
  { href: "/admin/analytics/scroll", label: "Scroll & Engagement", icon: ArrowDownUp },
  { href: "/admin/analytics/journey", label: "User Journey", icon: GitFork },
  { href: "/admin/analytics/ar-tryon", label: "AR Try-On", icon: Glasses },
  { href: "/admin/analytics/photobooth", label: "Photobooth", icon: Camera },
  { href: "/admin/analytics/conversions", label: "Booking & Conversion", icon: CheckCircle },
  { href: "/admin/analytics/sources", label: "Data Sources & Tracking", icon: Database },
];

export default function AnalyticsHeader({
  title,
  description,
  filter,
  onFilterChange,
  activeVisitorsNow = 0,
  onRefresh,
  onExportCsv,
  isRefreshing = false,
}: AnalyticsHeaderProps) {
  const pathname = usePathname();

  return (
    <div className="space-y-5">
      {/* Top Bar: Title & Global Actions */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight text-isy-ink sm:text-3xl">
              {title}
            </h1>
            {/* Live Active Visitors Badge */}
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800 shadow-2xs">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-600"></span>
              </span>
              <span>{activeVisitorsNow} Pengunjung Aktif</span>
            </div>
          </div>
          <p className="mt-1 text-xs sm:text-sm text-isy-text-secondary">
            {description} • <span className="font-medium text-isy-ink">WIB (Asia/Jakarta)</span>
          </p>
        </div>

        {/* Global Controls: Period Filter & Actions */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Period Dropdown */}
          <div className="flex items-center gap-1.5 rounded-xl border border-isy-line bg-white px-2.5 py-1.5 shadow-2xs">
            <Calendar className="h-4 w-4 text-isy-text-secondary" />
            <select
              value={filter}
              onChange={(e) => onFilterChange(e.target.value as AnalyticsDateFilter)}
              aria-label="Filter periode waktu analitik"
              className="bg-transparent text-xs font-semibold text-isy-ink outline-none cursor-pointer"
            >
              <option value="today">Hari Ini (Today)</option>
              <option value="yesterday">Kemarin (Yesterday)</option>
              <option value="7d">7 Hari Terakhir</option>
              <option value="30d">30 Hari Terakhir</option>
              <option value="this_month">Bulan Ini</option>
              <option value="last_month">Bulan Lalu</option>
            </select>
          </div>

          {/* Refresh Button */}
          {onRefresh && (
            <button
              type="button"
              onClick={onRefresh}
              disabled={isRefreshing}
              title="Perbarui data"
              aria-label="Perbarui data analitik"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-isy-line bg-white text-isy-text-secondary hover:bg-isy-mist hover:text-isy-emerald transition-all shadow-2xs disabled:opacity-50"
            >
              <RefreshCw className={`h-4 w-4 ${isRefreshing ? "animate-spin text-isy-emerald" : ""}`} />
            </button>
          )}

          {/* CSV Export Button */}
          {onExportCsv && (
            <button
              type="button"
              onClick={onExportCsv}
              className="inline-flex items-center gap-1.5 rounded-xl border border-isy-line bg-white px-3 py-2 text-xs font-semibold text-isy-emerald hover:bg-isy-mist hover:border-isy-emerald transition-all shadow-2xs"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Ekspor CSV</span>
            </button>
          )}
        </div>
      </div>

      {/* Horizontal Nav Tabs for 10 Analytics Subpages */}
      <div className="border-b border-isy-line">
        <nav className="flex space-x-1 overflow-x-auto pb-2 admin-scrollbar">
          {ANALYTICS_TABS.map((tab) => {
            const isActive =
              tab.href === "/admin/analytics"
                ? pathname === "/admin/analytics"
                : pathname?.startsWith(tab.href);
            const Icon = tab.icon;

            return (
              <Link
                key={tab.href}
                href={tab.href}
                className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition-all ${
                  isActive
                    ? "bg-isy-emerald text-white shadow-2xs"
                    : "text-isy-text-secondary hover:bg-isy-mist hover:text-isy-ink"
                }`}
              >
                <Icon className={`h-3.5 w-3.5 ${isActive ? "text-white" : "text-isy-text-secondary"}`} />
                <span>{tab.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
