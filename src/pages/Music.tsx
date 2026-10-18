import { api } from "@/convex/_generated/api";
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
import { useMutation, useQuery } from "convex/react";
import { useRef, useState } from "react";
import { Link } from "react-router";

export default function Music() {
  const session = useSession();
  const profile = useQuery(api.profiles.current);
  const addTrack = useMutation(api.profiles.addPlaylistTrack);
  const removeTrack = useMutation(api.profiles.removePlaylistTrack);
  const setProfileSong = useMutation(api.profiles.setProfileSong);
  const generateUploadUrl = useMutation(api.profiles.generateUploadUrl);
  const { busy, error, ok, run, setError } = useSubmit();

  const [title, setTitle] = useState("");
  const [artist, setArtist] = useState("");
  const [url, setUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  if (profile === undefined) return <Loading what="your music" />;

  const playlist = profile?.playlist ?? [];
  const tracks: Track[] = playlist
    .filter((track) => Boolean(track.url))
    .map((track) => ({ title: track.title, artist: track.artist, url: track.url }));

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
      await addTrack({
        title: title || file.name.replace(/\.[a-z0-9]+$/i, ""),
        artist: artist || "myself",
        storageId: payload.storageId as never,
      });
      setTitle("");
      setArtist("");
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
          The profile song is the whole point of the internet. Add up to 12
          tracks, pick one to play when someone opens your page.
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
          <Box title="Your player">
            {tracks.length === 0 ? (
              <Empty>
                No playable tracks yet. Add a link or upload a file below.
              </Empty>
            ) : (
              <>
                <MusicPlayer
                  tracks={tracks}
                  label={
                    profile?.profileSong?.title
                      ? `${profile.profileSong.title} — ${profile.profileSong.artist}`
                      : "Your playlist"
                  }
                />
                {profile?.profileSong?.url ? (
                  <p className="retro-meta" style={{ marginBottom: 0 }}>
                    Visitors hear “{profile.profileSong.title}” first. Playback
                    starts when they press play — browsers block autoplay.
                  </p>
                ) : (
                  <p className="retro-meta" style={{ marginBottom: 0 }}>
                    Pick a track below and press “Make this my profile song”.
                  </p>
                )}
              </>
            )}
          </Box>

          <Box title={`Your playlist (${playlist.length}/12)`}>
            {error ? <Notice>{error}</Notice> : null}
            {ok ? <Notice kind="ok">{ok}</Notice> : null}
            {playlist.length === 0 ? (
              <Empty>Empty for now.</Empty>
            ) : (
              <table className="retro-table">
                <thead>
                  <tr>
                    <th style={{ width: 30 }}>#</th>
                    <th>Track</th>
                    <th>Artist</th>
                    <th style={{ width: 190 }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {playlist.map((track, index) => (
                    <tr key={`${track.title}-${index}`}>
                      <td>{index + 1}</td>
                      <td>
                        <b>{track.title}</b>
                        {!track.url ? (
                          <span className="retro-meta"> (no file)</span>
                        ) : null}
                      </td>
                      <td>{track.artist}</td>
                      <td>
                        <div style={{ display: "flex", gap: 3, flexWrap: "wrap" }}>
                          <Btn
                            small
                            variant="primary"
                            disabled={busy || !track.url}
                            onClick={() =>
                              run(
                                () => setProfileSong({ index }),
                                `“${track.title}” is now your profile song.`,
                              )
                            }
                          >
                            Make profile song
                          </Btn>
                          <Btn
                            small
                            disabled={busy}
                            onClick={() =>
                              run(() => removeTrack({ index }), "Track removed.")
                            }
                          >
                            remove
                          </Btn>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </Box>

          <Box title="Add a track">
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
                      await addTrack({ title, artist, url });
                      setTitle("");
                      setArtist("");
                      setUrl("");
                    }, "Track added to your playlist.")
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
                player. Max one file at a time; keep it under a few MB.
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
