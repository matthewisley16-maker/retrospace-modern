import { MemberCard, SectionLabel } from "@/components/social";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api } from "@/convex/_generated/api";
import { SCENES } from "@/lib/scene";
import { useQuery } from "convex/react";
import { Search, SlidersHorizontal, Users } from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "react-router";

export default function Scene() {
  const directory = useQuery(api.social.directory);
  const [search, setSearch] = useState("");
  const [scene, setScene] = useState("all");

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return (directory ?? []).filter((member) => {
      const matchesScene = scene === "all" || member.scene === scene;
      if (!matchesScene) return false;
      if (!term) return true;
      return (
        member.displayName.toLowerCase().includes(term) ||
        member.handle.toLowerCase().includes(term) ||
        member.headline.toLowerCase().includes(term) ||
        member.scene.toLowerCase().includes(term) ||
        member.songTitle.toLowerCase().includes(term)
      );
    });
  }, [directory, scene, search]);

  const friendCount = (directory ?? []).filter((m) => m.isFriend).length;

  return (
    <main className="mx-auto w-full max-w-6xl px-5 py-8 lg:px-10 lg:py-10">
      <header className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div className="max-w-xl">
          <SectionLabel>the directory</SectionLabel>
          <h1 className="mt-3 text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">
            Walk the{" "}
            <span className="font-display italic text-primary">scene.</span>
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
            Ten profiles, one long comment thread. Find the people who will
            actually reply, then give them the Top 8 spot they've earned.
          </p>
        </div>
        <div className="flex items-center gap-4 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <Users className="size-3.5 text-primary" />
            {directory?.length ?? "—"} in the scene
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="size-1.5 rounded-full bg-acid" />
            {friendCount} in your orbit
          </span>
        </div>
      </header>

      <div className="mt-8 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <span className="mr-1 hidden items-center gap-1.5 font-mono text-[9px] tracking-[0.14em] text-muted-foreground uppercase sm:flex">
            <SlidersHorizontal className="size-3" />
            scene
          </span>
          <button
            type="button"
            onClick={() => setScene("all")}
            className={`shrink-0 rounded-full border px-3 py-1.5 font-mono text-[10px] tracking-[0.1em] uppercase transition ${
              scene === "all"
                ? "border-primary/40 bg-primary/10 text-primary"
                : "border-border text-muted-foreground hover:border-white/20 hover:text-foreground"
            }`}
          >
            all
          </button>
          {SCENES.map((entry) => (
            <button
              key={entry.key}
              type="button"
              onClick={() => setScene(entry.key)}
              className={`shrink-0 rounded-full border px-3 py-1.5 font-mono text-[10px] tracking-[0.1em] uppercase transition ${
                scene === entry.key
                  ? "border-primary/40 bg-primary/10 text-primary"
                  : "border-border text-muted-foreground hover:border-white/20 hover:text-foreground"
              }`}
            >
              {entry.glyph} {entry.label}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-64">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="search the scene"
            className="h-9 border-white/10 bg-black/25 pl-8 text-xs"
          />
        </div>
      </div>

      <div className="mt-6 flex items-center justify-between border-t border-border/60 pt-4">
        <p className="font-mono text-[10px] tracking-[0.12em] text-muted-foreground uppercase">
          {filtered.length} {filtered.length === 1 ? "profile" : "profiles"} found
        </p>
        <p className="hidden font-mono text-[9px] text-muted-foreground/60 uppercase sm:block">
          friends first? pin them in edit profile
        </p>
      </div>

      {directory === undefined ? (
        <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="h-64 animate-pulse rounded-2xl border border-border/60 bg-card/50"
            />
          ))}
        </div>
      ) : filtered.length > 0 ? (
        <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((member) => (
            <MemberCard key={member._id} member={member} />
          ))}
        </div>
      ) : (
        <div className="mt-4 rounded-2xl border border-dashed border-border py-16 text-center">
          <p className="font-display text-2xl italic text-muted-foreground">
            Nobody here goes by that name.
          </p>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Try a different scene, or stop looking for people who don't exist.
          </p>
          <Button
            variant="outline"
            className="mt-5"
            onClick={() => {
              setSearch("");
              setScene("all");
            }}
          >
            Clear filters
          </Button>
        </div>
      )}

      <p className="mt-10 text-center font-mono text-[9px] tracking-[0.12em] text-muted-foreground/50 uppercase">
        a profile is just a person with better lighting ·{" "}
        <Link to="/dashboard/bulletins" className="underline hover:text-foreground">
          read the bulletin board
        </Link>
      </p>
    </main>
  );
}
