import type { CardType, ZoneId } from "@/types/atlas";

export type TextNodeContent = {
  text: string;
};

export type ImageNodeContent = {
  url: string;
  fileName: string;
  altText: string;
};

export type LinkNodeContent = {
  url: string;
  title: string;
  note: string;
};

export type PersonNodeContent = {
  name: string;
  role: string;
  context: string;
  notes: string;
};

export type NodeContent =
  | TextNodeContent
  | ImageNodeContent
  | LinkNodeContent
  | PersonNodeContent;

export type CanvasNode = {
  id: string;
  zoneId: ZoneId;
  type: CardType;
  content: NodeContent;
  x: number;
  y: number;
  createdAt: string;
  updatedAt: string;
};

export type CanvasNodeRow = {
  id: string;
  zone_id: string;
  type: CardType;
  content: NodeContent;
  position_x: number;
  position_y: number;
  created_at: string;
  updated_at: string;
};

export type CreateCanvasNodeInput = CanvasNode;

export type UpdateCanvasNodePatch = Partial<
  Pick<CanvasNode, "content" | "x" | "y" | "type" | "updatedAt">
>;
