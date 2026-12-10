import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import fs from "node:fs";
import path from "node:path";

const prisma = new PrismaClient();

async function main() {
  const existingUsers = await prisma.user.count();
  if (existingUsers > 0) {
    console.log("Database already seeded; skipping.");
    return;
  }

  const seedPath = path.join(process.cwd(), "prisma", "seed-data.json");
  const raw = fs.readFileSync(seedPath, "utf8");
  const seed = JSON.parse(raw);

  const defaultPass = process.env.APP_SEED_PASSWORD || "SamplePass123!";
  const passwordHash = await bcrypt.hash(defaultPass, 10);

  await prisma.appRevision.upsert({
    where: { id: 1 },
    update: { revision: BigInt(seed.revision ?? 1) },
    create: { id: 1, revision: BigInt(seed.revision ?? 1) },
  });

  for (const u of seed.users ?? []) {
    await prisma.user.create({
      data: {
        id: BigInt(u.id),
        name: String(u.name ?? ""),
        email: String(u.email ?? "").toLowerCase(),
        phone: String(u.phone ?? ""),
        passwordHash,
        role: String(u.role ?? "Customer"),
        status: String(u.status ?? "Active"),
        payload: {
          address: u.address ?? "",
          city: u.city ?? "",
          province: u.province ?? "",
          postalCode: u.postalCode ?? "",
        },
      },
    });
  }

  for (const c of seed.categories ?? []) {
    await prisma.category.create({
      data: {
        id: BigInt(c.id),
        name: String(c.name),
        description: String(c.description ?? ""),
        payload: c,
      },
    });
  }

  for (const cr of seed.creators ?? []) {
    await prisma.creator.create({
      data: {
        id: BigInt(cr.id),
        userId: BigInt(cr.userId),
        sellerId: String(cr.sellerId),
        name: String(cr.name),
        shopName: String(cr.shopName ?? cr.name),
        active: Boolean(cr.active ?? true),
        hidden: Boolean(cr.hidden ?? false),
        payload: cr,
      },
    });
  }

  const categoryMap = new Map<string, bigint>(
    (seed.categories ?? []).map((c: { id: number; name: string }) => [
      String(c.name),
      BigInt(c.id),
    ])
  );

  for (const p of seed.products ?? []) {
    const categoryId =
      categoryMap.get(String(p.category ?? "Casual")) ?? BigInt(1);
    await prisma.product.create({
      data: {
        id: BigInt(p.id),
        creatorId: BigInt(p.creatorId),
        sellerId: String(p.sellerId),
        categoryId,
        name: String(p.name),
        price: Number(p.price),
        salePrice: p.salePrice != null ? Number(p.salePrice) : null,
        stock: Number(p.stock ?? 0),
        active: Boolean(p.active ?? true),
        hidden: Boolean(p.hidden ?? false),
        removed: Boolean(p.removed ?? false),
        featured: Boolean(p.featured ?? false),
        payload: p,
      },
    });
  }

  for (const a of seed.applications ?? []) {
    await prisma.application.create({
      data: {
        id: String(a.id),
        userId: BigInt(a.userId),
        status: String(a.status ?? "Pending"),
        shopName: String(a.shopName ?? ""),
        submittedAt: a.submittedAt ? new Date(a.submittedAt) : new Date(),
        payload: a,
      },
    });
  }

  for (const o of seed.orders ?? []) {
    await prisma.order.create({
      data: {
        id: String(o.id),
        customerId: BigInt(o.customerId),
        status: String(o.status ?? "Pending"),
        orderDate: o.date ? new Date(o.date) : new Date(),
        createdAt: o.createdAt ? new Date(o.createdAt) : new Date(),
        payment: String(o.payment ?? "COD"),
        total: Number(o.total ?? 0),
        payload: o,
      },
    });

    const items = Array.isArray(o.items) ? o.items : [];
    for (let idx = 0; idx < items.length; idx++) {
      const item = items[idx];
      await prisma.orderItem.create({
        data: {
          id: String(item.id ?? `${o.id}-ITEM-${idx + 1}`),
          orderId: String(o.id),
          productId: BigInt(item.productId),
          sellerId: String(item.sellerId),
          name: String(item.name ?? ""),
          quantity: Number(item.quantity ?? 1),
          unitPrice: Number(item.price ?? item.unitPrice ?? 0),
          status: String(item.status ?? "Pending"),
          position: idx,
          payload: item,
        },
      });
    }
  }

  for (const issue of seed.issues ?? []) {
    await prisma.issue.create({
      data: {
        id: String(issue.id),
        orderId: String(issue.orderId),
        itemId: String(issue.itemId),
        customerId: BigInt(issue.customerId),
        sellerId: String(issue.sellerId),
        type: String(issue.type ?? "Other"),
        status: String(issue.status ?? "Open"),
        description: String(issue.description ?? ""),
        reporterRole: String(issue.reporterRole ?? "Customer"),
        reportedBy: issue.reportedBy ? BigInt(issue.reportedBy) : null,
        createdAt: issue.createdAt ? new Date(issue.createdAt) : new Date(),
        resolutionAction: String(issue.resolutionAction ?? ""),
        resolutionNote: String(issue.resolutionNote ?? ""),
        resolvedBy: issue.resolvedBy ? BigInt(issue.resolvedBy) : null,
        resolvedAt: issue.resolvedAt ? new Date(issue.resolvedAt) : null,
        payload: issue,
      },
    });

    const replies = Array.isArray(issue.replies) ? issue.replies : [];
    for (let idx = 0; idx < replies.length; idx++) {
      const r = replies[idx];
      await prisma.issueReply.create({
        data: {
          id: String(r.id ?? `${issue.id}-R-${idx + 1}`),
          issueId: String(issue.id),
          sellerId: r.sellerId ? String(r.sellerId) : null,
          authorRole: String(r.authorRole ?? "Seller"),
          authorName: String(r.authorName ?? ""),
          message: String(r.message ?? ""),
          createdAt: r.createdAt ? new Date(r.createdAt) : new Date(),
          position: idx,
          payload: r,
        },
      });
    }
  }

  for (let idx = 0; idx < (seed.logs ?? []).length; idx++) {
    const l = seed.logs[idx];
    await prisma.activityLog.create({
      data: {
        id: String(l.id ?? `LOG-${idx + 1}`),
        actorUserId: l.actorUserId ? BigInt(l.actorUserId) : null,
        actorName: String(l.actorName ?? "System"),
        action: String(l.action ?? "SYSTEM"),
        details: String(l.details ?? ""),
        loggedAt: l.loggedAt ? new Date(l.loggedAt) : new Date(),
        position: idx,
        payload: l,
      },
    });
  }

  // Advance Postgres sequences past seeded explicit IDs
  await prisma.$executeRawUnsafe(
    `SELECT setval(pg_get_serial_sequence('users', 'id'), COALESCE((SELECT MAX(id) FROM users), 1));`
  );
  await prisma.$executeRawUnsafe(
    `SELECT setval(pg_get_serial_sequence('categories', 'id'), COALESCE((SELECT MAX(id) FROM categories), 1));`
  );
  await prisma.$executeRawUnsafe(
    `SELECT setval(pg_get_serial_sequence('creators', 'id'), COALESCE((SELECT MAX(id) FROM creators), 1));`
  );
  await prisma.$executeRawUnsafe(
    `SELECT setval(pg_get_serial_sequence('products', 'id'), COALESCE((SELECT MAX(id) FROM products), 1));`
  );

  console.log("Seeded BAG'Oliya database successfully.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
