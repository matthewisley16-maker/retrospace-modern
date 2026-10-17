import { Wordmark } from "@/components/social";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { useAuth } from "@/hooks/use-auth";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Ghost,
  Loader2,
  Lock,
  Mail,
  Music2,
} from "lucide-react";
import { Suspense, useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";

interface AuthProps {
  redirectAfterAuth?: string;
}

function resolveRedirectAfterAuth(
  returnTo: string | null,
  fallback = "/dashboard",
) {
  if (returnTo?.startsWith("/") && !returnTo.startsWith("//")) {
    return returnTo;
  }
  return fallback;
}

function Auth({ redirectAfterAuth }: AuthProps = {}) {
  const { isLoading: authLoading, isAuthenticated, signIn } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = resolveRedirectAfterAuth(
    searchParams.get("returnTo"),
    redirectAfterAuth,
  );
  const [step, setStep] = useState<"signIn" | { email: string }>("signIn");
  const [otp, setOtp] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      navigate(redirect);
    }
  }, [authLoading, isAuthenticated, navigate, redirect]);

  const handleEmailSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsLoading(true);
    setError(null);
    try {
      const formData = new FormData(event.currentTarget);
      await signIn("email-otp", formData);
      setStep({ email: formData.get("email") as string });
      setIsLoading(false);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to send verification code. Please try again.",
      );
      setIsLoading(false);
    }
  };

  const handleOtpSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsLoading(true);
    setError(null);
    try {
      const formData = new FormData(event.currentTarget);
      await signIn("email-otp", formData);
      navigate(redirect);
    } catch {
      setError("That code didn't work. Check your inbox and try again.");
      setIsLoading(false);
      setOtp("");
    }
  };

  const handleGuestLogin = async () => {
    setIsLoading(true);
    setError(null);
    try {
      await signIn("anonymous");
      navigate(redirect);
    } catch (err) {
      setError(
        `Failed to sign in as guest: ${
          err instanceof Error ? err.message : "Unknown error"
        }`,
      );
      setIsLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col lg:flex-row">
      {/* brand panel */}
      <aside className="relative hidden overflow-hidden border-r border-border/60 lg:flex lg:w-[46%] lg:flex-col lg:justify-between">
        <div className="absolute inset-0 scene-grid opacity-40 [mask-image:radial-gradient(ellipse_at_30%_20%,black,transparent_85%)]" />
        <div className="absolute -top-24 -left-24 size-96 rounded-full bg-primary/15 blur-[100px]" />
        <div className="absolute right-0 bottom-0 size-80 rounded-full bg-ice/10 blur-[100px]" />

        <div className="relative p-10">
          <Link to="/">
            <Wordmark />
          </Link>
          <p className="mt-16 max-w-md font-display text-4xl leading-[1.08] tracking-tight italic">
            Your profile is a love letter to everyone you've ever been.
          </p>
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-muted-foreground">
            Sign in to pick your scene, set your song, curate the Top 8 and
            leave something unhinged on a friend's wall.
          </p>

          <div className="mt-12 max-w-sm rounded-2xl border border-border/70 bg-card/70 p-4">
            <div className="flex items-center gap-3">
              <span className="flex size-9 items-center justify-center rounded-full bg-primary/15 text-primary">
                <Music2 className="size-4" />
              </span>
              <div>
                <p className="font-mono text-[9px] tracking-[0.16em] text-muted-foreground uppercase">
                  currently playing everywhere
                </p>
                <p className="text-sm font-medium">Helena — My Chemical Romance</p>
              </div>
            </div>
            <p className="mt-3 border-t border-border/60 pt-3 text-xs text-muted-foreground">
              “so long and goodnight” · 12 comments
            </p>
          </div>
        </div>

        <div className="relative flex items-center gap-3 border-t border-border/60 p-10 font-mono text-[10px] tracking-[0.12em] text-muted-foreground uppercase">
          <span className="size-1.5 rounded-full bg-acid" />
          10 profiles online · no algorithm in sight
        </div>
      </aside>

      {/* form side */}
      <main className="relative flex flex-1 items-center justify-center px-5 py-14">
        <div className="absolute inset-x-0 top-0 flex items-center justify-between p-5 lg:hidden">
          <Link to="/">
            <Wordmark />
          </Link>
          <Button asChild variant="ghost" size="sm">
            <Link to="/">Back</Link>
          </Button>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-[400px]"
        >
          <Link
            to="/"
            className="mb-8 inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.14em] text-muted-foreground uppercase transition hover:text-foreground"
          >
            <ArrowLeft className="size-3" />
            back to the scene
          </Link>

          {step === "signIn" ? (
            <>
              <span className="inline-flex items-center gap-2 rounded-full border border-border/80 bg-white/[0.03] px-3 py-1.5 font-mono text-[10px] tracking-[0.16em] text-muted-foreground uppercase">
                <span className="size-1 rounded-full bg-primary" />
                member sign in
              </span>
              <h1 className="mt-5 text-3xl font-semibold tracking-[-0.03em]">
                Welcome back to{" "}
                <span className="font-display italic text-primary">your page.</span>
              </h1>
              <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                Enter your email and we'll send a six-digit code. New here? Same
                door — your profile gets created on the way in.
              </p>

              <form onSubmit={handleEmailSubmit} className="mt-8 space-y-3">
                <label
                  htmlFor="email"
                  className="font-mono text-[10px] tracking-[0.14em] text-muted-foreground uppercase"
                >
                  email address
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@somewhere.old"
                    required
                    disabled={isLoading}
                    className="h-11 border-white/10 bg-black/25 pl-9 text-sm"
                  />
                </div>
                <Button
                  type="submit"
                  disabled={isLoading}
                  className="h-11 w-full gap-2 rounded-lg"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="size-4 animate-spin" />
                      Sending code…
                    </>
                  ) : (
                    <>
                      Send my code
                      <ArrowRight className="size-4" />
                    </>
                  )}
                </Button>
              </form>

              <div className="my-6 flex items-center gap-3">
                <span className="h-px flex-1 bg-border" />
                <span className="font-mono text-[9px] tracking-[0.18em] text-muted-foreground uppercase">
                  or
                </span>
                <span className="h-px flex-1 bg-border" />
              </div>

              <Button
                type="button"
                variant="outline"
                className="h-11 w-full gap-2 border-white/12 bg-transparent text-sm hover:bg-white/5"
                onClick={handleGuestLogin}
                disabled={isLoading}
              >
                <Ghost className="size-4" />
                Slip in as a guest
              </Button>
              <p className="mt-3 text-center text-[11px] leading-relaxed text-muted-foreground/70">
                Guest profiles live on this device until you add an email. No
                password, no newsletter, no “hey” from a brand.
              </p>

              {error && (
                <p className="mt-4 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
                  {error}
                </p>
              )}
            </>
          ) : (
            <>
              <span className="inline-flex items-center gap-2 rounded-full border border-border/80 bg-white/[0.03] px-3 py-1.5 font-mono text-[10px] tracking-[0.16em] text-muted-foreground uppercase">
                <Lock className="size-3" />
                check your inbox
              </span>
              <h1 className="mt-5 text-3xl font-semibold tracking-[-0.03em]">
                One code and{" "}
                <span className="font-display italic text-primary">you're in.</span>
              </h1>
              <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                We sent a six-digit code to{" "}
                <span className="text-foreground">{step.email}</span>. It expires
                in ten minutes.
              </p>

              <form onSubmit={handleOtpSubmit} className="mt-8">
                <input type="hidden" name="email" value={step.email} />
                <input type="hidden" name="code" value={otp} />

                <div className="flex justify-center">
                  <InputOTP
                    value={otp}
                    onChange={setOtp}
                    maxLength={6}
                    disabled={isLoading}
                    onKeyDown={(event) => {
                      if (
                        event.key === "Enter" &&
                        otp.length === 6 &&
                        !isLoading
                      ) {
                        const form = (event.target as HTMLElement).closest("form");
                        form?.requestSubmit();
                      }
                    }}
                  >
                    <InputOTPGroup className="gap-2">
                      {Array.from({ length: 6 }).map((_, index) => (
                        <InputOTPSlot
                          key={index}
                          index={index}
                          className="size-10 rounded-lg border-white/12 bg-black/25 text-base sm:size-11"
                        />
                      ))}
                    </InputOTPGroup>
                  </InputOTP>
                </div>

                {error && (
                  <p className="mt-4 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-center text-xs text-destructive">
                    {error}
                  </p>
                )}

                <Button
                  type="submit"
                  className="mt-6 h-11 w-full gap-2 rounded-lg"
                  disabled={isLoading || otp.length !== 6}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="size-4 animate-spin" />
                      Verifying…
                    </>
                  ) : (
                    <>
                      Enter the scene
                      <ArrowRight className="size-4" />
                    </>
                  )}
                </Button>

                <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground">
                  <button
                    type="button"
                    onClick={() => setStep("signIn")}
                    className="transition hover:text-foreground"
                  >
                    Use a different email
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep("signIn")}
                    className="transition hover:text-foreground"
                  >
                    Resend code
                  </button>
                </div>
              </form>
            </>
          )}

          <div className="mt-12 border-t border-border/60 pt-5 font-mono text-[9px] leading-relaxed tracking-[0.1em] text-muted-foreground/60 uppercase">
            by continuing you agree to be normal in the comments · secured by
            freebuff.com
          </div>
        </motion.div>
      </main>
    </div>
  );
}

export default function AuthPage(props: AuthProps) {
  return (
    <Suspense>
      <Auth {...props} />
    </Suspense>
  );
}
