"use client";

import { useMemo, useState } from "react";
import { compactNode, contentToText } from "@/lib/aiContext";
import type { ZoneId } from "@/types/atlas";
import type { CanvasNode } from "@/types/node";

type AIPanelMode = "canvas" | "selected";
type CanvasAction =
  | "summarize"
  | "extract-patterns"
  | "suggest-next-moves"
  | "generate-post-draft";

type AIPanelProps = {
  zoneId: ZoneId;
  nodes: CanvasNode[];
  selectedNode: CanvasNode | null;
};

const canvasActions: Array<{
  id: CanvasAction;
  label: string;
}> = [
  { id: "summarize", label: "Summarize Canvas" },
  { id: "extract-patterns", label: "Extract Patterns" },
  { id: "suggest-next-moves", label: "Suggest Next Moves" },
  { id: "generate-post-draft", label: "Generate Post Draft" },
];

export function AIPanel({ zoneId, nodes, selectedNode }: AIPanelProps) {
  const [mode, setMode] = useState<AIPanelMode>("canvas");
  const [markdown, setMarkdown] = useState("");
  const [question, setQuestion] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const activeMode = selectedNode ? mode : "canvas";

  const selectedPreview = useMemo(() => {
    if (!selectedNode) {
      return "";
    }

    return compactNode(selectedNode);
  }, [selectedNode]);

  async function runCanvasAction(action: CanvasAction) {
    setIsLoading(true);
    setError("");

    try {
      const response = await fetch("/api/ai/pattern-layer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, zoneId, nodes }),
      });
      const data = (await response.json()) as {
        markdown?: string;
        error?: string;
      };

      if (!response.ok) {
        throw new Error(data.error || "AI request failed.");
      }

      setMarkdown(data.markdown ?? "");
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "AI request failed.",
      );
    } finally {
      setIsLoading(false);
    }
  }

  async function askSelectedCard() {
    if (!selectedNode || !question.trim()) {
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const response = await fetch("/api/ai/card-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          zoneId,
          selectedNode,
          nodes,
          message: question,
        }),
      });
      const data = (await response.json()) as {
        markdown?: string;
        error?: string;
      };

      if (!response.ok) {
        throw new Error(data.error || "Selected card chat failed.");
      }

      setMarkdown(data.markdown ?? "");
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Selected card chat failed.",
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <aside className="fixed bottom-0 right-0 top-14 z-20 w-[320px] border-l border-[#ddd7cc] bg-[#fbfaf8]/96 px-4 py-4 text-[#28241f] backdrop-blur">
      <div className="flex h-full flex-col">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="font-serif text-[16px] leading-tight">
              Pattern Layer
            </h2>
            <p className="mt-1 text-[11px] leading-4 text-[#81796d]">
              Work with the current zone.
            </p>
          </div>
          <span className="text-[10px] uppercase tracking-[0.16em] text-[#9b9488]">
            v0
          </span>
        </div>

        <div className="mt-4 grid grid-cols-2 border border-[#d8d1c4]">
          <button
            type="button"
            onClick={() => setMode("canvas")}
            className={`h-8 text-[12px] transition ${
              activeMode === "canvas"
                ? "bg-[#eee8dd] text-[#26231f]"
                : "bg-[#fffdfa] text-[#81796d] hover:bg-[#f3efe7]"
            }`}
          >
            Canvas
          </button>
          <button
            type="button"
            onClick={() => selectedNode && setMode("selected")}
            disabled={!selectedNode}
            className={`h-8 border-l border-[#d8d1c4] text-[12px] transition ${
              activeMode === "selected"
                ? "bg-[#eee8dd] text-[#26231f]"
                : "bg-[#fffdfa] text-[#81796d] hover:bg-[#f3efe7] disabled:text-[#bbb4aa]"
            }`}
          >
            Selected Card
          </button>
        </div>

        {activeMode === "canvas" ? (
          <div className="mt-4 space-y-2">
            {canvasActions.map((action) => (
              <button
                key={action.id}
                type="button"
                onClick={() => runCanvasAction(action.id)}
                disabled={isLoading}
                className="block h-8 w-full rounded-sm border border-[#d8d1c4] bg-[#fffdfa] px-3 text-left text-[12px] text-[#292621] transition hover:bg-white disabled:text-[#aaa49b]"
              >
                {action.label}
              </button>
            ))}
          </div>
        ) : (
          <div className="mt-4">
            {selectedNode && (
              <div className="border border-[#ded8ce] bg-[#fffdfa] p-3">
                <p className="text-[10px] uppercase tracking-[0.16em] text-[#918b80]">
                  {selectedNode.type}
                </p>
                <p className="mt-2 line-clamp-6 whitespace-pre-wrap text-[12px] leading-5 text-[#3b3731]">
                  {contentToText(selectedNode)}
                </p>
                {selectedNode.type === "image" && (
                  <p className="mt-2 text-[11px] leading-4 text-[#81796d]">
                    Image understanding is not implemented yet. I can use the
                    file name, URL, alt text, and surrounding cards.
                  </p>
                )}
              </div>
            )}
            <textarea
              value={question}
              onChange={(event) => setQuestion(event.target.value)}
              className="mt-3 block min-h-[96px] w-full resize-none rounded-sm border border-[#d8d1c4] bg-[#fffdfa] px-3 py-2 text-[12px] leading-5 text-[#292621] outline-none placeholder:text-[#aaa49b] focus:ring-2 focus:ring-[#b8ad9a]"
              placeholder="Ask about this card..."
            />
            <button
              type="button"
              onClick={askSelectedCard}
              disabled={isLoading || !question.trim()}
              className="mt-2 h-8 w-full rounded-sm border border-[#d8d1c4] bg-[#fffdfa] px-3 text-left text-[12px] text-[#292621] transition hover:bg-white disabled:text-[#aaa49b]"
            >
              Ask Selected Card
            </button>
          </div>
        )}

        <div className="mt-4 min-h-0 flex-1 overflow-auto border-t border-[#e5ded3] pt-4">
          {isLoading && (
            <p className="text-[12px] leading-5 text-[#81796d]">Thinking...</p>
          )}
          {error && (
            <p className="whitespace-pre-wrap text-[12px] leading-5 text-[#7d3d32]">
              {error}
            </p>
          )}
          {!isLoading && !error && markdown && (
            <div className="whitespace-pre-wrap text-[12px] leading-5 text-[#292621]">
              {markdown}
            </div>
          )}
          {!isLoading && !error && !markdown && (
            <p className="text-[12px] leading-5 text-[#81796d]">
              Choose an action, or select a card and ask a focused question.
            </p>
          )}
        </div>

        {selectedNode && (
          <p className="mt-3 hidden text-[10px] leading-4 text-[#aaa49b]">
            {selectedPreview}
          </p>
        )}
      </div>
    </aside>
  );
}
