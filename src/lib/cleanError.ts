const REQUEST_ID = /\[Request ID:[^\]]+\]\s*/gi;
const PREFIXES = [
  /^Server Error\s*/i,
  /^Uncaught Error:\s*/i,
  /^ConvexError:\s*/i,
  /^Error:\s*/i,
];

/**
 * Turns a Convex client error into the sentence a member should read:
 *
 * `"[Request ID: abc] Server Error\nUncaught Error: That username is reserved."`
 * becomes `"That username is reserved."`
 */
export function cleanError(error: unknown) {
  let message = error instanceof Error ? error.message : String(error);
  // strip the transport wrappers in a loop: their order varies by version
  for (let pass = 0; pass < 4; pass += 1) {
    const before = message;
    message = message.replace(REQUEST_ID, "").trim();
    for (const prefix of PREFIXES) message = message.replace(prefix, "").trim();
    if (message === before) break;
  }
  // server stack frames are noise in the UI
  return message.replace(/\n\s+at [\s\S]*$/, "").trim();
}
