"use client";

import { useRef, useState } from "react";
import type {
  CanvasNode,
  ImageNodeContent,
  LinkNodeContent,
  NodeContent,
  PersonNodeContent,
  TextNodeContent,
} from "@/types/node";

type DraggableCardProps = {
  node: CanvasNode;
  isSelected: boolean;
  zoom: number;
  onMove: (id: string, position: { x: number; y: number }) => void;
  onUpdateContent: (id: string, content: NodeContent) => void;
  onDelete: (id: string) => void;
  onSelect: (id: string) => void;
};

export function DraggableCard({
  node,
  isSelected,
  zoom,
  onMove,
  onUpdateContent,
  onDelete,
  onSelect,
}: DraggableCardProps) {
  const [isDragging, setIsDragging] = useState(false);
  const dragOffset = useRef({ x: 0, y: 0 });

  function handlePointerDown(event: React.PointerEvent<HTMLDivElement>) {
    const target = event.target as HTMLElement;
    const canvas = event.currentTarget.closest<HTMLElement>(
      '[data-canvas="studio-wall"]',
    );

    onSelect(node.id);

    if (!canvas || target.closest("textarea") || target.closest("button")) {
      return;
    }

    const canvasRect = canvas.getBoundingClientRect();

    event.currentTarget.setPointerCapture(event.pointerId);
    dragOffset.current = {
      x: (event.clientX - canvasRect.left) / zoom - node.x,
      y: (event.clientY - canvasRect.top) / zoom - node.y,
    };
    setIsDragging(true);
  }

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (!isDragging) {
      return;
    }

    const canvas = event.currentTarget.closest<HTMLElement>(
      '[data-canvas="studio-wall"]',
    );

    if (!canvas) {
      return;
    }

    const canvasRect = canvas.getBoundingClientRect();

    onMove(node.id, {
      x: Math.max(
        16,
        (event.clientX - canvasRect.left) / zoom - dragOffset.current.x,
      ),
      y: Math.max(
        16,
        (event.clientY - canvasRect.top) / zoom - dragOffset.current.y,
      ),
    });
  }

  function handlePointerUp(event: React.PointerEvent<HTMLDivElement>) {
    if (!isDragging) {
      return;
    }

    event.currentTarget.releasePointerCapture(event.pointerId);
    setIsDragging(false);
  }

  return (
    <article
      data-card="atlas-card"
      className={`absolute w-[230px] select-none rounded-sm border border-[#d8d1c4] bg-[#fffdfa] shadow-[0_8px_30px_rgba(47,42,34,0.08)] transition-shadow ${
        isDragging ? "z-20 cursor-grabbing shadow-[0_14px_42px_rgba(47,42,34,0.14)]" : "cursor-grab"
      } ${
        isSelected ? "ring-1 ring-[#8f8575] ring-offset-2 ring-offset-[#fbfaf8]" : ""
      }`}
      style={{ transform: `translate(${node.x}px, ${node.y}px)` }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
    >
      <div className="flex h-8 items-center justify-between border-b border-[#eee8dd] px-3">
        <span className="text-[10px] uppercase tracking-[0.16em] text-[#918b80]">
          {node.type}
        </span>
        <button
          type="button"
          onClick={() => onDelete(node.id)}
          className="rounded-sm px-1 text-[15px] leading-none text-[#9b9488] transition hover:text-[#2b2823] focus:outline-none focus:ring-2 focus:ring-[#b8ad9a]"
          aria-label="Delete card"
        >
          x
        </button>
      </div>
      <CardBody node={node} onUpdateContent={onUpdateContent} />
    </article>
  );
}

type CardBodyProps = {
  node: CanvasNode;
  onUpdateContent: (id: string, content: NodeContent) => void;
};

function CardBody({ node, onUpdateContent }: CardBodyProps) {
  if (node.type === "image") {
    return (
      <ImageCardBody
        content={node.content as ImageNodeContent}
        onChange={(content) => onUpdateContent(node.id, content)}
      />
    );
  }

  if (node.type === "link") {
    return (
      <LinkCardBody
        content={node.content as LinkNodeContent}
        onChange={(content) => onUpdateContent(node.id, content)}
      />
    );
  }

  if (node.type === "person") {
    return (
      <PersonCardBody
        content={node.content as PersonNodeContent}
        onChange={(content) => onUpdateContent(node.id, content)}
      />
    );
  }

  return (
    <TextCardBody
      content={node.content as TextNodeContent}
      onChange={(content) => onUpdateContent(node.id, content)}
    />
  );
}

function TextCardBody({
  content,
  onChange,
}: {
  content: TextNodeContent;
  onChange: (content: TextNodeContent) => void;
}) {
  return (
    <textarea
      value={content.text}
      onChange={(event) => onChange({ text: event.target.value })}
      className="block min-h-[128px] w-full resize-none bg-transparent px-3 py-3 text-[13px] leading-5 text-[#2a2722] outline-none placeholder:text-[#aaa49b]"
      placeholder="Write a note..."
    />
  );
}

function ImageCardBody({
  content,
  onChange,
}: {
  content: ImageNodeContent;
  onChange: (content: ImageNodeContent) => void;
}) {
  return (
    <div className="px-3 py-3">
      <img
        src={content.url}
        alt={content.altText || content.fileName}
        className="block max-h-[190px] w-full rounded-sm object-cover"
      />
      <input
        value={content.altText}
        onChange={(event) =>
          onChange({ ...content, altText: event.target.value })
        }
        className="mt-3 w-full border-0 border-b border-[#e2ddd4] bg-transparent pb-1 text-[12px] leading-5 text-[#2a2722] outline-none placeholder:text-[#aaa49b] focus:border-[#aaa08f]"
        placeholder="Alt text"
      />
      <p className="mt-2 truncate text-[10px] text-[#918b80]">
        {content.fileName}
      </p>
    </div>
  );
}

function LinkCardBody({
  content,
  onChange,
}: {
  content: LinkNodeContent;
  onChange: (content: LinkNodeContent) => void;
}) {
  return (
    <div className="space-y-2 px-3 py-3">
      <input
        value={content.title}
        onChange={(event) => onChange({ ...content, title: event.target.value })}
        className="w-full bg-transparent font-serif text-[16px] leading-6 text-[#27231f] outline-none placeholder:text-[#aaa49b]"
        placeholder="Link title"
      />
      <input
        value={content.url}
        onChange={(event) => onChange({ ...content, url: event.target.value })}
        className="w-full border-0 border-b border-[#e2ddd4] bg-transparent pb-1 text-[12px] leading-5 text-[#5f5a52] outline-none placeholder:text-[#aaa49b] focus:border-[#aaa08f]"
        placeholder="https://"
      />
      <textarea
        value={content.note}
        onChange={(event) => onChange({ ...content, note: event.target.value })}
        className="block min-h-[72px] w-full resize-none bg-transparent text-[12px] leading-5 text-[#2a2722] outline-none placeholder:text-[#aaa49b]"
        placeholder="Small note"
      />
    </div>
  );
}

function PersonCardBody({
  content,
  onChange,
}: {
  content: PersonNodeContent;
  onChange: (content: PersonNodeContent) => void;
}) {
  return (
    <div className="space-y-2 px-3 py-3">
      <input
        value={content.name}
        onChange={(event) => onChange({ ...content, name: event.target.value })}
        className="w-full bg-transparent font-serif text-[17px] leading-6 text-[#27231f] outline-none placeholder:text-[#aaa49b]"
        placeholder="Name"
      />
      <input
        value={content.role}
        onChange={(event) => onChange({ ...content, role: event.target.value })}
        className="w-full border-0 border-b border-[#e2ddd4] bg-transparent pb-1 text-[12px] leading-5 text-[#5f5a52] outline-none placeholder:text-[#aaa49b] focus:border-[#aaa08f]"
        placeholder="Role or signal"
      />
      <input
        value={content.context}
        onChange={(event) =>
          onChange({ ...content, context: event.target.value })
        }
        className="w-full border-0 border-b border-[#e2ddd4] bg-transparent pb-1 text-[12px] leading-5 text-[#5f5a52] outline-none placeholder:text-[#aaa49b] focus:border-[#aaa08f]"
        placeholder="Context"
      />
      <textarea
        value={content.notes}
        onChange={(event) => onChange({ ...content, notes: event.target.value })}
        className="block min-h-[72px] w-full resize-none bg-transparent text-[12px] leading-5 text-[#2a2722] outline-none placeholder:text-[#aaa49b]"
        placeholder="Why this person matters here"
      />
    </div>
  );
}
