import { ProfileAvatar, SceneTag, SectionLabel } from "@/components/social";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { api } from "@/convex/_generated/api";
import { sceneOf, timeAgo } from "@/lib/scene";
import { useMutation, useQuery } from "convex/react";
import {
  ArrowUpRight,
  ChevronDown,
  Loader2,
  Megaphone,
  Send,
} from "lucide-react";
import { useMemo, useState, type FormEvent } from "react";
import { Link } from "react-router";
import { toast } from "sonner";

const MOODS = [
  "general",
  "manifesto",
  "question",
  "mixtape",
  "show",
  "codes",
] as const;

export default function Bulletins() {
  const bulletins = useQuery(api.social.bulletins);
  const postBulletin = useMutation(api.social.postBulletin);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [mood, setMood] = useState<string>("general");
  const [activeMood, setActiveMood] = useState("all");
  const [sending, setSending] = useState(false);

  const moods = useMemo(() => {
    const seen = new Set<string>();
    (bulletins ?? []).forEach((bulletin) => seen.add(bulletin.mood));
    return ["all", ...Array.from(seen)];
  }, [bulletins]);

  const filtered = useMemo(() => {
    return (bulletins ?? []).filter(
      (bulletin) => activeMood === "all" || bulletin.mood === activeMood,
    );
  }, [bulletins, activeMood]);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (sending) return;
    setSending(true);
    try {
      await postBulletin({ title, body, mood });
      toast.success("Bulletin posted. The whole scene can see it now.");
      setTitle("");
      setBody("");
      setMood("general");
      setActiveMood("all");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "The bulletin didn't post.",
      );
    } finally {
      setSending(false);
    }
  }

  return (
    <main className="mx-auto w-full max-w-6xl px-5 py-8 lg:px-10 lg:py-10">
      <header className="max-w-2xl">
        <SectionLabel>the bulletin board</SectionLabel>
        <h1 className="mt-3 text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">
          Notes taped to the{" "}
          <span className="font-display italic text-primary">internet.</span>
        </h1>
        <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
          Mixtape swaps, missing IDs, show addresses, and opinions nobody asked
          for. One board. No ranking. Newest stays on top.
        </p>
      </header>

      <div className="mt-8 grid gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
        {/* composer */}
        <section className="lg:col-start-2 lg:row-start-1">
          <form
            onSubmit={handleSubmit}
            className="rounded-2xl border border-border/70 bg-card/70 p-5 lg:sticky lg:top-6"
          >
            <div className="flex items-center gap-2.5">
              <span className="flex size-8 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-primary">
                <Megaphone className="size-4" />
              </span>
              <div>
                <h2 className="text-sm font-semibold">Post a bulletin</h2>
                <p className="text-[11px] text-muted-foreground">
                  Everyone in the scene will see it.
                </p>
              </div>
            </div>

            <div className="mt-4 space-y-3">
              <div>
                <label
                  htmlFor="bulletin-title"
                  className="font-mono text-[9px] tracking-[0.14em] text-muted-foreground uppercase"
                >
                  headline
                </label>
                <Input
                  id="bulletin-title"
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  placeholder="something worth reading"
                  maxLength={90}
                  className="mt-1.5 h-9 border-white/10 bg-black/25 text-sm"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="bulletin-mood"
                  className="font-mono text-[9px] tracking-[0.14em] text-muted-foreground uppercase"
                >
                  tag
                </label>
                <div className="relative mt-1.5">
                  <select
                    id="bulletin-mood"
                    value={mood}
                    onChange={(event) => setMood(event.target.value)}
                    className="h-9 w-full appearance-none rounded-md border border-white/10 bg-black/25 px-3 text-sm text-foreground outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
                  >
                    {MOODS.map((option) => (
                      <option key={option} value={option} className="bg-popover">
                        {option}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
                </div>
              </div>

              <div>
                <label
                  htmlFor="bulletin-body"
                  className="font-mono text-[9px] tracking-[0.14em] text-muted-foreground uppercase"
                >
                  the post
                </label>
                <Textarea
                  id="bulletin-body"
                  value={body}
                  onChange={(event) => setBody(event.target.value)}
                  placeholder="no character limit on feelings, but there is on this box"
                  maxLength={900}
                  rows={5}
                  required
                  className="mt-1.5 resize-none border-white/10 bg-black/25 text-sm"
                />
                <div className="mt-1 flex justify-between font-mono text-[9px] text-muted-foreground/60">
                  <span>be normal in the comments</span>
                  <span>{body.length}/900</span>
                </div>
              </div>
            </div>

            <Button
              type="submit"
              disabled={sending || title.trim().length < 3 || body.trim().length < 3}
              className="mt-4 w-full gap-2"
            >
              {sending ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Send className="size-4" />
              )}
              Pin it to the board
            </Button>
          </form>
        </section>

        {/* feed */}
        <section className="lg:col-start-1 lg:row-start-1">
          <div className="flex flex-wrap items-center gap-2">
            {moods.map((entry) => (
              <button
                key={entry}
                type="button"
                onClick={() => setActiveMood(entry)}
                className={`rounded-full border px-3 py-1.5 font-mono text-[10px] tracking-[0.1em] uppercase transition ${
                  activeMood === entry
                    ? "border-primary/40 bg-primary/10 text-primary"
                    : "border-border text-muted-foreground hover:border-white/20 hover:text-foreground"
                }`}
              >
                {entry}
              </button>
            ))}
          </div>

          <div className="mt-4 space-y-4">
            {bulletins === undefined &&
              [0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="h-44 animate-pulse rounded-2xl border border-border/60 bg-card/50"
                />
              ))}

            {filtered.map((bulletin) => (
              <article
                key={bulletin._id}
                className="rounded-2xl border border-border/70 bg-card/70 p-5 transition hover:border-white/15 sm:p-6"
              >
                <header className="flex items-center gap-3">
                  <Link to={`/dashboard/u/${bulletin.author?.handle ?? ""}`}>
                    <ProfileAvatar
                      name={bulletin.author?.displayName ?? "deleted"}
                      accent={bulletin.author?.accent}
                      size={36}
                    />
                  </Link>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <Link
                        to={`/dashboard/u/${bulletin.author?.handle ?? ""}`}
                        className="text-sm font-medium hover:text-primary"
                      >
                        {bulletin.author?.displayName ?? "deleted profile"}
                      </Link>
                      {bulletin.author && (
                        <span className="font-mono text-[9px] text-muted-foreground">
                          @{bulletin.author.handle}
                        </span>
                      )}
                    </div>
                    <p className="font-mono text-[9px] text-muted-foreground/70">
                      {timeAgo(bulletin.createdAt)}
                      {bulletin.author
                        ? ` · ${sceneOf(bulletin.author.scene).label}`
                        : ""}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full border border-primary/25 bg-primary/[0.08] px-2.5 py-1 font-mono text-[9px] tracking-[0.12em] text-primary uppercase">
                    {bulletin.mood}
                  </span>
                </header>

                <h2 className="mt-4 font-display text-2xl leading-tight">
                  {bulletin.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed whitespace-pre-wrap text-foreground/80">
                  {bulletin.body}
                </p>

                <footer className="mt-4 flex items-center justify-between border-t border-border/60 pt-3">
                  {bulletin.author ? (
                    <SceneTag
                      scene={bulletin.author.scene}
                      accent={bulletin.author.accent}
                    />
                  ) : (
                    <span />
                  )}
                  <Button
                    asChild
                    variant="ghost"
                    size="sm"
                    className="gap-1.5 text-xs text-muted-foreground hover:text-foreground"
                  >
                    <Link to={`/dashboard/u/${bulletin.author?.handle ?? ""}`}>
                      Reply on their wall
                      <ArrowUpRight className="size-3.5" />
                    </Link>
                  </Button>
                </footer>
              </article>
            ))}

            {filtered.length === 0 && bulletins !== undefined && (
              <div className="rounded-2xl border border-dashed border-border py-16 text-center">
                <p className="font-display text-2xl italic text-muted-foreground">
                  The board is empty.
                </p>
                <p className="mt-1.5 text-sm text-muted-foreground">
                  Be the one who starts something.
                </p>
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
