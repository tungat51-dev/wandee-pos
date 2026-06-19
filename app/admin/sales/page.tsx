"use client";

import { useEffect, useMemo, useState } from "react";
import { formatBaht, formatDateTime } from "@/lib/format";
import type { Sale } from "@/lib/db";

export default function SalesHistoryPage() {
  const [sales, setSales] = useState<Sale[]>([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<Set<string>>(new Set());

  useEffect(() => {
    fetch("/api/sales")
      .then((r) => r.json())
      .then((d) => setSales(d.sales || []))
      .finally(() => setLoading(false));
  }, []);

  const totals = useMemo(() => {
    const grandTotal = sales.reduce((a, s) => a + s.total, 0);
    const totalItems = sales.reduce(
      (a, s) => a + s.items.reduce((b, it) => b + it.qty, 0),
      0,
    );
    return { grandTotal, totalItems, billCount: sales.length };
  }, [sales]);

  function toggle(id: string) {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  return (
    <div>
      <div className="mb-4">
        <h1 className="text-2xl font-extrabold text-pink-700">ประวัติการขายทั้งหมด</h1>
        <p className="text-sm text-pink-500">เรียงจากใหม่ไปเก่า</p>
      </div>

      <div className="grid sm:grid-cols-3 gap-4 mb-5">
        <div className="card p-4">
          <div className="text-pink-500 text-xs font-semibold">รวมยอดขาย</div>
          <div className="text-2xl font-extrabold text-pink-700">
            {formatBaht(totals.grandTotal)}
          </div>
        </div>
        <div className="card p-4">
          <div className="text-sky-700 text-xs font-semibold">รวมจำนวนบิล</div>
          <div className="text-2xl font-extrabold text-sky-700">{totals.billCount} บิล</div>
        </div>
        <div className="card p-4">
          <div className="text-emerald-700 text-xs font-semibold">รวมจำนวนสินค้า</div>
          <div className="text-2xl font-extrabold text-emerald-700">
            {totals.totalItems} ชิ้น
          </div>
        </div>
      </div>

      {loading ? (
        <div className="card p-8 text-center text-pink-400">กำลังโหลด…</div>
      ) : sales.length === 0 ? (
        <div className="card p-8 text-center text-pink-400">ยังไม่มีประวัติการขาย</div>
      ) : (
        <div className="space-y-3">
          {sales.map((s) => {
            const open = expanded.has(s.id);
            return (
              <div key={s.id} className="card overflow-hidden">
                <button
                  onClick={() => toggle(s.id)}
                  className="w-full p-4 flex items-center justify-between text-left hover:bg-pastel-pink/10"
                >
                  <div>
                    <div className="font-semibold text-pink-800">{s.id}</div>
                    <div className="text-xs text-pink-500">{formatDateTime(s.createdAt)}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-extrabold text-pink-700 text-lg">
                      {formatBaht(s.total)}
                    </div>
                    <div className="text-xs text-pink-500">
                      {s.items.reduce((a, it) => a + it.qty, 0)} ชิ้น ·{" "}
                      {open ? "▲ ซ่อน" : "▼ ดูรายละเอียด"}
                    </div>
                  </div>
                </button>
                {open && (
                  <div className="px-4 pb-4 border-t border-pink-100 bg-white/40">
                    <ul className="mt-2 text-sm divide-y divide-pink-50">
                      {s.items.map((it, i) => (
                        <li key={i} className="py-2 flex justify-between">
                          <span>
                            {it.name}{" "}
                            <span className="text-pink-400">× {it.qty}</span>
                          </span>
                          <span className="font-semibold">{formatBaht(it.subtotal)}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="mt-2 pt-2 border-t border-dashed border-pink-200 text-sm space-y-1">
                      <div className="flex justify-between font-bold">
                        <span>ยอดรวม</span>
                        <span>{formatBaht(s.total)}</span>
                      </div>
                      <div className="flex justify-between text-pink-500">
                        <span>รับเงิน</span>
                        <span>{formatBaht(s.received)}</span>
                      </div>
                      <div className="flex justify-between text-emerald-700 font-semibold">
                        <span>เงินทอน</span>
                        <span>{formatBaht(s.change)}</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
