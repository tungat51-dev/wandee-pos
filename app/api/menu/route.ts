import { NextResponse } from "next/server";
import { addMenuItem, getActiveMenu, getMenu } from "@/lib/db";
import { isAdminLoggedIn } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const all = url.searchParams.get("all") === "1";
  const items = all ? await getMenu() : await getActiveMenu();
  return NextResponse.json({ items });
}

export async function POST(req: Request) {
  if (!(await isAdminLoggedIn())) {
    return NextResponse.json({ error: "ไม่ได้รับอนุญาต" }, { status: 401 });
  }
  const body = await req.json();
  const name = String(body.name || "").trim();
  const nameEn = String(body.nameEn || "").trim();
  const price = Number(body.price);
  const type = body.type === "ร้อน" || body.type === "ปั่น" ? body.type : "เย็น";
  const emoji = String(body.emoji || "🍨").trim() || "🍨";
  const color = String(body.color || "#FFD6E0");
  const active = body.active !== false;

  if (!name) return NextResponse.json({ error: "กรุณากรอกชื่อเมนู" }, { status: 400 });
  if (!Number.isFinite(price) || price < 0) {
    return NextResponse.json({ error: "ราคาไม่ถูกต้อง" }, { status: 400 });
  }

  const item = await addMenuItem({ name, nameEn, price, type, emoji, color, active });
  return NextResponse.json({ item });
}
