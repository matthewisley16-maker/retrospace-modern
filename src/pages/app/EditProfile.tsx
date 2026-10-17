import {
  ProfileAvatar,
  SceneTag,
  SectionLabel,
  TopEight,
} from "@/components/social";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { api } from "@/convex/_generated/api";
import type { Doc, Id } from "@/convex/_generated/dataModel";
import {
  ACCENTS,
  SCENES,
  accentOf,
  sceneOf,
  type AccentKey,
  type SceneKey,
} from "@/lib/scene";
import { cn } from "@/lib/utils";
import { useMutation, useQuery } from "convex/react";
import { Check, Loader2, Pin, Save, UserPlus } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";
import { toast } from "sonner";

type FormState = {
  displayName: string;
  handle: string;
  headline: string;
  bio: string;
  scene: SceneKey;
  accent: AccentKey;
  songTitle: string;
  songArtist: string;
};

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <label className="font-mono text-[9px] tracking-[0.14em] text-muted-foreground uppercase">
          {label}
        </label>
        {hint && (
          <span className="font-mono text-[9px] text-muted-foreground/60">
            {hint}
          </span>
        )}
      </div>
      <div className="mt-1.5">{children}</div>
    </div>
  );
}

export default function EditProfile() {
  const me = useQuery(api.social.current);

  if (!me) {
    return (
      <main className="mx-auto max-w-6xl px-5 py-10">
        <div className="h-96 animate-pulse rounded-2xl border border-border/60 bg-card/50" />
      </main>
    );
  }

  return <ProfileEditor profile={me} />;
}

function ProfileEditor({ profile }: { profile: Doc<"profiles"> }) {
  const update = useMutation(api.social.update);
  const pin = useMutation(api.social.pin);
  const friendRows = useQuery(api.social.friends, { profileId: profile._id });

  const [form, setForm] = useState<FormState>({
    displayName: profile.displayName,
    handle: profile.handle,
    headline: profile.headline,
    bio: profile.bio,
    scene: profile.scene,
    accent: profile.accent,
    songTitle: profile.songTitle,
    songArtist: profile.songArtist,
  });
  const [saving, setSaving] = useState(false);
  const [pinningId, setPinningId] = useState<string | null>(null);

  const friends = friendRows ?? [];
  const pinned = friends.filter((row) => row.pinned);
  const accent = accentOf(form.accent);
  const scene = sceneOf(form.scene);

  function set<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function handleSave(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    try {
      await update({
        displayName: form.displayName,
        handle: form.handle,
        headline: form.headline,
        bio: form.bio,
        scene: form.scene,
        accent: form.accent,
        songTitle: form.songTitle,
        songArtist: form.songArtist,
      });
      toast.success("Saved. Your page just got more you.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Couldn't save your profile.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function togglePin(profileId: Id<"profiles">, nextPinned: boolean) {
    setPinningId(profileId);
    try {
      await pin({ profileId, pinned: nextPinned });
      toast.success(
        nextPinned
          ? "Added to the Top 8. Choose wisely."
          : "Unpinned. The spot is open.",
      );
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Try again.");
    } finally {
      setPinningId(null);
    }
  }

  return (
    <main className="mx-auto w-full max-w-6xl px-5 py-8 lg:px-10 lg:py-10">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <SectionLabel>profile settings</SectionLabel>
          <h1 className="mt-3 text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">
            Make it{" "}
            <span className="font-display italic text-primary">yours.</span>
          </h1>
          <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-muted-foreground">
            Your name, your mood, your song, your eight. Everything updates live
            on the right before you commit.
          </p>
        </div>
        <Button
          asChild
          variant="outline"
          className="self-start border-white/12 bg-transparent"
        >
          <Link to={`/dashboard/u/${profile.handle}`}>View public page</Link>
        </Button>
      </header>

      <div className="mt-8 grid gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-5">
          <form
            onSubmit={handleSave}
            className="rounded-2xl border border-border/70 bg-card/70 p-5 sm:p-6"
          >
            <div className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="display name">
                  <Input
                    value={form.displayName}
                    onChange={(event) => set("displayName", event.target.value)}
                    maxLength={32}
                    required
                    className="h-10 border-white/10 bg-black/25"
                  />
                </Field>
                <Field label="handle" hint="letters, numbers, dots">
                  <div className="relative">
                    <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 font-mono text-xs text-muted-foreground">
                      @
                    </span>
                    <Input
                      value={form.handle}
                      onChange={(event) => set("handle", event.target.value)}
                      maxLength={24}
                      required
                      className="h-10 border-white/10 bg-black/25 pl-7 font-mono text-xs"
                    />
                  </div>
                </Field>
              </div>

              <Field label="mood line" hint={`${form.headline.length}/80`}>
                <Input
                  value={form.headline}
                  onChange={(event) => set("headline", event.target.value)}
                  maxLength={80}
                  placeholder="~*~ how are you, really? ~*~"
                  className="h-10 border-white/10 bg-black/25"
                />
              </Field>

              <div className="border-t border-border/60 pt-5">
                <Field label="your scene">
                  <div className="mt-1 grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {SCENES.map((option) => (
                      <button
                        key={option.key}
                        type="button"
                        onClick={() => set("scene", option.key)}
                        aria-pressed={form.scene === option.key}
                        className={cn(
                          "rounded-lg border px-2.5 py-2 text-left transition",
                          form.scene === option.key
                            ? "border-primary/40 bg-primary/[0.08]"
                            : "border-border bg-black/20 hover:border-white/20",
                        )}
                      >
                        <span className="block text-xs font-medium">
                          <span className="mr-1 text-primary">{option.glyph}</span>
                          {option.label}
                        </span>
                      </button>
                    ))}
                  </div>
                </Field>
              </div>

              <Field label="accent color">
                <div className="mt-1 flex flex-wrap items-center gap-2">
                  {(Object.keys(ACCENTS) as AccentKey[]).map((key) => {
                    const value = ACCENTS[key];
                    return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => set("accent", key)}
                      aria-pressed={form.accent === key}
                      title={value.label}
                      className={cn(
                        "flex items-center gap-2 rounded-full border px-2.5 py-1.5 font-mono text-[9px] tracking-[0.12em] uppercase transition",
                        form.accent === key
                          ? "border-white/25 bg-white/[0.06] text-foreground"
                          : "border-border text-muted-foreground hover:border-white/20 hover:text-foreground",
                      )}
                    >
                      <span
                        className="size-2.5 rounded-full"
                        style={{ backgroundColor: value.solid }}
                      />
                      {value.label}
                    </button>
                    );
                  })}
                </div>
              </Field>

              <div className="border-t border-border/60 pt-5">
                <p className="font-mono text-[9px] tracking-[0.16em] text-muted-foreground uppercase">
                  profile song
                </p>
                <div className="mt-3 grid gap-4 sm:grid-cols-2">
                  <Field label="track">
                    <Input
                      value={form.songTitle}
                      onChange={(event) => set("songTitle", event.target.value)}
                      maxLength={60}
                      placeholder="Helena"
                      className="h-10 border-white/10 bg-black/25"
                    />
                  </Field>
                  <Field label="artist">
                    <Input
                      value={form.songArtist}
                      onChange={(event) => set("songArtist", event.target.value)}
                      maxLength={60}
                      placeholder="My Chemical Romance"
                      className="h-10 border-white/10 bg-black/25"
                    />
                  </Field>
                </div>
              </div>

              <Field label="about me" hint={`${form.bio.length}/400`}>
                <Textarea
                  value={form.bio}
                  onChange={(event) => set("bio", event.target.value)}
                  maxLength={400}
                  rows={4}
                  className="resize-none border-white/10 bg-black/25"
                />
              </Field>

              <div className="flex items-center justify-between border-t border-border/60 pt-4">
                <p className="font-mono text-[9px] leading-relaxed text-muted-foreground/70 uppercase">
                  saved instantly · visible to the scene
                </p>
                <Button type="submit" disabled={saving} className="gap-2">
                  {saving ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <Save className="size-4" />
                  )}
                  Save profile
                </Button>
              </div>
            </div>
          </form>

          {/* top 8 manager */}
          <section className="rounded-2xl border border-border/70 bg-card/70 p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-sm font-semibold">Top 8 manager</h2>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Eight spots. No pressure, but everyone is watching.
                </p>
              </div>
              <span className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 font-mono text-[9px] tracking-[0.12em] text-muted-foreground">
                {pinned.length} / 8 pinned
              </span>
            </div>

            <div className="mt-4 divide-y divide-border/60">
              {friends.map((row) => (
                <div
                  key={row.profile._id}
                  className="flex items-center gap-3 py-3 first:pt-1"
                >
                  <ProfileAvatar
                    name={row.profile.displayName}
                    accent={row.profile.accent}
                    size={36}
                  />
                  <div className="min-w-0 flex-1">
                    <Link
                      to={`/dashboard/u/${row.profile.handle}`}
                      className="block truncate text-sm font-medium hover:text-primary"
                    >
                      {row.profile.displayName}
                    </Link>
                    <p className="truncate font-mono text-[9px] text-muted-foreground">
                      @{row.profile.handle}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant={row.pinned ? "secondary" : "outline"}
                    size="sm"
                    disabled={pinningId === row.profile._id}
                    onClick={() => togglePin(row.profile._id, !row.pinned)}
                    className={cn(
                      "gap-1.5 text-xs",
                      row.pinned
                        ? "text-primary"
                        : "border-white/12 bg-transparent",
                    )}
                  >
                    {pinningId === row.profile._id ? (
                      <Loader2 className="size-3.5 animate-spin" />
                    ) : row.pinned ? (
                      <Check className="size-3.5" />
                    ) : (
                      <Pin className="size-3.5" />
                    )}
                    {row.pinned ? "Pinned" : "Pin"}
                  </Button>
                </div>
              ))}

              {friends.length === 0 && (
                <div className="py-8 text-center">
                  <p className="text-sm text-muted-foreground">
                    You haven't added anyone yet.
                  </p>
                  <Button asChild variant="outline" className="mt-3 gap-2">
                    <Link to="/dashboard/scene">
                      <UserPlus className="size-4" />
                      Find your people
                    </Link>
                  </Button>
                </div>
              )}
            </div>
          </section>
        </div>

        {/* live preview */}
        <aside className="lg:sticky lg:top-6 lg:self-start">
          <p className="mb-2 flex items-center gap-1.5 font-mono text-[9px] tracking-[0.14em] text-muted-foreground uppercase">
            <span className="size-1 rounded-full bg-acid" />
            live preview
          </p>
          <div className="overflow-hidden rounded-2xl border border-border/70 bg-card">
            <div className="relative h-20 overflow-hidden border-b border-border/60">
              <div className="absolute inset-0 scene-grid opacity-50" />
              <div
                className="absolute inset-0"
                style={{
                  background: `radial-gradient(ellipse at 20% 120%, ${accent.solid}55, transparent 60%), radial-gradient(ellipse at 85% -30%, rgba(179,155,255,0.22), transparent 60%)`,
                }}
              />
            </div>
            <div className="px-4 pb-4">
              <div className="-mt-7 flex items-end justify-between">
                <ProfileAvatar
                  name={form.displayName || "Your Name"}
                  accent={form.accent}
                  size={56}
                  className="outline outline-4 outline-card"
                />
                <SceneTag scene={form.scene} accent={form.accent} />
              </div>
              <h2 className="mt-3 text-lg font-semibold tracking-tight">
                {form.displayName || "Your Name"}
              </h2>
              <p className="font-mono text-[10px] text-muted-foreground">
                @{form.handle || "yourhandle"}
              </p>
              <p className="mt-3 min-h-10 font-display text-lg leading-snug italic">
                {form.headline || "~*~ your mood goes here ~*~"}
              </p>
              <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-muted-foreground">
                {form.bio || "Tell the scene who you are. Keep it honest."}
              </p>

              <div className="mt-4 flex items-center gap-2 rounded-lg border border-border/60 bg-black/25 px-3 py-2">
                <span
                  className="flex size-6 items-center justify-center rounded-full text-ink"
                  style={{ backgroundColor: accent.solid }}
                >
                  <span className="ml-0.5 inline-block size-0 border-y-[4px] border-l-[6px] border-y-transparent border-l-current" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-[11px] font-medium">
                    {form.songTitle || "Your profile song"}
                  </p>
                  <p className="truncate font-mono text-[9px] text-muted-foreground">
                    {form.songArtist || "Artist"}
                  </p>
                </div>
              </div>

              <div className="mt-4">
                <div className="mb-2 flex items-center justify-between">
                  <span className="font-mono text-[9px] tracking-[0.14em] text-muted-foreground uppercase">
                    top 8
                  </span>
                  <span className="font-mono text-[9px] text-muted-foreground/60">
                    {pinned.length}/8
                  </span>
                </div>
                <TopEight
                  friends={friends.map((row) => ({
                    profile: row.profile,
                    pinned: row.pinned,
                  }))}
                />
              </div>

              <p className="mt-4 flex items-center gap-1.5 border-t border-border/60 pt-3 font-mono text-[9px] tracking-[0.08em] text-muted-foreground/60 uppercase">
                <span style={{ color: accent.solid }}>{scene.glyph}</span>
                {scene.label} · {scene.blurb}
              </p>
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}
