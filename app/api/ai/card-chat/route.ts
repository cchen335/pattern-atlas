import { NextResponse } from "next/server";
import { buildCanvasContext, compactNode } from "@/lib/aiContext";
import { generateMarkdownFromOpenAI } from "@/lib/openai";
import { getServerNodes } from "@/lib/serverNodes";
import type { ZoneId } from "@/types/atlas";
import type { CanvasNode } from "@/types/node";

type CardChatRequest = {
  zoneId: ZoneId;
  selectedNode: CanvasNode;
  message: string;
  nodes?: CanvasNode[];
};

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as CardChatRequest;
    const nodes = await getServerNodes(body.zoneId, body.nodes ?? []);
    const nearbyNodes = nodes
      .filter((node) => node.id !== body.selectedNode.id)
      .sort(
        (a, b) =>
          distance(a, body.selectedNode) - distance(b, body.selectedNode),
      )
      .slice(0, 6);

    const imageNote =
      body.selectedNode.type === "image"
        ? "\n\nNote: image understanding is not implemented yet. Use only the image file name, URL, alt text, and surrounding canvas context."
        : "";

    const markdown = await generateMarkdownFromOpenAI({
      system:
        "You are Pattern Layer for Pattern Atlas. Answer about the selected card using the provided context. Be concise, grounded, and practical. Return markdown only.",
      user: [
        `Zone: ${body.zoneId}`,
        "",
        "Selected card:",
        compactNode(body.selectedNode),
        imageNote,
        "",
        "Nearby/current canvas context:",
        buildCanvasContext(body.zoneId, nearbyNodes),
        "",
        `User question: ${body.message}`,
      ].join("\n"),
    });

    return NextResponse.json({ markdown });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Selected card chat failed.",
      },
      { status: 500 },
    );
  }
}

function distance(a: CanvasNode, b: CanvasNode) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}
