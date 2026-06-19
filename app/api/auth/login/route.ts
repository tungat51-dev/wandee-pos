import { NextResponse } from "next/server";
import { checkCredentials, setAdminSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const body = await req.json();
  const username = String(body.username || "");
  const password = String(body.password || "");

  if (!checkCredentials(username, password)) {
    return NextResponse.json(
      { error: "ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง" },
      { status: 401 },
    );
  }
  await setAdminSession();
  return NextResponse.json({ ok: true });
}
