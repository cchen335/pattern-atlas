"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AddCardMenu } from "@/components/AddCardMenu";
import { AIPanel } from "@/components/AIPanel";
import { DraggableCard } from "@/components/DraggableCard";
import {
  createNode,
  deleteNode,
  getNodes,
  makeTextContent,
  updateNode,
} from "@/lib/canvasNodes";
import { storeImageFile } from "@/lib/mediaStorage";
import type { Zone } from "@/types/atlas";
import type { CanvasNode, NodeContent } from "@/types/node";

type CanvasPageProps = {
  zone: Zone;
};

const canvasSize = {
  width: 4800,
  height: 3200,
};

const minZoom = 0.35;
const maxZoom = 1.8;
const zoomStep = 0.12;

export function CanvasPage({ zone }: CanvasPageProps) {
  const [nodes, setNodes] = useState<CanvasNode[]>([]);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const [isPanning, setIsPanning] = useState(false);
  const [viewport, setViewport] = useState({
    scrollLeft: 0,
    scrollTop: 0,
    width: 1,
    height: 1,
  });
  const viewportRef = useRef<HTMLElement>(null);
  const panRef = useRef({
    x: 0,
    y: 0,
    scrollLeft: 0,
    scrollTop: 0,
  });
  const selectedNode =
    nodes.find((node) => node.id === selectedNodeId) ?? null;

  useEffect(() => {
    let isActive = true;

    async function loadNodes() {
      const loadedNodes = await getNodes(zone.id);

      if (isActive) {
        setNodes(loadedNodes);
        setHasLoaded(true);
      }
    }

    loadNodes();

    return () => {
      isActive = false;
    };
  }, [zone.id]);

  useEffect(() => {
    const storedZoom = window.localStorage.getItem(zoomStorageKey(zone.id));

    if (storedZoom) {
      setZoom(clampZoom(Number(storedZoom)));
    } else {
      setZoom(1);
    }
  }, [zone.id]);

  useEffect(() => {
    window.localStorage.setItem(zoomStorageKey(zone.id), String(zoom));
  }, [zone.id, zoom]);

  useEffect(() => {
    updateViewport();
  }, [zoom]);

  function addTextCard() {
    const node = makeNode("text", makeTextContent(""));

    setNodes((currentNodes) => [...currentNodes, node]);
    void createNode(node);
  }

  async function addImageCard(file: File) {
    const nodeId = crypto.randomUUID();
    const storedImage = await storeImageFile(file, nodeId);
    const node = makeNode(
      "image",
      {
        url: storedImage.url,
        fileName: storedImage.fileName,
        altText: "",
      },
      nodeId,
    );

    setNodes((currentNodes) => [...currentNodes, node]);
    void createNode(node);
  }

  function addLinkCard() {
    const node = makeNode("link", {
      url: "",
      title: "",
      note: "",
    });

    setNodes((currentNodes) => [...currentNodes, node]);
    void createNode(node);
  }

  function addPersonCard() {
    const node = makeNode("person", {
      name: "",
      role: "",
      context: "",
      notes: "",
    });

    setNodes((currentNodes) => [...currentNodes, node]);
    void createNode(node);
  }

  function makeNode(
    type: CanvasNode["type"],
    content: NodeContent,
    id = crypto.randomUUID(),
  ): CanvasNode {
    const now = new Date().toISOString();
    const offset = nodes.length * 18;

    return {
      id,
      zoneId: zone.id,
      type,
      content,
      x: 96 + offset,
      y: 120 + offset,
      createdAt: now,
      updatedAt: now,
    };
  }

  function moveCard(id: string, position: { x: number; y: number }) {
    const now = new Date().toISOString();

    setNodes((currentNodes) =>
      currentNodes.map((node) =>
        node.id === id ? { ...node, ...position, updatedAt: now } : node,
      ),
    );
    void updateNode(id, { ...position, updatedAt: now });
  }

  function updateCardContent(id: string, content: NodeContent) {
    const now = new Date().toISOString();

    setNodes((currentNodes) =>
      currentNodes.map((node) =>
        node.id === id ? { ...node, content, updatedAt: now } : node,
      ),
    );
    void updateNode(id, { content, updatedAt: now });
  }

  function deleteCard(id: string) {
    setNodes((currentNodes) => currentNodes.filter((node) => node.id !== id));
    setSelectedNodeId((currentId) => (currentId === id ? null : currentId));
    void deleteNode(id);
  }

  function updateViewport() {
    const element = viewportRef.current;

    if (!element) {
      return;
    }

    setViewport({
      scrollLeft: element.scrollLeft,
      scrollTop: element.scrollTop,
      width: element.clientWidth,
      height: element.clientHeight,
    });
  }

  function setZoomAround(nextZoom: number, anchor?: { x: number; y: number }) {
    const element = viewportRef.current;
    const newZoom = clampZoom(nextZoom);

    if (!element) {
      setZoom(newZoom);
      return;
    }

    const rect = element.getBoundingClientRect();
    const anchorX = anchor ? anchor.x - rect.left : element.clientWidth / 2;
    const anchorY = anchor ? anchor.y - rect.top : element.clientHeight / 2;
    const canvasX = (element.scrollLeft + anchorX) / zoom;
    const canvasY = (element.scrollTop + anchorY) / zoom;

    setZoom(newZoom);

    requestAnimationFrame(() => {
      element.scrollLeft = canvasX * newZoom - anchorX;
      element.scrollTop = canvasY * newZoom - anchorY;
      updateViewport();
    });
  }

  function resetZoom() {
    setZoomAround(1);
  }

  function handleWheel(event: React.WheelEvent<HTMLElement>) {
    event.preventDefault();

    const direction = event.deltaY > 0 ? -1 : 1;
    setZoomAround(zoom + direction * zoomStep, {
      x: event.clientX,
      y: event.clientY,
    });
  }

  function handlePanStart(event: React.PointerEvent<HTMLElement>) {
    const target = event.target as HTMLElement;

    if (target.closest('[data-card="atlas-card"]')) {
      return;
    }

    setSelectedNodeId(null);
    event.currentTarget.setPointerCapture(event.pointerId);
    panRef.current = {
      x: event.clientX,
      y: event.clientY,
      scrollLeft: event.currentTarget.scrollLeft,
      scrollTop: event.currentTarget.scrollTop,
    };
    setIsPanning(true);
  }

  function handlePanMove(event: React.PointerEvent<HTMLElement>) {
    if (!isPanning) {
      return;
    }

    event.currentTarget.scrollLeft =
      panRef.current.scrollLeft - (event.clientX - panRef.current.x);
    event.currentTarget.scrollTop =
      panRef.current.scrollTop - (event.clientY - panRef.current.y);
    updateViewport();
  }

  function handlePanEnd(event: React.PointerEvent<HTMLElement>) {
    if (!isPanning) {
      return;
    }

    event.currentTarget.releasePointerCapture(event.pointerId);
    setIsPanning(false);
  }

  function moveViewportTo(canvasPosition: { x: number; y: number }) {
    const element = viewportRef.current;

    if (!element) {
      return;
    }

    element.scrollLeft = canvasPosition.x * zoom - element.clientWidth / 2;
    element.scrollTop = canvasPosition.y * zoom - element.clientHeight / 2;
    updateViewport();
  }

  return (
    <main className="h-screen overflow-hidden bg-[#fbfaf8] text-[#22211f]">
      <header className="fixed left-0 right-0 top-0 z-30 flex h-14 items-center justify-between border-b border-[#ddd7cc] bg-[#fbfaf8]/92 px-4 backdrop-blur sm:px-6">
        <div className="flex min-w-0 items-center gap-4">
          <Link
            href="/"
            className="text-[12px] text-[#777167] transition hover:text-[#27231f] focus:outline-none focus:ring-2 focus:ring-[#b8ad9a]"
          >
            Board
          </Link>
          <div className="min-w-0">
            <h1 className="truncate font-serif text-[17px] leading-tight">
              {zone.title}
            </h1>
            <p className="truncate text-[11px] leading-4 text-[#777167]">
              {zone.subtitle}
            </p>
          </div>
        </div>
        <AddCardMenu
          onAddTextCard={addTextCard}
          onAddImageCard={addImageCard}
          onAddLinkCard={addLinkCard}
          onAddPersonCard={addPersonCard}
        />
      </header>

      <section
        ref={viewportRef}
        className={`h-full overflow-auto pr-[320px] pt-14 ${
          isPanning ? "cursor-grabbing" : "cursor-grab"
        }`}
        onScroll={updateViewport}
        onWheel={handleWheel}
        onPointerDown={handlePanStart}
        onPointerMove={handlePanMove}
        onPointerUp={handlePanEnd}
        onPointerCancel={handlePanEnd}
      >
        <div
          className="relative"
          style={{
            width: canvasSize.width * zoom,
            height: canvasSize.height * zoom,
          }}
        >
          <div
            data-canvas="studio-wall"
            className="relative"
            style={{
              width: canvasSize.width,
              height: canvasSize.height,
              transform: `scale(${zoom})`,
              transformOrigin: "0 0",
              backgroundImage:
                "linear-gradient(#eee8dd 1px, transparent 1px), linear-gradient(90deg, #eee8dd 1px, transparent 1px)",
              backgroundSize: "80px 80px",
              backgroundPosition: "-1px -1px",
            }}
          >
            <div className="pointer-events-none absolute left-8 top-8 max-w-xs text-[11px] leading-5 text-[#9a9285]">
              Open studio wall. Add a card, write, and move it into place.
            </div>

            {hasLoaded && nodes.map((node) => (
              <DraggableCard
                key={node.id}
                node={node}
                isSelected={node.id === selectedNodeId}
                zoom={zoom}
                onMove={moveCard}
                onUpdateContent={updateCardContent}
                onDelete={deleteCard}
                onSelect={setSelectedNodeId}
              />
            ))}
          </div>
        </div>
      </section>
      <CanvasNavigation
        zoom={zoom}
        nodes={nodes}
        viewport={viewport}
        onZoomIn={() => setZoomAround(zoom + zoomStep)}
        onZoomOut={() => setZoomAround(zoom - zoomStep)}
        onReset={resetZoom}
        onMoveViewport={moveViewportTo}
      />
      <AIPanel zoneId={zone.id} nodes={nodes} selectedNode={selectedNode} />
    </main>
  );
}

type CanvasNavigationProps = {
  zoom: number;
  nodes: CanvasNode[];
  viewport: {
    scrollLeft: number;
    scrollTop: number;
    width: number;
    height: number;
  };
  onZoomIn: () => void;
  onZoomOut: () => void;
  onReset: () => void;
  onMoveViewport: (position: { x: number; y: number }) => void;
};

function CanvasNavigation({
  zoom,
  nodes,
  viewport,
  onZoomIn,
  onZoomOut,
  onReset,
  onMoveViewport,
}: CanvasNavigationProps) {
  const minimap = {
    width: 168,
    height: 112,
  };
  const scaleX = minimap.width / canvasSize.width;
  const scaleY = minimap.height / canvasSize.height;
  const viewportRect = {
    x: (viewport.scrollLeft / zoom) * scaleX,
    y: (viewport.scrollTop / zoom) * scaleY,
    width: (viewport.width / zoom) * scaleX,
    height: (viewport.height / zoom) * scaleY,
  };

  function handleMinimapClick(event: React.MouseEvent<HTMLButtonElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / minimap.width) * canvasSize.width;
    const y = ((event.clientY - rect.top) / minimap.height) * canvasSize.height;

    onMoveViewport({ x, y });
  }

  return (
    <>
      <div className="fixed bottom-4 left-4 z-20 flex items-center border border-[#d8d1c4] bg-[#fbfaf8]/95 shadow-[0_8px_26px_rgba(47,42,34,0.08)] backdrop-blur">
        <button
          type="button"
          onClick={onZoomOut}
          className="h-8 w-8 border-r border-[#d8d1c4] text-[15px] text-[#292621] transition hover:bg-white"
          aria-label="Zoom out"
        >
          -
        </button>
        <button
          type="button"
          onClick={onReset}
          className="h-8 min-w-14 border-r border-[#d8d1c4] px-2 text-[11px] text-[#6f685f] transition hover:bg-white"
        >
          {Math.round(zoom * 100)}%
        </button>
        <button
          type="button"
          onClick={onZoomIn}
          className="h-8 w-8 text-[15px] text-[#292621] transition hover:bg-white"
          aria-label="Zoom in"
        >
          +
        </button>
      </div>

      <button
        type="button"
        onClick={handleMinimapClick}
        className="fixed bottom-4 right-[336px] z-20 border border-[#d8d1c4] bg-[#fbfaf8]/95 p-2 text-left shadow-[0_8px_26px_rgba(47,42,34,0.08)] backdrop-blur"
        aria-label="Move canvas viewport from minimap"
      >
        <div
          className="relative bg-[#f4f0e8]"
          style={{ width: minimap.width, height: minimap.height }}
        >
          {nodes.map((node) => (
            <span
              key={node.id}
              className="absolute block h-1.5 w-2 rounded-[1px] bg-[#7d7569]"
              style={{
                left: Math.min(minimap.width - 8, node.x * scaleX),
                top: Math.min(minimap.height - 6, node.y * scaleY),
              }}
            />
          ))}
          <span
            className="absolute border border-[#3d3830] bg-[#fffdfa]/20"
            style={{
              left: clamp(viewportRect.x, 0, minimap.width),
              top: clamp(viewportRect.y, 0, minimap.height),
              width: clamp(viewportRect.width, 8, minimap.width),
              height: clamp(viewportRect.height, 8, minimap.height),
            }}
          />
        </div>
      </button>
    </>
  );
}

function zoomStorageKey(zoneId: Zone["id"]) {
  return `pattern-atlas:${zoneId}:zoom`;
}

function clampZoom(value: number) {
  if (Number.isNaN(value)) {
    return 1;
  }

  return clamp(value, minZoom, maxZoom);
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}
