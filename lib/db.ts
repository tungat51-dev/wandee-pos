import { Redis } from "@upstash/redis";
import fs from "fs";
import path from "path";

export type MenuItem = {
  id: string;
  name: string;
  nameEn: string;
  price: number;
  type: "เย็น" | "ปั่น" | "ร้อน";
  emoji: string;
  color: string;
  active: boolean;
};

export type SaleItem = {
  menuId: string;
  name: string;
  price: number;
  qty: number;
  subtotal: number;
};

export type Sale = {
  id: string;
  createdAt: string;
  items: SaleItem[];
  total: number;
  received: number;
  change: number;
};

type DBShape = {
  menu: MenuItem[];
  sales: Sale[];
};

const DEFAULT_MENU: MenuItem[] = [
  { id: "m01", name: "วานิลลา", nameEn: "Vanilla", price: 45, type: "เย็น", emoji: "🍦", color: "#FFF4BC", active: true },
  { id: "m02", name: "ช็อกโกแลต", nameEn: "Chocolate", price: 45, type: "เย็น", emoji: "🍫", color: "#D9B38C", active: true },
  { id: "m03", name: "สตรอว์เบอร์รี", nameEn: "Strawberry", price: 45, type: "เย็น", emoji: "🍓", color: "#FFD6E0", active: true },
  { id: "m04", name: "มินต์ช็อกชิพ", nameEn: "Mint Chocolate Chip", price: 50, type: "เย็น", emoji: "🌿", color: "#C8F0D7", active: true },
  { id: "m05", name: "มะม่วง", nameEn: "Mango", price: 50, type: "เย็น", emoji: "🥭", color: "#FFE680", active: true },
  { id: "m06", name: "กาแฟ", nameEn: "Coffee", price: 50, type: "เย็น", emoji: "☕", color: "#C9A27A", active: true },
  { id: "m07", name: "ชาเขียวมัทฉะ", nameEn: "Matcha Green Tea", price: 55, type: "เย็น", emoji: "🍵", color: "#9FE3B8", active: true },
  { id: "m08", name: "คุกกี้แอนด์ครีม", nameEn: "Cookies & Cream", price: 55, type: "เย็น", emoji: "🍪", color: "#E8DCC4", active: true },
  { id: "m09", name: "มะพร้าว", nameEn: "Coconut", price: 50, type: "เย็น", emoji: "🥥", color: "#FFF8EE", active: true },
  { id: "m10", name: "รัมเรซิน", nameEn: "Rum Raisin", price: 55, type: "เย็น", emoji: "🍇", color: "#CDB4E3", active: true },
];

const REDIS_URL = process.env.UPSTASH_REDIS_REST_URL;
const REDIS_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN;
const USE_REDIS = Boolean(REDIS_URL && REDIS_TOKEN);

const redis = USE_REDIS
  ? new Redis({ url: REDIS_URL!, token: REDIS_TOKEN! })
  : null;

const DB_KEY = "pos:db";
const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "db.json");

function normalize(db: Partial<DBShape> | null | undefined): DBShape {
  return {
    menu: db?.menu ?? DEFAULT_MENU,
    sales: db?.sales ?? [],
  };
}

async function readDB(): Promise<DBShape> {
  if (redis) {
    const data = await redis.get<DBShape>(DB_KEY);
    if (!data) {
      const initial = normalize(null);
      await redis.set(DB_KEY, initial);
      return initial;
    }
    return normalize(data);
  }
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(DB_PATH)) {
    const initial = normalize(null);
    fs.writeFileSync(DB_PATH, JSON.stringify(initial, null, 2), "utf-8");
    return initial;
  }
  try {
    const parsed = JSON.parse(fs.readFileSync(DB_PATH, "utf-8")) as DBShape;
    return normalize(parsed);
  } catch {
    const initial = normalize(null);
    fs.writeFileSync(DB_PATH, JSON.stringify(initial, null, 2), "utf-8");
    return initial;
  }
}

async function writeDB(db: DBShape): Promise<void> {
  if (redis) {
    await redis.set(DB_KEY, db);
    return;
  }
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), "utf-8");
}

function newId(prefix: string) {
  return prefix + "_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

export async function getMenu(): Promise<MenuItem[]> {
  const db = await readDB();
  return db.menu;
}

export async function getActiveMenu(): Promise<MenuItem[]> {
  const db = await readDB();
  return db.menu.filter((m) => m.active);
}

export async function addMenuItem(input: Omit<MenuItem, "id">): Promise<MenuItem> {
  const db = await readDB();
  const item: MenuItem = { ...input, id: newId("m") };
  db.menu.push(item);
  await writeDB(db);
  return item;
}

export async function updateMenuItem(
  id: string,
  patch: Partial<Omit<MenuItem, "id">>,
): Promise<MenuItem | null> {
  const db = await readDB();
  const idx = db.menu.findIndex((m) => m.id === id);
  if (idx === -1) return null;
  db.menu[idx] = { ...db.menu[idx], ...patch };
  await writeDB(db);
  return db.menu[idx];
}

export async function deleteMenuItem(id: string): Promise<boolean> {
  const db = await readDB();
  const before = db.menu.length;
  db.menu = db.menu.filter((m) => m.id !== id);
  if (db.menu.length === before) return false;
  await writeDB(db);
  return true;
}

export async function getSales(): Promise<Sale[]> {
  const db = await readDB();
  return db.sales.slice().sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
}

export async function addSale(input: Omit<Sale, "id" | "createdAt">): Promise<Sale> {
  const db = await readDB();
  const sale: Sale = {
    ...input,
    id: newId("s"),
    createdAt: new Date().toISOString(),
  };
  db.sales.push(sale);
  await writeDB(db);
  return sale;
}

export async function getSalesSummaryToday() {
  const db = await readDB();
  const today = new Date();
  const y = today.getFullYear();
  const m = today.getMonth();
  const d = today.getDate();
  const todays = db.sales.filter((s) => {
    const dt = new Date(s.createdAt);
    return dt.getFullYear() === y && dt.getMonth() === m && dt.getDate() === d;
  });

  const totalRevenue = todays.reduce((acc, s) => acc + s.total, 0);
  const billCount = todays.length;
  const itemCount = todays.reduce(
    (acc, s) => acc + s.items.reduce((a, it) => a + it.qty, 0),
    0,
  );

  const counter = new Map<string, { name: string; qty: number; revenue: number }>();
  for (const s of todays) {
    for (const it of s.items) {
      const cur = counter.get(it.menuId) || { name: it.name, qty: 0, revenue: 0 };
      cur.qty += it.qty;
      cur.revenue += it.subtotal;
      counter.set(it.menuId, cur);
    }
  }
  const topItems = Array.from(counter.entries())
    .map(([menuId, v]) => ({ menuId, ...v }))
    .sort((a, b) => b.qty - a.qty)
    .slice(0, 5);

  return { totalRevenue, billCount, itemCount, topItems };
}
