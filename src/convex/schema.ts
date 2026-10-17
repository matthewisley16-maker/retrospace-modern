import { authTables } from "@convex-dev/auth/server";
import { defineSchema, defineTable } from "convex/server";
import { Infer, v } from "convex/values";

// default user roles. can add / remove based on the project as needed
export const ROLES = {
  ADMIN: "admin",
  USER: "user",
  MEMBER: "member",
} as const;

export const roleValidator = v.union(
  v.literal(ROLES.ADMIN),
  v.literal(ROLES.USER),
  v.literal(ROLES.MEMBER),
);
export type Role = Infer<typeof roleValidator>;

// the scenes you can claim on your profile
export const sceneValidator = v.union(
  v.literal("emo"),
  v.literal("scene"),
  v.literal("goth"),
  v.literal("punk"),
  v.literal("popPunk"),
  v.literal("metal"),
  v.literal("indie"),
  v.literal("cyber"),
);
export type Scene = Infer<typeof sceneValidator>;

// profile accent colors (used for the avatar gradient + highlights)
export const accentValidator = v.union(
  v.literal("rose"),
  v.literal("violet"),
  v.literal("acid"),
  v.literal("ice"),
  v.literal("ember"),
  v.literal("cyan"),
);
export type Accent = Infer<typeof accentValidator>;

const schema = defineSchema(
  {
    // default auth tables using convex auth.
    ...authTables, // do not remove or modify

    // the users table is the default users table that is brought in by the authTables
    users: defineTable({
      name: v.optional(v.string()), // name of the user. do not remove
      image: v.optional(v.string()), // image of the user. do not remove
      email: v.optional(v.string()), // email of the user. do not remove
      emailVerificationTime: v.optional(v.number()), // email verification time. do not remove
      isAnonymous: v.optional(v.boolean()), // is the user anonymous. do not remove

      role: v.optional(roleValidator), // role of the user. do not remove
    }).index("email", ["email"]), // index for the email. do not remove or modify

    // one public profile per member
    profiles: defineTable({
      userId: v.optional(v.id("users")), // absent for seeded scene profiles
      handle: v.string(),
      displayName: v.string(),
      headline: v.string(), // the mood line
      bio: v.string(),
      scene: sceneValidator,
      accent: accentValidator,
      songTitle: v.string(),
      songArtist: v.string(),
      isDemo: v.boolean(),
      createdAt: v.number(),
      lastActiveAt: v.number(),
    })
      .index("by_userId", ["userId"])
      .index("by_handle", ["handle"]),

    // a friendship record per direction; accepted records are created in pairs
    friendships: defineTable({
      fromProfileId: v.id("profiles"),
      toProfileId: v.id("profiles"),
      status: v.union(v.literal("pending"), v.literal("accepted")),
      pinned: v.boolean(), // pinned by `from` into their Top 8
      createdAt: v.number(),
    })
      .index("by_from", ["fromProfileId"])
      .index("by_to", ["toProfileId"]),

    // comments left on a profile wall
    wallPosts: defineTable({
      profileId: v.id("profiles"), // wall owner
      authorProfileId: v.id("profiles"),
      body: v.string(),
      createdAt: v.number(),
    }).index("by_profile", ["profileId", "createdAt"]),

    // site-wide bulletin board posts
    bulletins: defineTable({
      authorProfileId: v.id("profiles"),
      title: v.string(),
      body: v.string(),
      mood: v.string(),
      createdAt: v.number(),
    }).index("by_created", ["createdAt"]),

    // tiny key/value table so seeded demo content is only inserted once
    meta: defineTable({
      key: v.string(),
      value: v.number(),
    }).index("by_key", ["key"])
  },
  {
    schemaValidation: false,
  },
);

export default schema;
