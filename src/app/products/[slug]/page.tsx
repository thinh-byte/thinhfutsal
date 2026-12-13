import React from "react";
import { notFound } from "next/navigation";
import { getDb, mapProductRow } from "@/lib/db";
import ProductDetailClient from "@/components/ProductDetailClient";

export const dynamic = "force-dynamic";

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const db = getDb();

  const row = db
    .prepare("SELECT * FROM products WHERE slug = ?")
    .get(slug) as Record<string, unknown> | undefined;

  if (!row) {
    notFound();
  }

  const product = mapProductRow(row);
  const relatedRows = db
    .prepare(
      "SELECT * FROM products WHERE id != ? AND (category = ? OR brand = ?) ORDER BY id DESC LIMIT 4"
    )
    .all(product.id, product.category, product.brand) as Record<
    string,
    unknown
  >[];

  const related = relatedRows.map(mapProductRow);

  return <ProductDetailClient product={product} related={related} />;
}
