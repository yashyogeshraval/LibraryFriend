export const withTimeout = (promise, ms = 5000) =>
  Promise.race([
    promise,
    new Promise((_, reject) =>
      setTimeout(
        () => reject(new Error("Timed out, you might be offline.")),
        ms,
      ),
    ),
  ]);
