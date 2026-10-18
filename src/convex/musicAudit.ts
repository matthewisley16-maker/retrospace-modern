import { internalQuery } from "./_generated/server";

/** TEMPORARY diagnostic: what music actually exists in the deployment. */
export const audit = internalQuery({
  args: {},
  handler: async (ctx) => {
    const profiles = await ctx.db.query("profiles").collect();
    const out = [];
    for (const profile of profiles) {
      const playlist = profile.playlist ?? [];
      if (playlist.length === 0 && !profile.profileSong) continue;
      const tracks = [];
      for (const track of playlist) {
        const freshUrl = track.storageId
          ? await ctx.storage.getUrl(track.storageId)
          : null;
        tracks.push({
          title: track.title,
          artist: track.artist,
          url: track.url,
          storageId: track.storageId ?? null,
          freshUrl,
          storedUrlIsExpired: track.storageId ? freshUrl !== track.url : null,
        });
      }
      out.push({
        handle: profile.handle,
        isDemo: profile.isDemo,
        profileSong: profile.profileSong ?? null,
        playlist: tracks,
      });
    }
    return { profiles: profiles.length, withMusic: out };
  },
});
