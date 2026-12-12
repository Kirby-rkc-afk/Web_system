import { beforeAll, afterAll, vi } from "vitest";

// Mock environment variables for tests
process.env.AUTH_SECRET = "test-secret-key-that-is-32-bytes-long!!";
process.env.DATABASE_URL = "postgresql://postgres:postgres@localhost:5432/bagoliya_test";
process.env.DIRECT_URL = "postgresql://postgres:postgres@localhost:5432/bagoliya_test";
process.env.NEXT_PUBLIC_APP_URL = "http://localhost:3000";
process.env.RESEND_API_KEY = "";
process.env.PAYMONGO_SECRET_KEY = "";

// Mock console.error to reduce noise in tests (but keep console.log)
const originalError = console.error;
beforeAll(() => {
  console.error = (...args) => {
    if (typeof args[0] === "string" && args[0].includes("[Email]")) return;
    originalError(...args);
  };
});

afterAll(() => {
  console.error = originalError;
});

// Global test timeout
vi.setConfig({ testTimeout: 10000 });