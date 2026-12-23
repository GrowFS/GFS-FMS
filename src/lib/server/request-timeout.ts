import type { NextRequest } from "next/server";

const DEFAULT_TIMEOUT_MS = 30_000;

export async function withRequestTimeout<T>(
  request: NextRequest,
  handler: (signal: AbortSignal) => Promise<T>,
  timeoutMs = DEFAULT_TIMEOUT_MS,
): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  const onAbort = () => controller.abort();
  request.signal.addEventListener("abort", onAbort);

  try {
    return await handler(controller.signal);
  } finally {
    clearTimeout(timeout);
    request.signal.removeEventListener("abort", onAbort);
  }
}
