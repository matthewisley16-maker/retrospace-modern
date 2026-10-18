import { api } from "@/convex/_generated/api";
import { useSession } from "@/lib/session";
import { useProfileSetup } from "@/lib/useProfileSetup";
import { useSubmit } from "@/lib/useSubmit";
import { useMutation } from "convex/react";
import { Suspense, useState } from "react";
import { Link, useNavigate } from "react-router";
import { Box, Btn, Field, Notice, Select, TextInput } from "@/components/retro";
import { MOOD_EMOTICONS, SCENE_CHOICES, sceneLabel } from "@/lib/format";

const USERNAME_RE = /^[a-z0-9_]{3,20}$/;

function SignupInner() {
  const { signIn, signOut, isAuthenticated, profile } = useSession();
  const {
    createProfile,
    busy: setupBusy,
    error: setupError,
    staleSession,
  } = useProfileSetup();
  const updateProfile = useMutation(api.profiles.update);
  const navigate = useNavigate();
  const [step, setStep] = useState<"details" | "code">("details");
  const [username, setUsername] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [mood, setMood] = useState("");
  const [emoticon, setEmoticon] = useState(MOOD_EMOTICONS[0]);
  const [scene, setScene] = useState<string>("emo");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const { busy, error, run } = useSubmit();

  // a signed-in guest without a profile still needs this page
  if (isAuthenticated && profile) navigate("/me", { replace: true });

  const usernameOk = USERNAME_RE.test(username);

  async function submitDetails(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!usernameOk) return;
    const formData = new FormData(event.currentTarget);
    const result = await run(() => signIn("email-otp", formData));
    if (result !== undefined) setStep("code");
  }

  async function verify(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData();
    formData.set("email", email);
    formData.set("code", code);
    const signedIn = await run(() => signIn("email-otp", formData));
    if (signedIn === undefined) return;
    // `signIn` only stores the tokens; the client attaches them on its next
    // render, so createProfile retries until the request is authenticated
    // instead of failing with "Sign in first to create your profile."
    const created = await createProfile({
      username,
      displayName: displayName || username,
    });
    if (created === undefined) return;
    // save the mood, emoticon and scene they picked while signing up
    await run(() =>
      updateProfile({
        moodEmoticon: emoticon,
        headline: mood || undefined,
        scene,
      }),
    );
    navigate("/me", { replace: true });
  }

  async function guest() {
    // Browsing is open to everyone. No session is started and no account row
    // is written — a profile only exists once the email flow completes.
    navigate("/browse", { replace: true });
  }

  return (
    <div style={{ display: "flex", gap: 8, alignItems: "flex-start", flexWrap: "wrap" }}>
      <div style={{ flex: "1 1 420px", minWidth: 280 }}>
        <Box title="Sign up — it takes about 30 seconds">
          {step === "details" ? (
            <form onSubmit={submitDetails}>
              <div className="retro-subbox">
                <b>1. Your profile URL</b>
                <p className="retro-meta" style={{ margin: "3px 0" }}>
                  Your page will live at retrospace.example/profile/<b>username</b>.
                  Letters, numbers and underscores, 3–20 characters.
                </p>
                <Field label="Username">
                  <TextInput
                    value={username}
                    onChange={(event) =>
                      setUsername(
                        event.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ""),
                      )
                    }
                    maxLength={20}
                    required
                    placeholder="xX_razorlip_Xx"
                  />
                </Field>
                {username && !usernameOk ? (
                  <Notice>Usernames need 3–20 lowercase letters, numbers or underscores.</Notice>
                ) : null}
                {usernameOk ? (
                  <div className="retro-ok">
                    Your page: /profile/{username}
                  </div>
                ) : null}
              </div>

              <div className="retro-subbox">
                <b>2. How you introduce yourself</b>
                <Field label="Display name" hint="your name on the site">
                  <TextInput
                    value={displayName}
                    onChange={(event) => setDisplayName(event.target.value)}
                    maxLength={40}
                    placeholder="Nova Reyes"
                  />
                </Field>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  <div style={{ flex: "1 1 140px" }}>
                    <Field label="Mood emoticon">
                      <Select
                        value={emoticon}
                        onChange={(event) => setEmoticon(event.target.value as never)}
                      >
                        {MOOD_EMOTICONS.map((choice) => (
                          <option key={choice} value={choice}>
                            {choice}
                          </option>
                        ))}
                      </Select>
                    </Field>
                  </div>
                  <div style={{ flex: "1 1 160px" }}>
                    <Field label="Your scene">
                      <Select
                        value={scene}
                        onChange={(event) => setScene(event.target.value)}
                      >
                        {SCENE_CHOICES.map((choice) => (
                          <option key={choice} value={choice}>
                            {sceneLabel(choice)}
                          </option>
                        ))}
                      </Select>
                    </Field>
                  </div>
                </div>
                <Field label="Mood line" hint="optional">
                  <TextInput
                    value={mood}
                    onChange={(event) => setMood(event.target.value)}
                    maxLength={120}
                    placeholder="~*~ i'm fine, i promise ~*~"
                  />
                </Field>
              </div>

              <div className="retro-subbox">
                <b>3. Where we send your sign-in code</b>
                <Field label="Email address">
                  <TextInput
                    name="email"
                    type="email"
                    required
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="you@example.com"
                  />
                </Field>
              </div>

              {error ? <Notice>{error}</Notice> : null}

              <Btn type="submit" variant="primary" disabled={busy || !usernameOk}>
                {busy ? "Creating your account…" : "Create my profile"}
              </Btn>{" "}
              <Btn onClick={guest} disabled={busy}>
                Just browse for now
              </Btn>
            </form>
          ) : (
            <form onSubmit={verify}>
              <p style={{ marginTop: 0 }}>
                We emailed a 6 digit code to <b>{email}</b>. Enter it and your
                profile is created.
              </p>
              <Field label="Sign-in code">
                <TextInput
                  value={code}
                  onChange={(event) =>
                    setCode(event.target.value.replace(/\D/g, "").slice(0, 6))
                  }
                  inputMode="numeric"
                  maxLength={6}
                  required
                  style={{ width: 120, letterSpacing: 3 }}
                />
              </Field>
              {error || setupError ? (
                <Notice>{error ?? setupError}</Notice>
              ) : null}
              {staleSession ? (
                <p>
                  <Btn
                    disabled={busy || setupBusy}
                    onClick={() => {
                      void signOut().then(() => setStep("details"));
                    }}
                  >
                    Sign out and start again
                  </Btn>
                </p>
              ) : null}
              <Btn
                type="submit"
                variant="primary"
                disabled={busy || setupBusy || code.length < 6}
              >
                {busy || setupBusy ? "Finishing up…" : "Create my profile"}
              </Btn>{" "}
              <Btn onClick={() => setStep("details")}>Go back</Btn>
            </form>
          )}
        </Box>
      </div>

      <div style={{ flex: "1 1 260px", minWidth: 240 }}>
        <Box title="What you get">
          <ul style={{ margin: "0 0 8px 16px", padding: 0 }}>
            <li>Your own profile page you can decorate completely</li>
            <li>Top 8, comments, testimonials and mail</li>
            <li>Blogs, bulletins, groups and events</li>
            <li>Publish your layout for other members to use</li>
          </ul>
          <p className="retro-meta" style={{ marginBottom: 0 }}>
            Already a member? <Link to="/login">Log in here</Link>. Not ready
            yet? Everything is browsable first — profiles, layouts and previews —
            and nothing is saved until you finish signing up.
          </p>
        </Box>
        <Box title="House rules">
          <p style={{ marginTop: 0 }} className="retro-meta">
            Be normal in the comments. No harassment, no stolen music, no
            scripts in your CSS. Themes are sandboxed and scanned, and anyone can
            report a profile or layout.
          </p>
        </Box>
      </div>
    </div>
  );
}

export default function Signup() {
  return (
    <Suspense fallback={<Box title="Loading">Loading…</Box>}>
      <SignupInner />
    </Suspense>
  );
}
