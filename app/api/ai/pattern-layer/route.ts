import { NextResponse } from "next/server";
import { buildCanvasContext } from "@/lib/aiContext";
import { generateMarkdownFromOpenAI } from "@/lib/openai";
import { getServerNodes } from "@/lib/serverNodes";
import type { ZoneId } from "@/types/atlas";
import type { CanvasNode } from "@/types/node";

type PatternLayerAction =
  | "summarize"
  | "extract-patterns"
  | "suggest-next-moves"
  | "generate-post-draft";

type PatternLayerRequest = {
  action: PatternLayerAction;
  zoneId: ZoneId;
  nodes?: CanvasNode[];
};

const prompts: Record<PatternLayerAction, string> = {
  summarize:
    "Summarize this canvas with a quiet editorial voice. Return markdown with: Overview, Strong Signals, Open Questions.",
  "extract-patterns":
    "Extract recurring patterns from this canvas. Return markdown with: Patterns, Evidence, Tensions.",
  "suggest-next-moves":
    "Suggest concrete next moves for this zone. Return markdown with: Next Moves, Small Experiments, What To Watch.",
  "generate-post-draft":
    "Generate a thoughtful post draft from this canvas. Return markdown with: Draft, Hook Options, Notes.",
};

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as PatternLayerRequest;
    const nodes = await getServerNodes(body.zoneId, body.nodes ?? []);
    const context = buildCanvasContext(body.zoneId, nodes);

    const markdown = await generateMarkdownFromOpenAI({
      system:
        "You are Pattern Layer for Pattern Atlas. Be concise, specific, and calm. Do not invent facts beyond the canvas context. Return structured markdown only.",
      user: `${prompts[body.action]}\n\nCanvas context:\n${context}`,
    });

    return NextResponse.json({ markdown });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Pattern Layer request failed.",
      },
      { status: 500 },
    );
  }
}
