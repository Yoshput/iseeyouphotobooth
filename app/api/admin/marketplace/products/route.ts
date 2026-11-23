import { NextResponse } from "next/server";
import { authenticateAdminRequest } from "@/lib/auth/guard";
import {
  getMarketplaceProducts,
  saveMarketplaceProduct,
  deleteMarketplaceProduct,
  getMarketplaceProductById,
} from "@/lib/marketplace/repository";
import { MarketplaceProduct } from "@/lib/marketplace/types";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const auth = await authenticateAdminRequest(req);
  if (!auth.authorized) return auth.response;

  try {
    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search") || undefined;
    const shape = searchParams.get("shape") || undefined;

    const { products, total } = await getMarketplaceProducts({
      search,
      shape,
      sortBy: "latest",
    });

    return NextResponse.json({
      success: true,
      products,
      total,
    });
  } catch (err: any) {
    console.error("Error fetching admin marketplace products:", err);
    return NextResponse.json(
      { success: false, error: err.message || "Gagal memuat produk" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  const auth = await authenticateAdminRequest(req);
  if (!auth.authorized) return auth.response;

  try {
    const body = await req.json();
    const { product } = body;

    if (!product || !product.name || !product.sku || !product.basePrice) {
      return NextResponse.json(
        { success: false, error: "Nama produk, SKU, dan harga dasar wajib diisi." },
        { status: 400 }
      );
    }

    const ip = req.headers.get("x-forwarded-for")?.split(",")[0] || "127.0.0.1";
    const userAgent = req.headers.get("user-agent") || "";

    const saved = await saveMarketplaceProduct(product as MarketplaceProduct, {
      userId: auth.user.id,
      userName: auth.user.name,
      userEmail: auth.user.email,
      ipAddress: ip,
      userAgent,
    });

    return NextResponse.json({
      success: true,
      message: "Produk marketplace berhasil disimpan.",
      product: saved,
    });
  } catch (err: any) {
    console.error("Error saving marketplace product:", err);
    return NextResponse.json(
      { success: false, error: err.message || "Gagal menyimpan produk" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  const auth = await authenticateAdminRequest(req);
  if (!auth.authorized) return auth.response;

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { success: false, error: "ID produk wajib disertakan." },
        { status: 400 }
      );
    }

    const ip = req.headers.get("x-forwarded-for")?.split(",")[0] || "127.0.0.1";
    const userAgent = req.headers.get("user-agent") || "";

    const deleted = await deleteMarketplaceProduct(id, {
      userId: auth.user.id,
      userName: auth.user.name,
      userEmail: auth.user.email,
      ipAddress: ip,
      userAgent,
    });

    if (!deleted) {
      return NextResponse.json(
        { success: false, error: "Produk tidak ditemukan." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Produk berhasil dihapus dari marketplace.",
    });
  } catch (err: any) {
    console.error("Error deleting marketplace product:", err);
    return NextResponse.json(
      { success: false, error: err.message || "Gagal menghapus produk" },
      { status: 500 }
    );
  }
}
