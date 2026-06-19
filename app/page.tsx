import Link from "next/link";

export default function Home() {
  return (
    <div className="grid md:grid-cols-2 gap-6">
      <Link
        href="/pos"
        className="card p-8 hover:scale-[1.02] transition-transform group"
      >
        <div className="text-6xl mb-4 group-hover:rotate-6 transition-transform">🍦</div>
        <h2 className="text-2xl font-extrabold text-pink-700 mb-2">หน้าขาย</h2>
        <p className="text-pink-500/80 mb-4">
          สำหรับพนักงานหน้าร้าน เลือกเมนูไอศกรีม คิดเงิน และพิมพ์ใบเสร็จ
        </p>
        <span className="btn-primary inline-flex">เริ่มขาย →</span>
      </Link>
      <Link
        href="/admin"
        className="card p-8 hover:scale-[1.02] transition-transform group"
      >
        <div className="text-6xl mb-4 group-hover:-rotate-6 transition-transform">📊</div>
        <h2 className="text-2xl font-extrabold text-sky-700 mb-2">หน้าแอดมิน</h2>
        <p className="text-sky-500/80 mb-4">
          สำหรับเจ้าของร้าน จัดการเมนู ดูประวัติการขาย และสรุปยอด
        </p>
        <span className="btn-secondary inline-flex">เข้าสู่ระบบ →</span>
      </Link>
    </div>
  );
}
