import { NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/admin-auth";

export function requireAdmin(): NextResponse | null {
  if (!isAdminRequest()) {
    return NextResponse.json({ error: "Admin login required" }, { status: 401 });
  }
  return null;
}
