import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { accentOf, initialsOf, sceneOf, timeAgo } from "@/lib/scene";
import { useMutation, useQuery } from "convex/react";
import {
  ArrowUpRight,
  Check,
  Loader2,
  Music2,
  Pause,
  Pin,
  Play,
  Send,
  UserPlus,
} from "lucide-react";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { Link } from "react-router";
import { toast } from "sonner";

export type ProfileSummary = {
  _id: Id<"profiles">;
  handle: string;
  displayName: string;
  accent: string;
  scene: string;
  headline: string;
};

export type TopEightProfile = {
  _id: string;
  handle: string;
  displayName: string;
  accent: string;
  scene: string;
};

export type Member = ProfileSummary & {
  songTitle: string;
  songArtist: string;
  bio: string;
  isFriend?: boolean;
  isPinned?: boolean;
};

export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <span className="relative inline-flex size-7 items-center justify-center">
        <svg viewBox="0 0 32 32" className="size-7" aria-hidden="true">
          <circle cx="11.5" cy="12" r="7.5" fill="#ff5c7a" opacity="0.92" />
          <circle
            cx="21"
            cy="12"
            r="7.5"
            fill="#8bd6f5"
            opacity="0.7"
            style={{ mixBlendMode: "screen" }}
          />
          <circle
            cx="16"
            cy="21"
            r="7.5"
            fill="#b39bff"
            opacity="0.68"
            style={{ mixBlendMode: "screen" }}
          />
        </svg>
      </span>
      <span className="text-[13px] font-semibold tracking-[0.28em] text-foreground">
        MYSPACE
      </span>
    </span>
  );
}

export function ProfileAvatar({
  name,
  accent,
  size = 44,
  className,
}: {
  name: string;
  accent?: string | null;
  size?: number;
  className?: string;
}) {
  const a = accentOf(accent);
  return (
    <span
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full font-semibold text-ink select-none",
        className,
      )}
      style={{
        width: size,
        height: size,
        fontSize: Math.max(10, Math.round(size * 0.34)),
        backgroundImage: `linear-gradient(145deg, ${a.from} 0%, ${a.to} 100%)`,
        boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.18)",
      }}
      aria-hidden="true"
    >
      <span className="relative z-10 tracking-tight">
        {initialsOf(name)}
      </span>
      <span
        className="absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(circle at 30% 20%, rgba(255,255,255,0.35), transparent 55%)",
        }}
      />
    </span>
  );
}

export function SceneTag({
  scene,
  accent,
  className,
}: {
  scene: string;
  accent?: string | null;
  className?: string;
}) {
  const meta = sceneOf(scene);
  const a = accentOf(accent);
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-[3px] font-mono text-[10px] tracking-[0.16em] uppercase",
        className,
      )}
      style={{
        color: a.solid,
        backgroundColor: a.soft,
        borderColor: `${a.solid}2e`,
      }}
    >
      <span className="text-[11px] leading-none">{meta.glyph}</span>
      {meta.label}
    </span>
  );
}

export function Equalizer({
  active,
  accent,
  bars = 14,
  className,
}: {
  active: boolean;
  accent?: string | null;
  bars?: number;
  className?: string;
}) {
  const a = accentOf(accent);
  return (
    <span
      className={cn("flex h-6 items-center gap-[3px]", className)}
      aria-hidden="true"
    >
      {Array.from({ length: bars }).map((_, i) => (
        <span
          key={i}
          className={cn("w-[2px] origin-center rounded-full", !active && "paused")}
          style={{
            height: `${28 + ((i * 37) % 68)}%`,
            backgroundColor: a.solid,
            opacity: 0.4 + ((i * 13) % 50) / 100,
            animation: active
              ? `eq ${0.8 + ((i % 5) * 0.16)}s ease-in-out ${i * 0.045}s infinite`
              : "none",
            transform: active ? undefined : "scaleY(0.32)",
          }}
        />
      ))}
    </span>
  );
}

/** A visual profile-song player. Timeline + waveform, no external audio. */
export function SongPlayer({
  title,
  artist,
  accent,
  className,
}: {
  title: string;
  artist: string;
  accent?: string | null;
  className?: string;
}) {
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(34);
  const a = accentOf(accent);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setProgress((value) => (value >= 98 ? 0 : value + 0.5));
    }, 220);
    return () => window.clearInterval(id);
  }, [playing]);

  const totalSeconds = 214;
  const elapsed = Math.round((progress / 100) * totalSeconds);
  const stamp = `${Math.floor(elapsed / 60)}:${String(elapsed % 60).padStart(2, "0")}`;

  return (
    <div
      className={cn(
        "rounded-xl border border-border/70 bg-black/25 p-3",
        className,
      )}
    >
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => setPlaying((value) => !value)}
          className="flex size-10 shrink-0 items-center justify-center rounded-full text-ink transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          style={{ backgroundColor: a.solid }}
          aria-label={playing ? "Pause visual preview" : "Play visual preview"}
          title="Visual preview"
        >
          {playing ? (
            <Pause className="size-4" fill="currentColor" />
          ) : (
            <Play className="ml-0.5 size-4" fill="currentColor" />
          )}
        </button>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 font-mono text-[9px] tracking-[0.18em] text-muted-foreground uppercase">
            <Music2 className="size-3" />
            profile song
          </div>
          <p className="mt-0.5 truncate text-sm font-medium text-foreground">
            {title}
          </p>
          <p className="truncate text-xs text-muted-foreground">{artist}</p>
        </div>
        <Equalizer active={playing} accent={accent} bars={5} className="h-5" />
      </div>
      <div className="mt-3 flex items-center gap-2">
        <span className="font-mono text-[10px] text-muted-foreground tabular-nums">
          {stamp}
        </span>
        <div className="relative h-1 flex-1 overflow-hidden rounded-full bg-white/10">
          <div
            className="absolute inset-y-0 left-0 rounded-full transition-[width] duration-200"
            style={{
              width: `${progress}%`,
              background: `linear-gradient(90deg, ${a.to}, ${a.solid})`,
            }}
          />
        </div>
        <span className="font-mono text-[10px] text-muted-foreground tabular-nums">
          3:34
        </span>
      </div>
    </div>
  );
}

export function TopEight({
  friends,
  emptyHref = "/dashboard/scene",
  className,
}: {
  friends: { profile: TopEightProfile; pinned?: boolean }[];
  emptyHref?: string;
  className?: string;
}) {
  const shown = friends.slice(0, 8);
  return (
    <div className={cn("grid grid-cols-4 gap-2.5", className)}>
      {Array.from({ length: 8 }).map((_, index) => {
        const entry = shown[index];
        if (!entry) {
          return (
            <Link
              key={`empty-${index}`}
              to={emptyHref}
              className="group flex aspect-square flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-white/10 text-muted-foreground/60 transition hover:border-primary/40 hover:text-primary"
              title="Fill this spot"
            >
              <span className="text-lg leading-none">+</span>
              <span className="font-mono text-[8px] tracking-[0.12em] uppercase">
                open
              </span>
            </Link>
          );
        }
        return (
          <Link
            key={entry.profile._id}
            to={`/dashboard/u/${entry.profile.handle}`}
            className="group relative flex aspect-square flex-col items-center justify-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.025] px-1 transition hover:border-white/20 hover:bg-white/[0.05]"
            title={`${entry.profile.displayName} — #${index + 1}`}
          >
            <span className="absolute top-1 left-1.5 font-mono text-[8px] text-muted-foreground/70">
              {index + 1}
            </span>
            <ProfileAvatar
              name={entry.profile.displayName}
              accent={entry.profile.accent}
              size={30}
            />
            <span className="w-full truncate px-1 text-center text-[9px] leading-tight text-muted-foreground group-hover:text-foreground">
              {entry.profile.displayName.split(" ")[0]}
            </span>
          </Link>
        );
      })}
    </div>
  );
}

export function Wall({
  profileId,
  profileName,
  className,
}: {
  profileId: Id<"profiles">;
  profileName: string;
  className?: string;
}) {
  const posts = useQuery(api.social.wall, { profileId });
  const postToWall = useMutation(api.social.postToWall);
  const [body, setBody] = useState("");
  const [sending, setSending] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!body.trim()) return;
    setSending(true);
    try {
      await postToWall({ profileId, body });
      setBody("");
      toast.success(`Left on ${profileName}'s wall.`);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Your comment didn't post.",
      );
    } finally {
      setSending(false);
    }
  }

  return (
    <section
      className={cn(
        "overflow-hidden rounded-2xl border border-border/70 bg-card/70",
        className,
      )}
    >
      <header className="flex items-center justify-between gap-4 border-b border-border/60 px-5 py-4">
        <div>
          <h2 className="text-sm font-semibold tracking-tight">The wall</h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Be nice. Or at least be interesting.
          </p>
        </div>
        <span className="font-mono text-[10px] tracking-[0.14em] text-muted-foreground uppercase">
          {posts ? `${posts.length} comments` : "···"}
        </span>
      </header>

      <form onSubmit={handleSubmit} className="border-b border-border/60 p-4">
        <Textarea
          value={body}
          onChange={(event) => setBody(event.target.value)}
          placeholder={`leave ${profileName} a comment…`}
          maxLength={500}
          rows={3}
          className="min-h-[76px] resize-none border-white/10 bg-black/25 text-sm placeholder:text-muted-foreground/70 focus-visible:ring-primary/30"
        />
        <div className="mt-2 flex items-center justify-between gap-3">
          <span className="font-mono text-[10px] text-muted-foreground/70 tabular-nums">
            {body.length}/500
          </span>
          <Button
            type="submit"
            size="sm"
            disabled={sending || body.trim().length < 2}
            className="gap-1.5"
          >
            {sending ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <Send className="size-3.5" />
            )}
            Post to wall
          </Button>
        </div>
      </form>

      <div className="divide-y divide-border/50">
        {posts === undefined && (
          <div className="space-y-4 p-5">
            {[0, 1, 2].map((i) => (
              <div key={i} className="flex gap-3">
                <div className="size-9 animate-pulse rounded-full bg-white/5" />
                <div className="flex-1 space-y-2">
                  <div className="h-3 w-28 animate-pulse rounded bg-white/5" />
                  <div className="h-3 w-full animate-pulse rounded bg-white/5" />
                </div>
              </div>
            ))}
          </div>
        )}

        {posts?.length === 0 && (
          <div className="px-5 py-12 text-center">
            <p className="font-display text-xl italic text-muted-foreground">
              Nobody's signed the wall yet.
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Be the first. It's a whole personality trait.
            </p>
          </div>
        )}

        {posts?.map((post) => (
          <article key={post._id} className="flex gap-3 px-5 py-4">
            <Link to={`/dashboard/u/${post.author?.handle ?? ""}`}>
              <ProfileAvatar
                name={post.author?.displayName ?? "deleted"}
                accent={post.author?.accent}
                size={36}
              />
            </Link>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                <Link
                  to={`/dashboard/u/${post.author?.handle ?? ""}`}
                  className="text-sm font-medium hover:text-primary"
                >
                  {post.author?.displayName ?? "deleted profile"}
                </Link>
                <span className="font-mono text-[10px] text-muted-foreground">
                  @{post.author?.handle}
                </span>
                <span className="ml-auto font-mono text-[10px] text-muted-foreground/70">
                  {timeAgo(post.createdAt)}
                </span>
              </div>
              <p className="mt-1 text-sm leading-relaxed whitespace-pre-wrap text-foreground/85">
                {post.body}
              </p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export function MemberCard({ member }: { member: Member }) {
  const toggleFriend = useMutation(api.social.toggleFriend);
  const pin = useMutation(api.social.pin);
  const [busy, setBusy] = useState(false);
  const a = accentOf(member.accent);

  async function handleFriend() {
    setBusy(true);
    try {
      const result = await toggleFriend({ profileId: member._id });
      toast.success(
        result.friended
          ? `${member.displayName} is in your orbit.`
          : `Removed ${member.displayName} from your orbit.`,
      );
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Try again.");
    } finally {
      setBusy(false);
    }
  }

  async function handlePin() {
    try {
      const result = await pin({
        profileId: member._id,
        pinned: !member.isPinned,
      });
      toast.success(
        result.pinned
          ? `Added to your Top 8. Very serious business.`
          : `Unpinned. No hard feelings (some hard feelings).`,
      );
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Try again.");
    }
  }

  return (
    <article className="group relative overflow-hidden rounded-2xl border border-border/70 bg-card/80 p-5 transition hover:-translate-y-0.5 hover:border-white/15 hover:bg-card">
      <div
        className="pointer-events-none absolute -top-16 -right-16 size-40 rounded-full opacity-[0.14] blur-2xl transition group-hover:opacity-25"
        style={{ background: a.solid }}
      />
      <div className="flex items-start justify-between gap-3">
        <Link to={`/dashboard/u/${member.handle}`}>
          <ProfileAvatar
            name={member.displayName}
            accent={member.accent}
            size={48}
          />
        </Link>
        <div className="flex items-center gap-1">
          {member.isFriend && (
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={handlePin}
              title={member.isPinned ? "Remove from Top 8" : "Pin to Top 8"}
              className={cn(
                "text-muted-foreground hover:text-foreground",
                member.isPinned && "text-primary hover:text-primary",
              )}
            >
              <Pin
                className="size-3.5"
                fill={member.isPinned ? "currentColor" : "none"}
              />
            </Button>
          )}
          <Button
            asChild
            variant="ghost"
            size="icon-sm"
            className="text-muted-foreground hover:text-foreground"
          >
            <Link to={`/dashboard/u/${member.handle}`} title="View profile">
              <ArrowUpRight className="size-4" />
            </Link>
          </Button>
        </div>
      </div>

      <div className="mt-4">
        <Link
          to={`/dashboard/u/${member.handle}`}
          className="text-base font-semibold tracking-tight hover:text-primary"
        >
          {member.displayName}
        </Link>
        <p className="mt-0.5 font-mono text-[10px] text-muted-foreground">
          @{member.handle}
        </p>
      </div>

      <p className="mt-3 line-clamp-2 min-h-10 text-sm text-foreground/75">
        {member.headline}
      </p>

      <div className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground">
        <Music2 className="size-3.5 shrink-0" />
        <span className="truncate">
          {member.songTitle} — {member.songArtist}
        </span>
      </div>

      <div className="mt-4 flex items-center justify-between gap-2 border-t border-border/60 pt-3">
        <SceneTag scene={member.scene} accent={member.accent} />
        <Button
          type="button"
          size="sm"
          variant={member.isFriend ? "secondary" : "outline"}
          onClick={handleFriend}
          disabled={busy}
          className="gap-1.5 text-xs"
        >
          {busy ? (
            <Loader2 className="size-3.5 animate-spin" />
          ) : member.isFriend ? (
            <Check className="size-3.5" />
          ) : (
            <UserPlus className="size-3.5" />
          )}
          {member.isFriend ? "Friends" : "Add"}
        </Button>
      </div>
    </article>
  );
}

export function SectionLabel({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <p className={cn("label-eyebrow", className)}>
      <span className="mr-2 inline-block size-1 rounded-full bg-primary align-middle" />
      {children}
    </p>
  );
}
