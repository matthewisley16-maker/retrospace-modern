import { Button } from "@/components/ui/button";
import {
  ProfileAvatar,
  SceneTag,
  SectionLabel,
  SongPlayer,
  TopEight,
  Wordmark,
} from "@/components/social";
import { useAuth } from "@/hooks/use-auth";
import { accentOf } from "@/lib/scene";
import { motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Crown,
  Heart,
  Megaphone,
  MessageSquare,
  Music2,
  Palette,
  Radio,
  Sparkles,
  Star,
} from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router";

const fadeUp = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0 },
};

const heroFriends = [
  { name: "Nova Reyes", accent: "violet" },
  { name: "Juniper Ash", accent: "ice" },
  { name: "Sage Lin", accent: "ice" },
  { name: "Riley Graves", accent: "acid" },
  { name: "Cleo Park", accent: "cyan" },
  { name: "Mara Vex", accent: "violet" },
  { name: "Ezra Vale", accent: "ember" },
  { name: "Devi Rao", accent: "ember" },
];

const showcase = [
  {
    name: "Vesper Kane",
    handle: "vampireheart",
    scene: "emo",
    accent: "rose",
    headline: "~*~ i'm fine, i promise ~*~",
    song: "Helena",
    artist: "My Chemical Romance",
    note: "19. collects silver rings and unsent apologies.",
  },
  {
    name: "Juniper Ash",
    handle: "moth.wing",
    scene: "goth",
    accent: "ice",
    headline: "the moon is my only reference",
    song: "Lucretia My Reflection",
    artist: "The Sisters of Mercy",
    note: "three black coats and zero regrets.",
  },
  {
    name: "Cleo Park",
    handle: "glitterdose",
    scene: "scene",
    accent: "cyan",
    headline: "sparkle in the dark ♡",
    song: "Check Yes Juliet",
    artist: "We The Kings",
    note: "camera roll is 90% blurry photos of my friends.",
  },
];

const marqueeWords = [
  "emo",
  "scene",
  "goth",
  "mall punk",
  "pop punk",
  "metal",
  "indie",
  "cyber",
  "shoegaze",
  "hardcore",
  "new wave",
  "sadcore",
];

function FeatureCard({
  index,
  icon,
  title,
  children,
  className,
}: {
  index: string;
  icon: ReactNode;
  title: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`group relative overflow-hidden rounded-2xl border border-border/70 bg-card/60 p-6 transition hover:border-white/15 hover:bg-card/90 ${className ?? ""}`}
    >
      <div className="flex items-start justify-between">
        <span className="flex size-9 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-foreground">
          {icon}
        </span>
        <span className="font-mono text-[10px] tracking-[0.16em] text-muted-foreground/60">
          {index}
        </span>
      </div>
      <h3 className="mt-5 text-base font-semibold tracking-tight">{title}</h3>
      <div className="mt-2 text-sm leading-relaxed text-muted-foreground">
        {children}
      </div>
    </div>
  );
}

export default function Landing() {
  const { isAuthenticated } = useAuth();
  const enterHref = isAuthenticated ? "/dashboard" : "/auth?returnTo=/dashboard";

  return (
    <div className="relative min-h-screen overflow-x-hidden">
      {/* nav */}
      <header className="fixed inset-x-0 top-0 z-50 border-b border-border/60 bg-background/75 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-5 lg:px-8">
          <Link to="/" className="shrink-0">
            <Wordmark />
          </Link>

          <nav className="hidden items-center gap-7 text-sm text-muted-foreground md:flex">
            <a href="#scene" className="transition hover:text-foreground">
              The scene
            </a>
            <a href="#features" className="transition hover:text-foreground">
              Features
            </a>
            <a href="#top-eight" className="transition hover:text-foreground">
              Top 8
            </a>
            <a href="#bulletin" className="transition hover:text-foreground">
              Bulletins
            </a>
          </nav>

          <div className="flex items-center gap-2">
            {!isAuthenticated && (
              <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex">
                <Link to="/auth">Sign in</Link>
              </Button>
            )}
            <Button asChild size="sm" className="gap-1.5 rounded-full px-4">
              <Link to={enterHref}>
                {isAuthenticated ? "Enter the scene" : "Claim your profile"}
                <ArrowRight className="size-3.5" />
              </Link>
            </Button>
          </div>
        </div>
      </header>

      <main>
        {/* hero */}
        <section className="relative pt-32 pb-16 sm:pt-40 lg:pb-24">
          <div className="pointer-events-none absolute inset-0 -z-10">
            <div className="absolute top-10 left-1/2 h-[420px] w-[820px] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(255,92,122,0.13),transparent_65%)] blur-2xl" />
            <div className="absolute inset-x-0 top-0 h-[520px] scene-grid opacity-[0.35] [mask-image:radial-gradient(ellipse_60%_60%_at_50%_0%,black,transparent)]" />
          </div>

          <div className="mx-auto grid max-w-7xl items-center gap-16 px-5 lg:grid-cols-[1.02fr_0.98fr] lg:gap-10 lg:px-8">
            <motion.div
              initial="hidden"
              animate="show"
              transition={{ staggerChildren: 0.08, delayChildren: 0.05 }}
            >
              <motion.div variants={fadeUp}>
                <span className="inline-flex items-center gap-2 rounded-full border border-border/80 bg-white/[0.03] px-3 py-1.5 font-mono text-[10px] tracking-[0.16em] uppercase text-muted-foreground">
                  <span className="relative flex size-1.5">
                    <span className="absolute inline-flex size-full animate-ping rounded-full bg-primary opacity-60" />
                    <span className="relative inline-flex size-1.5 rounded-full bg-primary" />
                  </span>
                  est. 2003 — reconstructed for the scene
                </span>
              </motion.div>

              <motion.h1
                variants={fadeUp}
                className="mt-6 text-[2.9rem] leading-[0.98] font-semibold tracking-[-0.035em] sm:text-6xl lg:text-[4.5rem]"
              >
                They deleted the
                <br />
                <span className="font-display text-primary italic">
                  Top&nbsp;8.
                </span>{" "}
                We brought
                <br />
                it back.
              </motion.h1>

              <motion.p
                variants={fadeUp}
                className="mt-6 max-w-lg text-base leading-relaxed text-muted-foreground sm:text-[17px]"
              >
                A modern home for the emo, scene, goth and mall-punk kids who
                never really logged off. Build a profile that looks like you,
                keep a wall full of inside jokes, and give eight people the
                honor they deserve.
              </motion.p>

              <motion.div
                variants={fadeUp}
                className="mt-8 flex flex-wrap items-center gap-3"
              >
                <Button asChild size="lg" className="group gap-2 rounded-full px-6">
                  <Link to={enterHref}>
                    {isAuthenticated ? "Back to your profile" : "Claim your profile"}
                    <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                  </Link>
                </Button>
                <Button
                  asChild
                  size="lg"
                  variant="outline"
                  className="rounded-full border-white/15 bg-transparent px-6 hover:bg-white/5"
                >
                  <a href="#scene">See who's here</a>
                </Button>
              </motion.div>

              <motion.div
                variants={fadeUp}
                className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs text-muted-foreground"
              >
                <span className="inline-flex items-center gap-2">
                  <Star className="size-3.5 text-primary" />
                  No algorithm. Ever.
                </span>
                <span className="inline-flex items-center gap-2">
                  <Heart className="size-3.5 text-primary" />
                  Free, like it used to be
                </span>
                <span className="inline-flex items-center gap-2">
                  <Radio className="size-3.5 text-primary" />
                  10 profiles already online
                </span>
              </motion.div>
            </motion.div>

            {/* profile mock */}
            <motion.div
              initial={{ opacity: 0, y: 28, rotate: 1 }}
              animate={{ opacity: 1, y: 0, rotate: 0 }}
              transition={{ duration: 0.7, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
              className="relative mx-auto w-full max-w-[430px]"
            >
              <div className="absolute -top-5 -left-4 hidden rotate-[-5deg] rounded-xl border border-border/70 bg-card/80 px-4 py-3 shadow-xl backdrop-blur sm:block">
                <div className="flex items-center gap-2">
                  <Crown className="size-3.5 text-primary" />
                  <span className="font-mono text-[9px] tracking-[0.14em] text-muted-foreground uppercase">
                    top 8 updated
                  </span>
                </div>
              </div>

              <div className="absolute -right-5 bottom-24 z-20 hidden animate-float-slow rounded-xl border border-border/70 bg-card/90 px-4 py-3 shadow-2xl backdrop-blur sm:block">
                <div className="flex items-center gap-2.5">
                  <ProfileAvatar name="Nova Reyes" accent="violet" size={26} />
                  <div>
                    <p className="text-[11px] font-medium">new wall post</p>
                    <p className="font-mono text-[9px] text-muted-foreground">
                      from @xX_razorlip_Xx
                    </p>
                  </div>
                </div>
              </div>

              <div className="absolute inset-x-8 -bottom-4 h-full rounded-3xl border border-border/60 bg-card/40" />
              <div className="absolute inset-x-4 -bottom-2 h-full rotate-[1.5deg] rounded-3xl border border-border/60 bg-card/60" />

              <div className="relative overflow-hidden rounded-3xl border border-border/80 bg-card surface-lift">
                <div className="relative h-24 overflow-hidden border-b border-border/60">
                  <div
                    className="absolute inset-0 scene-grid opacity-60"
                    style={{
                      backgroundImage: `radial-gradient(ellipse at 20% 120%, rgba(255,92,122,0.45), transparent 60%), radial-gradient(ellipse at 80% -20%, rgba(179,155,255,0.28), transparent 60%)`,
                    }}
                  />
                  <div className="absolute inset-x-4 top-3 flex items-center justify-between">
                    <span className="rounded-full border border-white/15 bg-black/35 px-2 py-0.5 font-mono text-[8px] tracking-[0.18em] text-white/70 uppercase backdrop-blur">
                      profile / 001
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-acid/25 bg-acid/10 px-2 py-0.5 font-mono text-[8px] tracking-[0.16em] text-acid uppercase">
                      <span className="size-1 rounded-full bg-acid" />
                      online
                    </span>
                  </div>
                </div>

                <div className="px-5 pb-5">
                  <div className="-mt-8 flex items-end justify-between">
                    <ProfileAvatar
                      name="Vesper Kane"
                      accent="rose"
                      size={64}
                      className="outline outline-4 outline-card"
                    />
                    <span className="mb-1 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 font-mono text-[9px] text-muted-foreground">
                      since 2003
                    </span>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <h2 className="text-xl font-semibold tracking-tight">
                      Vesper Kane
                    </h2>
                    <SceneTag scene="emo" accent="rose" />
                  </div>
                  <p className="font-mono text-[10px] text-muted-foreground">
                    @vampireheart · 19 · she/her
                  </p>

                  <p className="mt-3 text-sm text-foreground/80">
                    ~*~ i'm fine, i promise ~*~
                  </p>

                  <div className="mt-4">
                    <SongPlayer
                      title="Helena"
                      artist="My Chemical Romance"
                      accent="rose"
                    />
                  </div>

                  <div className="mt-4">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="font-mono text-[9px] tracking-[0.16em] text-muted-foreground uppercase">
                        top 8
                      </span>
                      <span className="font-mono text-[9px] text-muted-foreground/60">
                        8 / 8
                      </span>
                    </div>
                    <TopEight
                      friends={heroFriends.map((friend) => ({
                        profile: {
                          _id: friend.name,
                          handle: friend.name.toLowerCase().replace(/\s/g, ""),
                          displayName: friend.name,
                          accent: friend.accent,
                          scene: "scene",
                        },
                      }))}
                    />
                  </div>

                  <div className="mt-4 rounded-xl border border-border/60 bg-black/20 p-3">
                    <div className="flex items-start gap-2.5">
                      <ProfileAvatar name="Sage Lin" accent="ice" size={26} />
                      <div className="min-w-0">
                        <p className="text-[11px] font-medium">
                          Sage Lin{" "}
                          <span className="font-mono text-[9px] font-normal text-muted-foreground">
                            · 2h
                          </span>
                        </p>
                        <p className="mt-0.5 line-clamp-2 text-[11px] leading-relaxed text-foreground/70">
                          the new layout is so good it's making me emotional.
                          teach me your ways??
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* marquee */}
        <section
          aria-hidden="true"
          className="overflow-hidden border-y border-border/60 bg-white/[0.015] py-4"
        >
          <div className="flex w-max animate-marquee">
            {[0, 1].map((copy) => (
              <div key={copy} className="flex shrink-0 items-center">
                {marqueeWords.map((word, index) => (
                  <span
                    key={`${copy}-${word}`}
                    className="flex items-center gap-5 px-5 font-mono text-[11px] tracking-[0.24em] text-muted-foreground/70 uppercase"
                  >
                    {word}
                    <span className="text-primary/50">
                      {index % 3 === 0 ? "✦" : index % 3 === 1 ? "†" : "·"}
                    </span>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </section>

        {/* features */}
        <section id="features" className="relative mx-auto max-w-7xl px-5 py-24 lg:px-8">
          <div className="max-w-2xl">
            <SectionLabel>The original social network</SectionLabel>
            <h2 className="mt-4 text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">
              All the features they called{" "}
              <span className="font-display italic text-muted-foreground">
                “dated.”
              </span>
            </h2>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted-foreground">
              They weren't dated. They were honest. We kept the parts that made
              being online feel like a place, and rebuilt them for screens that
              don't weigh twelve pounds.
            </p>
          </div>

          <div id="top-eight" className="mt-12 grid gap-4 md:grid-cols-6">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.5 }}
              className="md:col-span-4"
            >
              <FeatureCard
                index="01"
                icon={<Crown className="size-4" />}
                title="The Top 8, restored to its former glory"
                className="h-full"
              >
                <p>
                  Eight slots. Endless politics. Pin the people who show up for
                  you — and rearrange them at 2 a.m. like the founding fathers
                  intended.
                </p>
                <div className="mt-5 flex items-center gap-2">
                  {heroFriends.slice(0, 8).map((friend) => (
                    <ProfileAvatar
                      key={friend.name}
                      name={friend.name}
                      accent={friend.accent}
                      size={34}
                    />
                  ))}
                  <span className="ml-1 font-mono text-[10px] text-muted-foreground">
                    8 / 8
                  </span>
                </div>
              </FeatureCard>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.5, delay: 0.05 }}
              className="md:col-span-2"
            >
              <FeatureCard
                index="02"
                icon={<Music2 className="size-4" />}
                title="A profile song that sets the tone"
                className="h-full"
              >
                <p>Because your page should announce your emotional state before you do.</p>
                <div className="mt-5 flex items-center gap-2 rounded-lg border border-border/60 bg-black/25 px-3 py-2.5">
                  <span className="flex size-7 items-center justify-center rounded-full bg-primary text-primary-foreground">
                    <span className="ml-0.5 inline-block size-0 border-y-[5px] border-l-[7px] border-y-transparent border-l-current" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-medium">Helena</p>
                    <p className="truncate font-mono text-[9px] text-muted-foreground">
                      My Chemical Romance
                    </p>
                  </div>
                  <div className="ml-auto flex items-end gap-[2px]">
                    {[8, 14, 6, 18, 10, 4, 12].map((h, i) => (
                      <span
                        key={i}
                        className="w-[2px] rounded-full bg-primary"
                        style={{ height: h, opacity: 0.4 + i * 0.07 }}
                      />
                    ))}
                  </div>
                </div>
              </FeatureCard>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.5 }}
              className="md:col-span-2"
            >
              <FeatureCard
                index="03"
                icon={<MessageSquare className="size-4" />}
                title="A wall with receipts"
                className="h-full"
              >
                <p>
                  Comments, inside jokes and apologies that should have been
                  texts. Everything stays where you left it.
                </p>
              </FeatureCard>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.5, delay: 0.05 }}
              className="md:col-span-2"
            >
              <FeatureCard
                index="04"
                icon={<Sparkles className="size-4" />}
                title="Moods, not status updates"
                className="h-full"
              >
                <p>
                  A single line of tildes and lowercase devastation. That's the
                  whole post. It's enough.
                </p>
              </FeatureCard>
            </motion.div>

            <motion.div
              id="bulletin"
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="md:col-span-2"
            >
              <FeatureCard
                index="05"
                icon={<Megaphone className="size-4" />}
                title="Bulletins for the whole scene"
                className="h-full"
              >
                <p>
                  Mixtape swaps, missing IDs, warehouse show addresses. One
                  board, no feed ranking.
                </p>
              </FeatureCard>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.5, delay: 0.15 }}
              className="md:col-span-6"
            >
              <FeatureCard
                index="06"
                icon={<Palette className="size-4" />}
                title="Your page, your colors"
              >
                <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
                  <p className="max-w-xl">
                    Choose an accent, pick a scene, write your own mood line.
                    The profile is yours — we just keep the layout from falling
                    apart like it's 2003.
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    {["rose", "violet", "acid", "ice", "ember", "cyan"].map(
                      (accent) => (
                        <span
                          key={accent}
                          className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 font-mono text-[9px] tracking-[0.14em] uppercase"
                          style={{ color: accentOf(accent).solid }}
                        >
                          <span
                            className="size-2 rounded-full"
                            style={{ backgroundColor: accentOf(accent).solid }}
                          />
                          {accent}
                        </span>
                      ),
                    )}
                  </div>
                </div>
              </FeatureCard>
            </motion.div>
          </div>
        </section>

        {/* scene profiles */}
        <section id="scene" className="relative border-y border-border/60 bg-white/[0.012]">
          <div className="mx-auto max-w-7xl px-5 py-24 lg:px-8">
            <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
              <div>
                <SectionLabel>fresh profiles</SectionLabel>
                <h2 className="mt-4 text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">
                  People who would have been
                  <br className="hidden sm:block" /> your{" "}
                  <span className="font-display italic text-primary">
                    Top 8.
                  </span>
                </h2>
              </div>
              <Button
                asChild
                variant="outline"
                className="self-start rounded-full border-white/15 bg-transparent sm:self-auto"
              >
                <Link to={enterHref}>
                  Walk the whole scene
                  <ArrowUpRight className="size-4" />
                </Link>
              </Button>
            </div>

            <div className="mt-10 grid gap-4 md:grid-cols-3">
              {showcase.map((profile, index) => {
                const accent = accentOf(profile.accent);
                return (
                  <motion.article
                    key={profile.handle}
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-60px" }}
                    transition={{ duration: 0.45, delay: index * 0.06 }}
                    className="group relative overflow-hidden rounded-2xl border border-border/70 bg-card/70 p-6 transition hover:-translate-y-1 hover:border-white/15"
                  >
                    <div
                      className="absolute inset-x-0 top-0 h-20 opacity-25 blur-xl"
                      style={{
                        background: `radial-gradient(ellipse at 30% 0%, ${accent.solid}, transparent 70%)`,
                      }}
                    />
                    <div className="relative flex items-start justify-between">
                      <ProfileAvatar
                        name={profile.name}
                        accent={profile.accent}
                        size={54}
                      />
                      <SceneTag scene={profile.scene} accent={profile.accent} />
                    </div>
                    <h3 className="relative mt-4 text-lg font-semibold tracking-tight">
                      {profile.name}
                    </h3>
                    <p className="relative font-mono text-[10px] text-muted-foreground">
                      @{profile.handle}
                    </p>
                    <p className="relative mt-4 text-sm text-foreground/85">
                      {profile.headline}
                    </p>
                    <p className="relative mt-1.5 text-xs leading-relaxed text-muted-foreground">
                      {profile.note}
                    </p>
                    <div className="relative mt-5 flex items-center gap-2 border-t border-border/60 pt-4 text-xs text-muted-foreground">
                      <Music2
                        className="size-3.5 shrink-0"
                        style={{ color: accent.solid }}
                      />
                      <span className="truncate">
                        {profile.song} — {profile.artist}
                      </span>
                    </div>
                    <Link
                      to={enterHref}
                      className="absolute inset-0"
                      aria-label={`View ${profile.name}'s profile`}
                    />
                  </motion.article>
                );
              })}
            </div>
          </div>
        </section>

        {/* quote */}
        <section className="mx-auto max-w-4xl px-5 py-24 text-center lg:px-8">
          <Sparkles className="mx-auto size-5 text-primary" />
          <blockquote className="mt-6 font-display text-3xl leading-[1.15] tracking-tight italic sm:text-[2.75rem]">
            “I came back for the Top 8. I stayed because someone actually
            replied to my bulletin.”
          </blockquote>
          <div className="mt-7 flex items-center justify-center gap-3">
            <ProfileAvatar name="Nova Reyes" accent="violet" size={34} />
            <div className="text-left">
              <p className="text-sm font-medium">Nova Reyes</p>
              <p className="font-mono text-[10px] text-muted-foreground">
                @xX_razorlip_Xx · scene kid since 2004
              </p>
            </div>
          </div>
        </section>

        {/* cta */}
        <section className="mx-auto max-w-7xl px-5 pb-24 lg:px-8">
          <div className="relative overflow-hidden rounded-3xl border border-border/70 bg-card/60 px-6 py-16 text-center sm:px-16">
            <div className="pointer-events-none absolute inset-0 dotted-field opacity-[0.18] [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" />
            <div className="pointer-events-none absolute -top-32 left-1/2 h-72 w-[680px] -translate-x-1/2 rounded-full bg-primary/15 blur-[90px]" />
            <div className="relative">
              <span className="inline-flex items-center gap-2 rounded-full border border-border/80 bg-white/[0.03] px-3 py-1.5 font-mono text-[10px] tracking-[0.16em] uppercase text-muted-foreground">
                <span className="size-1 rounded-full bg-primary" />
                your page is waiting
              </span>
              <h2 className="mx-auto mt-6 max-w-2xl text-4xl font-semibold tracking-[-0.035em] sm:text-5xl">
                It's 2003 in here.
                <br />
                <span className="font-display italic text-muted-foreground">
                  Come be seventeen about it.
                </span>
              </h2>
              <p className="mx-auto mt-5 max-w-md text-sm leading-relaxed text-muted-foreground">
                Pick a handle, pick a song, pick your eight. You'll be leaving
                comments on someone's wall before the chorus hits.
              </p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <Button asChild size="lg" className="group gap-2 rounded-full px-7">
                  <Link to={enterHref}>
                    {isAuthenticated ? "Go to your profile" : "Start your profile"}
                    <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                  </Link>
                </Button>
                {!isAuthenticated && (
                  <span className="font-mono text-[10px] text-muted-foreground">
                    email or one-click guest · no credit card · no algorithm
                  </span>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border/60">
        <div className="mx-auto max-w-7xl px-5 py-12 lg:px-8">
          <div className="flex flex-col justify-between gap-10 md:flex-row">
            <div className="max-w-xs">
              <Wordmark />
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                A love letter to the internet before it got optimized. Built for
                the scene, by people who still have the mixtapes.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-10 text-sm sm:grid-cols-3">
              <div>
                <p className="label-eyebrow">The site</p>
                <ul className="mt-3 space-y-2 text-muted-foreground">
                  <li><a href="#scene" className="hover:text-foreground">The scene</a></li>
                  <li><a href="#features" className="hover:text-foreground">Features</a></li>
                  <li><a href="#top-eight" className="hover:text-foreground">Top 8</a></li>
                </ul>
              </div>
              <div>
                <p className="label-eyebrow">Your space</p>
                <ul className="mt-3 space-y-2 text-muted-foreground">
                  <li><Link to={enterHref} className="hover:text-foreground">Your profile</Link></li>
                  <li><Link to={enterHref} className="hover:text-foreground">Bulletins</Link></li>
                  <li><Link to={enterHref} className="hover:text-foreground">Edit layout</Link></li>
                </ul>
              </div>
              <div>
                <p className="label-eyebrow">The fine print</p>
                <ul className="mt-3 space-y-2 text-muted-foreground">
                  <li>No feed ranking</li>
                  <li>No ads, no brands</li>
                  <li>Be normal in the comments</li>
                </ul>
              </div>
            </div>
          </div>
          <div className="mt-12 flex flex-col justify-between gap-3 border-t border-border/60 pt-6 font-mono text-[10px] tracking-[0.1em] text-muted-foreground/70 uppercase sm:flex-row">
            <span>© 2026 myspace — a tribute, not a clone</span>
            <span>best viewed at 1024 × 768, obviously</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
