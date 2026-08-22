import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { supabaseAdmin } from "@/lib/supabase-server";
import { signAdminToken, setAdminCookie } from "@/lib/admin-auth";

export async function POST(req: NextRequest) {
  const { username, password } = await req.json();
  if (!username || !password) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  }

  const admin = supabaseAdmin();
  const { data, error } = await admin
    .from("admin_credentials")
    .select("username, password_hash")
    .eq("id", 1)
    .single();

  if (error || !data) {
    return NextResponse.json({ error: "Admin not configured" }, { status: 500 });
  }

  if (data.username !== username) {
    return NextResponse.json({ error: "Incorrect username or password" }, { status: 401 });
  }

  const valid = await bcrypt.compare(password, data.password_hash);
  if (!valid) {
    return NextResponse.json({ error: "Incorrect username or password" }, { status: 401 });
  }

  const token = signAdminToken();
  setAdminCookie(token);
  return NextResponse.json({ ok: true });
}

export async function DELETE() {
  const { clearAdminCookie } = await import("@/lib/admin-auth");
  clearAdminCookie();
  return NextResponse.json({ ok: true });
}
