"use client";

import { useEffect, useMemo, useState } from "react";
import { formatBaht, formatDateTime } from "@/lib/format";
import type { MenuItem, Sale } from "@/lib/db";

type CartItem = {
  menuId: string;
  name: string;
  price: number;
  qty: number;
  emoji: string;
};

export default function PosPage() {
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [showPay, setShowPay] = useState(false);
  const [received, setReceived] = useState<string>("");
  const [error, setError] = useState<string>("");
  const [receipt, setReceipt] = useState<Sale | null>(null);

  useEffect(() => {
    fetch("/api/menu")
      .then((r) => r.json())
      .then((d) => setMenu(d.items || []))
      .finally(() => setLoading(false));
  }, []);

  const total = useMemo(
    () => cart.reduce((acc, it) => acc + it.price * it.qty, 0),
    [cart],
  );

  const receivedNum = Number(received);
  const change = Number.isFinite(receivedNum) && receivedNum >= total ? receivedNum - total : 0;

  function addToCart(m: MenuItem) {
    setCart((prev) => {
      const idx = prev.findIndex((x) => x.menuId === m.id);
      if (idx === -1) {
        return [...prev, { menuId: m.id, name: m.name, price: m.price, qty: 1, emoji: m.emoji }];
      }
      const next = [...prev];
      next[idx] = { ...next[idx], qty: next[idx].qty + 1 };
      return next;
    });
  }

  function changeQty(menuId: string, delta: number) {
    setCart((prev) => {
      const next = prev
        .map((x) => (x.menuId === menuId ? { ...x, qty: x.qty + delta } : x))
        .filter((x) => x.qty > 0);
      return next;
    });
  }

  function removeItem(menuId: string) {
    setCart((prev) => prev.filter((x) => x.menuId !== menuId));
  }

  function clearCart() {
    setCart([]);
  }

  async function handlePay() {
    setError("");
    const recv = Number(received);
    if (!Number.isFinite(recv) || recv < total) {
      setError("กรุณาใส่จำนวนเงินที่รับมาไม่น้อยกว่ายอดรวม");
      return;
    }
    try {
      const res = await fetch("/api/sales", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: cart.map((c) => ({
            menuId: c.menuId,
            name: c.name,
            price: c.price,
            qty: c.qty,
          })),
          received: recv,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "บันทึกการขายไม่สำเร็จ");
        return;
      }
      setReceipt(data.sale);
      setShowPay(false);
      setReceived("");
      setCart([]);
    } catch {
      setError("เกิดข้อผิดพลาดในการเชื่อมต่อ");
    }
  }

  function quickFill(amount: number) {
    setReceived(String(amount));
  }

  return (
    <div className="grid lg:grid-cols-[1fr_22rem] gap-6">
      <section className="card p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-extrabold text-pink-700">เลือกเมนูไอศกรีม</h2>
          <span className="text-sm text-pink-400">{menu.length} รสชาติ</span>
        </div>

        {loading ? (
          <div className="text-center text-pink-400 py-12">กำลังโหลดเมนู…</div>
        ) : menu.length === 0 ? (
          <div className="text-center text-pink-400 py-12">
            ยังไม่มีเมนู กรุณาเพิ่มในหน้าแอดมิน
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {menu.map((m) => (
              <button
                key={m.id}
                onClick={() => addToCart(m)}
                className="group rounded-2xl p-4 text-left border border-white/70 shadow-soft hover:scale-[1.03] hover:shadow-lg transition-all"
                style={{
                  background: `linear-gradient(135deg, ${m.color}cc, #ffffffaa)`,
                }}
              >
                <div className="text-5xl mb-2 group-hover:scale-110 transition-transform inline-block">
                  {m.emoji}
                </div>
                <div className="font-bold text-pink-800 text-sm leading-tight">{m.name}</div>
                <div className="text-xs text-pink-500/80 leading-tight mb-2">{m.nameEn}</div>
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-pink-700">{formatBaht(m.price)}</span>
                  <span className="chip bg-white/70 text-pink-600">+ เพิ่ม</span>
                </div>
              </button>
            ))}
          </div>
        )}
      </section>

      <aside className="card p-5 h-fit lg:sticky lg:top-20">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-extrabold text-pink-700">
            🛒 ตะกร้า ({cart.reduce((a, c) => a + c.qty, 0)})
          </h3>
          {cart.length > 0 && (
            <button onClick={clearCart} className="text-xs text-pink-500 hover:underline">
              ล้างตะกร้า
            </button>
          )}
        </div>

        {cart.length === 0 ? (
          <div className="text-center text-pink-400 py-8">
            <div className="text-4xl mb-2">🍨</div>
            <div className="text-sm">ยังไม่มีรายการ กดเลือกเมนูได้เลย</div>
          </div>
        ) : (
          <ul className="space-y-2 max-h-[40vh] overflow-auto pr-1">
            {cart.map((c) => (
              <li
                key={c.menuId}
                className="flex items-center gap-2 bg-white/70 rounded-xl p-2"
              >
                <span className="text-2xl">{c.emoji}</span>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-sm text-pink-800 truncate">{c.name}</div>
                  <div className="text-xs text-pink-500">{formatBaht(c.price)}</div>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => changeQty(c.menuId, -1)}
                    className="w-7 h-7 rounded-full bg-pastel-pink text-pink-800 font-bold"
                  >
                    −
                  </button>
                  <span className="w-6 text-center font-bold">{c.qty}</span>
                  <button
                    onClick={() => changeQty(c.menuId, 1)}
                    className="w-7 h-7 rounded-full bg-pastel-mint text-emerald-800 font-bold"
                  >
                    +
                  </button>
                </div>
                <button
                  onClick={() => removeItem(c.menuId)}
                  className="text-pink-400 hover:text-pink-600 text-xs ml-1"
                  title="ลบ"
                >
                  ✕
                </button>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-4 border-t border-pink-100 pt-3 space-y-1 text-sm">
          <div className="flex justify-between">
            <span className="text-pink-500">จำนวนสินค้า</span>
            <span className="font-semibold">{cart.reduce((a, c) => a + c.qty, 0)} ชิ้น</span>
          </div>
          <div className="flex justify-between text-lg">
            <span className="text-pink-600 font-semibold">ยอดรวม</span>
            <span className="text-pink-700 font-extrabold">{formatBaht(total)}</span>
          </div>
        </div>

        <button
          onClick={() => {
            setError("");
            setShowPay(true);
          }}
          disabled={cart.length === 0}
          className="btn-primary w-full mt-4 text-base"
        >
          💳 ชำระเงิน
        </button>
      </aside>

      {showPay && (
        <div className="fixed inset-0 z-40 bg-pink-900/30 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="card p-6 w-full max-w-md">
            <h3 className="text-xl font-extrabold text-pink-700 mb-1">รับชำระเงิน</h3>
            <p className="text-sm text-pink-500 mb-4">ใส่จำนวนเงินที่ลูกค้าให้มา</p>

            <div className="bg-pastel-yellow/40 rounded-xl p-3 mb-4 flex justify-between items-center">
              <span className="text-pink-700 font-semibold">ยอดที่ต้องชำระ</span>
              <span className="text-2xl font-extrabold text-pink-700">{formatBaht(total)}</span>
            </div>

            <label className="block text-sm font-semibold text-pink-700 mb-1">
              จำนวนเงินที่รับมา (บาท)
            </label>
            <input
              type="number"
              min={0}
              value={received}
              onChange={(e) => setReceived(e.target.value)}
              className="input text-lg font-bold"
              placeholder="0"
              autoFocus
            />

            <div className="flex flex-wrap gap-2 mt-2">
              {[20, 50, 100, 500, 1000].map((v) => (
                <button
                  key={v}
                  onClick={() => quickFill(Math.max(v, Math.ceil(total / v) * v))}
                  className="chip bg-pastel-blue text-sky-700 hover:bg-pastel-blueDeep"
                >
                  {v.toLocaleString()} ฿
                </button>
              ))}
              <button
                onClick={() => setReceived(String(total))}
                className="chip bg-pastel-mint text-emerald-700"
              >
                พอดี
              </button>
            </div>

            <div className="mt-4 bg-pastel-mint/40 rounded-xl p-3 flex justify-between items-center">
              <span className="text-emerald-700 font-semibold">เงินทอน</span>
              <span className="text-2xl font-extrabold text-emerald-700">
                {formatBaht(change)}
              </span>
            </div>

            {error && (
              <div className="mt-3 text-sm text-red-600 bg-red-50 rounded-lg p-2">{error}</div>
            )}

            <div className="mt-5 flex gap-2">
              <button
                onClick={() => {
                  setShowPay(false);
                  setError("");
                }}
                className="btn-ghost flex-1"
              >
                ยกเลิก
              </button>
              <button
                onClick={handlePay}
                disabled={!Number.isFinite(receivedNum) || receivedNum < total}
                className="btn-primary flex-1"
              >
                ยืนยันชำระเงิน
              </button>
            </div>
          </div>
        </div>
      )}

      {receipt && (
        <div className="fixed inset-0 z-40 bg-pink-900/30 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="card p-6 w-full max-w-md">
            <div className="text-center mb-3">
              <div className="text-4xl">🍦</div>
              <h3 className="text-xl font-extrabold text-pink-700">ร้านไอศกรีมวันดี</h3>
              <p className="text-xs text-pink-500">ขอบคุณที่อุดหนุนค่ะ</p>
            </div>
            <div className="text-xs text-pink-500 flex justify-between mb-2">
              <span>เลขที่ใบเสร็จ: {receipt.id}</span>
              <span>{formatDateTime(receipt.createdAt)}</span>
            </div>
            <div className="border-t border-dashed border-pink-200 my-2" />
            <ul className="text-sm space-y-1">
              {receipt.items.map((it, i) => (
                <li key={i} className="flex justify-between">
                  <span className="truncate">
                    {it.name} × {it.qty}
                  </span>
                  <span className="font-semibold">{formatBaht(it.subtotal)}</span>
                </li>
              ))}
            </ul>
            <div className="border-t border-dashed border-pink-200 my-2" />
            <div className="text-sm space-y-1">
              <div className="flex justify-between text-base">
                <span className="font-semibold">ยอดรวม</span>
                <span className="font-extrabold text-pink-700">{formatBaht(receipt.total)}</span>
              </div>
              <div className="flex justify-between">
                <span>รับเงิน</span>
                <span>{formatBaht(receipt.received)}</span>
              </div>
              <div className="flex justify-between text-emerald-700 font-semibold">
                <span>เงินทอน</span>
                <span>{formatBaht(receipt.change)}</span>
              </div>
            </div>
            <div className="mt-5 flex gap-2">
              <button onClick={() => window.print()} className="btn-secondary flex-1">
                🖨️ พิมพ์
              </button>
              <button onClick={() => setReceipt(null)} className="btn-primary flex-1">
                ปิด
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
