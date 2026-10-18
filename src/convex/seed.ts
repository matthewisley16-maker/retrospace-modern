import { mutation, type MutationCtx } from "./_generated/server";
import {
  PRESETS,
  buildThemeCss,
  defaultSettings,
  mergeSettings,
  normalizeSettings,
  type ThemeCategory,
} from "./lib/themeCore";
import { DEFAULT_PRIVACY } from "./profiles";

type DemoSpec = {
  handle: string;
  displayName: string;
  moodEmoticon: string;
  headline: string;
  scene: "emo" | "scene" | "goth" | "punk" | "popPunk" | "metal" | "indie" | "cyber";
  accent: "rose" | "violet" | "acid" | "ice" | "ember" | "cyan";
  presetId: string;
  age: number;
  location: string;
  bio: string;
  whoIdLikeToMeet: string;
  interests: string;
  favoriteMusic: string;
  favoriteMovies: string;
  favoriteTv: string;
  favoriteBooks: string;
  heroes: string;
  songTitle: string;
  songArtist: string;
  views: number;
};

const DEMO_PROFILES: DemoSpec[] = [
  {
    handle: "xX_vampireheart_Xx",
    displayName: "Vesper Kane",
    moodEmoticon: ":(",
    headline: "~*~ i'm fine, i promise ~*~",
    scene: "emo",
    accent: "rose",
    presetId: "emo-2006",
    age: 19,
    location: "Salem, MA",
    bio: "19. i take too long picking a profile song. i collect silver rings and unsent texts. if you see me at the show, say hi and i'll pretend i didn't hear you.\n\nmy page is best viewed with the volume up.",
    whoIdLikeToMeet: "people who still burn CDs for their friends. people who know all the words to the second verse. someone who will sit in a parking lot with me at 2am and not ask why.",
    interests: "black eyeliner · concert posters · dying my hair in a bathroom sink · mix CDs · graveyards in the rain · the smell of a venue before doors",
    favoriteMusic: "My Chemical Romance, Taking Back Sunday, Brand New, Thursday, Sunny Day Real Estate, Placebo",
    favoriteMovies: "The Crow, Donnie Darko, Edward Scissorhands, Eternal Sunshine, Juno",
    favoriteTv: "Buffy, The OC, Degrassi, anything on at 3am",
    favoriteBooks: "Perks of Being a Wallflower, Wuthering Heights, poetry i never finish",
    heroes: "my older cousin who took me to my first show",
    songTitle: "Helena",
    songArtist: "My Chemical Romance",
    views: 4218,
  },
  {
    handle: "xX_razorlip_Xx",
    displayName: "Nova Reyes",
    moodEmoticon: "=)",
    headline: "☆ glitter in my veins ☆",
    scene: "scene",
    accent: "violet",
    presetId: "scene-neon",
    age: 17,
    location: "Columbus, OH",
    bio: "SCENE KID 4 LYFE. my hair has seen things. i own eleven pairs of skinny jeans and none of them are comfortable. mall on saturdays, parking lot on fridays.",
    whoIdLikeToMeet: "other scene kids who will do matching hair with me. photographers. anyone with a camera flash and no shame.",
    interests: "teased hair · camera flash · neon everything · bracelets up to my elbow · glitter glue · screaming choruses",
    favoriteMusic: "All Time Low, Metro Station, Brokencyde, Cobra Starship, Forever The Sickest Kids, 3OH!3",
    favoriteMovies: "Josie and the Pussycats, Mean Girls, She's The Man",
    favoriteTv: "The Hills, Laguna Beach, Music videos at 1am",
    favoriteBooks: "Nylon magazine, honestly",
    heroes: "the girl who did my first backcomb",
    songTitle: "Dear Maria, Count Me In",
    songArtist: "All Time Low",
    views: 3760,
  },
  {
    handle: "moth_wing",
    displayName: "Juniper Ash",
    moodEmoticon: ":|",
    headline: "the moon is my only reference",
    scene: "goth",
    accent: "ice",
    presetId: "goth-vampire",
    age: 21,
    location: "New Orleans, LA",
    bio: "Goth by birth, archivist by trade. I own three black coats and zero regrets. I keep a notebook of every good song I've heard in a club and I will absolutely show it to you.",
    whoIdLikeToMeet: "people who read. people who dance badly and don't care. people who know where the good record shops are.",
    interests: "velvet · bat-shaped anything · candle wax · Sisters of Mercy · cemeteries · silent film · lace sleeves",
    favoriteMusic: "The Sisters of Mercy, Siouxsie and the Banshees, Bauhaus, Fields of the Nephilim, Clan of Xymox",
    favoriteMovies: "Interview with the Vampire, Bram Stoker's Dracula, The Hunger, Nosferatu",
    favoriteTv: "anything with a castle in it",
    favoriteBooks: "Dracula, The Vampire Lestat, The Sandman",
    heroes: "everyone still wearing velvet in the summer",
    songTitle: "Lucretia My Reflection",
    songArtist: "The Sisters of Mercy",
    views: 2905,
  },
  {
    handle: "mallgoth_mp3",
    displayName: "Riley Graves",
    moodEmoticon: ">:(",
    headline: "TRASH BAG PRINCESS",
    scene: "metal",
    accent: "acid",
    presetId: "retro-gaming",
    age: 18,
    location: "Fresno, CA",
    bio: "fishnets, chains, and a permanent smell of hairspray. i will fight anyone who says nu metal isn't real metal. i lost my fake ID at the food court and i'm not over it.",
    whoIdLikeToMeet: "people with loud trucks and louder taste in music. anyone who can get me into a show.",
    interests: "tripp pants with 47 pockets · spiked collars · gas station snacks · mosh pits · custom painted hoodies",
    favoriteMusic: "Slipknot, Korn, Mudvayne, Deftones, System of a Down, Static-X",
    favoriteTv: "Headbangers Ball reruns, Jackass",
    favoriteBooks: "liner notes",
    heroes: "my cousin who let me borrow the first Slipknot tape",
    favoriteMovies: "The Matrix, Freddy vs Jason, Queen of the Damned",
    songTitle: "Duality",
    songArtist: "Slipknot",
    views: 3311,
  },
  {
    handle: "glitterdose",
    displayName: "Cleo Park",
    moodEmoticon: ":D",
    headline: "✿ sparkle in the dark ✿",
    scene: "scene",
    accent: "cyan",
    presetId: "pink-glitter",
    age: 17,
    location: "Cerritos, CA",
    bio: "i write my name on everything in glitter glue. my camera roll is 90% blurry photos of my friends. i believe in love and loud choruses and friendship bracelets that never come off.",
    whoIdLikeToMeet: "everyone!! but especially people who will make matching glitter banners with me.",
    interests: "glitter glue · butterfly clips · pink everything · photo booths · friendship bracelets · handwritten letters",
    favoriteMusic: "We The Kings, Hey Monday, The Academy Is..., Paramore, Never Shout Never",
    favoriteMovies: "A Cinderella Story, Aquamarine, 13 Going on 30",
    favoriteTv: "Gilmore Girls, Zoey 101",
    favoriteBooks: "anything with a happy ending",
    heroes: "my mom, obviously",
    songTitle: "Check Yes Juliet",
    songArtist: "We The Kings",
    views: 5120,
  },
  {
    handle: "static_saint",
    displayName: "Ezra Vale",
    moodEmoticon: "8)",
    headline: "everything is a signal",
    scene: "punk",
    accent: "ember",
    presetId: "indie-zine",
    age: 20,
    location: "Philadelphia, PA",
    bio: "plays bass badly, loudly. i tape every show on a broken camcorder. currently looking for a band that will let me stand in the back and make noise.",
    whoIdLikeToMeet: "drummers. specifically drummers. also anyone with a van.",
    interests: "photocopied zines · patch jackets · basement shows · broken amps · cassette decks · screen printing",
    favoriteMusic: "Joy Division, Fugazi, Minor Threat, The Clash, Wire, Mission of Burma",
    favoriteMovies: "24 Hour Party People, Repo Man, SLC Punk",
    favoriteTv: "public access channels at 2am",
    favoriteBooks: "Please Kill Me, Our Band Could Be Your Life",
    heroes: "the guy who let us practice in his garage",
    songTitle: "Disorder",
    songArtist: "Joy Division",
    views: 1877,
  },
  {
    handle: "deadchannel",
    displayName: "Mara Vex",
    moodEmoticon: "[:",
    headline: "// offline is a state of mind //",
    scene: "cyber",
    accent: "violet",
    presetId: "y2k-cyber",
    age: 22,
    location: "Seattle, WA",
    bio: "cyber kid with a soldering iron. i build playlists for empty parking lots and i build PCs out of other people's trash. do not ask me about my sleep schedule.",
    whoIdLikeToMeet: "modders, ravers, people who know what a serial port is.",
    interests: "chrome everything · LAN parties · LED strips · dial-up noises · corny sci-fi · after-hours arcades",
    favoriteMusic: "New Order, The Prodigy, Aphex Twin, Massive Attack, VNV Nation, Orgy",
    favoriteMovies: "Hackers, The Matrix, Blade Runner, Tron",
    favoriteTv: "TechTV, anime at 1am",
    favoriteBooks: "Neuromancer, Snow Crash",
    heroes: "anybody who wrote a tutorial for free",
    songTitle: "Blue Monday",
    songArtist: "New Order",
    views: 2467,
  },
  {
    handle: "porcelain_riot",
    displayName: "Sage Lin",
    moodEmoticon: ";_;",
    headline: "softly screaming",
    scene: "emo",
    accent: "ice",
    presetId: "dark-romantic",
    age: 18,
    location: "Portland, OR",
    bio: "i will cry at a commercial and then crowdsurf. art student. my bedroom wall is a collage of everyone i have ever loved, and some of you are on it twice.",
    whoIdLikeToMeet: "people who make things. people who send long messages. people who let me draw them.",
    interests: "collage · oil pastels · photobooth strips · thrifted sweater vests · handwritten tracklists",
    favoriteMusic: "Hawthorne Heights, Saves The Day, The Used, Dashboard Confessional, Bright Eyes",
    favoriteMovies: "Ghost World, Garden State, Lost in Translation",
    favoriteTv: "art documentaries, anything sad",
    favoriteBooks: "Wide Sargasso Sea, The Bell Jar",
    heroes: "my art teacher, ms. whitfield",
    songTitle: "Ohio Is For Lovers",
    songArtist: "Hawthorne Heights",
    views: 3644,
  },
];

const DEMO_FRIEND_PAIRS: [string, string, number][] = [
  ["xX_vampireheart_Xx", "porcelain_riot", 1],
  ["xX_vampireheart_Xx", "xX_razorlip_Xx", 2],
  ["xX_vampireheart_Xx", "moth_wing", 3],
  ["xX_vampireheart_Xx", "glitterdose", 4],
  ["xX_vampireheart_Xx", "static_saint", 5],
  ["xX_vampireheart_Xx", "mallgoth_mp3", 6],
  ["xX_vampireheart_Xx", "deadchannel", 7],
  ["xX_razorlip_Xx", "glitterdose", 1],
  ["xX_razorlip_Xx", "deadchannel", 2],
  ["xX_razorlip_Xx", "mallgoth_mp3", 3],
  ["xX_razorlip_Xx", "porcelain_riot", 4],
  ["xX_razorlip_Xx", "moth_wing", 5],
  ["moth_wing", "porcelain_riot", 1],
  ["moth_wing", "deadchannel", 2],
  ["static_saint", "porcelain_riot", 1],
  ["static_saint", "moth_wing", 2],
  ["glitterdose", "mallgoth_mp3", 1],
  ["glitterdose", "porcelain_riot", 2],
];

const DEMO_COMMENTS: [string, string, string, number][] = [
  ["xX_vampireheart_Xx", "porcelain_riot", "the new layout is SO good it made me emotional. teach me your ways??", 3],
  ["xX_vampireheart_Xx", "xX_razorlip_Xx", "you changed your song AGAIN. it's still about them isn't it. i'm not judging. (i'm judging a little)", 9],
  ["xX_vampireheart_Xx", "static_saint", "left you a tag, it's the little bat one. you're welcome †", 27],
  ["xX_vampireheart_Xx", "glitterdose", "TOP 8 GIRLIE!!! mall on saturday, wear the choker with the heart ok", 40],
  ["xX_razorlip_Xx", "glitterdose", "your glitter is still in my carpet and i know exactly who to blame", 2],
  ["xX_razorlip_Xx", "xX_vampireheart_Xx", "the hair. the hair!! how many cans did that take", 12],
  ["moth_wing", "deadchannel", "your page loads like a cathedral. this is the highest compliment i know", 6],
  ["moth_wing", "porcelain_riot", "found a velvet coat at the thrift store for $9. it smells like 1977. thinking of you", 30],
  ["mallgoth_mp3", "glitterdose", "riley your profile song jumped out of my speakers and scared my cat. five stars", 8],
  ["mallgoth_mp3", "xX_razorlip_Xx", "the fake id update is my roman empire", 20],
  ["glitterdose", "xX_razorlip_Xx", "saw your name written in glitter glue on a desk in the art room. it's permanent now. legend behaviour", 14],
  ["deadchannel", "moth_wing", "the mixtape arrived. track six ruined me. i owe you a candle", 22],
  ["porcelain_riot", "xX_vampireheart_Xx", "you are so loved it's embarrassing. see you friday", 5],
  ["static_saint", "porcelain_riot", "your bassline from last week is still stuck in my head. FINISH THE SONG", 11],
];

const DEMO_TESTIMONIALS: [string, string, string, number][] = [
  ["xX_vampireheart_Xx", "porcelain_riot", "vesper is the friend who shows up at 1am with a burnt CD and no explanation. my favourite person.", 48],
  ["xX_vampireheart_Xx", "glitterdose", "the nicest goth-ish person i know!! always lets me borrow her eyeliner and never complains about it (she complains a little)", 96],
  ["xX_razorlip_Xx", "glitterdose", "nova has the biggest heart and the biggest hair. i love her so much it's embarrassing", 72],
  ["moth_wing", "porcelain_riot", "juniper introduced me to four bands and one goth club. my life is different now", 120],
  ["static_saint", "moth_wing", "ezra makes everyone feel like they're in the band. even when they are definitely not in the band", 150],
  ["glitterdose", "mallgoth_mp3", "cleo made me a bracelet in 2007 and it is now a family heirloom", 200],
];

const DEMO_BULLETINS: [string, string, string, string, number][] = [
  ["xX_vampireheart_Xx", "top 8 etiquette: a manifesto", "Rules for the wall, since apparently we need them. 1) If you comment on my page I comment back. 2) Do not pin someone you haven't spoken to since last summer. 3) The order means something and we all know it. 4) If I unpin you it's not a war, it's a mood. Sign the guestbook.", "manifesto", 4],
  ["mallgoth_mp3", "lost my fake id at the mall. PLS ADVISE", "It was in the back pocket of the tripp pants. The pants with 47 pockets. It is GONE. If you found it near the food court, no you didn't. Reply with your best fake name suggestions.", "question", 10],
  ["porcelain_riot", "mixtape swap — drop your saddest song", "Building the definitive 2am playlist and I need your worst (best) sad songs. No ironic picks. I want songs that make you sit on the floor of your bedroom and stare at the ceiling. I'll trade a hand-collaged tracklist in return.", "mixtape", 18],
  ["deadchannel", "warehouse show friday — address on request", "Three bands, one generator, no security. Bring a friend and a flashlight. Doors at 9, first band at 10, everything ends when the neighbours complain. No photos, no posting the address.", "show", 24],
  ["xX_razorlip_Xx", "profile layout codes — copy + paste", "For everyone asking: I posted the CSS for glitter text, the scrolling marquee and the little falling hearts. Yes it still works. No I will not fix your layout for you. (Okay fine, comment and I'll help.)", "codes", 31],
];

const DEMO_BLOGS: [string, string, string, string, number][] = [
  ["xX_vampireheart_Xx", "the show last night (a review in feelings)", "Got to the venue an hour early because I wanted to stand at the front. There were maybe sixty people there and I knew eleven of them.\n\nWhen the second band started I forgot I had legs. I lost my voice on the last chorus and I regret nothing. If you've never been pushed into a room full of strangers who all know the same words, I need you to fix that this year.", "music", 8],
  ["porcelain_riot", "things i found in my bedroom wall collage", "1. A photobooth strip from 2006 with four people I still talk to.\n2. A ticket stub for a band that broke up in 2009.\n3. A note that just says \"don't forget me\" and nothing else.\n4. A drawing of a cat wearing eyeliner.\n\nI'm not taking it down. It's basically my diary.", "personal", 26],
  ["deadchannel", "how to fix a dead laptop with a soldering iron and false confidence", "So the screen went black and everyone told me to buy a new one. Reader: I did not buy a new one.\n\nWhat actually worked: reseating the RAM, cleaning the fan, and replacing the thermal paste like it was a religious ritual. Total cost: six dollars and one evening. It runs my playlists again. Long live the machine.", "tech", 40],
  ["moth_wing", "a beginner's guide to goth club etiquette", "1) Don't touch anyone's coat. 2) Learn two dance moves, then repeat them forever. 3) If someone is standing alone near the speakers, they are not sad, they are charging.\n\n4) Always tell people where you're going before you disappear.\n\nSee you Friday.", "scene", 55],
];

const DEMO_GROUPS: [string, string, string, string, string, string[], string[]][] = [
  ["Emo Kids United", "we were never ok and that's the point", "A group for the eyeliner generation. Post your saddest song, your best show story, and your worst haircut. No gatekeeping, no judgement, no one leaves early.", "emo", "xX_vampireheart_Xx", ["porcelain_riot", "glitterdose", "xX_razorlip_Xx"], ["new members post here first — tell us your top 3 bands"]],
  ["Scene Hair Support Group", "for people whose hair has its own personality", "Backcombing tips, product reviews, and the eternal question: how many cans is too many cans.", "scene", "xX_razorlip_Xx", ["glitterdose", "mallgoth_mp3"], ["hairspray tier list, argue in the replies"]],
  ["Goth Record Club", "one album a week, velvet optional", "We listen to one album a week and argue politely about it. This week: First and Last and Always.", "goth", "moth_wing", ["deadchannel", "porcelain_riot"], ["this week's album thread is up"]],
  ["Basement Show Booking", "no security, one generator", "Post your band, find a basement. Keep it local, keep it loud, keep it safe for everyone.", "punk", "static_saint", ["moth_wing", "xX_vampireheart_Xx"], ["venue for the 14th: my uncle's garage, bring a chair"]],
  ["Layout Codes & Themes", "share your CSS, steal nothing", "The customization group. Post your layouts, ask for help, learn what a hex code is. Beginners extremely welcome.", "classic", "deadchannel", ["glitterdose", "xX_razorlip_Xx", "porcelain_riot"], ["post your theme links here and we'll try them on"]],
];

const DEMO_EVENTS: [string, string, string, number][] = [
  ["Friday basement show", "Three bands, one night, bring five dollars for the touring band.", "Basement on 4th", 3],
  ["Mall rat meetup", "Photo booth, food court, glitter. Meet by the fountain at 2.", "Westfield food court", 8],
  ["Goth night at the Velvet Room", "Dress up, dance badly, stay out too late. Doors at 10.", "The Velvet Room", 12],
];

const CATEGORY_BY_PRESET: Record<string, ThemeCategory> = {
  "classic-blue": "classic",
  "emo-2006": "emo",
  "scene-neon": "scene",
  "goth-vampire": "goth",
  "pink-glitter": "glitter",
  "y2k-cyber": "y2k",
  "anime-fanpage": "anime",
  "grunge-scrapbook": "grunge",
  "kawaii-pastel": "kawaii",
  "retro-gaming": "gaming",
  "dark-romantic": "romantic",
  "indie-zine": "music",
};

/**
 * Removes sample rows written by earlier builds of this site (they had no
 * usernames or moods and duplicated several handles). Only demo rows that
 * predate the current seed run are touched — real member accounts are never
 * deleted here.
 */
async function cleanupLegacy(ctx: MutationCtx) {
  const cleaned = await ctx.db
    .query("meta")
    .withIndex("by_key", (q) => q.eq("key", "cleanup-legacy-v1"))
    .first();
  if (cleaned) return;

  const all = await ctx.db.query("profiles").collect();
  // legacy sample rows have no theme settings and no mood emoticon; the
  // current sample profiles always have both
  const stale = all.filter(
    (profile) =>
      profile.isDemo &&
      !profile.userId &&
      (!profile.themeSettings || !profile.moodEmoticon),
  );
  for (const profile of stale) {
    await ctx.db.delete(profile._id);
  }

  const valid = new Set(
    (await ctx.db.query("profiles").collect()).map((profile) => String(profile._id)),
  );
  const missing = (id: unknown) => !valid.has(String(id));
  const purge = async (rows: { _id: unknown }[]) => {
    for (const row of rows) await ctx.db.delete(row._id as never);
  };

  await purge(
    (await ctx.db.query("wallPosts").collect()).filter((row) => missing(row.profileId)),
  );
  await purge(
    (await ctx.db.query("comments").collect()).filter(
      (row) => missing(row.profileId) || missing(row.authorProfileId),
    ),
  );
  await purge(
    (await ctx.db.query("testimonials").collect()).filter(
      (row) => missing(row.profileId) || missing(row.authorProfileId),
    ),
  );
  await purge(
    (await ctx.db.query("bulletins").collect()).filter((row) =>
      missing(row.authorProfileId),
    ),
  );
  await purge(
    (await ctx.db.query("friendships").collect()).filter(
      (row) => missing(row.fromProfileId) || missing(row.toProfileId),
    ),
  );
  const deadThemes = new Set(
    (await ctx.db.query("themes").collect())
      .filter((row) => missing(row.ownerProfileId))
      .map((row) => String(row._id)),
  );
  await purge(
    (await ctx.db.query("themes").collect()).filter((row) =>
      deadThemes.has(String(row._id)),
    ),
  );
  await purge(
    (await ctx.db.query("themeLikes").collect()).filter((row) =>
      deadThemes.has(String(row.themeId)),
    ),
  );
  await purge(
    (await ctx.db.query("themeFavorites").collect()).filter((row) =>
      deadThemes.has(String(row.themeId)),
    ),
  );
  await purge(
    (await ctx.db.query("notifications").collect()).filter((row) =>
      missing(row.profileId),
    ),
  );
  await ctx.db.insert("meta", { key: "cleanup-legacy-v1", value: Date.now() });
}

/**
 * Earlier seeds stored handles with capital letters, but every lookup
 * lowercases the URL. This one-time migration makes stored handles match what
 * visitors actually type.
 */
async function normalizeHandles(ctx: MutationCtx) {
  const done = await ctx.db
    .query("meta")
    .withIndex("by_key", (q) => q.eq("key", "handles-lowercase-v1"))
    .first();
  if (done) return;
  for (const profile of await ctx.db.query("profiles").collect()) {
    const lower = profile.handle.trim().toLowerCase();
    if (lower === profile.handle) continue;
    const clash = await ctx.db
      .query("profiles")
      .withIndex("by_handle", (q) => q.eq("handle", lower))
      .first();
    if (!clash) await ctx.db.patch(profile._id, { handle: lower });
  }
  await ctx.db.insert("meta", { key: "handles-lowercase-v1", value: Date.now() });
}

export async function ensureSeed(ctx: MutationCtx) {
  await cleanupLegacy(ctx);
  await normalizeHandles(ctx);
  const existing = await ctx.db
    .query("meta")
    .withIndex("by_key", (q) => q.eq("key", "seed-v1"))
    .first();
  // also re-seed if the site is empty (e.g. after a manual wipe)
  const profileCount = (await ctx.db.query("profiles").take(1)).length;
  if (existing && profileCount > 0) return;

  const now = Date.now();
  const hour = 1000 * 60 * 60;
  const byHandle = new Map<string, string>();
  const themeByPreset = new Map<string, string>();

  // 1. profiles, each with their own published layout
  for (let index = 0; index < DEMO_PROFILES.length; index += 1) {
    const spec = DEMO_PROFILES[index];
    const preset = PRESETS.find((entry) => entry.id === spec.presetId) ?? PRESETS[0];
    const settings = normalizeSettings(
      mergeSettings(defaultSettings(), preset.patch),
    );
    const css = buildThemeCss(settings, settings.advancedCss);
    const createdAt = now - (DEMO_PROFILES.length - index) * hour * 40;

    const profileId = await ctx.db.insert("profiles", {
      handle: spec.handle.toLowerCase(),
      displayName: spec.displayName,
      headline: spec.headline,
      bio: spec.bio,
      scene: spec.scene,
      accent: spec.accent,
      songTitle: spec.songTitle,
      songArtist: spec.songArtist,
      isDemo: true,
      createdAt,
      lastActiveAt: now - index * 1000 * 60 * 17,
      moodEmoticon: spec.moodEmoticon,
      gender: index % 2 === 0 ? "female" : "male",
      age: spec.age,
      location: spec.location,
      whoIdLikeToMeet: spec.whoIdLikeToMeet,
      interests: spec.interests,
      favoriteMusic: spec.favoriteMusic,
      favoriteMovies: spec.favoriteMovies,
      favoriteTv: spec.favoriteTv,
      favoriteBooks: spec.favoriteBooks,
      heroes: spec.heroes,
      profileSong: {
        title: spec.songTitle,
        artist: spec.songArtist,
      },
      themeSettings: settings,
      themeCss: css,
      profileViews: spec.views,
      privacy: DEFAULT_PRIVACY,
    });
    byHandle.set(spec.handle, profileId);

    const themeId = await ctx.db.insert("themes", {
      ownerProfileId: profileId as never,
      name: `${preset.name} (${spec.displayName.split(" ")[0]})`,
      description: preset.description,
      category: CATEGORY_BY_PRESET[preset.id] ?? "classic",
      tags: preset.tags.slice(0, 4),
      settings,
      css,
      published: true,
      staffPick: index % 4 === 1,
      likeCount: 60 + ((index * 37) % 210),
      favoriteCount: 12 + ((index * 13) % 60),
      installCount: 25 + ((index * 29) % 140),
      version: 1 + (index % 3),
      isDemo: true,
      createdAt,
      updatedAt: now - index * hour * 5,
    });
    themeByPreset.set(preset.id, themeId);
    await ctx.db.patch(profileId, { themeId });
    await ctx.db.insert("themeVersions", {
      themeId,
      version: 1,
      note: "Original layout",
      css,
      settings,
      createdAt,
    });
  }

  // 2. extra gallery layouts so the library feels deep
  const extraOwners = [...byHandle.values()];
  for (let index = 0; index < PRESETS.length; index += 1) {
    const preset = PRESETS[index];
    if (themeByPreset.has(preset.id)) continue;
    const settings = normalizeSettings(mergeSettings(defaultSettings(), preset.patch));
    const css = buildThemeCss(settings, settings.advancedCss);
    const owner = extraOwners[index % extraOwners.length];
    const themeId = await ctx.db.insert("themes", {
      ownerProfileId: owner as never,
      name: preset.name,
      description: preset.description,
      category: CATEGORY_BY_PRESET[preset.id] ?? "classic",
      tags: preset.tags.slice(0, 4),
      settings,
      css,
      published: true,
      staffPick: index % 5 === 0,
      likeCount: 40 + ((index * 53) % 260),
      favoriteCount: 8 + ((index * 17) % 70),
      installCount: 15 + ((index * 41) % 180),
      version: 1 + (index % 2),
      isDemo: true,
      createdAt: now - index * hour * 9,
      updatedAt: now - index * hour * 3,
    });
    await ctx.db.insert("themeVersions", {
      themeId,
      version: 1,
      note: "Original layout",
      css,
      settings,
      createdAt: now - index * hour * 9,
    });
  }

  // 3. friendships + Top 8 ranks
  for (const [a, b, rank] of DEMO_FRIEND_PAIRS) {
    const from = byHandle.get(a);
    const to = byHandle.get(b);
    if (!from || !to) continue;
    const createdAt = now - hour * 24 * 30;
    await ctx.db.insert("friendships", {
      fromProfileId: from as never,
      toProfileId: to as never,
      status: "accepted",
      pinned: rank <= 8,
      rank,
      createdAt,
    });
    await ctx.db.insert("friendships", {
      fromProfileId: to as never,
      toProfileId: from as never,
      status: "accepted",
      pinned: false,
      createdAt,
    });
  }

  // 4. comments
  for (const [owner, author, body, hoursAgo] of DEMO_COMMENTS) {
    const ownerId = byHandle.get(owner);
    const authorId = byHandle.get(author);
    if (!ownerId || !authorId) continue;
    await ctx.db.insert("comments", {
      profileId: ownerId as never,
      authorProfileId: authorId as never,
      body,
      createdAt: now - hoursAgo * hour,
    });
  }

  // 5. testimonials
  for (const [owner, author, body, hoursAgo] of DEMO_TESTIMONIALS) {
    const ownerId = byHandle.get(owner);
    const authorId = byHandle.get(author);
    if (!ownerId || !authorId) continue;
    await ctx.db.insert("testimonials", {
      profileId: ownerId as never,
      authorProfileId: authorId as never,
      body,
      approved: true,
      createdAt: now - hoursAgo * hour,
    });
  }

  // 6. bulletins
  for (const [author, title, body, mood, hoursAgo] of DEMO_BULLETINS) {
    const authorId = byHandle.get(author);
    if (!authorId) continue;
    await ctx.db.insert("bulletins", {
      authorProfileId: authorId as never,
      title,
      body,
      mood,
      createdAt: now - hoursAgo * hour,
    });
  }

  // 7. blogs
  for (const [author, title, body, mood, hoursAgo] of DEMO_BLOGS) {
    const authorId = byHandle.get(author);
    if (!authorId) continue;
    const postId = await ctx.db.insert("blogPosts", {
      authorProfileId: authorId as never,
      title,
      body,
      mood,
      createdAt: now - hoursAgo * hour,
      updatedAt: now - hoursAgo * hour,
    });
    await ctx.db.insert("blogComments", {
      postId,
      authorProfileId: byHandle.get("glitterdose") as never,
      body: "this made my whole week, commenting so i can find it later ♡",
      createdAt: now - (hoursAgo - 1) * hour,
    });
  }

  // 8. groups
  for (const [name, tagline, description, category, owner, members, posts] of DEMO_GROUPS) {
    const ownerId = byHandle.get(owner);
    if (!ownerId) continue;
    const groupId = await ctx.db.insert("groups", {
      ownerProfileId: ownerId as never,
      name,
      tagline,
      description,
      category,
      memberCount: members.length + 1,
      createdAt: now - hour * 24 * 20,
    });
    await ctx.db.insert("groupMembers", {
      groupId,
      profileId: ownerId as never,
      role: "owner",
      createdAt: now - hour * 24 * 20,
    });
    for (const member of members) {
      const memberId = byHandle.get(member);
      if (!memberId) continue;
      await ctx.db.insert("groupMembers", {
        groupId,
        profileId: memberId as never,
        role: "member",
        createdAt: now - hour * 24 * 12,
      });
    }
    for (let index = 0; index < posts.length; index += 1) {
      await ctx.db.insert("groupPosts", {
        groupId,
        authorProfileId: ownerId as never,
        subject: posts[index],
        body: `Posted by ${owner}. Replies welcome — keep it friendly, we're all here for the same reason.`,
        createdAt: now - hour * (12 - index * 3),
      });
    }
  }

  // 9. events
  for (const [title, description, location, daysAhead] of DEMO_EVENTS) {
    const host = byHandle.get("static_saint");
    if (!host) continue;
    const eventId = await ctx.db.insert("events", {
      hostProfileId: host as never,
      title,
      description,
      location,
      startsAt: now + daysAhead * 24 * hour,
      createdAt: now - hour * 30,
      attendeeCount: 2,
    });
    for (const handle of ["glitterdose", "mallgoth_mp3"]) {
      const profileId = byHandle.get(handle);
      if (!profileId) continue;
      await ctx.db.insert("eventAttendees", {
        eventId,
        profileId: profileId as never,
        createdAt: now - hour * 20,
      });
    }
  }

  await ctx.db.insert("meta", { key: "seed-v1", value: now });
}

/** Safe to call repeatedly — it only fills an empty site. */
export const seedIfEmpty = mutation({
  args: {},
  handler: async (ctx) => {
    await ensureSeed(ctx);
    const profiles = await ctx.db.query("profiles").collect();
    const themes = await ctx.db.query("themes").collect();
    return { profiles: profiles.length, themes: themes.length };
  },
});
