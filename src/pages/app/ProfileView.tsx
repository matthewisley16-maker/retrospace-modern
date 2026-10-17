import {
  ProfileAvatar,
  SceneTag,
  SongPlayer,
  TopEight,
  Wall,
} from "@/components/social";
import { Button } from "@/components/ui/button";
import { api } from "@/convex/_generated/api";
import { accentOf, memberSince, sceneOf } from "@/lib/scene";
import { cn } from "@/lib/utils";
import { useMutation, useQuery } from "convex/react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Loader2,
  MessageSquare,
  PencilLine,
  Pin,
  UserPlus,
} from "lucide-react";
import { useState } from "react";
import { Link, useParams } from "react-router";
import { toast } from "sonner";

export default function ProfileView() {
  const { handle } = useParams();
  const profile = useQuery(api.social.byHandle, handle ? { handle } : "skip");
  const me = useQuery(api.social.current);
  const directory = useQuery(api.social.directory);
  const friendRows = useQuery(
    api.social.friends,
    profile ? { profileId: profile._id } : "skip",
  );
  const toggleFriend = useMutation(api.social.toggleFriend);
  const pin = useMutation(api.social.pin);
  const [busy, setBusy] = useState(false);

  if (profile === undefined) {
    return (
      <main className="mx-auto max-w-6xl px-5 py-10">
        <div className="h-80 animate-pulse rounded-2xl border border-border/60 bg-card/50" />
        <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
          <div className="h-96 animate-pulse rounded-2xl border border-border/60 bg-card/50" />
          <div className="h-72 animate-pulse rounded-2xl border border-border/60 bg-card/50" />
        </div>
      </main>
    );
  }

  if (profile === null) {
    return (
      <main className="flex min-h-[60vh] items-center justify-center px-5">
        <div className="max-w-sm text-center">
          <p className="font-display text-4xl italic text-muted-foreground">
            This profile left the building.
          </p>
          <p className="mt-3 text-sm text-muted-foreground">
            The handle @{handle} doesn't belong to anyone here. Maybe they
            deleted their page. Maybe they're just being dramatic.
          </p>
          <Button asChild className="mt-6 gap-2">
            <Link to="/dashboard/scene">
              <ArrowLeft className="size-4" />
              Back to the scene
            </Link>
          </Button>
        </div>
      </main>
    );
  }

  const isOwn = me?._id === profile._id;
  const relation = (directory ?? []).find((m) => m._id === profile._id);
  const friends = friendRows ?? [];
  const pinned = friends.filter((row) => row.pinned);
  const scene = sceneOf(profile.scene);
  const accent = accentOf(profile.accent);
  const others = (directory ?? [])
    .filter((member) => member._id !== profile._id)
    .slice(0, 4);

  async function handleFriend() {
    if (!profile) return;
    setBusy(true);
    try {
      const result = await toggleFriend({ profileId: profile._id });
      toast.success(
        result.friended
          ? `${profile.displayName} is in your orbit.`
          : `Removed ${profile.displayName} from your orbit.`,
      );
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Try again.");
    } finally {
      setBusy(false);
    }
  }

  async function handlePin() {
    if (!profile) return;
    try {
      const result = await pin({
        profileId: profile._id,
        pinned: !relation?.isPinned,
      });
      toast.success(
        result.pinned
          ? `Pinned ${profile.displayName}. The Top 8 has spoken.`
          : `Unpinned ${profile.displayName}.`,
      );
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Try again.");
    }
  }

  return (
    <main className="mx-auto w-full max-w-6xl px-5 py-6 lg:px-10 lg:py-8">
      <Link
        to="/dashboard/scene"
        className="mb-4 inline-flex items-center gap-1.5 font-mono text-[9px] tracking-[0.14em] text-muted-foreground uppercase transition hover:text-foreground"
      >
        <ArrowLeft className="size-3" />
        back to the scene
      </Link>

      <section className="overflow-hidden rounded-2xl border border-border/70 bg-card/70">
        <div className="relative h-28 overflow-hidden border-b border-border/60 sm:h-32">
          <div className="absolute inset-0 scene-grid opacity-50" />
          <div
            className="absolute inset-0"
            style={{
              background: `radial-gradient(ellipse at 15% 140%, ${accent.solid}4d, transparent 60%), radial-gradient(ellipse at 85% -40%, rgba(179,155,255,0.2), transparent 60%)`,
            }}
          />
          <div className="absolute inset-x-5 top-3 flex items-center justify-between">
            <span className="rounded-full border border-white/15 bg-black/35 px-2.5 py-1 font-mono text-[9px] tracking-[0.16em] text-white/70 uppercase backdrop-blur">
              profile / @{profile.handle}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/35 px-2.5 py-1 font-mono text-[9px] tracking-[0.16em] text-white/70 uppercase backdrop-blur">
              {scene.glyph} {scene.label}
            </span>
          </div>
        </div>

        <div className="px-5 pb-5">
          <div className="-mt-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex items-end gap-4">
              <ProfileAvatar
                name={profile.displayName}
                accent={profile.accent}
                size={80}
                className="outline outline-4 outline-card"
              />
              <div className="pb-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-2xl font-semibold tracking-tight">
                    {profile.displayName}
                  </h1>
                  <SceneTag scene={profile.scene} accent={profile.accent} />
                </div>
                <p className="mt-0.5 font-mono text-[10px] text-muted-foreground">
                  @{profile.handle} · {friends.length} friends · since{" "}
                  {memberSince(profile.createdAt)}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button asChild variant="outline" className="gap-1.5 border-white/12 bg-transparent">
                <a href="#wall">
                  <MessageSquare className="size-4" />
                  Leave a comment
                </a>
              </Button>
              {isOwn ? (
                <Button asChild className="gap-1.5">
                  <Link to="/dashboard/me">
                    <PencilLine className="size-4" />
                    Edit profile
                  </Link>
                </Button>
              ) : (
                <>
                  {relation?.isFriend && (
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      onClick={handlePin}
                      title={relation.isPinned ? "Remove from Top 8" : "Pin to Top 8"}
                      className={cn(
                        "border-white/12 bg-transparent",
                        relation.isPinned && "border-primary/30 text-primary",
                      )}
                    >
                      <Pin
                        className="size-4"
                        fill={relation.isPinned ? "currentColor" : "none"}
                      />
                    </Button>
                  )}
                  <Button
                    type="button"
                    onClick={handleFriend}
                    disabled={busy}
                    className="gap-1.5"
                  >
                    {busy ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : relation?.isFriend ? (
                      <Check className="size-4" />
                    ) : (
                      <UserPlus className="size-4" />
                    )}
                    {relation?.isFriend ? "Friends" : "Add to Top 8"}
                  </Button>
                </>
              )}
            </div>
          </div>

          <div className="mt-6 grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
            <div>
              <p className="font-mono text-[9px] tracking-[0.16em] text-muted-foreground uppercase">
                current mood
              </p>
              <p className="mt-1.5 font-display text-2xl leading-snug italic">
                {profile.headline}
              </p>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground">
                {profile.bio}
              </p>
              <p className="mt-4 flex items-center gap-2 font-mono text-[9px] tracking-[0.1em] text-muted-foreground/70 uppercase">
                <span style={{ color: accent.solid }}>{scene.glyph}</span>
                {scene.blurb}
              </p>
            </div>
            <SongPlayer
              title={profile.songTitle}
              artist={profile.songArtist}
              accent={profile.accent}
            />
          </div>
        </div>
      </section>

      <div
        id="wall"
        className="mt-5 grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]"
      >
        <Wall profileId={profile._id} profileName={profile.displayName} />

        <div className="space-y-5">
          <section className="rounded-2xl border border-border/70 bg-card/70 p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-sm font-semibold">
                  {profile.displayName.split(" ")[0]}'s Top 8
                </h2>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {pinned.length} of 8 spots claimed.
                </p>
              </div>
              <span className="text-primary">
                <Pin className="size-3.5" />
              </span>
            </div>
            <TopEight
              friends={friends.map((row) => ({
                profile: row.profile,
                pinned: row.pinned,
              }))}
              className="mt-4"
            />
            <p className="mt-3 font-mono text-[9px] leading-relaxed tracking-[0.08em] text-muted-foreground/60 uppercase">
              ranked by loyalty, history and inside jokes
            </p>
          </section>

          <section className="rounded-2xl border border-border/70 bg-card/70 p-5">
            <h2 className="text-sm font-semibold">The facts</h2>
            <dl className="mt-3 space-y-2.5 text-xs">
              <div className="flex items-center justify-between gap-3 border-b border-border/50 pb-2.5">
                <dt className="text-muted-foreground">Scene</dt>
                <dd>{scene.label}</dd>
              </div>
              <div className="flex items-center justify-between gap-3 border-b border-border/50 pb-2.5">
                <dt className="text-muted-foreground">On here since</dt>
                <dd>{memberSince(profile.createdAt)}</dd>
              </div>
              <div className="flex items-center justify-between gap-3 border-b border-border/50 pb-2.5">
                <dt className="text-muted-foreground">Profile song</dt>
                <dd className="max-w-[60%] truncate text-right">
                  {profile.songTitle}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted-foreground">Status</dt>
                <dd className="inline-flex items-center gap-1.5">
                  <span className="size-1.5 rounded-full bg-acid" />
                  online-ish
                </dd>
              </div>
            </dl>
          </section>

          <section className="rounded-2xl border border-border/70 bg-card/70 p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold">More of the scene</h2>
              <Link
                to="/dashboard/scene"
                className="font-mono text-[9px] tracking-[0.12em] text-muted-foreground uppercase hover:text-foreground"
              >
                all
              </Link>
            </div>
            <div className="mt-3 space-y-1">
              {others.map((member) => (
                <Link
                  key={member._id}
                  to={`/dashboard/u/${member.handle}`}
                  className="flex items-center gap-2.5 rounded-lg py-1.5 transition hover:bg-white/[0.03]"
                >
                  <ProfileAvatar
                    name={member.displayName}
                    accent={member.accent}
                    size={30}
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-xs font-medium">
                      {member.displayName}
                    </span>
                    <span className="block truncate font-mono text-[9px] text-muted-foreground">
                      @{member.handle}
                    </span>
                  </span>
                  <ArrowRight className="size-3 text-muted-foreground" />
                </Link>
              ))}
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}

