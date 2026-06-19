"use client";

import { useEffect, useState } from "react";
import { formatBaht } from "@/lib/format";
import type { MenuItem } from "@/lib/db";

type Draft = Omit<MenuItem, "id"> & { id?: string };

const EMPTY: Draft = {
  name: "",
  nameEn: "",
  price: 0,
  type: "เย็น",
  emoji: "🍨",
  color: "#FFD6E0",
  active: true,
};

const COLOR_PRESETS = ["#FFD6E0", "#CDE7FF", "#FFE680", "#C8F0D7", "#FFF8EE", "#E8DCC4", "#D9B38C", "#CDB4E3"];

export default function MenuAdminPage() {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    const res = await fetch("/api/menu?all=1");
    const data = await res.json();
    setItems(data.items || []);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  function openAdd() {
    setError("");
    setDraft({ ...EMPTY });
  }

  function openEdit(m: MenuItem) {
    setError("");
    setDraft({ ...m });
  }

  async function handleSave() {
    if (!draft) return;
    setError("");
    if (!draft.name.trim()) {
      setError("กรุณากรอกชื่อเมนู");
      return;
    }
    if (!Number.isFinite(Number(draft.price)) || Number(draft.price) < 0) {
      setError("ราคาไม่ถูกต้อง");
      return;
    }
    setSaving(true);
    try {
      const body = {
        name: draft.name,
        nameEn: draft.nameEn,
        price: Number(draft.price),
        type: draft.type,
        emoji: draft.emoji,
        color: draft.color,
        active: draft.active,
      };
      const res = draft.id
        ? await fetch(`/api/menu/${draft.id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
          })
        : await fetch(`/api/menu`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
          });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "บันทึกไม่สำเร็จ");
        return;
      }
      setDraft(null);
      await load();
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("ลบเมนูนี้ใช่ไหม?")) return;
    await fetch(`/api/menu/${id}`, { method: "DELETE" });
    await load();
  }

  async function toggleActive(m: MenuItem) {
    await fetch(`/api/menu/${m.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ active: !m.active }),
    });
    await load();
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-2xl font-extrabold text-pink-700">จัดการเมนู</h1>
          <p className="text-sm text-pink-500">เพิ่ม แก้ไข ลบ หรือเปิด/ปิดเมนูได้ที่นี่</p>
        </div>
        <button onClick={openAdd} className="btn-primary">+ เพิ่มเมนู</button>
      </div>

      {loading ? (
        <div className="card p-8 text-center text-pink-400">กำลังโหลด…</div>
      ) : items.length === 0 ? (
        <div className="card p-8 text-center text-pink-400">ยังไม่มีเมนู</div>
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-pastel-pink/40 text-pink-800">
              <tr>
                <th className="text-left p-3">เมนู</th>
                <th className="text-left p-3 hidden sm:table-cell">ชื่ออังกฤษ</th>
                <th className="text-left p-3">ประเภท</th>
                <th className="text-right p-3">ราคา</th>
                <th className="text-center p-3">สถานะ</th>
                <th className="text-right p-3">จัดการ</th>
              </tr>
            </thead>
            <tbody>
              {items.map((m) => (
                <tr key={m.id} className="border-t border-pink-100">
                  <td className="p-3">
                    <div className="flex items-center gap-2">
                      <span
                        className="w-10 h-10 rounded-xl flex items-center justify-center text-2xl"
                        style={{ background: m.color }}
                      >
                        {m.emoji}
                      </span>
                      <span className="font-semibold text-pink-800">{m.name}</span>
                    </div>
                  </td>
                  <td className="p-3 hidden sm:table-cell text-pink-500">{m.nameEn}</td>
                  <td className="p-3">
                    <span className="chip bg-pastel-blue text-sky-700">{m.type}</span>
                  </td>
                  <td className="p-3 text-right font-extrabold text-pink-700">
                    {formatBaht(m.price)}
                  </td>
                  <td className="p-3 text-center">
                    <button
                      onClick={() => toggleActive(m)}
                      className={`chip ${
                        m.active
                          ? "bg-pastel-mint text-emerald-700"
                          : "bg-gray-200 text-gray-500"
                      }`}
                    >
                      {m.active ? "เปิดขาย" : "ปิด"}
                    </button>
                  </td>
                  <td className="p-3 text-right whitespace-nowrap">
                    <button onClick={() => openEdit(m)} className="btn-ghost text-xs">
                      ✏️ แก้ไข
                    </button>
                    <button
                      onClick={() => handleDelete(m.id)}
                      className="btn-ghost text-xs text-red-500"
                    >
                      🗑️ ลบ
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {draft && (
        <div className="fixed inset-0 z-40 bg-pink-900/30 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="card p-6 w-full max-w-lg">
            <h3 className="text-xl font-extrabold text-pink-700 mb-3">
              {draft.id ? "แก้ไขเมนู" : "เพิ่มเมนูใหม่"}
            </h3>

            <div className="grid sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2 flex items-center gap-3">
                <div
                  className="w-16 h-16 rounded-2xl flex items-center justify-center text-4xl"
                  style={{ background: draft.color }}
                >
                  {draft.emoji}
                </div>
                <div className="flex-1">
                  <label className="block text-xs font-semibold text-pink-700 mb-1">
                    ไอคอน (อีโมจิ)
                  </label>
                  <input
                    value={draft.emoji}
                    onChange={(e) => setDraft({ ...draft, emoji: e.target.value })}
                    className="input"
                    placeholder="🍨"
                    maxLength={4}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-pink-700 mb-1">
                  ชื่อเมนู (ไทย)
                </label>
                <input
                  value={draft.name}
                  onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                  className="input"
                  placeholder="เช่น สตรอว์เบอร์รี"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-pink-700 mb-1">
                  ชื่อเมนู (อังกฤษ)
                </label>
                <input
                  value={draft.nameEn}
                  onChange={(e) => setDraft({ ...draft, nameEn: e.target.value })}
                  className="input"
                  placeholder="เช่น Strawberry"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-pink-700 mb-1">
                  ราคา (บาท)
                </label>
                <input
                  type="number"
                  min={0}
                  value={draft.price}
                  onChange={(e) => setDraft({ ...draft, price: Number(e.target.value) })}
                  className="input"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-pink-700 mb-1">
                  ประเภท (ร้อน/เย็น/ปั่น)
                </label>
                <select
                  value={draft.type}
                  onChange={(e) => setDraft({ ...draft, type: e.target.value as Draft["type"] })}
                  className="input"
                >
                  <option value="เย็น">เย็น</option>
                  <option value="ร้อน">ร้อน</option>
                  <option value="ปั่น">ปั่น</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-pink-700 mb-1">
                  สีพื้นหลัง
                </label>
                <div className="flex flex-wrap gap-2">
                  {COLOR_PRESETS.map((c) => (
                    <button
                      key={c}
                      onClick={() => setDraft({ ...draft, color: c })}
                      className={`w-9 h-9 rounded-xl border-2 ${
                        draft.color === c ? "border-pink-500" : "border-white"
                      }`}
                      style={{ background: c }}
                    />
                  ))}
                  <input
                    type="color"
                    value={draft.color}
                    onChange={(e) => setDraft({ ...draft, color: e.target.value })}
                    className="w-9 h-9 rounded-xl border-2 border-white cursor-pointer"
                  />
                </div>
              </div>
              <div className="sm:col-span-2">
                <label className="inline-flex items-center gap-2 text-sm text-pink-700">
                  <input
                    type="checkbox"
                    checked={draft.active}
                    onChange={(e) => setDraft({ ...draft, active: e.target.checked })}
                  />
                  เปิดขายเมนูนี้
                </label>
              </div>
            </div>

            {error && (
              <div className="mt-3 text-sm text-red-600 bg-red-50 rounded-lg p-2">{error}</div>
            )}

            <div className="mt-5 flex gap-2">
              <button onClick={() => setDraft(null)} className="btn-ghost flex-1">
                ยกเลิก
              </button>
              <button onClick={handleSave} disabled={saving} className="btn-primary flex-1">
                {saving ? "กำลังบันทึก..." : "บันทึก"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
