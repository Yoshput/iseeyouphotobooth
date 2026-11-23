/**
 * lib/analytics/types.ts
 * Type definitions for Optik I See You first-party website analytics and telemetry.
 */

export type DeviceType = "mobile" | "tablet" | "desktop";
export type TrafficSource =
  | "direct"
  | "google"
  | "instagram"
  | "tiktok"
  | "whatsapp"
  | "ads"
  | "referral";

export type ConsentStatus = "accepted" | "rejected" | "anonymous";

export type PageStatus =
  | "NORMAL"
  | "ZERO_VISIT"
  | "NOT_TRACKED"
  | "INCOMPLETE"
  | "LOW_TRAFFIC";

export type AnalyticsDateFilter =
  | "today"
  | "yesterday"
  | "7d"
  | "30d"
  | "this_month"
  | "last_month"
  | "custom";

export interface AnalyticsVisitor {
  visitorId: string;
  firstSeenAt: string;
  lastSeenAt: string;
  deviceType: DeviceType;
  browser?: string;
  os?: string;
  consentStatus: ConsentStatus;
  totalSessions: number;
  totalPageviews: number;
}

export interface AnalyticsSession {
  sessionId: string;
  visitorId: string;
  startedAt: string;
  endedAt?: string;
  lastHeartbeatAt: string;
  durationSeconds: number;
  activeSeconds: number;
  pageviewsCount: number;
  entryPage: string;
  exitPage?: string;
  referrer?: string;
  trafficSource: TrafficSource;
  deviceType: DeviceType;
  browser?: string;
  os?: string;
  isBounce: boolean;
}

export interface AnalyticsEvent {
  eventId: string; // unique ID for idempotency
  sessionId: string;
  visitorId: string;
  eventName: string;
  pagePath: string;
  elementId?: string;
  elementText?: string;
  sectionId?: string;
  scrollDepth?: number;
  metadata?: Record<string, unknown>;
  occurredAt: string;
}

export interface PagePerformanceItem {
  path: string;
  name: string;
  category: string; // e.g. "Core", "Katalog", "Produk", "AR", "Photobooth", "Blog", "Layanan"
  views: number;
  uniqueVisitors: number;
  sessions: number;
  avgActiveTimeSeconds: number;
  avgScrollDepth: number;
  exits: number;
  exitRate: number; // percentage
  conversions: number; // bookings + WA clicks
  status: PageStatus;
  statusReason?: string;
  recommendation?: string;
}

export interface ClickHeatmapItem {
  elementId: string;
  elementText?: string;
  pagePath: string;
  sectionId?: string;
  clickCount: number;
  uniqueClickers: number;
  deviceBreakdown: { mobile: number; tablet: number; desktop: number };
  clickThroughRate?: number;
}

export interface ScrollFunnelItem {
  milestone: 25 | 50 | 75 | 90 | 100;
  reachCount: number;
  reachPercentage: number;
}

export interface SectionEngagementItem {
  sectionId: string;
  sectionName: string;
  pagePath: string;
  views: number;
  avgViewDurationSeconds: number;
  engagementScore: number; // 0-100
}

export interface JourneyPathStep {
  pagePath: string;
  stepNumber: number;
  visitors: number;
  dropOffRate: number;
}

export interface CommonJourney {
  pathName: string;
  steps: string[];
  sessionCount: number;
  conversionRate: number;
}

export interface ArTryOnMetrics {
  totalSessions: number;
  uniqueSessions: number;
  pageViews: number;
  cameraGranted: number;
  cameraDenied: number;
  cameraReady: number;
  frameSelectedCount: number;
  completedCount: number;
  failedCount: number;
  productInquiries: number;
  completionRate: number;
  failureRate: number;
  topSelectedFrames: Array<{ frameId: string; frameName: string; count: number }>;
  deviceBreakdown: { mobile: number; tablet: number; desktop: number };
  dailyTrend: Array<{ date: string; sessions: number; completed: number }>;
}

export interface PhotoboothMetrics {
  totalSessions: number;
  uniqueSessions: number;
  pageViews: number;
  cameraReady: number;
  capturedCount: number;
  compositesCompleted: number;
  uploadsCompleted: number;
  qrGenerated: number;
  downloadsCompleted: number;
  printsClicked: number;
  sessionsCompleted: number;
  sessionsFailed: number;
  completionRate: number;
  deviceBreakdown: { mobile: number; tablet: number; desktop: number };
  usageTrend: Array<{ date: string; sessions: number; downloads: number }>;
}

export interface BookingConversionMetrics {
  totalInteractions: number;
  bookingFormOpens: number;
  bookingSubmissions: number;
  whatsappConsultations: number;
  catalogInquiries: number;
  tryOnToInquiryRate: number;
  funnelSteps: Array<{ name: string; count: number; dropRate: number }>;
  branchBreakdown: Record<string, number>;
}

export interface CloudflareTelemetry {
  available: boolean;
  httpRequests: number;
  bandwidthBytes: number;
  cacheHitRatio: number;
  cacheHits: number;
  cacheMisses: number;
  securityThreats: number;
  lastSyncAt: string;
  topPaths: Array<{ path: string; requests: number }>;
}

export interface DailyAggregateRecord {
  date: string; // YYYY-MM-DD
  activeVisitors: number;
  uniqueVisitors: number;
  newVisitors: number;
  returningVisitors: number;
  sessionsCount: number;
  pageviewsCount: number;
  totalClicks: number;
  avgActiveTimeSeconds: number;
  pagesPerSession: number;
  bounceRate: number;
  topPages: Array<{ path: string; views: number; uniqueVisitors: number }>;
  topReferrers: Array<{ source: string; count: number }>;
  deviceBreakdown: { desktop: number; mobile: number; tablet: number };
  popularFrames: Array<{ frameId: string; frameName: string; count: number }>;
  tryonSessions: number;
  photoboothSessions: number;
  bookingClicks: number;
  whatsappClicks: number;
  updatedAt: string;
}

export interface OverviewMetrics {
  activeVisitorsNow: number;
  visitorsToday: number;
  pageviewsToday: number;
  clicksToday: number;
  visitorsChangePct: number;
  pageviewsChangePct: number;
  avgActiveTimeMinutes: number;
  bounceRatePct: number;
  sevenDaysTraffic: Array<{ date: string; visitors: number; pageviews: number }>;
  topPagesSummary: Array<{ path: string; name: string; views: number }>;
  arSessionsSummary: number;
  photoboothSessionsSummary: number;
  bookingInteractionsSummary: number;
}
