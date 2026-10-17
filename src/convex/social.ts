import { getAuthUserId } from "@convex-dev/auth/server";
import { v } from "convex/values";
import {
  mutation,
  query,
  type MutationCtx,
  type QueryCtx,
} from "./_generated/server";
import type { Id } from "./_generated/dataModel";
import {
  accentValidator,
  sceneValidator,
  type Accent,
  type Scene,
} from "./schema";

const MAX_TOP_EIGHT = 8;

function slugify(input: string) {
  return input
    .toLowerCase()
    .trim()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9._-]+/g, ".")
    .replace(/^[._-]+|[._-]+$/g, "")
    .slice(0, 24);
}

function prettyName(input: string) {
  return input
    .replace(/[._-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .slice(0, 32);
}

async function uniqueHandle(ctx: MutationCtx, base: string) {
  const root = slugify(base) || "guest";
  let candidate = root;
  let n = 1;
  while (
    await ctx.db
      .query("profiles")
      .withIndex("by_handle", (q) => q.eq("handle", candidate))
      .first()
  ) {
    n += 1;
    candidate = `${root}${n}`.slice(0, 24);
  }
  return candidate;
}

async function currentProfile(ctx: QueryCtx) {
  const userId = await getAuthUserId(ctx);
  if (userId === null) return null;
  return await ctx.db
    .query("profiles")
    .withIndex("by_userId", (q) => q.eq("userId", userId))
    .first();
}

async function requireProfile(ctx: MutationCtx) {
  const profile = await currentProfile(ctx);
  if (!profile) throw new Error("Create your profile first.");
  return profile;
}

/* ------------------------------------------------------------------ */
/*  Seed: the demo scene that makes the app feel alive on day one      */
/* ------------------------------------------------------------------ */

type DemoProfile = {
  handle: string;
  displayName: string;
  headline: string;
  bio: string;
  scene: Scene;
  accent: Accent;
  songTitle: string;
  songArtist: string;
};

const DEMO_PROFILES: DemoProfile[] = [
  {
    handle: "vampireheart",
    displayName: "Vesper Kane",
    headline: "~*~ i'm fine, i promise ~*~",
    bio: "19. spends too long picking a profile song. collects silver rings and unsent apologies. if you see me at the show, say hi — i'll pretend i didn't hear you.",
    scene: "emo",
    accent: "rose",
    songTitle: "Helena",
    songArtist: "My Chemical Romance",
  },
  {
    handle: "xX_razorlip_Xx",
    displayName: "Nova Reyes",
    headline: "no thoughts just glitter ✦",
    bio: "scene kid, mall rat, certified camera flash enthusiast. eyeliner so sharp it's a personality. top 8 applications are open.",
    scene: "scene",
    accent: "violet",
    songTitle: "Dear Maria, Count Me In",
    songArtist: "All Time Low",
  },
  {
    handle: "moth.wing",
    displayName: "Juniper Ash",
    headline: "the moon is my only reference",
    bio: "goth by birth, archivist by trade. i own three black coats and zero regrets. leave a comment about bats, i'll reply within the hour.",
    scene: "goth",
    accent: "ice",
    songTitle: "Lucretia My Reflection",
    songArtist: "The Sisters of Mercy",
  },
  {
    handle: "static_saint",
    displayName: "Ezra Vale",
    headline: "everything is a signal",
    bio: "plays bass badly, loudly. tapes every show on a broken camcorder. currently looking for a band that will let me stand in the back.",
    scene: "punk",
    accent: "ember",
    songTitle: "Disorder",
    songArtist: "Joy Division",
  },
  {
    handle: "mallgoth.mp3",
    displayName: "Riley Graves",
    headline: "TRASH BAG PRINCESS",
    bio: "fishnets, chains, and a permanent locker-room smell of hairspray. will fight anyone who says nu-metal isn't real metal.",
    scene: "metal",
    accent: "acid",
    songTitle: "Duality",
    songArtist: "Slipknot",
  },
  {
    handle: "glitterdose",
    displayName: "Cleo Park",
    headline: "sparkle in the dark ♡",
    bio: "writes my name on everything in glitter glue. camera roll is 90% blurry photos of my friends. i believe in love and loud choruses.",
    scene: "scene",
    accent: "cyan",
    songTitle: "Check Yes Juliet",
    songArtist: "We The Kings",
  },
  {
    handle: "deadchannel",
    displayName: "Mara Vex",
    headline: "offline is a state of mind",
    bio: "cyber kid with a soldering iron. makes playlists for empty parking lots. do not ask me about my sleep schedule.",
    scene: "cyber",
    accent: "violet",
    songTitle: "Blue Monday",
    songArtist: "New Order",
  },
  {
    handle: "porcelain.riot",
    displayName: "Sage Lin",
    headline: "softly screaming",
    bio: "i will cry at a commercial and then crowdsurf. art student. my bedroom wall is a collage of everyone i've ever loved.",
    scene: "emo",
    accent: "ice",
    songTitle: "Ohio Is For Lovers",
    songArtist: "Hawthorne Heights",
  },
  {
    handle: "neon_novena",
    displayName: "Devi Rao",
    headline: "nine lives, zero patience",
    bio: "goth auntie of the group. incense, velvet, and a growing collection of dead flowers. let's trade mixtapes and ghost stories.",
    scene: "goth",
    accent: "ember",
    songTitle: "Spellbound",
    songArtist: "Siouxsie and the Banshees",
  },
  {
    handle: "afterglow.exe",
    displayName: "Theo Marsh",
    headline: "playlists for the end of the world",
    bio: "indie kid, tape deck apologist. i make zines nobody reads and songs nobody finishes. ask me about the 1994 show i wasn't at.",
    scene: "indie",
    accent: "cyan",
    songTitle: "1979",
    songArtist: "The Smashing Pumpkins",
  },
];

const DEMO_WALL_POSTS: {
  owner: string;
  author: string;
  body: string;
  hoursAgo: number;
}[] = [
  {
    owner: "vampireheart",
    author: "porcelain.riot",
    body: "the new layout is so good it's making me emotional. teach me your ways??",
    hoursAgo: 2,
  },
  {
    owner: "vampireheart",
    author: "xX_razorlip_Xx",
    body: "you changed your song AGAIN. it's still about them isn't it. i'm not judging. i'm judging a little.",
    hoursAgo: 5,
  },
  {
    owner: "vampireheart",
    author: "static_saint",
    body: "left a tag on your page. it's the little bat. you're welcome †",
    hoursAgo: 21,
  },
  {
    owner: "xX_razorlip_Xx",
    author: "glitterdose",
    body: "TOP 8 GIRLIE!!! we're getting our picture taken at the mall on saturday, wear the choker with the heart ok",
    hoursAgo: 1,
  },
  {
    owner: "xX_razorlip_Xx",
    author: "vampireheart",
    body: "the glitter in my carpet is a biohazard and i know exactly who to blame",
    hoursAgo: 9,
  },
  {
    owner: "moth.wing",
    author: "neon_novena",
    body: "found a velvet coat at the thrift store for nine dollars. it smells like 1977. thinking of you.",
    hoursAgo: 3,
  },
  {
    owner: "moth.wing",
    author: "deadchannel",
    body: "your page loads like a cathedral. i mean this as the highest compliment.",
    hoursAgo: 30,
  },
  {
    owner: "static_saint",
    author: "afterglow.exe",
    body: "the bass line you played me last night is still stuck in my head. finish the song. i'm begging.",
    hoursAgo: 4,
  },
  {
    owner: "mallgoth.mp3",
    author: "glitterdose",
    body: "riley your profile song just jumped out of my speakers and scared my cat. five stars.",
    hoursAgo: 7,
  },
  {
    owner: "glitterdose",
    author: "xX_razorlip_Xx",
    body: "saw your name written in glitter glue on a desk in the art room. it's permanent now. legend behavior.",
    hoursAgo: 12,
  },
  {
    owner: "deadchannel",
    author: "moth.wing",
    body: "the mixtape arrived. track six ruined me. i owe you a candle.",
    hoursAgo: 18,
  },
  {
    owner: "porcelain.riot",
    author: "vampireheart",
    body: "you are so loved it's embarrassing. see you friday. don't forget your fake id.",
    hoursAgo: 6,
  },
  {
    owner: "neon_novena",
    author: "mallgoth.mp3",
    body: "the dead flowers in your top 8 made me feel something. gross. thank you.",
    hoursAgo: 26,
  },
  {
    owner: "afterglow.exe",
    author: "static_saint",
    body: "zine swap? i have a stack of photocopies and no shame.",
    hoursAgo: 14,
  },
];

const DEMO_FRIEND_PAIRS: { a: string; b: string; pinned: boolean }[] = [
  { a: "vampireheart", b: "xX_razorlip_Xx", pinned: true },
  { a: "vampireheart", b: "moth.wing", pinned: true },
  { a: "vampireheart", b: "porcelain.riot", pinned: true },
  { a: "vampireheart", b: "mallgoth.mp3", pinned: true },
  { a: "vampireheart", b: "glitterdose", pinned: true },
  { a: "vampireheart", b: "deadchannel", pinned: true },
  { a: "vampireheart", b: "static_saint", pinned: true },
  { a: "vampireheart", b: "neon_novena", pinned: true },
  { a: "xX_razorlip_Xx", b: "glitterdose", pinned: true },
  { a: "xX_razorlip_Xx", b: "deadchannel", pinned: true },
  { a: "xX_razorlip_Xx", b: "afterglow.exe", pinned: true },
  { a: "xX_razorlip_Xx", b: "neon_novena", pinned: true },
  { a: "xX_razorlip_Xx", b: "mallgoth.mp3", pinned: true },
  { a: "xX_razorlip_Xx", b: "porcelain.riot", pinned: true },
  { a: "moth.wing", b: "neon_novena", pinned: true },
  { a: "moth.wing", b: "porcelain.riot", pinned: true },
  { a: "moth.wing", b: "afterglow.exe", pinned: true },
  { a: "static_saint", b: "afterglow.exe", pinned: true },
  { a: "static_saint", b: "porcelain.riot", pinned: true },
  { a: "deadchannel", b: "afterglow.exe", pinned: true },
  { a: "glitterdose", b: "mallgoth.mp3", pinned: true },
];

const DEMO_BULLETINS: {
  author: string;
  title: string;
  body: string;
  mood: string;
  hoursAgo: number;
}[] = [
  {
    author: "vampireheart",
    title: "top 8 etiquette: a manifesto",
    body: "rules for the wall, since apparently we need them. 1) if you comment on my page, i comment back. 2) do not pin someone you have not spoken to since last summer. 3) the order means something and we all know it. 4) if i unpinned you, it is not a war, it is a mood. sign the guestbook.",
    mood: "manifesto",
    hoursAgo: 3,
  },
  {
    author: "mallgoth.mp3",
    title: "lost my fake id at the mall. pls advise",
    body: "it was in the back pocket of the tripp pants. the pants that have 47 pockets. it is gone. if you found it near the food court, no you didn't. reply with your best fake name suggestions, i need to get this replaced before friday.",
    mood: "question",
    hoursAgo: 8,
  },
  {
    author: "porcelain.riot",
    title: "mixtape swap — drop your saddest song",
    body: "building the definitive 2 a.m. playlist and i need your worst (best) sad songs. no ironic picks. i want songs that make you sit on the floor of your bedroom and stare at the ceiling. i'll trade you a hand-collaged tracklist in return.",
    mood: "mixtape",
    hoursAgo: 16,
  },
  {
    author: "deadchannel",
    title: "warehouse show friday — address on request",
    body: "three bands, one generator, no security. bring a friend and a flashlight. doors at 9, first band at 10, everything ends when the neighbors complain. no photos, no cops, no posting the address.",
    mood: "show",
    hoursAgo: 22,
  },
  {
    author: "xX_razorlip_Xx",
    title: "profile layout codes — copy + paste",
    body: "for everyone asking: i posted the CSS for the glitter text, the scrolling marquee and the little falling hearts. yes it still works. no i will not fix your layout for you. okay fine, comment and i'll help.",
    mood: "codes",
    hoursAgo: 29,
  },
];

async function seedScene(ctx: MutationCtx) {
  const already = await ctx.db
    .query("meta")
    .withIndex("by_key", (q) => q.eq("key", "scene-seed-v1"))
    .first();
  if (already) return;

  const now = Date.now();
  const byHandle = new Map<string, Id<"profiles">>();

  for (let i = 0; i < DEMO_PROFILES.length; i += 1) {
    const demo = DEMO_PROFILES[i];
    const id = await ctx.db.insert("profiles", {
      handle: demo.handle,
      displayName: demo.displayName,
      headline: demo.headline,
      bio: demo.bio,
      scene: demo.scene,
      accent: demo.accent,
      songTitle: demo.songTitle,
      songArtist: demo.songArtist,
      isDemo: true,
      createdAt: now - (DEMO_PROFILES.length - i) * 1000 * 60 * 60 * 36,
      lastActiveAt: now - i * 1000 * 60 * 17,
    });
    byHandle.set(demo.handle, id);
  }

  for (const pair of DEMO_FRIEND_PAIRS) {
    const a = byHandle.get(pair.a);
    const b = byHandle.get(pair.b);
    if (!a || !b) continue;
    await ctx.db.insert("friendships", {
      fromProfileId: a,
      toProfileId: b,
      status: "accepted",
      pinned: pair.pinned,
      createdAt: now - 1000 * 60 * 60 * 24 * 14,
    });
    await ctx.db.insert("friendships", {
      fromProfileId: b,
      toProfileId: a,
      status: "accepted",
      pinned: pair.pinned,
      createdAt: now - 1000 * 60 * 60 * 24 * 14,
    });
  }

  for (const post of DEMO_WALL_POSTS) {
    const owner = byHandle.get(post.owner);
    const author = byHandle.get(post.author);
    if (!owner || !author) continue;
    await ctx.db.insert("wallPosts", {
      profileId: owner,
      authorProfileId: author,
      body: post.body,
      createdAt: now - post.hoursAgo * 1000 * 60 * 60,
    });
  }

  for (const bulletin of DEMO_BULLETINS) {
    const author = byHandle.get(bulletin.author);
    if (!author) continue;
    await ctx.db.insert("bulletins", {
      authorProfileId: author,
      title: bulletin.title,
      body: bulletin.body,
      mood: bulletin.mood,
      createdAt: now - bulletin.hoursAgo * 1000 * 60 * 60,
    });
  }

  await ctx.db.insert("meta", { key: "scene-seed-v1", value: now });
}

/* ------------------------------------------------------------------ */
/*  Profiles                                                           */
/* ------------------------------------------------------------------ */

export const current = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) return null;
    return await ctx.db
      .query("profiles")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .first();
  },
});

/** Creates the signed-in member's profile on first visit. */
export const ensure = mutation({
  args: {},
  handler: async (ctx) => {
    await seedScene(ctx);
    const userId = await getAuthUserId(ctx);
    if (userId === null) throw new Error("Sign in to claim your profile.");

    const existing = await ctx.db
      .query("profiles")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .first();
    if (existing) {
      await ctx.db.patch(existing._id, { lastActiveAt: Date.now() });
      return existing._id;
    }

    const user = await ctx.db.get(userId);
    const rawName =
      user?.name ?? user?.email?.split("@")[0] ?? "Midnight Guest";
    const displayName = prettyName(rawName) || "Midnight Guest";
    const handle = await uniqueHandle(ctx, rawName || "guest");
    const now = Date.now();

    return await ctx.db.insert("profiles", {
      userId,
      handle,
      displayName,
      headline: "~*~ new here. be nice ~*~",
      bio: "tell me your favorite sad song and i'll tell you mine.",
      scene: "emo",
      accent: "rose",
      songTitle: "Helena",
      songArtist: "My Chemical Romance",
      isDemo: false,
      createdAt: now,
      lastActiveAt: now,
    });
  },
});

export const byHandle = query({
  args: { handle: v.string() },
  handler: async (ctx, { handle }) => {
    return await ctx.db
      .query("profiles")
      .withIndex("by_handle", (q) => q.eq("handle", handle))
      .first();
  },
});

const profileArgs = {
  displayName: v.optional(v.string()),
  handle: v.optional(v.string()),
  headline: v.optional(v.string()),
  bio: v.optional(v.string()),
  scene: v.optional(sceneValidator),
  accent: v.optional(accentValidator),
  songTitle: v.optional(v.string()),
  songArtist: v.optional(v.string()),
};

export const update = mutation({
  args: profileArgs,
  handler: async (ctx, args) => {
    const me = await requireProfile(ctx);
    const patch: Record<string, string | number> = {
      lastActiveAt: Date.now(),
    };

    if (args.displayName !== undefined) {
      const name = args.displayName.trim().slice(0, 32);
      if (name.length < 2) throw new Error("Your name needs a little more.");
      patch.displayName = name;
    }
    if (args.handle !== undefined) {
      const handle = slugify(args.handle);
      if (handle.length < 3)
        throw new Error("Handles need 3+ letters, numbers or dots.");
      const taken = await ctx.db
        .query("profiles")
        .withIndex("by_handle", (q) => q.eq("handle", handle))
        .first();
      if (taken && taken._id !== me._id)
        throw new Error("That handle belongs to someone else.");
      patch.handle = handle;
    }
    if (args.headline !== undefined)
      patch.headline = args.headline.trim().slice(0, 80);
    if (args.bio !== undefined) patch.bio = args.bio.trim().slice(0, 400);
    if (args.scene !== undefined) patch.scene = args.scene;
    if (args.accent !== undefined) patch.accent = args.accent;
    if (args.songTitle !== undefined)
      patch.songTitle = args.songTitle.trim().slice(0, 60);
    if (args.songArtist !== undefined)
      patch.songArtist = args.songArtist.trim().slice(0, 60);

    await ctx.db.patch(me._id, patch);
    return me._id;
  },
});

/** Everyone else on the site, with the viewer's relationship attached. */
export const directory = query({
  args: {},
  handler: async (ctx) => {
    const me = await currentProfile(ctx);
    const profiles = await ctx.db.query("profiles").collect();
    const mine = me
      ? await ctx.db
          .query("friendships")
          .withIndex("by_from", (q) => q.eq("fromProfileId", me._id))
          .collect()
      : [];

    const friendIds = new Set(
      mine
        .filter((f) => f.status === "accepted")
        .map((f) => String(f.toProfileId)),
    );
    const pinnedIds = new Set(
      mine.filter((f) => f.pinned).map((f) => String(f.toProfileId)),
    );

    return profiles
      .filter((p) => !me || p._id !== me._id)
      .sort((a, b) => {
        if (a.isDemo !== b.isDemo) return a.isDemo ? -1 : 1;
        return a.displayName.localeCompare(b.displayName);
      })
      .map((p) => ({
        ...p,
        isFriend: friendIds.has(String(p._id)),
        isPinned: pinnedIds.has(String(p._id)),
      }));
  },
});

/* ------------------------------------------------------------------ */
/*  Friendships + Top 8                                                */
/* ------------------------------------------------------------------ */

export const friends = query({
  args: { profileId: v.id("profiles") },
  handler: async (ctx, { profileId }) => {
    const outgoing = await ctx.db
      .query("friendships")
      .withIndex("by_from", (q) => q.eq("fromProfileId", profileId))
      .collect();
    const accepted = outgoing.filter((f) => f.status === "accepted");
    const rows = await Promise.all(
      accepted.map(async (friendship) => {
        const profile = await ctx.db.get(friendship.toProfileId);
        return profile
          ? { profile, pinned: friendship.pinned, since: friendship.createdAt }
          : null;
      }),
    );
    return rows
      .filter((row) => row !== null)
      .sort((a, b) => Number(b.pinned) - Number(a.pinned) || a.since - b.since);
  },
});

export const toggleFriend = mutation({
  args: { profileId: v.id("profiles") },
  handler: async (ctx, { profileId }) => {
    const me = await requireProfile(ctx);
    if (profileId === me._id)
      throw new Error("You are legally your own best friend.");
    const target = await ctx.db.get(profileId);
    if (!target) throw new Error("That profile has left the building.");

    const outgoing = await ctx.db
      .query("friendships")
      .withIndex("by_from", (q) => q.eq("fromProfileId", me._id))
      .collect();
    const existing = outgoing.find((f) => f.toProfileId === profileId);

    if (existing) {
      await ctx.db.delete(existing._id);
      const reciprocal = await ctx.db
        .query("friendships")
        .withIndex("by_from", (q) => q.eq("fromProfileId", profileId))
        .collect();
      const back = reciprocal.find((f) => f.toProfileId === me._id);
      if (back) await ctx.db.delete(back._id);
      await ctx.db.patch(me._id, { lastActiveAt: Date.now() });
      return { friended: false };
    }

    const now = Date.now();
    await ctx.db.insert("friendships", {
      fromProfileId: me._id,
      toProfileId: profileId,
      status: "accepted",
      pinned: false,
      createdAt: now,
    });
    await ctx.db.insert("friendships", {
      fromProfileId: profileId,
      toProfileId: me._id,
      status: "accepted",
      pinned: false,
      createdAt: now,
    });
    await ctx.db.patch(me._id, { lastActiveAt: now });
    return { friended: true };
  },
});

export const pin = mutation({
  args: { profileId: v.id("profiles"), pinned: v.boolean() },
  handler: async (ctx, { profileId, pinned }) => {
    const me = await requireProfile(ctx);
    const outgoing = await ctx.db
      .query("friendships")
      .withIndex("by_from", (q) => q.eq("fromProfileId", me._id))
      .collect();
    const friendship = outgoing.find((f) => f.toProfileId === profileId);
    if (!friendship) throw new Error("Add them as a friend before pinning.");

    if (pinned) {
      const currentlyPinned = outgoing
        .filter((f) => f.pinned)
        .sort((a, b) => a.createdAt - b.createdAt);
      if (currentlyPinned.length >= MAX_TOP_EIGHT) {
        const oldest = currentlyPinned[0];
        if (oldest._id !== friendship._id)
          await ctx.db.patch(oldest._id, { pinned: false });
      }
    }

    await ctx.db.patch(friendship._id, { pinned });
    await ctx.db.patch(me._id, { lastActiveAt: Date.now() });
    return { pinned };
  },
});

/* ------------------------------------------------------------------ */
/*  Comment wall                                                       */
/* ------------------------------------------------------------------ */

export const wall = query({
  args: { profileId: v.id("profiles") },
  handler: async (ctx, { profileId }) => {
    const posts = await ctx.db
      .query("wallPosts")
      .withIndex("by_profile", (q) => q.eq("profileId", profileId))
      .order("desc")
      .take(50);

    return await Promise.all(
      posts.map(async (post) => {
        const author = await ctx.db.get(post.authorProfileId);
        return {
          ...post,
          author: author
            ? {
                _id: author._id,
                displayName: author.displayName,
                handle: author.handle,
                accent: author.accent,
              }
            : null,
        };
      }),
    );
  },
});

export const postToWall = mutation({
  args: { profileId: v.id("profiles"), body: v.string() },
  handler: async (ctx, { profileId, body }) => {
    const me = await requireProfile(ctx);
    const cleaned = body.trim().slice(0, 500);
    if (cleaned.length < 2) throw new Error("Say something first.");
    const owner = await ctx.db.get(profileId);
    if (!owner) throw new Error("That wall is gone.");

    const now = Date.now();
    await ctx.db.insert("wallPosts", {
      profileId,
      authorProfileId: me._id,
      body: cleaned,
      createdAt: now,
    });
    await ctx.db.patch(me._id, { lastActiveAt: now });
    return { ok: true };
  },
});

/* ------------------------------------------------------------------ */
/*  Bulletins                                                          */
/* ------------------------------------------------------------------ */

export const bulletins = query({
  args: {},
  handler: async (ctx) => {
    const posts = await ctx.db
      .query("bulletins")
      .withIndex("by_created")
      .order("desc")
      .take(40);

    return await Promise.all(
      posts.map(async (post) => {
        const author = await ctx.db.get(post.authorProfileId);
        return {
          ...post,
          author: author
            ? {
                _id: author._id,
                displayName: author.displayName,
                handle: author.handle,
                accent: author.accent,
                scene: author.scene,
              }
            : null,
        };
      }),
    );
  },
});

export const postBulletin = mutation({
  args: {
    title: v.string(),
    body: v.string(),
    mood: v.string(),
  },
  handler: async (ctx, { title, body, mood }) => {
    const me = await requireProfile(ctx);
    const cleanTitle = title.trim().slice(0, 90);
    const cleanBody = body.trim().slice(0, 900);
    if (cleanTitle.length < 3) throw new Error("Give it a real title.");
    if (cleanBody.length < 3) throw new Error("Bulletins need a body.");

    const now = Date.now();
    await ctx.db.insert("bulletins", {
      authorProfileId: me._id,
      title: cleanTitle,
      body: cleanBody,
      mood: mood.trim().slice(0, 24) || "general",
      createdAt: now,
    });
    await ctx.db.patch(me._id, { lastActiveAt: now });
    return { ok: true };
  },
});
