import { NextResponse } from "next/server";
import { addSale, getSales, type SaleItem } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const sales = await getSales();
  return NextResponse.json({ sales });
}

export async function POST(req: Request) {
  const body = await req.json();
  const items = Array.isArray(body.items) ? body.items : [];
  const received = Number(body.received);

  if (items.length === 0) {
    return NextResponse.json({ error: "ไม่มีรายการสินค้า" }, { status: 400 });
  }
  if (!Number.isFinite(received) || received < 0) {
    return NextResponse.json({ error: "จำนวนเงินที่รับมาไม่ถูกต้อง" }, { status: 400 });
  }

  const cleanItems: SaleItem[] = [];
  let total = 0;
  for (const raw of items) {
    const qty = Math.max(1, Math.floor(Number(raw.qty) || 0));
    const price = Number(raw.price);
    if (!Number.isFinite(price) || price < 0) {
      return NextResponse.json({ error: "ราคาสินค้าไม่ถูกต้อง" }, { status: 400 });
    }
    const subtotal = qty * price;
    total += subtotal;
    cleanItems.push({
      menuId: String(raw.menuId || ""),
      name: String(raw.name || ""),
      price,
      qty,
      subtotal,
    });
  }

  if (received < total) {
    return NextResponse.json({ error: "เงินที่รับมาน้อยกว่ายอดรวม" }, { status: 400 });
  }

  const change = received - total;
  const sale = await addSale({ items: cleanItems, total, received, change });
  return NextResponse.json({ sale });
}
