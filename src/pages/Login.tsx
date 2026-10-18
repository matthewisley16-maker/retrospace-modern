import { useSession } from "@/lib/session";
import { useSubmit } from "@/lib/useSubmit";
import { Suspense, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { Box, Btn, Field, Notice, TextInput } from "@/components/retro";

function resolveReturnTo(value: string | null, fallback = "/me") {
  if (value && value.startsWith("/") && !value.startsWith("//")) return value;
  return fallback;
}

function LoginInner() {
  const { signIn, isAuthenticated } = useSession();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const returnTo = resolveReturnTo(params.get("returnTo"));
  const [step, setStep] = useState<"email" | "code">("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const { busy, error, run } = useSubmit();

  if (isAuthenticated) {
    navigate(returnTo, { replace: true });
  }

  async function sendCode(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const result = await run(
      () => signIn("email-otp", formData),
      undefined,
    );
    if (result !== undefined) setStep("code");
  }

  async function verify(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData();
    formData.set("email", email);
    formData.set("code", code);
    const result = await run(() => signIn("email-otp", formData));
    if (result !== undefined) navigate(returnTo, { replace: true });
  }

  async function guest() {
    const result = await run(() => signIn("anonymous"));
    // a guest still needs to pick a username on the sign-up page
    if (result !== undefined) navigate("/signup", { replace: true });
  }

  return (
    <div
      style={{
        display: "flex",
        gap: 8,
        alignItems: "flex-start",
        flexWrap: "wrap",
      }}
    >
      <div style={{ flex: "1 1 380px", minWidth: 280 }}>
        <Box title="Member Log In">
          {step === "email" ? (
            <form onSubmit={sendCode}>
              <p style={{ marginTop: 0 }}>
                Enter your email address and we will send you a 6 digit sign-in
                code. New here? The same box creates your profile.
              </p>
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
              {error ? <Notice>{error}</Notice> : null}
              <div style={{ marginTop: 6 }}>
                <Btn type="submit" variant="primary" disabled={busy}>
                  {busy ? "Sending code…" : "Send my sign-in code"}
                </Btn>{" "}
                <Btn onClick={guest} disabled={busy}>
                  Skip it — continue as guest
                </Btn>
              </div>
            </form>
          ) : (
            <form onSubmit={verify}>
              <p style={{ marginTop: 0 }}>
                We sent a 6 digit code to <b>{email}</b>. It expires in 15
                minutes.
              </p>
              <Field label="Sign-in code" hint="6 digits from the email">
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
              {error ? <Notice>{error}</Notice> : null}
              <div style={{ marginTop: 6 }}>
                <Btn type="submit" variant="primary" disabled={busy || code.length < 6}>
                  {busy ? "Checking…" : "Log me in"}
                </Btn>{" "}
                <Btn onClick={() => setStep("email")}>Use a different email</Btn>
              </div>
            </form>
          )}
        </Box>
      </div>

      <div style={{ flex: "1 1 260px", minWidth: 240 }}>
        <Box title="Why log in?">
          <ul style={{ margin: "0 0 8px 16px", padding: 0 }}>
            <li>See your friends' comments and mail</li>
            <li>Arrange your Top 8</li>
            <li>Save and publish your own layouts</li>
            <li>Use the AI profile designer</li>
          </ul>
          <p className="retro-meta" style={{ marginBottom: 0 }}>
            No password to remember: we email you a code. Guests can look
            around, but their profile lives on this device only.
          </p>
        </Box>
        <Box title="Trouble signing in?">
          <p style={{ marginTop: 0 }} className="retro-meta">
            Codes can take a minute to arrive. Check the spam folder too. Still
            stuck? Use the guest option — you can add an email later from your
            account settings.
          </p>
          <Link to="/learn">New to all of this? Read the beginner guide →</Link>
        </Box>
      </div>
    </div>
  );
}

export default function Login() {
  return (
    <Suspense fallback={<Box title="Loading">Loading…</Box>}>
      <LoginInner />
    </Suspense>
  );
}

