"use node";

import { v } from "convex/values";
import { action } from "./_generated/server";
import { internal } from "./_generated/api";
import { aiConfigured, complete } from "./lib/vly";
import {
  FONT_CHOICES,
  PRESETS,
  SECTION_KEYS,
  THEME_CATEGORIES,
  buildThemeCss,
  defaultSettings,
  mergeSettings,
  normalizeSettings,
  type ThemeSettings,
} from "./lib/themeCore";

const SETTINGS_SHAPE = `{
  "background": { "color": "#rrggbb", "imageUrl": "https://... or empty", "repeat": "repeat|repeat-x|repeat-y|no-repeat", "size": "auto|cover|contain", "attachment": "scroll|fixed", "position": "left top|center top|right top|left center|center center|right center|left bottom|center bottom|right bottom", "overlay": 0-90 },
  "colors": { "text": "#rrggbb", "heading": "#rrggbb", "link": "#rrggbb", "linkHover": "#rrggbb", "muted": "#rrggbb", "boxBg": "#rrggbb or rgba(...)", "boxBorder": "#rrggbb", "headerText": "#rrggbb", "headerFrom": "#rrggbb", "headerTo": "#rrggbb" },
  "fonts": { "body": "<one of the allowed fonts>", "heading": "<one of the allowed fonts>", "size": 9-18 },
  "boxes": { "radius": 0-40, "borderWidth": 0-8, "borderStyle": "solid|dashed|dotted|double", "shadow": true|false },
  "banner": { "imageUrl": "https://... or empty", "height": 40-400, "title": "text on the banner", "titleColor": "#rrggbb", "titleFont": "<allowed font>", "align": "left|center|right" },
  "profilePic": { "border": "#rrggbb", "rounded": true|false, "size": 80-320, "position": "left|right|center" },
  "layout": { "columns": 1, "showContactBox": true, "showMoodEmoticon": true },
  "musicPlayer": { "skin": "classic|neon|goth|pixel|glitter|hidden", "position": "top|left|right", "label": "text" },
  "decorations": [ { "id": "d1", "kind": "emoji|image", "value": "heart|sparkle|star|moon|flower|rose|bfly|bat|bolt|invader|skull|bow|berry|cherry|cloud|rainbow|fern|fairy|guitar|phones|stick|clip|snip|crayon|nite or https://...", "x": 0-100, "y": 0-100, "size": 8-400, "rotate": -360 to 360, "opacity": 0.05-1, "animation": "none|float|spin|sparkle" } ],
  "effects": { "glitterText": true|false, "sparkleTrail": true|false, "fallingHearts": true|false, "glowBorders": true|false, "marqueeMood": true|false },
  "advancedCss": "optional extra CSS, scoped automatically"
}`;

const RULES = `Rules you must follow:
- Reply with a single JSON object and nothing else. No commentary outside the JSON.
- Only use the fields shown in the shape. Never invent new fields.
- Colours must be hex (#rrggbb) or rgba(). Images must be https:// links. Emoji are allowed as decorations.
- Never include <script>, iframes, javascript:, @import, or any HTML in any value.
- Choose font values only from this list: ${FONT_CHOICES.join(" | ")}
- Keep the arrangement close to the classic 2005-2009 profile look unless asked otherwise.`;

function extractJson(text: string): Record<string, unknown> | null {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1] : text;
  const start = candidate.indexOf("{");
  const end = candidate.lastIndexOf("}");
  if (start < 0 || end <= start) return null;
  try {
    const parsed = JSON.parse(candidate.slice(start, end + 1)) as Record<string, unknown>;
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch {
    return null;
  }
}

function asSettings(value: unknown, base: ThemeSettings): ThemeSettings {
  if (!value || typeof value !== "object") return base;
  const patch = { ...(value as Record<string, unknown>) };
  // never let the model reorder sections or force a column count we can't draw
  if (patch.layout && typeof patch.layout === "object") {
    const layout = patch.layout as Record<string, unknown>;
    delete layout.order;
    delete layout.columns;
  }
  delete patch.version;
  return normalizeSettings(mergeSettings(base, patch as never));
}

export const status = action({
  args: {},
  handler: async () => ({ configured: aiConfigured() }),
});

/**
 * Generates a complete theme from a plain-language description, optionally
 * using images the member picked from image search or uploaded themselves.
 */
export const generateTheme = action({
  args: {
    prompt: v.string(),
    images: v.optional(v.array(v.string())),
    base: v.optional(v.any()),
    category: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const me = await ctx.runQuery(internal.aiHelpers.viewer, {});
    if (!me) throw new Error("Sign in to use the AI designer.");
    await ctx.runMutation(internal.aiHelpers.noteCall, {
      profileId: me._id,
      kind: "theme",
    });
    if (!aiConfigured()) {
      throw new Error(
        "AI is not configured on this deployment (VLY_INTEGRATION_KEY is missing). Use the preset themes and the visual editor instead.",
      );
    }

    const base = normalizeSettings(args.base ?? me.themeSettings ?? defaultSettings());
    const prompt = args.prompt.trim().slice(0, 800);
    if (prompt.length < 4) throw new Error("Describe the look you want.");

    const imageList = (args.images ?? []).slice(0, 6).filter(Boolean);
    const userMessage = [
      `Member request: ${prompt}`,
      args.category ? `Preferred category: ${args.category}` : "",
      imageList.length
        ? `Use these images where they fit (background, banner, decorations):\n${imageList.join("\n")}`
        : "",
      `Current settings (merge your changes onto these):\n${JSON.stringify(base)}`,
      `Also suggest a name, a one-line description, a category from ${THEME_CATEGORIES.join("/")} and up to 4 tags.`,
      `Return JSON shaped like: { "name": "", "description": "", "category": "", "tags": [], "reply": "one friendly sentence", "settings": ${SETTINGS_SHAPE} }`,
    ]
      .filter(Boolean)
      .join("\n\n");

    const raw = await complete(
      [
        {
          role: "system",
          content: `You are the RetroSpace profile designer: you build authentic 2005-2009 social profile themes.\n${RULES}`,
        },
        { role: "user", content: userMessage },
      ],
      { temperature: 0.75, maxTokens: 2400 },
    );

    const parsed = extractJson(raw);
    if (!parsed) {
      throw new Error(
        "The AI answered in a format we could not read. Try rephrasing your request.",
      );
    }
    const settings = asSettings(parsed.settings, base);
    const css = buildThemeCss(settings, settings.advancedCss);

    const category = THEME_CATEGORIES.includes(String(parsed.category) as never)
      ? String(parsed.category)
      : (args.category ?? "classic");

    await ctx.runMutation(internal.aiHelpers.log, {
      profileId: me._id,
      role: "user",
      content: `Generate a theme: ${prompt}`,
    });
    await ctx.runMutation(internal.aiHelpers.log, {
      profileId: me._id,
      role: "assistant",
      content: String(parsed.reply ?? "Here's your new layout."),
    });

    return {
      reply: String(parsed.reply ?? "Here's your new layout."),
      name: String(parsed.name ?? "AI layout").slice(0, 60),
      description: String(parsed.description ?? "").slice(0, 400),
      category,
      tags: Array.isArray(parsed.tags)
        ? parsed.tags.slice(0, 4).map((tag) => String(tag).slice(0, 20))
        : [],
      settings,
      css,
    };
  },
});

/**
 * The conversation assistant. Four modes:
 *  - do    : edits the profile for you
 *  - teach : explains what to change, step by step
 *  - show  : walks through the visual editor
 *  - code  : writes the CSS
 */
export const assistant = action({
  args: {
    prompt: v.string(),
    mode: v.optional(v.string()),
    base: v.optional(v.any()),
  },
  handler: async (ctx, args) => {
    const me = await ctx.runQuery(internal.aiHelpers.viewer, {});
    if (!me) throw new Error("Sign in to chat with the designer.");
    await ctx.runMutation(internal.aiHelpers.noteCall, {
      profileId: me._id,
      kind: "assistant",
    });
    if (!aiConfigured()) {
      throw new Error(
        "AI is not configured on this deployment (VLY_INTEGRATION_KEY is missing). The presets, image search and the visual editor all work without it.",
      );
    }

    const mode = ["do", "teach", "show", "code"].includes(args.mode ?? "")
      ? (args.mode as "do" | "teach" | "show" | "code")
      : "do";
    const base = normalizeSettings(args.base ?? me.themeSettings ?? defaultSettings());
    const prompt = args.prompt.trim().slice(0, 800);
    if (prompt.length < 2) throw new Error("Ask a question or describe a change.");

    const history = await ctx.runQuery(internal.aiHelpers.history, {
      profileId: me._id,
    });

    const modeInstruction: Record<string, string> = {
      do: `Make the change. Return "settings" containing the full updated settings object and a short "reply" describing what you changed.`,
      teach: `Do NOT change anything. Explain in simple language, step by step, how the member can make this change themselves. Put the steps in a "steps" array of short strings and leave "settings" out.`,
      show: `Do NOT change anything. Give numbered instructions that name the real controls the member can see: the simple editor tabs (Start here, Presets, Background, Colours, Text & fonts, Boxes, Banner & photo, Layout, Music player, Decorations, Effects, Find images), the AI designer tab itself, or the code editor tabs (My CSS, My HTML). Put them in "steps" and leave "settings" out.`,
      code: `Write scoped CSS for the change. Put it in "css" (plain CSS, no <style> tags, no @import) and explain briefly in "reply". Also return the same CSS inside settings.advancedCss so the change sticks.`,
    };

    const userMessage = [
      `Member message: ${prompt}`,
      `Mode: ${mode}. ${modeInstruction[mode]}`,
      `Current settings:\n${JSON.stringify(base)}`,
      `Classic profile sections you can reference: ${SECTION_KEYS.join(", ")}.`,
      `Presets available in the editor: ${PRESETS.map((preset) => preset.name).join(", ")}.`,
      `Reply with JSON like: { "reply": "", "steps": [], "css": "", "settings": ${SETTINGS_SHAPE} }`,
    ].join("\n\n");

    const raw = await complete(
      [
        {
          role: "system",
          content: `You are the RetroSpace profile designer, a patient teacher for people who have never written HTML or CSS. You explain things in plain, friendly language and you never use jargon without defining it.\n${RULES}`,
        },
        ...history.slice(-6).map((entry) => ({
          role: entry.role,
          content: entry.content,
        })),
        { role: "user", content: userMessage },
      ],
      { temperature: 0.6, maxTokens: 2000 },
    );

    const parsed = extractJson(raw);
    const replyText = parsed
      ? String(parsed.reply ?? "")
      : raw.slice(0, 1200);

    let settings: ThemeSettings | null = null;
    let css = "";
    if (parsed && mode !== "teach") {
      settings = parsed.settings ? asSettings(parsed.settings, base) : base;
      if (typeof parsed.css === "string" && parsed.css.trim()) {
        settings = normalizeSettings({
          ...settings,
          advancedCss: `${settings.advancedCss}\n${parsed.css}`.trim(),
        });
      }
      css = buildThemeCss(settings, settings.advancedCss);
    }

    await ctx.runMutation(internal.aiHelpers.log, {
      profileId: me._id,
      role: "user",
      content: prompt,
    });
    await ctx.runMutation(internal.aiHelpers.log, {
      profileId: me._id,
      role: "assistant",
      content: replyText || "Done.",
    });

    return {
      mode,
      reply: replyText || "Done.",
      steps: parsed && Array.isArray(parsed.steps)
        ? parsed.steps.slice(0, 10).map((step) => String(step).slice(0, 240))
        : [],
      css,
      settings,
    };
  },
});
