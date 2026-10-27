import { authTables } from "@convex-dev/auth/server";
import { defineSchema, defineTable } from "convex/server";
import { Infer, v } from "convex/values";
import { themeSettingsValidator } from "./lib/themeCore";
import { SCENE_KEYS } from "../lib/scenes";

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

// one shared list keeps the validator, the mutation and the pickers in step
export const sceneValidator = v.union(
  ...SCENE_KEYS.map((scene) => v.literal(scene)),
);
export type Scene = Infer<typeof sceneValidator>;

export const accentValidator = v.union(
  v.literal("rose"),
  v.literal("violet"),
  v.literal("acid"),
  v.literal("ice"),
  v.literal("ember"),
  v.literal("cyan"),
);
export type Accent = Infer<typeof accentValidator>;

export const privacyValidator = v.object({
  profilePublic: v.boolean(),
  showOnlineStatus: v.boolean(),
  allowComments: v.boolean(),
  commentsFriendsOnly: v.boolean(),
  allowFriendRequests: v.boolean(),
  showTop8: v.boolean(),
  showTestimonials: v.boolean(),
  showFavoriteThings: v.boolean(),
});

export const profileSongValidator = v.object({
  // the library track this selection points at (see lib/music.ts trackKey)
  trackId: v.optional(v.string()),
  title: v.string(),
  artist: v.string(),
  // read from the file's own tags when it has them
  album: v.optional(v.string()),
  year: v.optional(v.number()),
  url: v.optional(v.string()),
  storageId: v.optional(v.id("_storage")),
  artworkUrl: v.optional(v.string()),
});

/** One song in a member's library, also used for a layout's bundled songs. */
export const playlistTrackValidator = v.object({
  // stable library id: `s:<storageId>` for uploads, `u:<link>` for linked
  // audio. Older rows have none and are derived at read time.
  id: v.optional(v.string()),
  title: v.string(),
  artist: v.string(),
  album: v.optional(v.string()),
  year: v.optional(v.number()),
  url: v.optional(v.string()),
  storageId: v.optional(v.id("_storage")),
  artworkUrl: v.optional(v.string()),
});

/**
 * The pictures and music a layout brings with it: the creator's profile
 * picture and music library. Installing the layout puts them on the
 * installer's own profile, so a gallery layout is the whole look, not just the
 * colours.
 */
export const themeAssetsValidator = v.object({
  avatarUrl: v.optional(v.string()),
  profileSong: v.optional(profileSongValidator),
  playlist: v.optional(v.array(playlistTrackValidator)),
});

export const themeCategoryValidator = v.union(
  v.literal("classic"),
  v.literal("emo"),
  v.literal("scene"),
  v.literal("goth"),
  v.literal("punk"),
  v.literal("indie"),
  v.literal("grunge"),
  v.literal("y2k"),
  v.literal("cyber"),
  v.literal("anime"),
  v.literal("glitter"),
  v.literal("pink"),
  v.literal("pastel"),
  v.literal("dark"),
  v.literal("romantic"),
  v.literal("music"),
  v.literal("gaming"),
  v.literal("kawaii"),
  v.literal("vintage"),
  v.literal("nature"),
  v.literal("minimal"),
  v.literal("chrome"),
  v.literal("dreamy"),
  v.literal("webcore"),
  v.literal("arcade"),
  v.literal("terminal"),
);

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

    /* ---------------------------------------------------------------- */
    /*  Profiles (handle === the /username profile URL)                 */
    /* ---------------------------------------------------------------- */
    profiles: defineTable({
      userId: v.optional(v.id("users")),
      handle: v.string(), // the username in your profile URL
      displayName: v.string(),
      headline: v.string(), // the mood line, e.g. "~*~ i'm fine ~*~"
      bio: v.string(), // about me
      scene: sceneValidator,
      accent: accentValidator,
      songTitle: v.string(),
      songArtist: v.string(),
      isDemo: v.boolean(),
      createdAt: v.number(),
      lastActiveAt: v.number(),

      // classic profile fields
      moodEmoticon: v.optional(v.string()),
      gender: v.optional(v.string()),
      age: v.optional(v.number()),
      location: v.optional(v.string()),
      avatarUrl: v.optional(v.string()),
      avatarStorageId: v.optional(v.id("_storage")),
      bannerUrl: v.optional(v.string()),
      whoIdLikeToMeet: v.optional(v.string()),
      interests: v.optional(v.string()),
      favoriteMusic: v.optional(v.string()),
      favoriteMovies: v.optional(v.string()),
      favoriteTv: v.optional(v.string()),
      favoriteBooks: v.optional(v.string()),
      heroes: v.optional(v.string()),
      profileSong: v.optional(profileSongValidator),
      playlist: v.optional(v.array(playlistTrackValidator)),

      // customization
      themeId: v.optional(v.id("themes")),
      themeCss: v.optional(v.string()),
      themeSettings: v.optional(themeSettingsValidator),

      // the member's chosen GLOBAL WEBSITE theme id (see lib/siteThemes.ts).
      // Only the shared interface follows this; the profile keeps its own
      // themeSettings / themeCss, which this field never touches.
      siteTheme: v.optional(v.string()),

      // hides the profile player without clearing the selected song
      profileSongHidden: v.optional(v.boolean()),
      // true: try to start the song as soon as the profile opens
      // false/absent: wait for the visitor to press play
      musicAutoplay: v.optional(v.boolean()),

      profileViews: v.optional(v.number()),
      privacy: v.optional(privacyValidator),
    })
      .index("by_userId", ["userId"])
      .index("by_handle", ["handle"])
      .index("by_created", ["createdAt"])
      .index("by_lastActive", ["lastActiveAt"]),

    /* ---------------------------------------------------------------- */
    /*  Friendships (one record per direction, accepted pairs are 1:1)   */
    /* ---------------------------------------------------------------- */
    friendships: defineTable({
      fromProfileId: v.id("profiles"),
      toProfileId: v.id("profiles"),
      status: v.union(v.literal("pending"), v.literal("accepted")),
      pinned: v.boolean(), // legacy flag, superseded by rank
      rank: v.optional(v.number()), // Top 8 position 1..8
      createdAt: v.number(),
    })
      .index("by_from", ["fromProfileId"])
      .index("by_to", ["toProfileId"]),

    /* ---------------------------------------------------------------- */
    /*  Social interaction                                              */
    /* ---------------------------------------------------------------- */
    wallPosts: defineTable({
      profileId: v.id("profiles"),
      authorProfileId: v.id("profiles"),
      body: v.string(),
      createdAt: v.number(),
    }).index("by_profile", ["profileId", "createdAt"]),

    comments: defineTable({
      profileId: v.id("profiles"), // whose profile the comment lives on
      authorProfileId: v.id("profiles"),
      body: v.string(),
      parentId: v.optional(v.id("comments")),
      createdAt: v.number(),
    }).index("by_profile", ["profileId", "createdAt"]),

    testimonials: defineTable({
      profileId: v.id("profiles"), // who the testimonial is about
      authorProfileId: v.id("profiles"),
      body: v.string(),
      approved: v.boolean(),
      createdAt: v.number(),
    }).index("by_profile", ["profileId", "createdAt"]),

    messages: defineTable({
      fromProfileId: v.id("profiles"),
      toProfileId: v.id("profiles"),
      subject: v.string(),
      body: v.string(),
      readAt: v.optional(v.number()),
      deletedBySender: v.boolean(),
      deletedByRecipient: v.boolean(),
      createdAt: v.number(),
    })
      .index("by_to", ["toProfileId", "createdAt"])
      .index("by_from", ["fromProfileId", "createdAt"]),

    notifications: defineTable({
      profileId: v.id("profiles"),
      kind: v.union(
        v.literal("comment"),
        v.literal("testimonial"),
        v.literal("friend_request"),
        v.literal("friend_accept"),
        v.literal("message"),
        v.literal("bulletin"),
        v.literal("theme"),
      ),
      text: v.string(),
      href: v.string(),
      actorProfileId: v.optional(v.id("profiles")),
      readAt: v.optional(v.number()),
      createdAt: v.number(),
    }).index("by_profile", ["profileId", "createdAt"]),

    bulletins: defineTable({
      authorProfileId: v.id("profiles"),
      title: v.string(),
      body: v.string(),
      mood: v.string(),
      // optional so bulletins written before this field existed stay public
      visibility: v.optional(
        v.union(v.literal("public"), v.literal("friends")),
      ),
      createdAt: v.number(),
    }).index("by_created", ["createdAt"]),

    /* ---------------------------------------------------------------- */
    /*  Blogs, groups, events                                           */
    /* ---------------------------------------------------------------- */
    blogPosts: defineTable({
      authorProfileId: v.id("profiles"),
      title: v.string(),
      body: v.string(),
      mood: v.string(),
      createdAt: v.number(),
      updatedAt: v.number(),
    })
      .index("by_author", ["authorProfileId", "createdAt"])
      .index("by_created", ["createdAt"]),

    blogComments: defineTable({
      postId: v.id("blogPosts"),
      authorProfileId: v.id("profiles"),
      body: v.string(),
      createdAt: v.number(),
    }).index("by_post", ["postId", "createdAt"]),

    groups: defineTable({
      ownerProfileId: v.id("profiles"),
      name: v.string(),
      tagline: v.string(),
      description: v.string(),
      category: v.string(),
      memberCount: v.number(),
      createdAt: v.number(),
    })
      .index("by_created", ["createdAt"])
      .index("by_category", ["category"]),

    groupMembers: defineTable({
      groupId: v.id("groups"),
      profileId: v.id("profiles"),
      role: v.union(v.literal("owner"), v.literal("member")),
      createdAt: v.number(),
    })
      .index("by_group", ["groupId"])
      .index("by_profile", ["profileId"]),

    groupPosts: defineTable({
      groupId: v.id("groups"),
      authorProfileId: v.id("profiles"),
      subject: v.string(),
      body: v.string(),
      createdAt: v.number(),
    }).index("by_group", ["groupId", "createdAt"]),

    events: defineTable({
      hostProfileId: v.id("profiles"),
      title: v.string(),
      description: v.string(),
      location: v.string(),
      startsAt: v.number(),
      createdAt: v.number(),
      attendeeCount: v.number(),
    }).index("by_starts", ["startsAt"]),

    eventAttendees: defineTable({
      eventId: v.id("events"),
      profileId: v.id("profiles"),
      createdAt: v.number(),
    })
      .index("by_event", ["eventId"])
      .index("by_profile", ["profileId"]),    /* ---------------------------------------------------------------- */
    /*  Profile code assets (uploaded pictures, GIFs and fonts)          */
    /* ---------------------------------------------------------------- */

    /**
     * Files a member uploaded for their own custom HTML/CSS. The URL is the
     * Convex storage URL, so it stays valid after publishing, refreshing and
     * opening the profile on another device. Deleting the row also deletes the
     * stored file.
     *
     * The same shelf stores imported project files (`html`, `css`, `js`). Those
     * keep their text in `content` (bounded by the mutations in
     * convex/profileAssets.ts) and a project-relative `path`, so a project's
     * HTML can link to its stylesheet and images by the names it was written
     * with. `entry` marks the HTML file that is the profile's entry point.
     */
    profileAssets: defineTable({
      profileId: v.id("profiles"),
      kind: v.union(
        v.literal("image"),
        v.literal("font"),
        v.literal("html"),
        v.literal("css"),
        v.literal("js"),
      ),
      url: v.string(),
      storageId: v.optional(v.id("_storage")),
      name: v.string(),
      // path inside the member's project, e.g. "index.html" or "img/tile.gif"
      path: v.optional(v.string()),
      // text of an imported html/css/js file; pictures and fonts use `url`
      content: v.optional(v.string()),
      size: v.optional(v.number()),
      // the imported HTML document a project starts from
      entry: v.optional(v.boolean()),
      // measured in the browser before upload; lets the editor show the
      // picture's real dimensions and write them into <img> markup
      width: v.optional(v.number()),
      height: v.optional(v.number()),
      createdAt: v.number(),
      updatedAt: v.optional(v.number()),
    }).index("by_profile", ["profileId", "createdAt"]),

    /* ---------------------------------------------------------------- */
    /*  Themes / layouts                                                */
    /* ---------------------------------------------------------------- */

    themes: defineTable({
      // Missing for the site's own pre-built layouts, which belong to no
      // member account (see `curator`).
      ownerProfileId: v.optional(v.id("profiles")),
      // Set for the official starter layouts, e.g. "RetroSpace".
      curator: v.optional(v.string()),
      // Stable id so re-seeding the official collection updates in place.
      houseKey: v.optional(v.string()),
      // Full attribution for every picture the layout uses.
      imageCredits: v.optional(
        v.array(
          v.object({
            url: v.string(),
            title: v.string(),
            creator: v.string(),
            license: v.string(),
            licenseUrl: v.string(),
            sourceUrl: v.string(),
          }),
        ),
      ),
      name: v.string(),
      description: v.string(),
      category: themeCategoryValidator,
      tags: v.array(v.string()),
      settings: themeSettingsValidator,
      css: v.string(),
      published: v.boolean(),
      staffPick: v.boolean(),
      likeCount: v.number(),
      favoriteCount: v.number(),
      installCount: v.number(),
      remixOf: v.optional(v.id("themes")),
      remixOfName: v.optional(v.string()),
      remixOfCreator: v.optional(v.string()),
      // image URLs the creator chose for this layout, kept for credit
      imageRefs: v.optional(v.array(v.string())),
      // the creator's profile picture and songs, so installing the layout puts
      // the whole look on the installer's profile
      assets: v.optional(themeAssetsValidator),
      version: v.number(),
      isDemo: v.boolean(),
      createdAt: v.number(),
      updatedAt: v.number(),
    })
      .index("by_owner", ["ownerProfileId", "updatedAt"])
      .index("by_gallery", ["published", "updatedAt"])
      .index("by_category", ["category", "updatedAt"]),

    themeVersions: defineTable({
      themeId: v.id("themes"),
      version: v.number(),
      note: v.string(),
      css: v.string(),
      settings: themeSettingsValidator,
      createdAt: v.number(),
    }).index("by_theme", ["themeId", "version"]),

    themeLikes: defineTable({
      themeId: v.id("themes"),
      profileId: v.id("profiles"),
      createdAt: v.number(),
    })
      .index("by_theme", ["themeId"])
      .index("by_profile", ["profileId"]),

    themeFavorites: defineTable({
      themeId: v.id("themes"),
      profileId: v.id("profiles"),
      createdAt: v.number(),
    })
      .index("by_theme", ["themeId"])
      .index("by_profile", ["profileId"]),

    themeInstalls: defineTable({
      themeId: v.id("themes"),
      profileId: v.id("profiles"),
      copiedThemeId: v.id("themes"),
      createdAt: v.number(),
    })
      .index("by_theme", ["themeId"])
      .index("by_profile", ["profileId"]),

    /* ---------------------------------------------------------------- */
    /*  Safety + housekeeping                                           */
    /* ---------------------------------------------------------------- */
    blocks: defineTable({
      blockerProfileId: v.id("profiles"),
      blockedProfileId: v.id("profiles"),
      createdAt: v.number(),
    })
      .index("by_blocker", ["blockerProfileId"])
      .index("by_blocked", ["blockedProfileId"]),

    reports: defineTable({
      reporterProfileId: v.id("profiles"),
      targetKind: v.union(
        v.literal("profile"),
        v.literal("theme"),
        v.literal("comment"),
        v.literal("message"),
        v.literal("bulletin"),
      ),
      targetId: v.string(),
      reason: v.string(),
      resolved: v.boolean(),
      createdAt: v.number(),
    }).index("by_created", ["createdAt"]),

    rateLimits: defineTable({
      key: v.string(),
      count: v.number(),
      windowStart: v.number(),
    }).index("by_key", ["key"]),

    aiMessages: defineTable({
      profileId: v.id("profiles"),
      role: v.union(v.literal("user"), v.literal("assistant")),
      content: v.string(),
      createdAt: v.number(),
    }).index("by_profile", ["profileId", "createdAt"]),

    meta: defineTable({
      key: v.string(),
      value: v.number(),
    }).index("by_key", ["key"]),
  },
  {
    schemaValidation: false,
  },
);

export default schema;
