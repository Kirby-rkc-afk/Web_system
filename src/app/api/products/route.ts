import { NextRequest, NextResponse } from "next/server";
import { db, serializeJson } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { normalizeProductPerishability } from "@/lib/modules/perishability";

export async function GET() {
  const products = await db.product.findMany({
    where: { active: true, hidden: false, removed: false },
    include: {
      category: { include: { parent: true } },
      creator: true,
      variants: { where: { active: true }, orderBy: { id: "asc" } },
    },
    orderBy: { id: "asc" },
  });
  return NextResponse.json(serializeJson({ products }));
}

export async function POST(req: NextRequest) {
  const actor = await getCurrentUser();
  if (!actor || (actor.role !== "Seller" && actor.role !== "Admin")) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }
  if (actor.role === "Seller" && !actor.creator) {
    return NextResponse.json(
      { error: "Seller studio profile not found." },
      { status: 403 }
    );
  }

  try {
    const body = await req.json();
    const name = String(body?.name ?? "").trim();
    const price = Number(body?.price ?? 0);
    const salePrice =
      body?.salePrice != null && body.salePrice !== ""
        ? Number(body.salePrice)
        : null;
    const stock = Number(body?.stock ?? 0);
    const categoryId = BigInt(Number(body?.categoryId ?? 1));

    if (name.length < 2 || name.length > 120) {
      return NextResponse.json(
        { error: "Product name must be 2–120 characters." },
        { status: 422 }
      );
    }
    if (!Number.isFinite(price) || price <= 0) {
      return NextResponse.json(
        { error: "Price must be greater than zero." },
        { status: 422 }
      );
    }
    if (salePrice !== null && (salePrice <= 0 || salePrice >= price)) {
      return NextResponse.json(
        { error: "Sale price must be less than regular price." },
        { status: 422 }
      );
    }
    if (!Number.isInteger(stock) || stock < 0) {
      return NextResponse.json(
        { error: "Stock must be zero or a positive whole number." },
        { status: 422 }
      );
    }

    let perishability;
    try {
      perishability = normalizeProductPerishability(body ?? {});
    } catch (err) {
      return NextResponse.json(
        { error: err instanceof Error ? err.message : "Invalid perishability fields." },
        { status: 422 }
      );
    }

    const rawVariants = Array.isArray(body?.variants) ? body.variants : [];
    const creator = actor.creator!;
    const product = await db.product.create({
      data: {
        creatorId: creator.id,
        sellerId: creator.sellerId,
        categoryId,
        name,
        price,
        salePrice,
        stock,
        ...perishability,
        active: true,
        hidden: false,
        removed: false,
        featured: false,
        payload: {
          material: String(body?.material ?? "Abaca"),
          color: String(body?.color ?? "Natural"),
          description: String(body?.description ?? ""),
          image: String(body?.image ?? "assets/images/catalog-bags.webp"),
          imagePosition: String(body?.imagePosition ?? "0% 0%"),
        },
        variants: rawVariants.length
          ? {
              create: rawVariants.map((v: Record<string, unknown>) => ({
                name: String(v?.name ?? "Default").trim().slice(0, 120),
                sku: v?.sku ? String(v.sku).trim().slice(0, 64) : null,
                price: Number(v?.price ?? price),
                salePrice:
                  v?.salePrice != null && v.salePrice !== ""
                    ? Number(v.salePrice)
                    : null,
                stock: Math.max(0, Math.trunc(Number(v?.stock ?? 0))),
              })),
            }
          : undefined,
      },
      include: { variants: true },
    });

    return NextResponse.json(serializeJson({ product }), { status: 201 });
  } catch (error) {
    console.error("Create product error:", error);
    return NextResponse.json(
      { error: "Could not create product." },
      { status: 500 }
    );
  }
}
