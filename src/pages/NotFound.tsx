import { Box, BtnLink } from "@/components/retro";
import { Link } from "react-router";

export default function NotFound() {
  return (
    <div>
      <Box title="404 — page not found">
        <div style={{ padding: 6 }}>
          <p style={{ marginTop: 0, fontSize: 14, fontWeight: "bold" }}>
            This page has left the scene.
          </p>
          <p style={{ marginTop: 0 }}>
            Either the link is broken, or someone deleted their profile in a
            dramatic moment. It happens.
          </p>
          <p className="retro-meta">
            Error 404 · the page you asked for does not exist on RetroSpace.
          </p>
          <div style={{ display: "flex", gap: 4, flexWrap: "wrap", marginTop: 6 }}>
            <BtnLink to="/" variant="primary" small>
              Back to home
            </BtnLink>
            <BtnLink to="/browse" small>
              Browse members
            </BtnLink>
            <BtnLink to="/themes" small>
              Layout gallery
            </BtnLink>
          </div>
          <p style={{ marginBottom: 0, marginTop: 8 }}>
            Looking for a specific person? Try{" "}
            <Link to="/search">searching for them</Link>.
          </p>
        </div>
      </Box>
    </div>
  );
}
