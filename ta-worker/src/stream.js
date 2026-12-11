// Stream helpers used by the chat handler.

// Read until the stream has produced some visible text (not just spaces).
// Returns a stream that replays what was read, then the rest; or null if the
// stream ended with no text at all.
export async function waitForFirstText(stream) {
  const reader = stream.getReader();
  const seen = [];
  for (;;) {
    const { value, done } = await reader.read();
    if (done) return null;
    seen.push(value);
    if (String(value).trim()) break;
  }
  return new ReadableStream({
    pull(controller) {
      if (seen.length) return controller.enqueue(seen.shift());
      return reader.read().then(({ value, done }) => (done ? controller.close() : controller.enqueue(value)));
    },
    cancel(reason) {
      return reader.cancel(reason);
    },
  });
}
