import "./globals.css";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "ร้านไอศกรีมวันดี · POS",
  description: "ระบบขายหน้าร้านไอศกรีม วันดี",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="th">
      <body>
        <header className="sticky top-0 z-30 backdrop-blur bg-white/60 border-b border-white/60">
          <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2">
              <span className="text-3xl">🍦</span>
              <div className="leading-tight">
                <div className="font-extrabold text-pink-700 text-lg">ร้านไอศกรีมวันดี</div>
                <div className="text-xs text-pink-500 -mt-0.5">Wandee Ice Cream · POS</div>
              </div>
            </Link>
            <nav className="flex items-center gap-1 text-sm">
              <Link href="/pos" className="btn-ghost">หน้าขาย</Link>
              <Link href="/admin" className="btn-ghost">แอดมิน</Link>
            </nav>
          </div>
        </header>
        <main className="max-w-7xl mx-auto px-4 py-6">{children}</main>
        <footer className="text-center text-xs text-pink-400 py-6">
          🍨 ระบบ POS ร้านไอศกรีมวันดี · ทำด้วย Next.js
        </footer>
      </body>
    </html>
  );
}
