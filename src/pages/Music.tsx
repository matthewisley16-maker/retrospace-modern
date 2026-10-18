import { api } from "@/convex/_generated/api";
import { describeTags, readAudioTags } from "@/lib/audioTags";
import {
  Box,
  Btn,
  BtnLink,
  Empty,
  Field,
  Loading,
  Notice,
  TextInput,
} from "@/components/retro";
import { MusicPlayer, type Track } from "@/components/MusicPlayer";
import { useSession } from "@/lib/session";
import { useSubmit } from "@/lib/useSubmit";
import { uploadToStorage } from "@/lib/upload";
import { useMutation, useQuery } from "convex/react";
import { useRef, useState } from "react";
import { Link } from "react-router";

export default function Music() {
  const session = useSession();
  const profile = useQuery(api.profiles.current);
  const addTrack = useMutation(api.profiles.addPlaylistTrack);
  const removeTrack = useMutation(api.profiles.removePlaylistTrack);
  const setProfileSong = useMutation(api.profiles.setProfileSong);
  const clearProfileSong = useMutation(api.profiles.clearProfileSong);
  const setProfileSongHidden = useMutation(api.profiles.setProfileSongHidden);
  const setMusicAutoplay = useMutation(api.profiles.setMusicAutoplay);
  const setPlayerControls = useMutation(api.profiles.setPlayerControls);
  const generateUploadUrl = useMutation(api.profiles.generateUploadUrl);
  const uploadImage = useMutation(api.profiles.uploadImage);
  const { busy, error, ok, run, setError, setOk } = useSubmit();

  const [title, setTitle] = useState("");
  const [artist, setArtist] = useState("");
  const [album, setAlbum] = useState("");
  const [year, setYear] = useState("");
  const [url, setUrl] = useState("");
  const [artworkUrl, setArtworkUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  if (profile === undefined) return <Loading what="your music" />;

  const library = profile?.playlist ?? [];
  const selected = profile?.profileSong ?? null;
  const hidden = profile?.profileSongHidden ?? false;
  const autoplay = profile?.musicAutoplay ?? false;
  // saved with the theme, so it travels with the layout the way skins do
  const showControls = profile?.settings?.musicPlayer.controls ?? true;

  const tracks: Track[] = library.map((track) => ({
    title: track.title,
    artist: track.artist,
    album: track.album,
    year: track.year,
    url: track.url,
    artworkUrl: track.artworkUrl,
  }));

  /** The year box is free text, so only a real year is sent to the server. */
  function typedYear(value: string): number | undefined {
    const parsed = Number(value);
    return Number.isInteger(parsed) && parsed >= 1000 && parsed <= 2100
      ? parsed
      : undefined;
  }

  function resetForm() {
    setTitle("");
    setArtist("");
    setAlbum("");
    setYear("");
    setUrl("");
    setArtworkUrl("");
  }

  async function uploadFile(file: File) {
    setUploading(true);
    setError(null);
    try {
      const uploadUrl = await generateUploadUrl({});
      const response = await fetch(uploadUrl, {
        method: "POST",
        headers: { "Content-Type": file.type || "audio/mpeg" },
        body: file,
      });
      if (!response.ok) throw new Error("The upload failed. Try a smaller file.");
      const payload = (await response.json()) as { storageId?: string };
      if (!payload.storageId) throw new Error("The upload did not return a file id.");

      // read the song's own tags first: they are usually better than the file
      // name, and anything the member typed themselves still wins
      const tags = await readAudioTags(file);
      let cover = artworkUrl;
      if (tags.cover && tags.cover.size > 0) {
        try {
          const coverUploadUrl = await generateUploadUrl({});
          const coverId = (await uploadToStorage(coverUploadUrl, tags.cover)) as never;
          cover = await uploadImage({ storageId: coverId });
        } catch {
          // a cover we cannot store must not lose the song itself
          cover = artworkUrl;
        }
      }

      await addTrack({
        title: tags.title || title || file.name.replace(/\.[a-z0-9]+$/i, ""),
        artist: tags.artist || artist || "myself",
        album: tags.album || album || undefined,
        year: tags.year ?? typedYear(year),
        storageId: payload.storageId as never,
        artworkUrl: cover || undefined,
      });
      const summary = describeTags(tags);
      if (summary) setOk(`Read from the file: ${summary} — added to your library.`);
      resetForm();
      if (fileInput.current) fileInput.current.value = "";
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div>
      <Box title="Music">
        <p style={{ marginTop: 0 }}>
          One song plays on your profile, the way MySpace did it. Everything
          below is your existing music library — pick a track from it and it
          shows up in your profile player for anyone who visits.
        </p>
        <p className="retro-meta" style={{ marginBottom: 0 }}>
          Only upload or link audio you actually have the rights to share. No
          ripping albums — post your own band, a friend's demo, or something
          public domain.
        </p>
      </Box>

      {!session.profile ? (
        <Box title="Log in to build a playlist">
          <p style={{ marginTop: 0 }}>
            <Link to="/login">Log in</Link> or <Link to="/signup">sign up</Link> to
            keep a playlist on your profile.
          </p>
        </Box>
      ) : (
        <>
          <Box title="Your profile music">
            {error ? <Notice>{error}</Notice> : null}
            {ok ? <Notice kind="ok">{ok}</Notice> : null}

            {!selected ? (
              <>
                <p style={{ marginTop: 0 }}>
                  No profile song selected yet. Pick a track from your library
                  below and press <b>Set as profile music</b>.
                </p>
                <p className="retro-meta" style={{ marginBottom: 0 }}>
                  Visitors will see the song title, artist and a play button on
                  your page. By default nothing plays until they press play; once
                  a song is set you can ask it to start by itself.
                </p>
              </>
            ) : (
              <div style={{ display: "flex", gap: 8, alignItems: "flex-start", flexWrap: "wrap" }}>
                <div className="retro-cover">
                  {selected.artworkUrl ? (
                    <img src={selected.artworkUrl} alt="" />
                  ) : (
                    <span aria-hidden="true">♪</span>
                  )}
                </div>
                <div style={{ flex: "1 1 240px", minWidth: 200 }}>
                  <div>
                    <b>{selected.title}</b> — {selected.artist}
                  </div>
                  <div className="retro-meta" style={{ margin: "2px 0 5px" }}>
                    {hidden
                      ? "The player is hidden on your profile — the song is still saved."
                      : autoplay
                        ? showControls
                          ? "Visitors hear it as soon as your profile opens, when their browser allows it."
                          : "Visitors hear it as soon as your profile opens — the cover and song info, no buttons."
                        : showControls
                          ? "Playing on your profile now. Visitors press play themselves."
                          : "No play button on your profile — switch to \u201cStart my song automatically\u201d or nobody can hear it."}
                  </div>
                  <div className="retro-subbox" style={{ marginBottom: 5 }}>
                    <b>When someone opens my profile</b>
                    <div className="retro-meta" style={{ marginBottom: 3 }}>
                      Most browsers only allow sound after a visitor has used the
                      site. If they block it, the player stays on the page ready
                      for one press of play
                      {showControls
                        ? "."
                        : " — with the buttons turned off, the cover is the one thing left to click."}
                    </div>
                    <div style={{ display: "flex", gap: 3, flexWrap: "wrap" }}>
                      <Btn
                        small
                        aria-pressed={autoplay}
                        disabled={busy}
                        onClick={() =>
                          run(
                            () => setMusicAutoplay({ autoplay: true }),
                            "Your song will start by itself when your profile opens.",
                          )
                        }
                      >
                        {autoplay ? "● " : ""}Start my song automatically
                      </Btn>
                      <Btn
                        small
                        aria-pressed={!autoplay}
                        disabled={busy}
                        onClick={() =>
                          run(
                            () => setMusicAutoplay({ autoplay: false }),
                            "The player waits for visitors to press play.",
                          )
                        }
                      >
                        {!autoplay ? "● " : ""}Wait for them to press play
                      </Btn>
                    </div>
                  </div>
                  <div className="retro-subbox" style={{ marginBottom: 5 }}>
                    <b>What the player looks like</b>
                    <div className="retro-meta" style={{ marginBottom: 3 }}>
                      The cover and the song info stay either way — title,
                      artist, album and year. Turning the controls off removes
                      play/pause and the volume slider, so the song just plays
                      (and shows its own progress line).
                    </div>
                    <div style={{ display: "flex", gap: 3, flexWrap: "wrap" }}>
                      <Btn
                        small
                        aria-pressed={showControls}
                        disabled={busy}
                        onClick={() =>
                          run(
                            () => setPlayerControls({ controls: true }),
                            "The full player is back — play/pause, seek and volume.",
                          )
                        }
                      >
                        {showControls ? "● " : ""}Full controls
                      </Btn>
                      <Btn
                        small
                        aria-pressed={!showControls}
                        disabled={busy}
                        onClick={() =>
                          run(
                            () => setPlayerControls({ controls: false }),
                            "Cover and song info only — no play/pause or volume.",
                          )
                        }
                      >
                        {!showControls ? "● " : ""}Cover and song info only
                      </Btn>
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 3, flexWrap: "wrap" }}>
                    <Btn
                      small
                      disabled={busy}
                      onClick={() =>
                        run(
                          () => setProfileSongHidden({ hidden: !hidden }),
                          hidden
                            ? "Player is showing on your profile again."
                            : "Player hidden — your profile song is saved.",
                        )
                      }
                    >
                      {hidden ? "Show the player" : "Hide the player"}
                    </Btn>
                    <Btn
                      small
                      disabled={busy}
                      onClick={() =>
                        run(
                          () => clearProfileSong({}),
                          "Profile music removed. The song is still in your library.",
                        )
                      }
                    >
                      Remove profile music
                    </Btn>
                    <BtnLink
                      to={`/profile/${profile?.handle ?? session.profile.handle}`}
                      small
                    >
                      View my profile
                    </BtnLink>
                  </div>
                </div>
              </div>
            )}
          </Box>

          <Box title="Preview your player">
            {tracks.length === 0 ? (
              <Empty>
                No playable tracks yet. Add a link or upload a file below.
              </Empty>
            ) : (
              <>
                <MusicPlayer
                  tracks={tracks}
                  label={
                    selected
                      ? `${selected.title} — ${selected.artist}`
                      : "Your playlist"
                  }
                />
                <p className="retro-meta" style={{ marginBottom: 0 }}>
                  This is the same player your visitors get, using the audio from
                  your library.
                </p>
              </>
            )}
          </Box>

          <Box title={`Your music library (${library.length}/12)`} id="library">
            {library.length === 0 ? (
              <Empty>Empty for now — add your first song below.</Empty>
            ) : (
              <table className="retro-table">
                <thead>
                  <tr>
                    <th style={{ width: 30 }}>#</th>
                    <th style={{ width: 52 }}>Cover</th>
                    <th>Song</th>
                    <th>Artist</th>
                    <th style={{ width: 210 }}>Profile music</th>
                    <th style={{ width: 74 }}>Library</th>
                  </tr>
                </thead>
                <tbody>
                  {library.map((track, index) => {
                    const isSelected =
                      Boolean(track.id) && selected?.trackId === track.id;
                    return (
                      <tr key={track.id ?? `${track.title}-${index}`}>
                        <td>{index + 1}</td>
                        <td>
                          <div className="retro-cover retro-cover-small">
                            {track.artworkUrl ? (
                              <img src={track.artworkUrl} alt="" loading="lazy" />
                            ) : (
                              <span aria-hidden="true">♪</span>
                            )}
                          </div>
                        </td>
                        <td>
                          <b>{track.title}</b>
                          {!track.url ? (
                            <span className="retro-meta"> (no file)</span>
                          ) : null}
                        </td>
                        <td>
                          {track.artist}
                          {track.album || track.year ? (
                            <div className="retro-meta">
                              {[track.album, track.year ? `(${track.year})` : ""]
                                .filter(Boolean)
                                .join(" ")}
                            </div>
                          ) : null}
                        </td>
                        <td>
                          {isSelected ? (
                            <span className="retro-badge-soft">
                              ♥ Profile music
                            </span>
                          ) : (
                            <Btn
                              small
                              variant="primary"
                              disabled={busy || !track.url}
                              onClick={() =>
                                run(
                                  () =>
                                    setProfileSong({ trackId: track.id as string }),
                                  `“${track.title}” is now your profile music.`,
                                )
                              }
                            >
                              Set as profile music
                            </Btn>
                          )}
                        </td>
                        <td>
                          <Btn
                            small
                            disabled={busy}
                            onClick={() =>
                              void run(async () => {
                                const result = await removeTrack({
                                  trackId: track.id,
                                  index: track.id ? undefined : index,
                                });
                                setOk(
                                  result?.clearedSelection
                                    ? "Song removed from your library — it was your profile music, so the player is cleared too."
                                    : "Song removed from your library.",
                                );
                              })
                            }
                          >
                            remove
                          </Btn>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
            <p className="retro-meta" style={{ margin: "5px 0 0" }}>
              Removing a song from the library also clears it from your profile.
              Removing it as profile music keeps it here.
            </p>
          </Box>

          <Box title="Add to your library">
            <Field label="Title">
              <TextInput
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                maxLength={80}
                style={{ width: 280, maxWidth: "100%" }}
              />
            </Field>
            <Field label="Artist">
              <TextInput
                value={artist}
                onChange={(event) => setArtist(event.target.value)}
                maxLength={80}
                style={{ width: 280, maxWidth: "100%" }}
              />
            </Field>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              <Field label="Album" hint="optional">
                <TextInput
                  value={album}
                  onChange={(event) => setAlbum(event.target.value)}
                  maxLength={80}
                  style={{ width: 180 }}
                />
              </Field>
              <Field label="Year" hint="optional">
                <TextInput
                  value={year}
                  onChange={(event) => setYear(event.target.value)}
                  inputMode="numeric"
                  maxLength={4}
                  style={{ width: 70 }}
                />
              </Field>
            </div>
            <Field
              label="Cover artwork"
              hint="optional https image link, shown in the profile player"
            >
              <TextInput
                value={artworkUrl}
                onChange={(event) => setArtworkUrl(event.target.value)}
                placeholder="https://example.com/album-cover.jpg"
                maxLength={500}
                style={{ width: 320, maxWidth: "100%" }}
              />
            </Field>
            <Field
              label="Audio link"
              hint="https://… .mp3 / .ogg / .wav / .m4a"
            >
              <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
                <TextInput
                  value={url}
                  onChange={(event) => setUrl(event.target.value)}
                  placeholder="https://example.com/my-demo.mp3"
                  style={{ width: 320, maxWidth: "100%" }}
                />
                <Btn
                  variant="primary"
                  disabled={busy}
                  onClick={() =>
                    void run(async () => {
                      await addTrack({
                        title,
                        artist,
                        album: album || undefined,
                        year: typedYear(year),
                        url,
                        artworkUrl: artworkUrl || undefined,
                      });
                      resetForm();
                    }, "Song added to your library.")
                  }
                >
                  Add link
                </Btn>
              </div>
            </Field>

            <div className="retro-subbox">
              <b>Or upload a file</b>
              <div className="retro-meta" style={{ marginBottom: 4 }}>
                Files go to private storage on this site and stream through your
                player. Max one file at a time; keep it under a few MB. The
                song's own tags are read as it uploads — name, artist, album,
                year and cover art fill themselves in.
              </div>
              <input
                ref={fileInput}
                type="file"
                accept="audio/*"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (file) void uploadFile(file);
                }}
                disabled={uploading || busy}
              />
              {uploading ? (
                <div className="retro-meta">Uploading… keep the tab open.</div>
              ) : null}
            </div>
          </Box>
        </>
      )}

      <Box title="Music discovery">
        <p style={{ marginTop: 0 }}>
          See what everyone else is listening to on their profiles:
        </p>
        <BtnLink to="/browse" small>
          Browse members
        </BtnLink>{" "}
        <BtnLink to="/groups" small>
          Music groups
        </BtnLink>
      </Box>
    </div>
  );
}
