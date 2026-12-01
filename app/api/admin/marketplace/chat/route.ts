import { NextResponse } from "next/server";
import { authenticateAdminRequest } from "@/lib/auth/guard";
import {
  getChatSessions,
  getChatSessionById,
  addChatMessage,
  markChatSessionAsRead,
  archiveChatSession,
  deleteChatSession,
  getUnreadChatCountForCs,
} from "@/lib/marketplace/chatRepository";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const auth = await authenticateAdminRequest(req);
  if (!auth.authorized) return auth.response;

  try {
    const { searchParams } = new URL(req.url);
    const sessionId = searchParams.get("sessionId");

    if (sessionId) {
      const session = await getChatSessionById(sessionId);
      return NextResponse.json({ success: true, session });
    }

    const sessions = await getChatSessions();
    const unreadCount = sessions.reduce(
      (acc, s) => (s.archived ? acc : acc + (s.unreadByCs || 0)),
      0
    );

    return NextResponse.json(
      {
        success: true,
        sessions,
        unreadCount,
      },
      { headers: { "Cache-Control": "no-store, no-cache, must-revalidate" } }
    );
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  const auth = await authenticateAdminRequest(req);
  if (!auth.authorized) return auth.response;

  try {
    const body = await req.json();
    const { sessionId, text, productContext } = body;

    if (!sessionId || !text?.trim()) {
      return NextResponse.json(
        { success: false, error: "sessionId dan text pesan wajib diisi." },
        { status: 400 }
      );
    }

    const csName = auth.user.name || "CS Optik I See You";

    const result = await addChatMessage(sessionId, {
      sender: "cs",
      senderName: csName,
      text: text.trim(),
      productContext,
    });

    return NextResponse.json({
      success: true,
      data: result,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  const auth = await authenticateAdminRequest(req);
  if (!auth.authorized) return auth.response;

  try {
    const body = await req.json();
    const { sessionId, action } = body;

    if (!sessionId) {
      return NextResponse.json(
        { success: false, error: "sessionId wajib diisi." },
        { status: 400 }
      );
    }

    if (action === "archive" || action === "unarchive") {
      const session = await archiveChatSession(sessionId, action === "archive");
      if (!session) {
        return NextResponse.json(
          { success: false, error: "Sesi chat tidak ditemukan." },
          { status: 404 }
        );
      }
      return NextResponse.json({ success: true, session });
    }

    const session = await markChatSessionAsRead(sessionId, "cs");
    return NextResponse.json({
      success: true,
      session,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  const auth = await authenticateAdminRequest(req);
  if (!auth.authorized) return auth.response;

  try {
    const { searchParams } = new URL(req.url);
    let sessionId = searchParams.get("sessionId");

    if (!sessionId) {
      try {
        const body = await req.json();
        sessionId = body?.sessionId || null;
      } catch {
        // Ignore empty JSON body
      }
    }

    if (!sessionId) {
      return NextResponse.json(
        { success: false, error: "sessionId wajib diisi." },
        { status: 400 }
      );
    }

    const deleted = await deleteChatSession(sessionId);
    if (!deleted) {
      return NextResponse.json(
        { success: false, error: "Sesi chat tidak ditemukan." },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, sessionId });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
