import { useEffect, useRef, useState } from "react";
import { MUSIC_SKINS } from "@/convex/lib/themeCore";

export type Track = {
  title: string;
  artist: string;
  url?: string;
};

/**
 * A real audio player (no fake buttons): play, pause, volume, seeking and a
 * track list. Browsers block autoplay, so playback always starts from a click.
 */
export function MusicPlayer({
  tracks,
  label,
  skin = "classic",
  compact,
}: {
  tracks: Track[];
  label?: string;
  skin?: (typeof MUSIC_SKINS)[number];
  compact?: boolean;
}) {
  const audio = useRef<HTMLAudioElement>(null);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [error, setError] = useState<string | null>(null);

  const usable = tracks.filter((track) => Boolean(track.url));
  // if the playlist shrinks, fall back to a valid index instead of an effect
  const activeIndex = Math.min(index, Math.max(0, usable.length - 1));
  const track = usable[activeIndex] ?? null;

  useEffect(() => {
    const element = audio.current;
    if (element) element.volume = volume;
  }, [volume, activeIndex]);

  function toggle() {
    const element = audio.current;
    if (!element || !track?.url) {
      setError("No audio file is attached to this track yet.");
      return;
    }
    setError(null);
    if (element.paused) {
      void element.play().catch(() => {
        setError("Your browser blocked playback. Press play once more.");
      });
    } else {
      element.pause();
    }
  }

  function seek(event: React.MouseEvent<HTMLDivElement>) {
    const element = audio.current;
    if (!element || !duration) return;
    const box = event.currentTarget.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (event.clientX - box.left) / box.width));
    element.currentTime = ratio * duration;
  }

  const palette: Record<string, { bg: string; fg: string; border: string }> = {
    classic: { bg: "#4a7fb5", fg: "#ffffff", border: "#003366" },
    neon: { bg: "#39ff14", fg: "#12002b", border: "#ff2fd0" },
    goth: { bg: "#1a0508", fg: "#d8d4cf", border: "#6b0f1a" },
    pixel: { bg: "#ffcc00", fg: "#0a0a12", border: "#33ff33" },
    glitter: { bg: "#ff8dc7", fg: "#5a1b3d", border: "#ffffff" },
    hidden: { bg: "#cccccc", fg: "#333333", border: "#999999" },
  };
  const colors = palette[skin] ?? palette.classic;

  if (skin === "hidden") return null;

  return (
    <div
      style={{
        background: colors.bg,
        color: colors.fg,
        border: `2px solid ${colors.border}`,
        padding: 6,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 6,
          marginBottom: 4,
        }}
      >
        <button
          type="button"
          onClick={toggle}
          className="ms-player-btn"
          style={{ color: colors.fg }}
          aria-label={playing ? "Pause" : "Play"}
        >
          {playing ? "❚❚" : "▶"}
        </button>
        <b style={{ fontSize: 11 }}>{label || "My profile song"}</b>
        <span style={{ marginLeft: "auto", fontSize: 10 }}>
          {formatTime(progress)} / {formatTime(duration)}
        </span>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
        <span style={{ fontSize: 10 }}>vol</span>
        <input
          type="range"
          min={0}
          max={1}
          step={0.05}
          value={volume}
          onChange={(event) => setVolume(Number(event.target.value))}
          style={{ width: 70 }}
          aria-label="Volume"
        />
        <div className="ms-progress" onClick={seek} role="presentation">
          <div
            className="ms-progress-fill"
            style={{
              width: duration ? `${(progress / duration) * 100}%` : "0%",
            }}
          />
        </div>
      </div>

      {!compact && usable.length > 1 && (
        <div style={{ marginTop: 5 }}>
          <div style={{ fontSize: 10, marginBottom: 2 }}>Playlist:</div>
          {usable.map((entry, trackIndex) => (
            <div
              key={`${entry.title}-${trackIndex}`}
              style={{
                display: "flex",
                gap: 6,
                fontSize: 10,
                padding: "1px 0",
                opacity: trackIndex === activeIndex ? 1 : 0.75,
              }}
            >
              <button
                type="button"
                className="ms-player-btn"
                style={{ color: colors.fg, padding: "0 4px" }}
                onClick={() => {
                  setIndex(trackIndex);
                  setPlaying(true);
                  window.setTimeout(() => {
                    void audio.current?.play().catch(() => undefined);
                  }, 0);
                }}
              >
                {trackIndex === activeIndex && playing ? "❚❚" : "▶"}
              </button>
              <span>
                {entry.title} — {entry.artist}
              </span>
            </div>
          ))}
        </div>
      )}

      {track ? (
        <div style={{ fontSize: 10, marginTop: 4 }}>
          {track.title} — {track.artist}
        </div>
      ) : (
        <div style={{ fontSize: 10, marginTop: 4 }}>
          No attachment uploaded yet — upload a file you have the rights to use
          from the Music page.
        </div>
      )}

      {error ? (
        <div style={{ fontSize: 10, marginTop: 4, textDecoration: "underline" }}>
          {error}
        </div>
      ) : null}

      <audio
        ref={audio}
        src={track?.url}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => {
          setPlaying(false);
          if (activeIndex + 1 < usable.length) setIndex(activeIndex + 1);
        }}
        onTimeUpdate={(event) => setProgress(event.currentTarget.currentTime)}
        onLoadedMetadata={(event) => setDuration(event.currentTarget.duration)}
        preload="none"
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
