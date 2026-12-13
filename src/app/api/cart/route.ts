import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import type { CartItem } from "@/lib/types";

export async function GET() {
  const session = await getSessionUser();
  if (!session) {
    return NextResponse.json({ authenticated: false, items: [] });
  }

  const db = getDb();
  const row = db
    .prepare("SELECT items_json FROM user_carts WHERE user_id = ?")
    .get(session.id) as { items_json: string } | undefined;

  let items: CartItem[] = [];
  if (row?.items_json) {
    try {
      const parsed = JSON.parse(row.items_json) as CartItem[];
      if (Array.isArray(parsed)) items = parsed;
    } catch {
      items = [];
    }
  }

  return NextResponse.json({ authenticated: true, userId: session.id, items });
}

export async function PUT(request: NextRequest) {
  const session = await getSessionUser();
  if (!session) {
    return NextResponse.json({ error: "Chưa đăng nhập" }, { status: 401 });
  }

  const body = (await request.json()) as { items?: CartItem[] };
  const items = Array.isArray(body.items) ? body.items : [];

  const db = getDb();
  db.prepare(
    `INSERT INTO user_carts (user_id, items_json, updated_at)
     VALUES (?, ?, datetime('now'))
     ON CONFLICT(user_id) DO UPDATE SET
       items_json = excluded.items_json,
       updated_at = excluded.updated_at`
  ).run(session.id, JSON.stringify(items));

  return NextResponse.json({ ok: true, items });
}
