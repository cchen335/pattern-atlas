"use client";

import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import type {
  CanvasNode,
  CanvasNodeRow,
  CreateCanvasNodeInput,
  TextNodeContent,
  UpdateCanvasNodePatch,
} from "@/types/node";
import type { ZoneId } from "@/types/atlas";

const localStoragePrefix = "pattern-atlas";

export function getStorageMode() {
  return isSupabaseConfigured ? "supabase" : "localStorage";
}

export async function getNodes(zoneId: ZoneId): Promise<CanvasNode[]> {
  if (!supabase) {
    return getLocalNodes(zoneId);
  }

  try {
    const { data, error } = await supabase
      .from("canvas_nodes")
      .select("*")
      .eq("zone_id", zoneId)
      .order("created_at", { ascending: true });

    if (error) {
      throw error;
    }

    return (data ?? []).map(rowToNode);
  } catch (error) {
    console.warn("Falling back to localStorage for getNodes.", error);
    return getLocalNodes(zoneId);
  }
}

export async function createNode(node: CreateCanvasNodeInput) {
  if (!supabase) {
    createLocalNode(node);
    return node;
  }

  try {
    const { data, error } = await supabase
      .from("canvas_nodes")
      .insert(nodeToRow(node))
      .select("*")
      .single();

    if (error) {
      throw error;
    }

    return rowToNode(data);
  } catch (error) {
    console.warn("Falling back to localStorage for createNode.", error);
    createLocalNode(node);
    return node;
  }
}

export async function updateNode(id: string, patch: UpdateCanvasNodePatch) {
  if (!supabase) {
    return updateLocalNode(id, patch);
  }

  try {
    const { data, error } = await supabase
      .from("canvas_nodes")
      .update(patchToRow(patch))
      .eq("id", id)
      .select("*")
      .single();

    if (error) {
      throw error;
    }

    return rowToNode(data);
  } catch (error) {
    console.warn("Falling back to localStorage for updateNode.", error);
    return updateLocalNode(id, patch);
  }
}

export async function deleteNode(id: string) {
  if (!supabase) {
    deleteLocalNode(id);
    return;
  }

  try {
    const { error } = await supabase.from("canvas_nodes").delete().eq("id", id);

    if (error) {
      throw error;
    }
  } catch (error) {
    console.warn("Falling back to localStorage for deleteNode.", error);
    deleteLocalNode(id);
  }
}

export function getTextFromNode(node: CanvasNode) {
  if (node.type !== "text") {
    return "";
  }

  return (node.content as TextNodeContent).text ?? "";
}

export function makeTextContent(text: string): TextNodeContent {
  return { text };
}

function rowToNode(row: CanvasNodeRow): CanvasNode {
  return {
    id: row.id,
    zoneId: row.zone_id as ZoneId,
    type: row.type,
    content: row.content,
    x: row.position_x,
    y: row.position_y,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function nodeToRow(node: CanvasNode): CanvasNodeRow {
  return {
    id: node.id,
    zone_id: node.zoneId,
    type: node.type,
    content: node.content,
    position_x: node.x,
    position_y: node.y,
    created_at: node.createdAt,
    updated_at: node.updatedAt,
  };
}

function patchToRow(patch: UpdateCanvasNodePatch) {
  return {
    ...(patch.type ? { type: patch.type } : {}),
    ...(patch.content ? { content: patch.content } : {}),
    ...(typeof patch.x === "number" ? { position_x: patch.x } : {}),
    ...(typeof patch.y === "number" ? { position_y: patch.y } : {}),
    ...(patch.updatedAt ? { updated_at: patch.updatedAt } : {}),
  };
}

function storageKey(zoneId: ZoneId) {
  return `${localStoragePrefix}:${zoneId}:nodes`;
}

function legacyStorageKey(zoneId: ZoneId) {
  return `${localStoragePrefix}:${zoneId}:cards`;
}

function getLocalNodes(zoneId: ZoneId): CanvasNode[] {
  const storedNodes = window.localStorage.getItem(storageKey(zoneId));

  if (storedNodes) {
    try {
      return JSON.parse(storedNodes) as CanvasNode[];
    } catch {
      return [];
    }
  }

  return migrateLegacyCards(zoneId);
}

function setLocalNodes(zoneId: ZoneId, nodes: CanvasNode[]) {
  window.localStorage.setItem(storageKey(zoneId), JSON.stringify(nodes));
}

function createLocalNode(node: CanvasNode) {
  setLocalNodes(node.zoneId, [...getLocalNodes(node.zoneId), node]);
}

function updateLocalNode(id: string, patch: UpdateCanvasNodePatch) {
  const zoneId = findLocalNodeZone(id);

  if (!zoneId) {
    return null;
  }

  const nodes = getLocalNodes(zoneId);
  const updatedNodes = nodes.map((node) =>
    node.id === id ? { ...node, ...patch } : node,
  );
  const updatedNode = updatedNodes.find((node) => node.id === id) ?? null;

  setLocalNodes(zoneId, updatedNodes);
  return updatedNode;
}

function deleteLocalNode(id: string) {
  const zoneId = findLocalNodeZone(id);

  if (!zoneId) {
    return;
  }

  setLocalNodes(
    zoneId,
    getLocalNodes(zoneId).filter((node) => node.id !== id),
  );
}

function findLocalNodeZone(id: string): ZoneId | null {
  const zoneIds: ZoneId[] = [
    "tennis",
    "startup",
    "ai-native",
    "build",
    "influence",
  ];

  return (
    zoneIds.find((zoneId) =>
      getLocalNodes(zoneId).some((node) => node.id === id),
    ) ?? null
  );
}

function migrateLegacyCards(zoneId: ZoneId): CanvasNode[] {
  const storedCards = window.localStorage.getItem(legacyStorageKey(zoneId));

  if (!storedCards) {
    return [];
  }

  try {
    const legacyCards = JSON.parse(storedCards) as Array<{
      id: string;
      zoneId: ZoneId;
      type: "text";
      content: string;
      x: number;
      y: number;
      createdAt: string;
      updatedAt: string;
    }>;
    const nodes = legacyCards.map<CanvasNode>((card) => ({
      id: card.id,
      zoneId: card.zoneId,
      type: card.type,
      content: makeTextContent(card.content),
      x: card.x,
      y: card.y,
      createdAt: card.createdAt,
      updatedAt: card.updatedAt,
    }));

    setLocalNodes(zoneId, nodes);
    return nodes;
  } catch {
    return [];
  }
}
