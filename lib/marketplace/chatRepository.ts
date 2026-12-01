import { readStore, writeStore } from "@/lib/db/storage";
import { ChatSession, ChatMessage, ChatProductContext } from "./chatTypes";

const COLLECTION_NAME = "marketplace_chats";
const MAX_MESSAGES_PER_SESSION = 100;

export async function getChatSessions(): Promise<ChatSession[]> {
  const sessions = await readStore<ChatSession[]>(COLLECTION_NAME, []);
  return [...sessions].sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );
}

export async function getChatSessionById(sessionId: string): Promise<ChatSession | null> {
  const sessions = await getChatSessions();
  return sessions.find((s) => s.id === sessionId) || null;
}

export async function createOrGetChatSession(
  sessionId: string,
  customerName?: string,
  currentPage?: string
): Promise<ChatSession> {
  const sessions = await readStore<ChatSession[]>(COLLECTION_NAME, []);
  let session = sessions.find((s) => s.id === sessionId);

  if (!session) {
    session = {
      id: sessionId,
      customerName: customerName?.trim() || "Pengunjung Tamu",
      currentPage: currentPage || "/marketplace",
      unreadByCs: 0,
      unreadByCustomer: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      messages: [
        {
          id: `msg-${Date.now()}-welcome`,
          sender: "cs",
          senderName: "CS Optik I See You",
          text: "Halo! Selamat datang di Official Store Optik I See You. 👋 Ada yang bisa kami bantu seputar frame kacamata, resep dokter, atau konsultasi lensa hari ini?",
          createdAt: new Date().toISOString(),
          read: false,
        },
      ],
    };
    sessions.unshift(session);
    await writeStore(COLLECTION_NAME, sessions);
  } else {
    let updated = false;
    if (customerName && customerName.trim() && session.customerName !== customerName.trim()) {
      session.customerName = customerName.trim();
      updated = true;
    }
    if (currentPage && session.currentPage !== currentPage) {
      session.currentPage = currentPage;
      updated = true;
    }
    if (updated) {
      session.updatedAt = new Date().toISOString();
      await writeStore(COLLECTION_NAME, sessions);
    }
  }

  return session;
}

export async function addChatMessage(
  sessionId: string,
  payload: {
    sender: "customer" | "cs";
    senderName: string;
    text: string;
    productContext?: ChatProductContext;
  }
): Promise<{ session: ChatSession; message: ChatMessage }> {
  const sessions = await readStore<ChatSession[]>(COLLECTION_NAME, []);
  let sessionIndex = sessions.findIndex((s) => s.id === sessionId);

  let session: ChatSession;
  if (sessionIndex < 0) {
    session = await createOrGetChatSession(
      sessionId,
      payload.sender === "customer" ? payload.senderName : undefined
    );
    // Reload sessions to get updated list
    const reloaded = await readStore<ChatSession[]>(COLLECTION_NAME, []);
    sessionIndex = reloaded.findIndex((s) => s.id === sessionId);
    sessions.splice(0, sessions.length, ...reloaded);
  } else {
    session = sessions[sessionIndex];
  }

  const newMessage: ChatMessage = {
    id: `msg-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    sender: payload.sender,
    senderName: payload.senderName,
    text: payload.text.trim(),
    productContext: payload.productContext,
    createdAt: new Date().toISOString(),
    read: false,
  };

  session.messages.push(newMessage);

  // Compress storage: keep maximum 100 messages per session
  if (session.messages.length > MAX_MESSAGES_PER_SESSION) {
    session.messages = session.messages.slice(-MAX_MESSAGES_PER_SESSION);
  }

  if (payload.sender === "customer") {
    session.unreadByCs = (session.unreadByCs || 0) + 1;
    session.archived = false;
    if (payload.senderName && payload.senderName !== "Pengunjung Tamu") {
      session.customerName = payload.senderName;
    }
  } else {
    session.unreadByCustomer = (session.unreadByCustomer || 0) + 1;
  }

  session.updatedAt = new Date().toISOString();

  // Move session to top
  sessions.splice(sessionIndex, 1);
  sessions.unshift(session);

  await writeStore(COLLECTION_NAME, sessions);

  return { session, message: newMessage };
}

export async function markChatSessionAsRead(
  sessionId: string,
  reader: "cs" | "customer"
): Promise<ChatSession | null> {
  const sessions = await readStore<ChatSession[]>(COLLECTION_NAME, []);
  const session = sessions.find((s) => s.id === sessionId);
  if (!session) return null;

  if (reader === "cs") {
    session.unreadByCs = 0;
    session.messages.forEach((m) => {
      if (m.sender === "customer") m.read = true;
    });
  } else {
    session.unreadByCustomer = 0;
    session.messages.forEach((m) => {
      if (m.sender === "cs") m.read = true;
    });
  }

  await writeStore(COLLECTION_NAME, sessions);
  return session;
}

export async function getUnreadChatCountForCs(): Promise<number> {
  const sessions = await readStore<ChatSession[]>(COLLECTION_NAME, []);
  return sessions.reduce((acc, s) => (s.archived ? acc : acc + (s.unreadByCs || 0)), 0);
}

export async function archiveChatSession(
  sessionId: string,
  archived: boolean
): Promise<ChatSession | null> {
  const sessions = await readStore<ChatSession[]>(COLLECTION_NAME, []);
  const session = sessions.find((s) => s.id === sessionId);
  if (!session) return null;

  session.archived = archived;
  if (archived) {
    session.unreadByCs = 0;
  }

  await writeStore(COLLECTION_NAME, sessions);
  return session;
}

export async function deleteChatSession(sessionId: string): Promise<boolean> {
  const sessions = await readStore<ChatSession[]>(COLLECTION_NAME, []);
  const next = sessions.filter((s) => s.id !== sessionId);
  if (next.length === sessions.length) return false;

  await writeStore(COLLECTION_NAME, next);
  return true;
}
