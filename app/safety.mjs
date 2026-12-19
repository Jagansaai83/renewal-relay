// Limits operate on decoded bytes, including streamed responses.
export async function readJson(response, limit = 250000) {
  const declared = Number(response.headers.get("content-length"));
  if (declared > limit) throw new Error("Response size exceeds limit");
  if (!response.body) throw new Error("Missing response body");
  const reader = response.body.getReader();
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let bytes = 0;
  let output = "";
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > limit) throw new Error("Response size exceeds limit");
      output += decoder.decode(value, { stream: true });
    }
    output += decoder.decode();
    return JSON.parse(output);
  } catch (error) {
    await reader.cancel().catch(() => {});
    throw error;
  } finally {
    reader.releaseLock();
  }
}

export async function withDeadline(
  task,
  timeout,
  controller = new AbortController(),
) {
  if (!Number.isFinite(timeout) || timeout <= 0 || timeout > 120000) {
    throw new Error("Invalid execution deadline");
  }
  let timer;
  try {
    return await Promise.race([
      Promise.resolve().then(() => task(controller.signal)),
      new Promise((_, reject) => {
        timer = setTimeout(() => {
          controller.abort();
          reject(new Error("Execution timeout"));
        }, timeout);
      }),
    ]);
  } finally {
    clearTimeout(timer);
  }
}
