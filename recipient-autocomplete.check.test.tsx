/**
 * Message recipient autocomplete.
 *
 * These checks exercise the real Convex handlers against an in-memory copy of
 * the database (friendships, blocks, profiles), so the friends-only rule,
 * ranking, blocking, deletion and id-based sending are all verified rather
 * than assumed from the UI. A few source checks cover the interaction wiring
 * that cannot be clicked in this environment.
 */
import { expect, mock, test } from "bun:test";
import fs from "node:fs/promises";

// Other check files mock Convex auth at module scope. Register the real
// behaviour here so this file's fake auth context is what the handlers read.
mock.module("@convex-dev/auth/server", () => ({
  getAuthUserId: async (ctx: {
    auth?: { getUserIdentity: () => Promise<{ subject: string } | null> };
  }) => {
    const identity = await ctx.auth?.getUserIdentity();
    return identity ? identity.subject.split("|")[0] : null;
  },
}));

const { searchRecipients, send } = await import("@/convex/messages");
const { rankRecipients, recipientMatchRank } = await import(
  "@/convex/lib/recipientSearch"
);

type Row = Record<string, unknown>;

type Tables = Record<string, Row[]>;

function profile(
  id: string,
  handle: string,
  displayName: string,
  extra: Row = {},
): Row {
  return {
    _id: id,
    userId: `users:${id}`,
    handle,
    displayName,
    avatarUrl: "",
    scene: "emo",
    accent: "rose",
    headline: "",
    lastActiveAt: 1,
    isDemo: false,
    ...extra,
  };
}

function friendship(
  id: string,
  from: string,
  to: string,
  status: "accepted" | "pending" = "accepted",
): Row {
  return {
    _id: id,
    fromProfileId: from,
    toProfileId: to,
    status,
    pinned: false,
    createdAt: 1,
  };
}

/** Minimal Convex database/auth double: indexes are matched on `eq` fields. */
function makeCtx(tables: Tables, userId: string | null = "users:profiles:me") {
  let seq = 0;
  const data = new Map<string, Row[]>(
    Object.entries(tables).map(([name, rows]) => [name, rows.map((row) => ({ ...row }))]),
  );
  const everyRow = () => [...data.values()].flat();
  const find = (id: string) => everyRow().find((row) => row._id === id) ?? null;

  const db = {
    get: async (id: string) => find(id),
    insert: async (table: string, doc: Row) => {
      seq += 1;
      const _id = `${table}:new-${seq}`;
      const rows = data.get(table) ?? [];
      rows.push({ ...doc, _id });
      data.set(table, rows);
      return _id;
    },
    patch: async (id: string, fields: Row) => {
      const row = find(id);
      if (row) Object.assign(row, fields);
    },
    delete: async (id: string) => {
      for (const rows of data.values()) {
        const index = rows.findIndex((row) => row._id === id);
        if (index >= 0) rows.splice(index, 1);
      }
    },
    query: (table: string) => {
      const eqs: Record<string, unknown> = {};
      const matching = () =>
        (data.get(table) ?? []).filter((row) =>
          Object.entries(eqs).every(([field, value]) => row[field] === value),
        );
      const chain = {
        withIndex(_name: string, build: (q: unknown) => unknown) {
          const indexQuery = {
            eq(field: string, value: unknown) {
              eqs[field] = value;
              return indexQuery;
            },
          };
          build(indexQuery);
          return chain;
        },
        order() {
          return chain;
        },
        async collect() {
          return matching();
        },
        async take(count: number) {
          return matching().slice(0, count);
        },
        async first() {
          return matching()[0] ?? null;
        },
      };
      return chain;
    },
  };

  return {
    db,
    auth: {
      getUserIdentity: async () =>
        userId ? { subject: `${userId}|session`, tokenIdentifier: userId } : null,
    },
  };
}

async function query<T>(fn: unknown, ctx: unknown, args: unknown): Promise<T> {
  return await (fn as { _handler: (ctx: unknown, args: unknown) => Promise<T> })._handler(
    ctx,
    args,
  );
}

async function mutate<T>(fn: unknown, ctx: unknown, args: unknown): Promise<T> {
  return await (fn as { _handler: (ctx: unknown, args: unknown) => Promise<T> })._handler(
    ctx,
    args,
  );
}

/* ===================== 1. friends-only, real friendships ===================== */

const ME = "profiles:me";

const people: Tables = {
  profiles: [
    profile(ME, "me", "Me"),
    profile("profiles:alice", "alice", "Alice Vale"),
    profile("profiles:bob", "bob", "Bobby Shade"),
    profile("profiles:carol", "carol", "Carol Nite"),
    profile("profiles:dave", "dave", "Dave Stranger"),
    profile("profiles:erin", "erin", "Erin Blocked"),
    profile("profiles:frank", "frank", "Frank Blocker"),
    profile("profiles:gina", "gina", "Gina Pending"),
  ],
  friendships: [
    friendship("friendships:1", ME, "profiles:alice"),
    // reciprocal row for the same friend: must not duplicate the suggestion
    friendship("friendships:2", "profiles:alice", ME),
    // only the incoming row exists in this older friendship
    friendship("friendships:3", "profiles:bob", ME),
    friendship("friendships:4", ME, "profiles:carol", "pending"),
    // accepted but blocked in each direction
    friendship("friendships:5", ME, "profiles:erin"),
    friendship("friendships:6", "profiles:frank", ME),
    friendship("friendships:7", ME, "profiles:gina", "pending"),
    // points at an account that no longer exists
    friendship("friendships:8", ME, "profiles:deleted"),
  ],
  blocks: [
    { _id: "blocks:1", blockerProfileId: ME, blockedProfileId: "profiles:erin", createdAt: 1 },
    { _id: "blocks:2", blockerProfileId: "profiles:frank", blockedProfileId: ME, createdAt: 1 },
  ],
};

test("suggestions are exactly the real friends, in both friendship directions", async () => {
  const ctx = makeCtx(people);
  const results = await query<{ _id: string; handle: string }[]>(
    searchRecipients,
    ctx,
    { query: "" },
  );
  expect(results.map((row) => row.handle).sort()).toEqual(["alice", "bob"]);
  // the duplicate reciprocal row did not create a second Alice
  expect(new Set(results.map((row) => row._id)).size).toBe(results.length);
});

test("non-friends, pending requests, blocked members and deleted accounts never appear", async () => {
  const ctx = makeCtx(people);
  for (const text of ["dave", "gina", "erin", "frank", "deleted"]) {
    const results = await query<{ handle: string }[]>(searchRecipients, ctx, {
      query: text,
    });
    expect(results).toEqual([]);
  }
});

test("a guest gets no suggestions", async () => {
  const ctx = makeCtx(people, null);
  expect(await query(searchRecipients, ctx, { query: "alice" })).toEqual([]);
});

test("a member with no friends gets an empty list", async () => {
  const ctx = makeCtx({ profiles: [profile(ME, "me", "Me")] });
  expect(await query(searchRecipients, ctx, { query: "" })).toEqual([]);
  expect(await query(searchRecipients, ctx, { query: "anyone" })).toEqual([]);
});

test("a large friend list is capped and never repeats an account", async () => {
  const profiles = [profile(ME, "me", "Me")];
  const friendships: Row[] = [];
  for (let index = 1; index <= 40; index += 1) {
    const id = `profiles:crowd-${index}`;
    profiles.push(profile(id, `friend${index}`, `Friend ${index}`));
    friendships.push(friendship(`friendships:crowd-${index}`, ME, id));
  }
  const ctx = makeCtx({ profiles, friendships });

  const first = await query<{ _id: string; handle: string }[]>(searchRecipients, ctx, {
    query: "",
  });
  expect(first).toHaveLength(12);
  expect(new Set(first.map((row) => row._id)).size).toBe(12);

  const wider = await query<{ _id: string }[]>(searchRecipients, ctx, {
    query: "friend3",
    limit: 25,
  });
  expect(wider.length).toBeGreaterThan(5);
  expect(wider.every((row) => row._id.startsWith("profiles:crowd-3"))).toBe(true);
});

/* ============================ 2. matching rules ============================ */

const matchable = [
  { handle: "al", displayName: "Alice" },
  { handle: "alice", displayName: "Alice Cooper" },
  { handle: "natalie", displayName: "Nat Vamp" },
  { handle: "vampire", displayName: "Vesper Al" },
];

test("matching ignores case and accepts partial usernames, names and @", () => {
  expect(recipientMatchRank(matchable[1], "ALICE")).toBe(0);
  expect(recipientMatchRank(matchable[1], "  @ALI ")).toBe(2);
  expect(recipientMatchRank(matchable[3], "vamp")).toBe(2);
  expect(recipientMatchRank(matchable[3], "ves")).toBe(3);
  expect(recipientMatchRank(matchable[2], "alie")).toBe(4);
  expect(recipientMatchRank(matchable[1], "oope")).toBe(5);
  expect(recipientMatchRank(matchable[1], "zzz")).toBe(Number.POSITIVE_INFINITY);
});

test("exact username and the closest matches sort to the top", () => {
  expect(rankRecipients(matchable, "al").map((row) => row.handle)).toEqual([
    "al",
    "alice",
    "vampire",
    "natalie",
  ]);
  expect(rankRecipients(matchable, "ALICE").map((row) => row.handle)).toEqual([
    "alice",
    "al",
  ]);
  expect(rankRecipients(matchable, "alice cooper").map((row) => row.handle)).toEqual([
    "alice",
  ]);
});

test("a friend with no matching text is left out", () => {
  expect(rankRecipients(matchable, "xxxx")).toEqual([]);
  expect(rankRecipients([], "anything")).toEqual([]);
});

test("many friends are capped, and every result stays unique", () => {
  const crowd = Array.from({ length: 40 }, (_, index) => ({
    handle: `friend${index + 1}`,
    displayName: `Friend ${String(index + 1).padStart(2, "0")}`,
  }));
  const all = rankRecipients(crowd, "", 12);
  expect(all).toHaveLength(12);
  expect(new Set(all.map((row) => row.handle)).size).toBe(12);
  expect(rankRecipients(crowd, "", 1000)).toHaveLength(25); // hard ceiling
  expect(rankRecipients(crowd, "friend3", 5).every((row) => row.handle.includes("friend3"))).toBe(
    true,
  );
  const reversed = rankRecipients([...crowd].reverse(), "friend1", 10);
  expect(reversed[0].handle).toBe("friend1");
});

/* ========================== 3. sending to the pick ========================== */

test("the picker's profile id is what the message is delivered to", async () => {
  const ctx = makeCtx(people);
  await mutate(send, ctx, {
    toProfileId: "profiles:alice",
    subject: "Hi",
    body: "From the chip picker.",
  });

  const messages = (ctx.db as unknown as { query: Function }).query("messages");
  const rows = (await messages.collect()) as Row[];
  expect(rows).toHaveLength(1);
  expect(rows[0].toProfileId).toBe("profiles:alice");
  expect(rows[0].fromProfileId).toBe(ME);

  const notifications = (await (ctx.db as never as { query: Function }).query("notifications").collect()) as Row[];
  expect(notifications[0].profileId).toBe("profiles:alice");
});

test("blocked members cannot be mailed by id, and queued mail keeps privacy", async () => {
  const ctx = makeCtx(people);
  await expect(
    mutate(send, ctx, {
      toProfileId: "profiles:erin",
      subject: "Hi",
      body: "Should not arrive.",
    }),
  ).rejects.toThrow(/can't message/i);

  await expect(
    mutate(send, ctx, {
      toHandle: "me",
      subject: "Hi",
      body: "Should not arrive.",
    }),
  ).rejects.toThrow(/can't mail yourself/i);
});

test("a typed non-friend username still works, so existing reply links survive", async () => {
  const ctx = makeCtx(people);
  await mutate(send, ctx, {
    toHandle: "dave",
    subject: "Old link",
    body: "Typed username, not a chip.",
  });
  const rows = (await (ctx.db as never as { query: Function }).query("messages").collect()) as Row[];
  expect(rows[0].toProfileId).toBe("profiles:dave");
});

/* ====================== 4. UI wiring that cannot be clicked ====================== */

test("the composer mounts the picker and sends the selected id", async () => {
  const page = await fs.readFile("src/pages/Messages.tsx", "utf8");
  expect(page).toContain("<RecipientPicker");
  expect(page).toContain("toProfileId: recipient._id");
  expect(page).toContain("api.messages.recipients");
  // the old "friends you can mail" wall of buttons is replaced by the dropdown
  expect(page).not.toContain("Friends you can mail");

  const picker = await fs.readFile("src/components/RecipientPicker.tsx", "utf8");
  expect(picker).toContain("api.messages.searchRecipients");
  expect(picker).toContain('role="combobox"');
  expect(picker).toContain("aria-expanded={open}");
  expect(picker).toContain("aria-activedescendant");
  expect(picker).toContain('role="listbox"');
  expect(picker).toContain('role="option"');
  expect(picker).toContain("ArrowDown");
  expect(picker).toContain("ArrowUp");
  expect(picker).toContain("Escape");
  expect(picker).toContain("No matching friends found.");
  // loading text only when the query genuinely has no result yet
  expect(picker).toContain("results === undefined");
  expect(picker).toContain("recipient-chip-remove");
  expect(picker).toContain("@{friend.handle}");
  expect(picker).toContain("<Avatar name={friend.displayName}");
  // closes when a suggestion is picked and on an outside pointer press
  expect(picker).toContain("setOpen(false)");
  expect(picker).toContain('document.addEventListener("pointerdown"');
  // a failed friend query degrades to typing a username in place
  expect(picker).toContain("getDerivedStateFromError");
  expect(picker).toContain("Friend suggestions aren't available right now");
});

test("dropdown styling follows the site theme and works on touch", async () => {
  const css = await fs.readFile("src/index.css", "utf8");
  for (const selector of [
    ".recipient-picker {",
    ".recipient-menu {",
    ".recipient-option {",
    ".recipient-chip {",
    ".recipient-chip-remove {",
    ".recipient-note {",
  ]) {
    expect(css).toContain(selector);
  }
  expect(css).toContain("var(--site-surface");
  expect(css).toContain("var(--site-border");
  expect(css).toContain("@media (pointer: coarse)");
  expect(css).toContain("prefers-reduced-motion");
});
