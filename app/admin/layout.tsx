import Link from "next/link";
import LogoutButton from "./LogoutButton";
import { cookies } from "next/headers";
import { SESSION_COOKIE, SESSION_TOKEN } from "@/lib/constants";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const cookieStore = await cookies();
  const loggedIn = cookieStore.get(SESSION_COOKIE)?.value === SESSION_TOKEN;

  if (!loggedIn) {
    return <>{children}</>;
  }

  return (
    <div>
      <div className="card p-3 mb-5 flex flex-wrap items-center gap-1 justify-between">
        <nav className="flex flex-wrap gap-1 text-sm">
          <Link href="/admin" className="btn-ghost">📊 แดชบอร์ด</Link>
          <Link href="/admin/menu" className="btn-ghost">🍦 จัดการเมนู</Link>
          <Link href="/admin/sales" className="btn-ghost">🧾 ประวัติการขาย</Link>
        </nav>
        <LogoutButton />
      </div>
      {children}
    </div>
  );
}
