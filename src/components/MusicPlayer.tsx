import { useEffect, useRef, useState } from "react";
import { MUSIC_SKINS } from "@/convex/lib/themeCore";

export type Track = {
  title: string;
  artist: string;
  /** read from the file's tags when the upload carried them */
  album?: string;
  year?: number;
  url?: string;
  artworkUrl?: string;
};

/**
 * The classic profile player: a real <audio> element with play/pause, seek,
 * duration and volume. Browsers block autoplay, so sound always starts from a
 * click — nothing here fakes the controls.
 */
export function MusicPlayer({
  tracks,
  label,
  skin = "classic",
  compact,
  autoPlay,
  controls = true,
}: {
  tracks: Track[];
  label?: string;
  skin?: (typeof MUSIC_SKINS)[number];
  compact?: boolean;
  /** the member asked for the song to start as soon as the page opens */
  autoPlay?: boolean;
  /**
   * false is the "cover and song info only" player: the artwork, title, album
   * and the dancing bars stay, but there is no play/pause, seek or volume —
   * the song is meant to start on its own. The artwork can still be clicked
   * once if a browser blocks that automatic start.
   */
  controls?: boolean;
}) {
  const bare = !controls;
  const audio = useRef<HTMLAudioElement>(null);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const lastAudibleVolume = useRef(0.8);
  const [error, setError] = useState<string | null>(null);
  // browsers may refuse an automatic start; the player is then simply waiting
  const [autoBlocked, setAutoBlocked] = useState(false);
  const autoTried = useRef(false);
  // set by a click, consumed by the audio element's own load/play events —
  // no effect needed, and it still obeys the browser's autoplay policy
  const pendingPlay = useRef(false);

  // A selected song is always shown — including one whose audio file cannot be
  // resolved, which then explains itself instead of the player disappearing.
  const list = tracks;
  // if the playlist shrinks, fall back to a valid index instead of an effect
  const activeIndex = Math.min(index, Math.max(0, list.length - 1));
  const track = list[activeIndex] ?? null;
  const hasTrack = list.length > 0;
  const playable = Boolean(track?.url);
  const unplayableNote = track && !playable
    ? "No audio file is attached to this song yet — add one from your music page."
    : null;

  useEffect(() => {
    const element = audio.current;
    if (element) element.volume = volume;
  }, [volume]);

  // try the automatic start exactly once per visit — a blocked attempt is not an
  // error the visitor caused, so it shows a calm hint instead of a warning
  useEffect(() => {
    if (!autoPlay || autoTried.current || !hasTrack) return;
    if (skin === "hidden" || !track?.url) return;
    autoTried.current = true;
    const element = audio.current;
    if (!element) return;
    void element.play().catch(() => setAutoBlocked(true));
  }, [autoPlay, hasTrack, skin, track?.url]);

  // a click on another track stages the play; once the new src is committed
  // the same user gesture is still fresh enough for browsers to allow sound
  useEffect(() => {
    if (!pendingPlay.current) return;
    const element = audio.current;
    if (!element) return;
    pendingPlay.current = false;
    void element.play().catch(() => {
      setError("Your browser blocked playback — press play to start it.");
    });
  }, [activeIndex]);

  function toggle() {
    const element = audio.current;
    if (!element || !track?.url) {
      setError("No audio file is attached to this song yet.");
      return;
    }
    setError(null);
    if (element.paused) {
      void element.play().catch(() => {
        setError(
          "Your browser blocked playback, or the file could not be played. Press play once more.",
        );
      });
    } else {
      element.pause();
    }
  }

  function selectTrack(next: number) {
    if (next === activeIndex) {
      toggle();
      return;
    }
    pendingPlay.current = true;
    setIndex(next);
    setProgress(0);
    setDuration(0);
    setError(null);
  }

  function describe(element: HTMLAudioElement) {
    switch (element.error?.code) {
      case 1:
        return "Playback was stopped by the browser.";
      case 2:
        return "The audio file stopped downloading partway through.";
      case 3:
        return "This file could not be decoded — it may not really be audio.";
      case 4:
        return "That link did not return a playable audio file. It needs to point at the audio itself (.mp3, .ogg, .wav, .m4a), not a page that contains it.";
      default:
        return "That song could not be played. Check the link in your music library.";
    }
  }

  if (skin === "hidden" || list.length === 0) return null;

  // Colours come from the active profile theme's generated CSS (the player
  // exposes --ms-music-* custom properties). Nothing here hard-codes a palette,
  // so switching from Sakura to Cyber Goth restyles every control at once.
  const step = (direction: 1 | -1) => {
    if (list.length < 2) return;
    const next = (activeIndex + direction + list.length) % list.length;
    selectTrack(next);
  };

  const toggleMute = () => {
    if (volume > 0) {
      lastAudibleVolume.current = volume;
      setVolume(0);
    } else {
      setVolume(lastAudibleVolume.current || 0.8);
    }
  };

  return (
    <div className="ms-player" data-skin={skin}>
      <div style={{ display: "flex", gap: 6, alignItems: "flex-start" }}>
        <div
          className="ms-player-cover"
          style={{ cursor: bare && !playing ? "pointer" : undefined }}
          {...(bare
            ? {
                role: "button" as const,
                tabIndex: playing ? -1 : 0,
                "aria-label": playing ? "Now playing" : "Play the song",
                onClick: () => {
                  if (!playing) toggle();
                },
                onKeyDown: (event: React.KeyboardEvent) => {
                  if (playing) return;
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    toggle();
                  }
                },
              }
            : {})}
        >
          {track?.artworkUrl ? (
            <img src={track.artworkUrl} alt="" loading="lazy" />
          ) : (
            <span aria-hidden="true">♪</span>
          )}
        </div>

        <div style={{ flex: 1, minWidth: 0 }}>
          <div className="ms-player-title">
            {track ? `${track.title} — ${track.artist}` : label || "My profile song"}
          </div>
          <div className="ms-player-sub">
            {track
              ? [label || "My profile song", track.album, track.year ? String(track.year) : ""]
                  .filter(Boolean)
                  .join(" · ")
              : "No song attached yet"}
          </div>

          <div className="ms-player-row" style={{ marginTop: 3 }}>
            {bare ? null : (
              <>
                {list.length > 1 ? (
                  <button
                    type="button"
                    onClick={() => step(-1)}
                    className="ms-player-btn ms-player-prev"
                    aria-label="Previous track"
                  >
                    ⏮
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={toggle}
                  className="ms-player-btn ms-player-play"
                  aria-label={playing ? "Pause" : "Play"}
                >
                  {playing ? "❚❚" : "▶"}
                </button>
                {list.length > 1 ? (
                  <button
                    type="button"
                    onClick={() => step(1)}
                    className="ms-player-btn ms-player-next"
                    aria-label="Next track"
                  >
                    ⏭
                  </button>
                ) : null}
              </>
            )}
            {bare ? null : (
              <span style={{ fontSize: 10, minWidth: 60 }}>
                {formatTime(progress)} / {formatTime(duration)}
              </span>
            )}
            {/* the little dancing bars: alive while the song plays */}
            <span
              className={`ms-viz ${playing ? "is-playing" : ""}`}
              aria-hidden="true"
            >
              {[0, 1, 2, 3, 4, 5].map((bar) => (
                <span
                  key={bar}
                  style={{
                    animationDelay: `${bar * 110}ms`,
                    animationDuration: `${620 + (bar % 3) * 170}ms`,
                  }}
                />
              ))}
            </span>
            {bare && playing ? (
              <span style={{ fontSize: 9, marginLeft: "auto" }}>now playing…</span>
            ) : null}
          </div>

          {bare ? (
            // a plain progress line: it shows where the song is, it is not a control
            <div className="ms-player-bar" aria-hidden="true">
              <span
                style={{
                  width: `${
                    duration > 0 ? Math.min(100, (progress / duration) * 100) : 0
                  }%`,
                }}
              />
            </div>
          ) : (              <input
                type="range"
                className="ms-player-seek"
                min={0}
                max={duration || 0}
                step={0.1}
                value={Math.min(progress, duration || 0)}
                disabled={!duration || !playable}
              onChange={(event) => {
                const element = audio.current;
                const next = Number(event.target.value);
                setProgress(next);
                if (element) element.currentTime = next;
              }}
              aria-label="Seek"
            />
          )}
        </div>
      </div>

      {bare ? null : (
        <div className="ms-player-row ms-player-volume-row" style={{ marginTop: 4 }}>
          <button
            type="button"
            onClick={toggleMute}
            className="ms-player-btn ms-player-mute"
            aria-label={volume > 0 ? "Mute" : "Unmute"}
            aria-pressed={volume === 0}
          >
            {volume > 0 ? "🔊" : "🔇"}
          </button>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={volume}
            onChange={(event) => {
              const next = Number(event.target.value);
              if (next > 0) lastAudibleVolume.current = next;
              setVolume(next);
            }}
            className="ms-player-volume"
            style={{ width: 84 }}
            aria-label="Volume"
          />
          {playing ? (
            <span className="ms-player-now" style={{ fontSize: 9, marginLeft: "auto" }}>
              now playing…
            </span>
          ) : null}
        </div>
      )}

      {!bare && !compact && list.length > 1 && (
        <div className="ms-player-list" style={{ marginTop: 5 }}>
          <div className="ms-player-list-title" style={{ fontSize: 10, marginBottom: 2 }}>
            Playlist:
          </div>
          {list.map((entry, trackIndex) => (
            <div
              key={`${entry.title}-${trackIndex}`}
              className={`ms-player-track${
                trackIndex === activeIndex ? " is-active" : ""
              }`}
              style={{
                display: "flex",
                gap: 6,
                alignItems: "center",
                fontSize: 10,
                padding: "1px 2px",
              }}
            >
              <button
                type="button"
                className="ms-player-btn ms-player-track-btn"
                style={{ padding: "0 4px" }}
                onClick={() => selectTrack(trackIndex)}
                aria-label={`Play ${entry.title}`}
                aria-pressed={trackIndex === activeIndex}
              >
                {trackIndex === activeIndex && playing ? "❚❚" : "▶"}
              </button>
              <span className="ms-player-track-title">
                {entry.title} — {entry.artist}
              </span>
              {trackIndex === activeIndex ? (
                <span className="ms-player-active" aria-label="Now selected">
                  ♪
                </span>
              ) : null}
            </div>
          ))}
        </div>
      )}

      {unplayableNote ? <div className="ms-player-error">{unplayableNote}</div> : null}
      {error ? <div className="ms-player-error">{error}</div> : null}
      {autoBlocked && !playing && !error ? (
        <div className="ms-player-note">
          {bare
            ? "Your browser blocked the automatic start — click the cover to hear it."
            : "Your browser blocked the automatic start — press ▶ to hear it."}
        </div>
      ) : null}

      <audio
        ref={audio}
        // no url at all, rather than an empty one the browser would re-fetch
        src={track?.url || undefined}
        preload="metadata"
        onPlay={() => {
          setPlaying(true);
          setError(null);
        }}
        onPause={() => setPlaying(false)}
        onEnded={() => {
          setPlaying(false);
          if (activeIndex + 1 < list.length) {
            pendingPlay.current = true;
            setProgress(0);
            setDuration(0);
            setIndex(activeIndex + 1);
          }
        }}
        onTimeUpdate={(event) => setProgress(event.currentTarget.currentTime)}
        onLoadedMetadata={(event) => {
          const value = event.currentTarget.duration;
          if (Number.isFinite(value)) setDuration(value);
        }}
        onDurationChange={(event) => {
          const value = event.currentTarget.duration;
          if (Number.isFinite(value)) setDuration(value);
        }}
        onError={(event) => {
          setPlaying(false);
          setError(describe(event.currentTarget));
        }}
      />
    </div>
  );
}

function formatTime(seconds: number) {
  if (!Number.isFinite(seconds) || seconds <= 0) return "0:00";
  const minutes = Math.floor(seconds / 60);
  const rest = Math.floor(seconds % 60);
  return `${minutes}:${String(rest).padStart(2, "0")}`;
}
