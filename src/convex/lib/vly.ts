"use node";

import { createVlyIntegrations } from "@vly-ai/integrations";

type ChatMessage = { role: "system" | "user" | "assistant"; content: string };

let cached: ReturnType<typeof createVlyIntegrations> | null = null;

export function aiConfigured(): boolean {
  return Boolean(process.env.VLY_INTEGRATION_KEY);
}

function client() {
  const key = process.env.VLY_INTEGRATION_KEY;
  if (!key) return null;
  if (!cached) {
    cached = createVlyIntegrations({ deploymentToken: key, debug: false });
  }
  return cached;
}

/**
 * Single place where the profile assistant talks to a model. Configured
 * automatically by the project's integration key — no extra secrets needed.
 */
export async function complete(
  messages: ChatMessage[],
  options: { model?: string; temperature?: number; maxTokens?: number } = {},
): Promise<string> {
  const vly = client();
  if (!vly) {
    throw new Error(
      "AI is not configured on this deployment: VLY_INTEGRATION_KEY is missing. The visual editor and presets still work without it.",
    );
  }
  const response = await vly.ai.completion({
    model: options.model ?? "gpt-4o-mini",
    messages,
    temperature: options.temperature ?? 0.6,
    maxTokens: options.maxTokens ?? 1800,
  });
  if (!response.success || !response.data) {
    throw new Error(
      response.error ?? "The AI service did not answer. Try again in a moment.",
    );
  }
  const content = response.data.choices?.[0]?.message?.content;
  if (!content) {
    throw new Error("The AI service returned an empty answer. Try again.");
  }
  return content;
}
