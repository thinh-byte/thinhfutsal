import React from "react";
import { getDb, mapProductRow } from "@/lib/db";
import CollectionsClient from "@/components/CollectionsClient";

export const dynamic = "force-dynamic";

export default async function CollectionsPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    category?: string;
    brand?: string;
    sole?: string;
    minPrice?: string;
    maxPrice?: string;
    sort?: string;
  }>;
}) {
  const params = await searchParams;
  const db = getDb();
  const rows = db
    .prepare("SELECT * FROM products ORDER BY id DESC")
    .all() as Record<string, unknown>[];
  const products = rows.map(mapProductRow);

  return <CollectionsClient products={products} initialFilters={params} />;
}
