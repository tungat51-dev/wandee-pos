import { NextResponse } from "next/server";
import { deleteMenuItem, updateMenuItem } from "@/lib/db";
import { isAdminLoggedIn } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdminLoggedIn())) {
    return NextResponse.json({ error: "ไม่ได้รับอนุญาต" }, { status: 401 });
  }
  const { id } = await params;
  const body = await req.json();
  const patch: Record<string, unknown> = {};
  if (typeof body.name === "string") patch.name = body.name.trim();
  if (typeof body.nameEn === "string") patch.nameEn = body.nameEn.trim();
  if (body.price !== undefined) {
    const p = Number(body.price);
    if (!Number.isFinite(p) || p < 0) {
      return NextResponse.json({ error: "ราคาไม่ถูกต้อง" }, { status: 400 });
    }
    patch.price = p;
  }
  if (body.type === "เย็น" || body.type === "ร้อน" || body.type === "ปั่น") patch.type = body.type;
  if (typeof body.emoji === "string") patch.emoji = body.emoji.trim() || "🍨";
  if (typeof body.color === "string") patch.color = body.color;
  if (typeof body.active === "boolean") patch.active = body.active;

  const item = await updateMenuItem(id, patch as never);
  if (!item) return NextResponse.json({ error: "ไม่พบเมนู" }, { status: 404 });
  return NextResponse.json({ item });
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdminLoggedIn())) {
    return NextResponse.json({ error: "ไม่ได้รับอนุญาต" }, { status: 401 });
  }
  const { id } = await params;
  const ok = await deleteMenuItem(id);
  if (!ok) return NextResponse.json({ error: "ไม่พบเมนู" }, { status: 404 });
  return NextResponse.json({ ok: true });
}
