import { NextResponse } from "next/server";
import {
  createOrGetChatSession,
  addChatMessage,
  markChatSessionAsRead,
  getChatSessionById,
} from "@/lib/marketplace/chatRepository";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const sessionId = searchParams.get("sessionId");

    if (!sessionId) {
      return NextResponse.json(
        { success: false, error: "sessionId diperlukan" },
        { status: 400 }
      );
    }

    const session = await getChatSessionById(sessionId);
    if (!session) {
      return NextResponse.json({
        success: true,
        session: null,
      });
    }

    return NextResponse.json(
      { success: true, session },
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
  try {
    const body = await req.json();
    const { sessionId, customerName, text, currentPage, productContext } = body;

    if (!sessionId || !text?.trim()) {
      return NextResponse.json(
        { success: false, error: "sessionId dan text pesan wajib diisi." },
        { status: 400 }
      );
    }

    // Ensure session exists
    await createOrGetChatSession(sessionId, customerName, currentPage);

    // Add message from customer
    const result = await addChatMessage(sessionId, {
      sender: "customer",
      senderName: customerName?.trim() || "Pengunjung Tamu",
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
  try {
    const body = await req.json();
    const { sessionId } = body;

    if (!sessionId) {
      return NextResponse.json(
        { success: false, error: "sessionId wajib diisi." },
        { status: 400 }
      );
    }

    const session = await markChatSessionAsRead(sessionId, "customer");
    return NextResponse.json(
      { success: true, session },
      { headers: { "Cache-Control": "no-store, no-cache, must-revalidate" } }
    );
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
