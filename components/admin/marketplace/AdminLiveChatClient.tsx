"use client";

import { useState, useEffect, useRef } from "react";
import {
  MessageSquare,
  Search,
  Send,
  Loader2,
  Check,
  CheckCheck,
  User,
  ShoppingBag,
  RefreshCw,
  Phone,
  Clock,
  ExternalLink,
  Volume2,
  VolumeX,
  ArrowLeft,
  Archive,
  ArchiveRestore,
  Trash2,
} from "lucide-react";
import { ChatSession, ChatMessage } from "@/lib/marketplace/chatTypes";
import ConfirmModal from "@/components/admin/ConfirmModal";

function playAdminNotificationChime() {
  try {
    if (typeof window === "undefined") return;
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    const now = ctx.currentTime;
    
    // Note 1: C5
    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    osc1.type = "sine";
    osc1.frequency.setValueAtTime(523.25, now);
    gain1.gain.setValueAtTime(0.15, now);
    gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    osc1.connect(gain1);
    gain1.connect(ctx.destination);
    osc1.start(now);
    osc1.stop(now + 0.2);

    // Note 2: G5
    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.type = "sine";
    osc2.frequency.setValueAtTime(783.99, now + 0.1);
    gain2.gain.setValueAtTime(0.18, now + 0.1);
    gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
    osc2.connect(gain2);
    gain2.connect(ctx.destination);
    osc2.start(now + 0.1);
    osc2.stop(now + 0.4);
  } catch {
    // Ignore audio restrictions
  }
}

interface AdminLiveChatClientProps {
  initialSessions?: ChatSession[];
}

export default function AdminLiveChatClient({
  initialSessions = [],
}: AdminLiveChatClientProps) {
  const [sessions, setSessions] = useState<ChatSession[]>(initialSessions);
  const [activeSessionId, setActiveSessionId] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState("");
  const [inputText, setInputText] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [isLoading, setIsLoading] = useState(initialSessions.length === 0);
  const [unreadTotal, setUnreadTotal] = useState(() =>
    initialSessions.reduce((acc, s) => (s.archived ? acc : acc + (s.unreadByCs || 0)), 0)
  );
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [viewTab, setViewTab] = useState<"active" | "archived">("active");
  const [sessionToDelete, setSessionToDelete] = useState<ChatSession | null>(null);
  const [isMutating, setIsMutating] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const lastUnreadRef = useRef(0);
  const isFetchingRef = useRef(false);

  // Fetch all chat sessions
  const fetchSessions = async (silent = false) => {
    if (silent && isFetchingRef.current) return;
    isFetchingRef.current = true;
    if (!silent) setIsLoading(true);
    try {
      const res = await fetch("/api/admin/marketplace/chat", {
        cache: "no-store",
      });
      if (!res.ok) return;
      const data = await res.json();
      if (data.success && Array.isArray(data.sessions)) {
        setSessions(data.sessions);
        setUnreadTotal(data.unreadCount || 0);

        // Sound alert if new unread incoming message
        if (data.unreadCount > lastUnreadRef.current && soundEnabled) {
          playAdminNotificationChime();
        }
        lastUnreadRef.current = data.unreadCount || 0;
      }
    } catch (err) {
      console.error("Failed to load chat sessions:", err);
    } finally {
      isFetchingRef.current = false;
      if (!silent) setIsLoading(false);
    }
  };

  useEffect(() => {
    if (initialSessions.length === 0) {
      fetchSessions();
    }

    let interval: ReturnType<typeof setInterval> | null = null;
    const startPolling = () => {
      if (interval) clearInterval(interval);
      if (typeof document !== "undefined" && document.hidden) return;
      // Poll every 5s only when tab is active & visible
      interval = setInterval(() => fetchSessions(true), 5000);
    };

    startPolling();

    const handleVisibilityOrFocus = () => {
      if (typeof document === "undefined" || !document.hidden) {
        fetchSessions(true);
        startPolling();
      } else if (interval) {
        clearInterval(interval);
        interval = null;
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityOrFocus);
    window.addEventListener("focus", handleVisibilityOrFocus);

    return () => {
      if (interval) clearInterval(interval);
      document.removeEventListener("visibilitychange", handleVisibilityOrFocus);
      window.removeEventListener("focus", handleVisibilityOrFocus);
    };
  }, [activeSessionId, soundEnabled]);

  // Mark active session as read
  useEffect(() => {
    if (!activeSessionId) return;

    const activeSession = sessions.find((s) => s.id === activeSessionId);
    if (activeSession && activeSession.unreadByCs > 0) {
      fetch("/api/admin/marketplace/chat", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId: activeSessionId }),
      }).catch(() => {});

      // Update local state
      setSessions((prev) =>
        prev.map((s) =>
          s.id === activeSessionId ? { ...s, unreadByCs: 0 } : s
        )
      );
    }
  }, [activeSessionId, sessions]);

  // Auto scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeSessionId, sessions]);

  const activeSession = sessions.find((s) => s.id === activeSessionId);

  const activeCount = sessions.filter((s) => !s.archived).length;
  const archivedCount = sessions.filter((s) => Boolean(s.archived)).length;

  // Filter sessions by tab & search
  const filteredSessions = sessions.filter((s) => {
    const matchesTab = viewTab === "archived" ? Boolean(s.archived) : !s.archived;
    if (!matchesTab) return false;
    if (!searchQuery.trim()) return true;
    const query = searchQuery.toLowerCase();
    return (
      s.customerName.toLowerCase().includes(query) ||
      s.id.toLowerCase().includes(query) ||
      s.messages.some((m) => m.text.toLowerCase().includes(query))
    );
  });

  // Archive / Unarchive Session
  const handleToggleArchive = async (session: ChatSession) => {
    if (isMutating) return;
    setIsMutating(true);
    const nextArchived = !session.archived;
    try {
      const res = await fetch("/api/admin/marketplace/chat", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId: session.id,
          action: nextArchived ? "archive" : "unarchive",
        }),
      });
      const data = await res.json();
      if (data.success && data.session) {
        setSessions((prev) =>
          prev.map((s) => (s.id === session.id ? data.session : s))
        );
        if (activeSessionId === session.id) {
          setActiveSessionId("");
        }
      }
    } catch (err) {
      console.error("Failed to archive chat session:", err);
    } finally {
      setIsMutating(false);
    }
  };

  // Delete Session Permanently
  const handleConfirmDelete = async () => {
    if (!sessionToDelete || isMutating) return;
    setIsMutating(true);
    try {
      const res = await fetch(
        `/api/admin/marketplace/chat?sessionId=${encodeURIComponent(sessionToDelete.id)}`,
        { method: "DELETE" }
      );
      const data = await res.json();
      if (data.success) {
        setSessions((prev) => prev.filter((s) => s.id !== sessionToDelete.id));
        if (activeSessionId === sessionToDelete.id) {
          setActiveSessionId("");
        }
        setSessionToDelete(null);
      }
    } catch (err) {
      console.error("Failed to delete chat session:", err);
    } finally {
      setIsMutating(false);
    }
  };

  // Handle Send Message from CS (Optimistic UI for instant 0ms feedback)
  const handleSendCsMessage = async (customText?: string) => {
    const text = (customText || inputText).trim();
    if (!text || isSending || !activeSessionId) return;

    setIsSending(true);
    setInputText("");

    const optimisticMsg: ChatMessage = {
      id: `temp-cs-${Date.now()}`,
      sender: "cs",
      senderName: "CS Optik I See You",
      text,
      createdAt: new Date().toISOString(),
      read: true,
    };

    setSessions((prev) =>
      prev.map((s) =>
        s.id === activeSessionId
          ? {
              ...s,
              updatedAt: optimisticMsg.createdAt,
              messages: [...s.messages, optimisticMsg],
            }
          : s
      )
    );

    try {
      const res = await fetch("/api/admin/marketplace/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId: activeSessionId,
          text,
        }),
      });

      const data = await res.json();
      if (data.success && data.data?.session) {
        setSessions((prev) =>
          prev.map((s) =>
            s.id === activeSessionId ? data.data.session : s
          )
        );
      }
    } catch (err) {
      console.error("Failed to send CS message:", err);
    } finally {
      setIsSending(false);
    }
  };

  // Canned Response Templates
  const cannedTemplates = [
    "Halo kak! Ya betul, kacamata ini ready stock dan bisa langsung dikirim hari ini yaa.",
    "Untuk resep dokter, kakak bisa kirimkan foto resepnya ke sini agar kami cek ukuran minus & silindernya ya.",
    "Pesanan kakak saat ini sedang dalam proses faset lensa di lab CNC presisi kami.",
    "Semua frame kacamata Optik I See You bergaransi resmi 30 hari kak.",
  ];

  return (
    <div className="max-w-7xl mx-auto h-[calc(100dvh-136px)] sm:h-[calc(100dvh-146px)] lg:h-[calc(100vh-96px)] flex flex-col pt-1 sm:pt-2 pb-1 sm:pb-2">
      {/* ═══ Live Chat Main Console Layout (Tokopedia Mobile Master-Detail + Desktop Side-by-Side) ═══ */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-4 flex-1 min-h-0">
        {/* Left Column: Chat Sessions List (Visible on desktop, or on mobile when NO session is active) */}
        <div
          className={`${
            activeSessionId ? "hidden lg:flex" : "flex"
          } lg:col-span-4 flex-col rounded-3xl bg-white border border-stone-200 shadow-2xs overflow-hidden h-full`}
        >
          {/* Header of Chat Sessions List */}
          <div className="p-3.5 border-b border-stone-100 bg-[#FAF7F0] flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-stone-900">Pesan Masuk</span>
              {unreadTotal > 0 && (
                <span className="rounded-full bg-rose-600 px-2 py-0.5 text-[10px] font-black text-white animate-bounce">
                  {unreadTotal}
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setSoundEnabled((prev) => !prev)}
                className={`p-1.5 rounded-xl border transition shadow-2xs cursor-pointer ${
                  soundEnabled
                    ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                    : "border-stone-200 bg-white text-stone-400"
                }`}
                title={soundEnabled ? "Suara notifikasi aktif" : "Mute"}
              >
                {soundEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
              </button>

              <button
                type="button"
                onClick={() => fetchSessions()}
                className="p-1.5 rounded-xl border border-stone-200 bg-white text-stone-700 hover:bg-stone-50 transition shadow-2xs cursor-pointer active:scale-95 touch-manipulation"
                title="Segarkan pesan"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? "animate-spin" : ""}`} />
              </button>
            </div>
          </div>

          {/* Search Bar & Active/Archived Tabs */}
          <div className="p-3 border-b border-stone-100 bg-[#FAF7F0]/40 shrink-0 space-y-2.5">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-stone-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari pembeli / pesan..."
                className="w-full rounded-xl border border-stone-200 bg-white py-1.5 pl-8 pr-3 text-xs text-stone-800 placeholder:text-stone-400 focus:border-[#104735] focus:outline-hidden"
              />
            </div>

            <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-stone-100 p-1">
              <button
                type="button"
                onClick={() => setViewTab("active")}
                className={`rounded-lg py-1.5 text-[11px] font-bold transition cursor-pointer ${
                  viewTab === "active"
                    ? "bg-white text-[#104735] shadow-2xs"
                    : "text-stone-500 hover:text-stone-800"
                }`}
              >
                Aktif ({activeCount})
              </button>
              <button
                type="button"
                onClick={() => setViewTab("archived")}
                className={`rounded-lg py-1.5 text-[11px] font-bold transition cursor-pointer ${
                  viewTab === "archived"
                    ? "bg-white text-[#104735] shadow-2xs"
                    : "text-stone-500 hover:text-stone-800"
                }`}
              >
                Diarsipkan ({archivedCount})
              </button>
            </div>
          </div>

          {/* Sessions List */}
          <div className="flex-1 overflow-y-auto divide-y divide-stone-100 admin-scrollbar">
            {filteredSessions.length === 0 ? (
              <div className="p-8 text-center text-xs text-stone-500">
                <MessageSquare className="h-8 w-8 text-stone-300 mx-auto mb-2" />
                <span>
                  {viewTab === "archived"
                    ? "Belum ada percakapan yang diarsipkan."
                    : "Belum ada percakapan aktif dari pembeli."}
                </span>
              </div>
            ) : (
              filteredSessions.map((session) => {
                const isSelected = session.id === activeSessionId;
                const lastMsg = session.messages[session.messages.length - 1];
                const hasUnread = session.unreadByCs > 0;

                return (
                  <button
                    key={session.id}
                    type="button"
                    onClick={() => setActiveSessionId(session.id)}
                    className={`w-full text-left p-3.5 transition flex items-start gap-3 cursor-pointer ${
                      isSelected
                        ? "bg-[#104735]/10 border-l-4 border-l-[#104735]"
                        : "hover:bg-stone-50"
                    }`}
                  >
                    <div className="relative shrink-0">
                      <div className="h-10 w-10 rounded-full bg-stone-100 border border-stone-200 flex items-center justify-center font-bold text-stone-600 text-xs">
                        {session.customerName.substring(0, 2).toUpperCase()}
                      </div>
                      {hasUnread && (
                        <span className="absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-black text-white animate-bounce">
                          {session.unreadByCs}
                        </span>
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-bold text-xs text-stone-900 truncate">
                          {session.customerName}
                        </span>
                        <span className="text-[10px] text-stone-400 shrink-0 font-mono">
                          {new Date(session.updatedAt).toLocaleTimeString("id-ID", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      </div>

                      <p className="text-[11px] text-stone-500 truncate mt-0.5">
                        {lastMsg ? lastMsg.text : "Percakapan baru dimulai..."}
                      </p>

                      {session.currentPage && (
                        <span className="inline-block mt-1 text-[9.5px] font-semibold text-emerald-800 bg-emerald-50 px-1.5 py-0.2 rounded border border-emerald-200/60 max-w-full truncate">
                          {session.currentPage}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right Column: Active Conversation Room (Visible on desktop, or on mobile when session IS active) */}
        <div
          className={`${
            activeSessionId ? "flex" : "hidden lg:flex"
          } lg:col-span-8 flex-col rounded-3xl bg-white border border-stone-200 shadow-2xs overflow-hidden h-full`}
        >
          {activeSession ? (
            <>
              {/* Conversation Header with Profile Chat & Action Controls */}
              <div className="flex items-center justify-between px-3 sm:px-5 py-3 border-b border-stone-200 bg-[#FAF7F0] shrink-0">
                <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                  {/* Back button on mobile to return to Chat List */}
                  <button
                    type="button"
                    onClick={() => setActiveSessionId("")}
                    className="lg:hidden p-2 -ml-1 rounded-xl text-stone-600 hover:text-stone-900 hover:bg-stone-200/60 transition cursor-pointer active:scale-95 touch-manipulation shrink-0"
                    aria-label="Kembali ke daftar pesan pembeli"
                    title="Kembali ke daftar pembeli"
                  >
                    <ArrowLeft className="h-5 w-5" />
                  </button>

                  <div className="h-10 w-10 rounded-full bg-[#104735] text-white flex items-center justify-center font-bold text-sm shrink-0 shadow-xs">
                    {activeSession.customerName.substring(0, 2).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-stone-900 flex items-center gap-2 truncate">
                      <span className="truncate">{activeSession.customerName}</span>
                    </h3>
                    <p className="text-[11px] text-stone-500 flex items-center gap-1.5 mt-0.5 truncate">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 shrink-0 animate-pulse" />
                      <span className="truncate">Online • {activeSession.currentPage || "/marketplace"}</span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setSoundEnabled((prev) => !prev)}
                    className={`p-2 rounded-xl border transition shadow-2xs cursor-pointer ${
                      soundEnabled
                        ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                        : "border-stone-200 bg-white text-stone-400"
                    }`}
                    title={soundEnabled ? "Suara notifikasi aktif" : "Suara notifikasi nonaktif"}
                  >
                    {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
                  </button>

                  <button
                    type="button"
                    onClick={() => fetchSessions()}
                    className="p-2 rounded-xl border border-stone-200 bg-white text-stone-700 hover:bg-stone-50 transition shadow-2xs cursor-pointer active:scale-95 touch-manipulation"
                    title="Segarkan pesan"
                  >
                    <RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
                  </button>

                  <button
                    type="button"
                    disabled={isMutating}
                    onClick={() => handleToggleArchive(activeSession)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl border border-stone-200 bg-white text-stone-700 hover:bg-amber-50 hover:text-amber-800 hover:border-amber-200 transition shadow-2xs cursor-pointer active:scale-95 touch-manipulation disabled:opacity-50 text-xs font-semibold"
                    title={activeSession.archived ? "Kembalikan ke pesan aktif" : "Arsipkan percakapan"}
                  >
                    {activeSession.archived ? (
                      <>
                        <ArchiveRestore className="h-4 w-4" />
                        <span className="hidden sm:inline">Pulihkan</span>
                      </>
                    ) : (
                      <>
                        <Archive className="h-4 w-4" />
                        <span className="hidden sm:inline">Arsipkan</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    disabled={isMutating}
                    onClick={() => setSessionToDelete(activeSession)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl border border-rose-200 bg-white text-rose-600 hover:bg-rose-50 hover:border-rose-300 transition shadow-2xs cursor-pointer active:scale-95 touch-manipulation disabled:opacity-50 text-xs font-semibold"
                    title="Hapus percakapan permanen"
                  >
                    <Trash2 className="h-4 w-4" />
                    <span className="hidden sm:inline">Hapus</span>
                  </button>
                </div>
              </div>

              {/* Message Stream */}
              <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3.5 bg-[#FAF8F5] admin-scrollbar">
                {activeSession.messages.map((msg) => {
                  const isCust = msg.sender === "customer";
                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${isCust ? "items-start" : "items-end"}`}
                    >
                      <span className="text-[10px] text-stone-400 mb-1 px-1">
                        {isCust ? activeSession.customerName : `CS (${msg.senderName})`}
                      </span>

                      <div
                        className={`relative max-w-[75%] rounded-2xl p-3.5 shadow-xs text-xs leading-relaxed space-y-2 ${
                          isCust
                            ? "bg-white text-stone-900 border border-stone-200/90 rounded-bl-xs"
                            : "bg-[#104735] text-white rounded-br-xs"
                        }`}
                      >
                        {/* Attached Product Card if buyer asked about it */}
                        {msg.productContext && (
                          <div
                            className={`rounded-xl p-2.5 flex items-center gap-2.5 border ${
                              isCust
                                ? "bg-stone-50 border-stone-200 text-stone-900"
                                : "bg-black/20 border-white/20 text-white"
                            }`}
                          >
                            {msg.productContext.image && (
                              <div className="relative h-12 w-12 shrink-0 rounded-lg overflow-hidden bg-white">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                  src={msg.productContext.image}
                                  alt={msg.productContext.name}
                                  className="h-full w-full object-cover"
                                />
                              </div>
                            )}
                            <div className="min-w-0 flex-1">
                              <p className="text-[11px] font-bold truncate">
                                {msg.productContext.name}
                              </p>
                              <p className={`text-xs font-black ${isCust ? "text-[#104735]" : "text-emerald-200"}`}>
                                Rp {msg.productContext.price.toLocaleString("id-ID")}
                              </p>
                            </div>
                          </div>
                        )}

                        <p className="whitespace-pre-wrap">{msg.text}</p>

                        <div
                          className={`flex items-center justify-end gap-1 text-[9.5px] mt-1 ${
                            isCust ? "text-stone-400" : "text-emerald-200/80"
                          }`}
                        >
                          <span>
                            {new Date(msg.createdAt).toLocaleTimeString("id-ID", {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </span>
                          {!isCust && (
                            <span>
                              {msg.read ? (
                                <CheckCheck className="h-3 w-3 text-emerald-300" />
                              ) : (
                                <Check className="h-3 w-3 text-emerald-300/70" />
                              )}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}

                <div ref={messagesEndRef} />
              </div>

              {/* Quick Response Templates (Canned Responses) */}
              <div className="px-3 sm:px-4 py-1.5 sm:py-2 border-t border-stone-200/80 bg-white shrink-0">
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                  <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider shrink-0 mr-1">
                    Template:
                  </span>
                  {cannedTemplates.map((template, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleSendCsMessage(template)}
                      className="shrink-0 rounded-full bg-stone-100 hover:bg-stone-200 border border-stone-200 px-3 py-1 text-[11px] font-semibold text-stone-700 transition cursor-pointer active:scale-95 touch-manipulation max-w-[200px] truncate ios-tap-bounce"
                      title={template}
                    >
                      {template}
                    </button>
                  ))}
                </div>
              </div>

              {/* CS Input Bar - Fully Visible Above Mobile Dock */}
              <div className="p-2.5 sm:p-3.5 bg-white border-t border-stone-200 shrink-0">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleSendCsMessage();
                  }}
                  className="flex items-center gap-2"
                >
                  <input
                    type="text"
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder={`Ketik balasan untuk ${activeSession.customerName}...`}
                    className="flex-1 rounded-xl sm:rounded-2xl border border-stone-200 bg-stone-50 px-3.5 sm:px-4 py-2 sm:py-2.5 text-xs sm:text-sm text-stone-900 placeholder:text-stone-400 focus:bg-white focus:border-[#104735] focus:outline-hidden transition"
                  />
                  <button
                    type="submit"
                    disabled={!inputText.trim() || isSending}
                    className="flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl sm:rounded-2xl bg-[#104735] text-white hover:bg-[#167B48] disabled:opacity-40 transition active:scale-95 cursor-pointer touch-manipulation ios-tap-bounce shadow-xs"
                    aria-label="Kirim balasan CS"
                  >
                    {isSending ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Send className="h-4 w-4" />
                    )}
                  </button>
                </form>
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-stone-400">
              <MessageSquare className="h-12 w-12 text-stone-300 mb-3" />
              <h4 className="text-sm font-bold text-stone-700">Pilih Percakapan Pembeli</h4>
              <p className="text-xs text-stone-500 mt-1 max-w-sm">
                Pilih salah satu chat dari daftar di sebelah kiri untuk melihat pesan dan membalas langsung secara live.
              </p>
            </div>
          )}
        </div>
      </div>

      <ConfirmModal
        isOpen={Boolean(sessionToDelete)}
        onClose={() => setSessionToDelete(null)}
        onConfirm={handleConfirmDelete}
        title="Hapus Percakapan Live Chat?"
        description={`Riwayat chat dengan "${sessionToDelete?.customerName || "Pengunjung"}" akan dihapus secara permanen dan tidak bisa dikembalikan.`}
        confirmText="Ya, Hapus Chat"
        cancelText="Batal"
        confirmVariant="danger"
        isLoading={isMutating}
      />
    </div>
  );
}
