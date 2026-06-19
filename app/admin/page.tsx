"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { formatBaht } from "@/lib/format";

type TopItem = { menuId: string; name: string; qty: number; revenue: number };
type Summary = {
  totalRevenue: number;
  billCount: number;
  itemCount: number;
  topItems: TopItem[];
};

export default function AdminDashboard() {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/sales/summary")
      .then((r) => r.json())
      .then((d) => setSummary(d))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="card p-8 text-center text-pink-400">กำลังโหลด…</div>;
  }
  if (!summary) {
    return <div className="card p-8 text-center text-pink-400">ไม่พบข้อมูล</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-pink-700">สรุปยอดขายวันนี้</h1>
        <p className="text-sm text-pink-500">
          {new Date().toLocaleDateString("th-TH", {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric",
          })}
        </p>
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        <div className="card p-5" style={{ background: "linear-gradient(135deg,#ffd6e0,#ffffffcc)" }}>
          <div className="text-pink-600 text-sm font-semibold">ยอดขายรวม</div>
          <div className="text-3xl font-extrabold text-pink-700 mt-1">
            {formatBaht(summary.totalRevenue)}
          </div>
        </div>
        <div className="card p-5" style={{ background: "linear-gradient(135deg,#cde7ff,#ffffffcc)" }}>
          <div className="text-sky-700 text-sm font-semibold">จำนวนบิล</div>
          <div className="text-3xl font-extrabold text-sky-700 mt-1">{summary.billCount} บิล</div>
        </div>
        <div className="card p-5" style={{ background: "linear-gradient(135deg,#c8f0d7,#ffffffcc)" }}>
          <div className="text-emerald-700 text-sm font-semibold">จำนวนสินค้าที่ขาย</div>
          <div className="text-3xl font-extrabold text-emerald-700 mt-1">
            {summary.itemCount} ชิ้น
          </div>
        </div>
      </div>

      <div className="card p-5">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-extrabold text-pink-700">🏆 เมนูขายดีวันนี้</h2>
          <Link href="/admin/sales" className="text-sm text-pink-500 hover:underline">
            ดูประวัติการขายทั้งหมด →
          </Link>
        </div>
        {summary.topItems.length === 0 ? (
          <div className="text-center text-pink-400 py-8">ยังไม่มีการขายวันนี้</div>
        ) : (
          <ul className="space-y-2">
            {summary.topItems.map((it, i) => (
              <li
                key={it.menuId}
                className="flex items-center gap-3 bg-white/70 rounded-xl p-3"
              >
                <span className="w-8 h-8 rounded-full flex items-center justify-center font-extrabold text-sm bg-pastel-yellow text-pink-800">
                  {i + 1}
                </span>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-pink-800">{it.name}</div>
                  <div className="text-xs text-pink-500">ขายได้ {it.qty} ชิ้น</div>
                </div>
                <div className="font-extrabold text-pink-700">{formatBaht(it.revenue)}</div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
