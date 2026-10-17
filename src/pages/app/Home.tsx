import {
  ProfileAvatar,
  SceneTag,
  SongPlayer,
  TopEight,
  Wall,
} from "@/components/social";
import { Button } from "@/components/ui/button";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { cn } from "@/lib/utils";
import { accentOf, memberSince, sceneOf, timeAgo } from "@/lib/scene";
import { useMutation, useQuery } from "convex/react";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Copy,
  Music2,
  PencilLine,
  Pin,
  Plus,
  Sparkles,
} from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";
import { toast } from "sonner";

function greeting() {
  const hour = new Date().getHours();
  if (hour < 5) return "Still up";
  if (hour < 12) return "Morning";
  if (hour < 18) return "Afternoon";
  return "Evening";
}

export default function Home() {
  const me = useQuery(api.social.current);
  const profileId = me?._id;
  const friendRows = useQuery(
    api.social.friends,
    profileId ? { profileId } : "skip",
  );
  const directory = useQuery(api.social.directory);
  const bulletins = useQuery(api.social.bulletins);
  const toggleFriend = useMutation(api.social.toggleFriend);
  const [busyId, setBusyId] = useState<string | null>(null);

  if (!me) {
    return (
      <div className="mx-auto max-w-6xl px-5 py-10">
        <div className="h-64 animate-pulse rounded-2xl border border-border/60 bg-card/50" />
      </div>
    );
  }

  const scene = sceneOf(me.scene);
  const friends = friendRows ?? [];
  const pinned = friends.filter((row) => row.pinned);
  const newFaces = (directory ?? [])
    .filter((member) => !member.isFriend)
    .slice(0, 3);
  const latest = (bulletins ?? []).slice(0, 3);
  const today = new Date().toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  async function copyLink() {
    const url = `${window.location.origin}/dashboard/u/${me?.handle}`;
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Profile link copied. Send it to your Top 8.");
    } catch {
      toast.error("Couldn't copy the link. Long-press the address bar instead.");
    }
  }

  async function addFriend(memberId: Id<"profiles">, name: string) {
    setBusyId(memberId);
    try {
      await toggleFriend({ profileId: memberId });
      toast.success(`${name} is in your orbit.`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Try again.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <main className="mx-auto w-full max-w-6xl px-5 py-8 lg:px-10 lg:py-10">
      <header className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <p className="label-eyebrow">
            {today} · profile online
          </p>
          <h1 className="mt-2.5 text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">
            {greeting()},{" "}
            <span className="font-display italic text-primary">
              {me.displayName.split(" ")[0]}
            </span>
            .
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Your corner of the internet is exactly where you left it.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button asChild variant="outline" className="gap-2 border-white/12 bg-transparent">
            <Link to="/dashboard/scene">
              <Sparkles className="size-4 text-primary" />
              Find your people
            </Link>
          </Button>
          <Button asChild className="gap-2">
            <Link to="/dashboard/me">
              <PencilLine className="size-4" />
              Edit profile
            </Link>
          </Button>
        </div>
      </header>

      {/* profile header */}
      <section className="mt-7 overflow-hidden rounded-2xl border border-border/70 bg-card/70">
        <div className="relative h-24 overflow-hidden border-b border-border/60">
          <div className="absolute inset-0 scene-grid opacity-50" />
          <div
            className="absolute inset-0 opacity-70"
            style={{
              background: `radial-gradient(ellipse at 12% 130%, ${accentOf(me.accent).solid}4d, transparent 58%), radial-gradient(ellipse at 85% -40%, rgba(179,155,255,0.22), transparent 60%)`,
            }}
          />
          <div className="absolute inset-x-5 top-3 flex items-center justify-between">
            <span className="rounded-full border border-white/15 bg-black/35 px-2.5 py-1 font-mono text-[9px] tracking-[0.16em] text-white/70 uppercase backdrop-blur">
              profile / @{me.handle}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-acid/25 bg-acid/10 px-2.5 py-1 font-mono text-[9px] tracking-[0.16em] text-acid uppercase">
              <span className="size-1 rounded-full bg-acid" />
              online
            </span>
          </div>
        </div>

        <div className="px-5 pb-5">
          <div className="-mt-9 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex items-end gap-4">
              <ProfileAvatar
                name={me.displayName}
                accent={me.accent}
                size={72}
                className="outline outline-4 outline-card"
              />
              <div className="pb-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-xl font-semibold tracking-tight">
                    {me.displayName}
                  </h2>
                  <SceneTag scene={me.scene} accent={me.accent} />
                </div>
                <p className="mt-0.5 font-mono text-[10px] text-muted-foreground">
                  @{me.handle} · {friends.length} friends · since{" "}
                  {memberSince(me.createdAt)}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={copyLink}
                className="gap-1.5 text-xs text-muted-foreground hover:text-foreground"
              >
                <Copy className="size-3.5" />
                Copy link
              </Button>
              <Button
                asChild
                variant="outline"
                size="sm"
                className="gap-1.5 border-white/12 bg-transparent text-xs"
              >
                <Link to={`/dashboard/u/${me.handle}`}>
                  Public view
                  <ArrowUpRight className="size-3.5" />
                </Link>
              </Button>
            </div>
          </div>

          <div className="mt-6 grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
            <div>
              <p className="font-mono text-[9px] tracking-[0.16em] text-muted-foreground uppercase">
                current mood
              </p>
              <p className="mt-1.5 font-display text-2xl leading-snug italic">
                {me.headline}
              </p>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground">
                {me.bio}
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
                <span className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Music2 className="size-3.5 text-primary" />
                  sounds like {scene.label.toLowerCase()}
                </span>
                <span className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Pin className="size-3.5 text-primary" />
                  {pinned.length}/8 top friends pinned
                </span>
                <Link
                  to="/dashboard/me"
                  className="inline-flex items-center gap-1 font-mono text-[9px] tracking-[0.12em] text-muted-foreground uppercase transition hover:text-foreground"
                >
                  update mood
                  <ArrowRight className="size-3" />
                </Link>
              </div>
            </div>
            <SongPlayer
              title={me.songTitle}
              artist={me.songArtist}
              accent={me.accent}
            />
          </div>
        </div>
      </section>

      <div className="mt-6 grid gap-5 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <Wall profileId={me._id} profileName={me.displayName} />

        <div className="space-y-5">
          {/* top 8 */}
          <section className="rounded-2xl border border-border/70 bg-card/70 p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-sm font-semibold tracking-tight">Your Top 8</h2>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Order subject to emotional review.
                </p>
              </div>
              <Link
                to="/dashboard/me"
                className="font-mono text-[9px] tracking-[0.12em] text-muted-foreground uppercase transition hover:text-foreground"
              >
                edit
              </Link>
            </div>
            <TopEight
              friends={friends.map((row) => ({
                profile: row.profile,
                pinned: row.pinned,
              }))}
              className="mt-4"
            />
            <p className="mt-3 flex items-center gap-1.5 font-mono text-[9px] tracking-[0.08em] text-muted-foreground/70 uppercase">
              <Pin className="size-2.5" />
              {pinned.length === 0
                ? "nothing pinned yet — go choose your people"
                : "pinned people stay on your page"}
            </p>
          </section>

          {/* fresh faces */}
          <section className="rounded-2xl border border-border/70 bg-card/70 p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-sm font-semibold tracking-tight">
                  Fresh from the scene
                </h2>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Profiles you haven't collected yet.
                </p>
              </div>
              <Link
                to="/dashboard/scene"
                className="font-mono text-[9px] tracking-[0.12em] text-muted-foreground uppercase transition hover:text-foreground"
              >
                all
              </Link>
            </div>

            <div className="mt-4 space-y-1.5">
              {directory === undefined &&
                [0, 1, 2].map((i) => (
                  <div
                    key={i}
                    className="h-12 animate-pulse rounded-lg bg-white/[0.03]"
                  />
                ))}

              {newFaces.map((member) => (
                <div
                  key={member._id}
                  className="group flex items-center gap-3 rounded-lg px-1 py-1.5"
                >
                  <Link to={`/dashboard/u/${member.handle}`}>
                    <ProfileAvatar
                      name={member.displayName}
                      accent={member.accent}
                      size={34}
                    />
                  </Link>
                  <div className="min-w-0 flex-1">
                    <Link
                      to={`/dashboard/u/${member.handle}`}
                      className="block truncate text-sm font-medium hover:text-primary"
                    >
                      {member.displayName}
                    </Link>
                    <p className="truncate text-[11px] text-muted-foreground">
                      {member.headline}
                    </p>
                  </div>
                  <Button
                    type="button"
                    size="icon-sm"
                    variant="outline"
                    className="shrink-0 border-white/12 bg-transparent hover:bg-white/5"
                    onClick={() => addFriend(member._id, member.displayName)}
                    disabled={busyId === member._id}
                    aria-label={`Add ${member.displayName}`}
                  >
                    {busyId === member._id ? (
                      <span className="size-3 animate-spin rounded-full border border-white/30 border-t-foreground" />
                    ) : (
                      <Plus className="size-3.5" />
                    )}
                  </Button>
                </div>
              ))}

              {directory && newFaces.length === 0 && (
                <p className="px-1 py-3 text-xs text-muted-foreground">
                  You've added everyone. A completionist.
                </p>
              )}
            </div>
          </section>

          {/* latest bulletins */}
          <section className="rounded-2xl border border-border/70 bg-card/70 p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-sm font-semibold tracking-tight">The bulletin board</h2>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Notes taped to the door of the internet.
                </p>
              </div>
              <Link
                to="/dashboard/bulletins"
                className="font-mono text-[9px] tracking-[0.12em] text-muted-foreground uppercase transition hover:text-foreground"
              >
                open
              </Link>
            </div>
            <div className="mt-3 divide-y divide-border/60">
              {latest.map((bulletin) => (
                <Link
                  key={bulletin._id}
                  to="/dashboard/bulletins"
                  className="block py-3 first:pt-2 last:pb-1"
                >
                  <p className="line-clamp-2 text-[13px] leading-snug font-medium hover:text-primary">
                    {bulletin.title}
                  </p>
                  <p className="mt-1 font-mono text-[9px] text-muted-foreground">
                    {bulletin.author?.displayName} · {timeAgo(bulletin.createdAt)}
                  </p>
                </Link>
              ))}
              {latest.length === 0 && (
                <p className="py-3 text-xs text-muted-foreground">
                  Nothing pinned up yet.
                </p>
              )}
            </div>
          </section>

          <div
            className={cn(
              "flex items-center gap-3 rounded-2xl border border-primary/20 bg-primary/[0.06] p-4",
            )}
          >
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary">
              <Check className="size-4" />
            </span>
            <div>
              <p className="text-xs font-medium">Your page, your rules</p>
              <p className="mt-0.5 text-[11px] text-muted-foreground">
                Change your accent, scene and song any time.
              </p>
            </div>
            <Button asChild size="sm" variant="ghost" className="ml-auto shrink-0 gap-1 text-xs">
              <Link to="/dashboard/me">
                Tune it
                <ArrowRight className="size-3.5" />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </main>
  );
}
