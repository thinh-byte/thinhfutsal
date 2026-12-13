import { NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function GET() {
  const auth = await requireRole(["admin"]);
  if (auth.error) return auth.error;

  const db = getDb();
  const users = db
    .prepare(
      "SELECT id, name, email, role, created_at FROM users ORDER BY id ASC"
    )
    .all();

  return NextResponse.json({ users });
}
