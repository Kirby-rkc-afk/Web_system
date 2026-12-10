import { db } from "./db";

const MAX_ATTEMPTS = 5;
const WINDOW_MS = 60_000;

export async function checkRateLimit(key: string): Promise<{
  allowed: boolean;
  retryAfterSeconds: number;
}> {
  const now = new Date();
  const bucket = await db.rateLimitBucket.findUnique({ where: { key } });

  if (!bucket || bucket.resetAt <= now) {
    await db.rateLimitBucket.upsert({
      where: { key },
      update: { attempts: 1, resetAt: new Date(now.getTime() + WINDOW_MS) },
      create: {
        key,
        attempts: 1,
        resetAt: new Date(now.getTime() + WINDOW_MS),
      },
    });
    return { allowed: true, retryAfterSeconds: 0 };
  }

  if (bucket.attempts >= MAX_ATTEMPTS) {
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((bucket.resetAt.getTime() - now.getTime()) / 1000)
    );
    return { allowed: false, retryAfterSeconds };
  }

  await db.rateLimitBucket.update({
    where: { key },
    data: { attempts: { increment: 1 } },
  });

  return { allowed: true, retryAfterSeconds: 0 };
}

export async function resetRateLimit(key: string): Promise<void> {
  await db.rateLimitBucket.deleteMany({ where: { key } });
}
