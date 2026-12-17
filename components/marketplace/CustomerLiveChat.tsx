"use client";

import { useState, useEffect, useRef, useTransition } from "react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  MessageCircle,
  X,
  Send,
  Loader2,
  Check,
  CheckCheck,
  Sparkles,
  ShoppingBag,
  MinusCircle,
  ExternalLink,
} from "lucide-react";
import { ChatMessage, ChatProductContext } from "@/lib/marketplace/chatTypes";

interface CustomerLiveChatProps {
  currentProduct?: ChatProductContext;
}

// Generate or retrieve persistent customer session ID
function getOrSetSessionId(): string {
  if (typeof window === "undefined") return "";
  let sid = localStorage.getItem("isy_chat_session_id");
  if (!sid) {
    sid = "cust_" + Math.random().toString(36).substring(2, 9) + Date.now().toString(36);
    localStorage.setItem("isy_chat_session_id", sid);
  }
  return sid;
}

function getStoredCustomerName(): string {
  if (typeof window === "undefined") return "";
  return localStorage.getItem("isy_chat_customer_name") || "";
}

// Pleasant browser Web Audio synth chime (no external MP3 needed)
function playChatChime() {
  try {
    if (typeof window === "undefined") return;
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    const now = ctx.currentTime;
    
    // Note 1: E5
    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    osc1.type = "sine";
    osc1.frequency.setValueAtTime(659.25, now);
    gain1.gain.setValueAtTime(0.12, now);
    gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
    osc1.connect(gain1);
    gain1.connect(ctx.destination);
    osc1.start(now);
    osc1.stop(now + 0.25);

    // Note 2: G#5
    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.type = "sine";
    osc2.frequency.setValueAtTime(830.61, now + 0.12);
    gain2.gain.setValueAtTime(0.14, now + 0.12);
    gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
    osc2.connect(gain2);
    gain2.connect(ctx.destination);
    osc2.start(now + 0.12);
    osc2.stop(now + 0.4);
  } catch {
    // Ignore audio autoplay restrictions
  }
}

export default function CustomerLiveChat({ currentProduct }: CustomerLiveChatProps) {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [sessionId, setSessionId] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const lastMsgCountRef = useRef(0);

  // Initialize session
  useEffect(() => {
    const sid = getOrSetSessionId();
    setSessionId(sid);
    const storedName = getStoredCustomerName();
    if (storedName) setCustomerName(storedName);
  }, []);

  // Poll for messages (ultra-fast 1s when open, 4s when closed, 15s when tab hidden)
  useEffect(() => {
    if (!sessionId) return;

    let isMounted = true;
    let inFlight = false;

    const fetchSession = async () => {
      if (inFlight) return;
      inFlight = true;
      try {
        const res = await fetch(`/api/marketplace/chat?sessionId=${sessionId}`, {
          cache: "no-store",
        });
        if (!res.ok) return;
        const data = await res.json();
        if (data.success && data.session && isMounted) {
          const newMessages: ChatMessage[] = data.session.messages || [];
          
          // Detect incoming message from CS to play sound
          if (
            newMessages.length > lastMsgCountRef.current &&
            lastMsgCountRef.current > 0
          ) {
            const lastMsg = newMessages[newMessages.length - 1];
            if (lastMsg.sender === "cs") {
              playChatChime();
            }
          }
          lastMsgCountRef.current = newMessages.length;

          setMessages(newMessages);
          setUnreadCount(isOpen ? 0 : data.session.unreadByCustomer || 0);

          if (isOpen && data.session.unreadByCustomer > 0) {
            // Mark as read
            fetch("/api/marketplace/chat", {
              method: "PATCH",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ sessionId }),
            }).catch(() => {});
          }
        }
      } catch {
        // Silently continue polling
      } finally {
        inFlight = false;
      }
    };

    fetchSession();

    // Only poll while chat drawer is open and tab is visible (prevents idle background Lambda calls)
    if (!isOpen) {
      return () => {
        isMounted = false;
      };
    }

    let interval: ReturnType<typeof setInterval> | null = null;
    const startPolling = () => {
      if (interval) clearInterval(interval);
      if (typeof document !== "undefined" && document.hidden) return;
      interval = setInterval(fetchSession, 5000);
    };

    startPolling();

    const handleVisibilityOrFocus = () => {
      if (typeof document === "undefined" || !document.hidden) {
        fetchSession();
        startPolling();
      } else if (interval) {
        clearInterval(interval);
        interval = null;
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityOrFocus);
    window.addEventListener("focus", handleVisibilityOrFocus);

    return () => {
      isMounted = false;
      if (interval) clearInterval(interval);
      document.removeEventListener("visibilitychange", handleVisibilityOrFocus);
      window.removeEventListener("focus", handleVisibilityOrFocus);
    };
  }, [sessionId, isOpen]);

  // Scroll to bottom when messages update
  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isOpen]);

  // Handle Mark As Read when opening
  const handleOpenChat = () => {
    setIsOpen(true);
    setUnreadCount(0);
    if (sessionId) {
      fetch("/api/marketplace/chat", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId }),
      }).catch(() => {});
    }
  };

  // Send Message
  const handleSendMessage = async (textToSend?: string, productToSend?: ChatProductContext) => {
    const text = (textToSend || inputText).trim();
    if (!text || isSending || !sessionId) return;

    setIsSending(true);
    setInputText("");

    const nameToUse = customerName.trim() || "Pengunjung Tamu";

    // Optimistic message
    const tempMsg: ChatMessage = {
      id: `temp-${Date.now()}`,
      sender: "customer",
      senderName: nameToUse,
      text,
      productContext: productToSend,
      createdAt: new Date().toISOString(),
      read: false,
    };

    setMessages((prev) => [...prev, tempMsg]);

    try {
      const res = await fetch("/api/marketplace/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
          customerName: nameToUse,
          text,
          currentPage: pathname,
          productContext: productToSend,
        }),
      });

      const data = await res.json();
      if (data.success && data.data?.session) {
        setMessages(data.data.session.messages || []);
        lastMsgCountRef.current = data.data.session.messages.length;
      }
    } catch (err) {
      console.error("Failed to send live chat message:", err);
    } finally {
      setIsSending(false);
    }
  };

  // Quick Action Chips (Shopee style)
  const quickActions = [
    "Bisa pasang lensa minus/silinder?",
    "Berapa lama proses pembuatan lensa?",
    "Cara kirim resep dokter kacamata?",
    "Apakah ada garansi resmi?",
  ];

  return (
    <>
      {/* Floating Chat Trigger Button (bottom-right) */}
      {!isOpen && (
        <div className="fixed bottom-5 right-5 sm:bottom-6 sm:right-6 z-40 flex items-center gap-2.5 sm:gap-3">
          {/* Helpful callout pill */}
          <button
            type="button"
            onClick={handleOpenChat}
            className={`${
              unreadCount > 0 ? "flex" : "hidden sm:flex"
            } items-center gap-2 rounded-2xl bg-white px-3.5 py-2 text-xs font-semibold text-stone-800 shadow-lg border border-stone-200/90 hover:bg-stone-50 active:scale-95 transition cursor-pointer animate-in fade-in slide-in-from-right-3`}
          >
            {unreadCount > 0 ? (
              <>
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full bg-rose-500 animate-pulse"
                  style={{ animationDuration: "2.8s" }}
                />
                <span className="text-rose-700 font-bold">
                  {unreadCount} Pesan baru dari CS!
                </span>
              </>
            ) : (
              <>
                <span className="flex h-2 w-2 shrink-0 rounded-full bg-emerald-500" />
                <span>Chat CS Optik Langsung</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleOpenChat}
            className="group relative flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#104735] text-white shadow-xl hover:bg-[#167B48] hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer touch-manipulation focus:outline-hidden"
            aria-label="Buka Live Chat CS"
          >
            <MessageCircle className="h-6 w-6 transition-transform group-hover:scale-110" />

            {/* Steady Unread Badge */}
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-rose-600 px-1.5 text-[11px] font-bold text-white shadow-md ring-2 ring-white">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
          </button>
        </div>
      )}

      {/* Shopee-style Live Chat Window Modal */}
      {isOpen && (
        <div
          className="fixed bottom-0 right-0 sm:bottom-6 sm:right-6 z-50 flex flex-col w-full sm:w-[400px] h-[100dvh] sm:h-[600px] max-h-[100dvh] sm:max-h-[85vh] rounded-none sm:rounded-3xl bg-[#FAF8F5] shadow-2xl border border-stone-200/90 overflow-hidden animate-in slide-in-from-bottom-5 duration-200"
          role="dialog"
          aria-label="Live Chat CS Optik I See You"
        >
          {/* Chat Header */}
          <div className="flex items-center justify-between px-4 sm:px-5 py-3.5 bg-[#104735] text-white shrink-0 shadow-xs">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white font-black text-sm border border-white/20">
                  CS
                </div>
                <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-emerald-400 border-2 border-[#104735]" />
              </div>
              <div>
                <h3 className="text-sm font-bold tracking-tight flex items-center gap-1.5 text-white">
                  <span>Optik I See You</span>
                  <span className="rounded bg-emerald-500/25 px-1.5 py-0.2 text-[9.5px] font-extrabold text-emerald-200 border border-emerald-400/30">
                    Official
                  </span>
                </h3>
                <p className="text-[11px] text-emerald-200/90 flex items-center gap-1 mt-0.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span>CS Online • Siap Membantu</span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="p-2 rounded-xl text-emerald-200 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                aria-label="Tutup live chat"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Shopee-style Active Product Context Banner */}
          {currentProduct && (
            <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 bg-white border-b border-stone-200/80 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                {currentProduct.image ? (
                  <div className="relative h-11 w-11 shrink-0 rounded-lg overflow-hidden bg-stone-100 border border-stone-200">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={currentProduct.image}
                      alt={currentProduct.name}
                      className="h-full w-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-stone-100 text-stone-500">
                    <ShoppingBag className="h-5 w-5" />
                  </div>
                )}
                <div className="min-w-0">
                  <p className="text-xs font-bold text-stone-900 truncate">
                    {currentProduct.name}
                  </p>
                  <p className="text-xs font-extrabold text-[#104735]">
                    Rp {currentProduct.price.toLocaleString("id-ID")}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  handleSendMessage(
                    `Halo CS, saya tertarik dengan kacamata ${currentProduct.name}. Apakah ready stok dan bisa sekalian pasang lensa resep?`,
                    currentProduct
                  )
                }
                className="shrink-0 rounded-xl bg-[#104735] hover:bg-[#167B48] px-3 py-1.5 text-[11px] font-bold text-white shadow-2xs transition active:scale-95 cursor-pointer touch-manipulation"
              >
                Kirim Produk
              </button>
            </div>
          )}

          {/* Messages Stream Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3.5 admin-scrollbar overscroll-contain">
            <div className="text-center my-1">
              <span className="rounded-full bg-stone-200/70 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-stone-600">
                Live Chat Resmi Optik I See You
              </span>
            </div>

            {messages.map((msg) => {
              const isCust = msg.sender === "customer";
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isCust ? "items-end" : "items-start"}`}
                >
                  {/* Sender Name label */}
                  <span className="text-[10px] text-stone-400 mb-1 px-1">
                    {isCust ? "Anda" : msg.senderName || "CS Optik I See You"}
                  </span>

                  <div
                    className={`relative max-w-[85%] rounded-2xl p-3 shadow-xs text-xs leading-relaxed space-y-2 ${
                      isCust
                        ? "bg-[#104735] text-white rounded-br-xs"
                        : "bg-white text-stone-800 border border-stone-200/80 rounded-bl-xs"
                    }`}
                  >
                    {/* Embedded Product Card (Shopee style) */}
                    {msg.productContext && (
                      <div
                        className={`rounded-xl p-2.5 flex items-center gap-2.5 border ${
                          isCust
                            ? "bg-black/20 border-white/20 text-white"
                            : "bg-stone-50 border-stone-200 text-stone-900"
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
                          <p className={`text-xs font-black ${isCust ? "text-emerald-200" : "text-[#104735]"}`}>
                            Rp {msg.productContext.price.toLocaleString("id-ID")}
                          </p>
                        </div>
                      </div>
                    )}

                    <p className="whitespace-pre-wrap">{msg.text}</p>

                    {/* Timestamp & Read tick */}
                    <div
                      className={`flex items-center justify-end gap-1 text-[9.5px] mt-1 ${
                        isCust ? "text-emerald-200/80" : "text-stone-400"
                      }`}
                    >
                      <span>
                        {new Date(msg.createdAt).toLocaleTimeString("id-ID", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                      {isCust && (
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

          {/* Shopee-style Quick Action Chips */}
          <div className="px-3 pt-2 pb-1 bg-white border-t border-stone-200/70 shrink-0">
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
              {quickActions.map((action, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSendMessage(action)}
                  className="shrink-0 rounded-full bg-stone-100 hover:bg-stone-200 border border-stone-200 px-3 py-1 text-[11px] font-semibold text-stone-700 transition cursor-pointer active:scale-95 touch-manipulation whitespace-nowrap"
                >
                  {action}
                </button>
              ))}
            </div>
          </div>

          {/* Customer Input Box */}
          <div className="p-3 bg-white shrink-0 border-t border-stone-100">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage();
              }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Tulis pesan ke CS Optik I See You..."
                className="flex-1 rounded-2xl border border-stone-200 bg-stone-50 px-4 py-2.5 text-xs text-stone-900 placeholder:text-stone-400 focus:bg-white focus:border-[#104735] focus:outline-hidden transition"
              />
              <button
                type="submit"
                disabled={!inputText.trim() || isSending}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#104735] text-white hover:bg-[#167B48] disabled:opacity-40 transition active:scale-95 cursor-pointer touch-manipulation"
                aria-label="Kirim Pesan"
              >
                {isSending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
