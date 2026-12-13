import React from "react";
import { getDb, mapProductRow } from "@/lib/db";
import HomeClient from "@/components/HomeClient";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const db = getDb();
  const rows = db
    .prepare("SELECT * FROM products ORDER BY is_featured DESC, id DESC")
    .all() as Record<string, unknown>[];
  const products = rows.map(mapProductRow);

  return <HomeClient products={products} />;
}
