/**
 * The layout gallery (`/themes`) keeps the site's own starter layouts and the
 * layouts members publish on two clear shelves of the same page:
 * "All layouts", "Community made" and "Site made". Picking a shelf asks the
 * server for that source only and the cards follow.
 */
import { JSDOM } from "jsdom";

const dom = new JSDOM("<!doctype html><html><body></body></html>", {
  url: "https://retrospace.test/themes",
  pretendToBeVisual: true,
});
const g = globalThis as unknown as Record<string, unknown>;
g.window = dom.window;
g.document = dom.window.document;
g.navigator = dom.window.navigator;
g.HTMLElement = dom.window.HTMLElement;
g.HTMLInputElement = dom.window.HTMLInputElement;
g.MouseEvent = dom.window.MouseEvent;
g.Event = dom.window.Event;
g.Node = dom.window.Node;
g.getComputedStyle = dom.window.getComputedStyle;
g.IS_REACT_ACT_ENVIRONMENT = true;

const { test, expect, mock } = await import("bun:test");
const React = (await import("react")).default;
const { act } = await import("react");
const { createRoot } = await import("react-dom/client");
const { MemoryRouter } = await import("react-router");
const { getFunctionName } = await import("convex/server");

const ROWS = [
  {
    _id: "community-1",
    name: "Midnight Member Layout",
    description: "Built by a member.",
    category: "emo",
    tags: ["emo"],
    likeCount: 2,
    favoriteCount: 0,
    installCount: 4,
    published: true,
    staffPick: false,
    version: 1,
    remixOfName: null,
    remixOfCreator: null,
    curator: null,
    owner: { handle: "matt", displayName: "Matt" },
    createdAt: 2,
    updatedAt: 2,
    preview: {},
  },
  {
    _id: "site-1",
    name: "RetroSpace Starter",
    description: "Published by the site.",
    category: "classic",
    tags: ["classic"],
    likeCount: 0,
    favoriteCount: 0,
    installCount: 1,
    published: true,
    staffPick: true,
    version: 1,
    remixOfName: null,
    remixOfCreator: null,
    curator: "RetroSpace",
    owner: null,
    createdAt: 1,
    updatedAt: 1,
    preview: {},
  },
];

const galleryArgs: Record<string, unknown>[] = [];

mock.module("convex/react", () => ({
  useQuery: (ref: unknown, args?: Record<string, unknown>) => {
    const name = getFunctionName(ref as never);
    if (name === "themes:gallery") {
      galleryArgs.push(args ?? {});
      const source = (args?.source as string) ?? "all";
      return ROWS.filter(
        (row) => source === "all" || Boolean(row.curator) === (source === "site"),
      );
    }
    if (name === "themes:categories") {
      return [
        { category: "emo", count: 1 },
        { category: "classic", count: 1 },
      ];
    }
    if (name === "themes:sources") return { all: 2, community: 1, site: 1 };
    return undefined;
  },
  useMutation: () => async () => null,
  useAction: () => async () => null,
  useConvexAuth: () => ({ isAuthenticated: false, isLoading: false }),
}));

mock.module("@/lib/session", () => ({
  useSession: () => ({
    isLoading: false,
    isAuthenticated: false,
    profile: null,
    badges: { notifications: 0, messages: 0, friendRequests: 0 },
    isAdmin: false,
    adminEmail: null,
    siteTheme: "light",
    signIn: async () => {},
    signOut: async () => {},
  }),
  useSignedInProfile: () => null,
}));

const Themes = (await import("@/pages/Themes")).default;

function render() {
  const container = dom.window.document.createElement("div");
  dom.window.document.body.appendChild(container);
  const root = createRoot(container);
  act(() => {
    root.render(
      React.createElement(MemoryRouter, null, React.createElement(Themes)),
    );
  });
  return container;
}

function chip(container: Element, label: string) {
  return [...container.querySelectorAll("button")].find((node) =>
    (node.textContent ?? "").replace(/\s+/g, " ").trim().startsWith(label),
  );
}

test("community layouts and site layouts are separate categories on one page", () => {
  const container = render();

  const all = chip(container, "All layouts");
  const community = chip(container, "Community made");
  const site = chip(container, "Site made");
  expect(all).toBeTruthy();
  expect(community).toBeTruthy();
  expect(site).toBeTruthy();
  // counts come from the catalogue, not from the current query's page
  expect(community?.textContent).toContain("1");
  expect(site?.textContent).toContain("1");
  expect(container.textContent).toContain("Midnight Member Layout");
  expect(container.textContent).toContain("RetroSpace Starter");

  act(() => {
    site!.dispatchEvent(new dom.window.MouseEvent("click", { bubbles: true }));
  });

  // the server was asked for the site shelf, and only site layouts are shown
  expect(galleryArgs.at(-1)?.source).toBe("site");
  expect(container.textContent).toContain("RetroSpace Starter");
  expect(container.textContent).not.toContain("Midnight Member Layout");
  expect(site?.getAttribute("aria-pressed")).toBe("true");

  act(() => {
    community!.dispatchEvent(new dom.window.MouseEvent("click", { bubbles: true }));
  });

  expect(galleryArgs.at(-1)?.source).toBe("community");
  expect(container.textContent).toContain("Midnight Member Layout");
  expect(container.textContent).not.toContain("RetroSpace Starter");

  // back to the whole catalogue
  act(() => {
    all!.dispatchEvent(new dom.window.MouseEvent("click", { bubbles: true }));
  });
  expect(galleryArgs.at(-1)?.source).toBe("all");
  expect(container.textContent).toContain("Midnight Member Layout");
  expect(container.textContent).toContain("RetroSpace Starter");
});
